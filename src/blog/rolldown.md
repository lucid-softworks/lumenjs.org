Our Vite 8 test builds a tiny React app twice in one Lumen process. Both builds say “Hello World!” and only one of them should contain the words “second-build”.

We started with a failure that happened before React even entered the picture. These two lines from [our test app](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/examples/vite-react/build.cjs) were enough to get stuck.

```javascript
const load = require("node:module").createRequire(__filename);
const { build } = load("vite");
```

## Getting to the first build

The caller is a CommonJS file. The code it loads from Vite 8.4.4 uses ES modules. Lumen stopped at the first `export` declaration.

We already had a loader that understood ES modules and their dependencies. We routed synchronous ES modules loaded this way through that same module graph. We also had to resolve Vite’s package entry point and the internal imports it uses once inside the package.

That got us to the part of the build where JavaScript hands work to native code.

## Getting back to JavaScript

Vite uses Rolldown to bundle the app. Rolldown can do work on worker threads, and its native binding uses Node-API to call back into JavaScript. The worker that has a result ready may be on a different thread from the one running the engine.

We gave the binding a stable Node-API environment and queued the native data for the JavaScript thread. The tricky part was the end of the queue. When a worker finishes, callbacks it already submitted can still be waiting. We had to preserve their order through cleanup.

## Two lifetimes for one callback

Imagine a worker sends two results and immediately releases its last reference. At that instant, should the callback still exist? The answer depends on which thread you ask.

On the worker side we need to reject any further submissions. On the JavaScript side we still owe the caller two invocations. We use two different identifiers to manage those lifetimes. Follow them through the [Node-API implementation in Lumen 0.1.7](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen-node/src/napi.rs#L1912-L2028).

When the binding creates a thread-safe function, we register the JavaScript callback in the runtime’s `TaskRegistry`. That gives us a task ID. Separately, we put a record containing that ID, a sender and the native callback information into a mutex-protected map. The worker gets an opaque handle identifying the record.

A call from the worker looks up the handle and posts an update. The [message type](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen-host/src/lib.rs#L326-L353) is small enough to show here.

```rust
pub struct TaskUpdate {
    pub finished: bool,
    pub run: Box<dyn FnOnce(&mut Ctx, Value) -> Result<(), Value> + Send>,
}
```

The closure can travel between threads because it implements `Send`. It gets its JavaScript context and callback value **when the runtime runs it**. Each message is consumed once, hence `FnOnce`. A single registered JavaScript callback can receive many such messages.

## Closing the handle without losing the queue

For an ordinary call, we post with `finished` set to false. The last release removes the worker’s handle and posts a final update with `finished` set to true. Both paths hold the map lock while posting. That makes the order of events concrete.

- A call that gets the lock first posts its payload before the final update.
- If the last release gets there first, the next call finds no handle and returns `NAPI_CLOSING`.

On the other end, the [runtime event loop](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen-runtime/src/lib.rs#L734-L751) gets the callback from the task registry, removes the registration for a final update, then executes the closure. It also runs microtasks and reports unhandled rejections. This is where a native callback can resolve a promise and get an awaiting JavaScript function moving again.

We can test the ordering without loading Vite. In the [Rust regression test](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen-node/src/napi.rs#L2170-L2236), a worker submits 1 and 2, releases the handle and tries another submission. We join that worker before processing a single message. At this point the extra submission has failed and the event log is still empty.

Then we process three messages. We expect `[1, 2, 3]`, where 3 comes from the finalizer. If any callback sees a different Node-API environment, the recorder writes zero instead. A tiny sequence checks thread handoff, lifetime, order and environment identity together.

## Making a stale result obvious

A single successful build leaves a question open. What happens when the next build uses the same process? If we ask for identical output both times, we could accidentally return the first bundle again and pass the test.

So we give each build a different value for `__BUILD_ID__` and ask Vite to keep the output in memory. Here’s the core of the check, simplified.

```javascript
for (const id of ["first-build", "second-build"]) {
  const { output } = await build({
    configFile: false,
    define: { __BUILD_ID__: JSON.stringify(id) },
    build: { write: false },
  });
  const entry = output.find((file) => file.isEntry);
  if (!entry?.code.includes(id)) throw new Error(id);
}
```

The full test also checks that the HTML points at the generated entry and that the greeting survived bundling. We ran it on both Node and Lumen on Linux x86-64.

That gives us a precise claim about compatibility. We can run this repeated React build, including the unbounded callback queue Rolldown uses. Bounded queues were still unsupported in [the change that got the build working](https://github.com/lucid-softworks/lumen/pull/124). A two-word identifier now tells us when the second build is returning the first bundle.
