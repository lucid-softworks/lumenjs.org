Our Vite 8 test builds a tiny React app twice in one Lumen process. Both builds say “Hello World!” and only one of them should contain the words “second-build”.

We started with a failure that happened before React even entered the picture. These two lines from [our test app](https://github.com/lucid-softworks/lumen/blob/main/examples/vite-react/build.cjs) were enough to get stuck.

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
