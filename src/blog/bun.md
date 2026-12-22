What happens when you call Bun.serve in Lumen? Follow a request, a byte buffer and a failed database transaction through the runtime, then see what we can reuse for Deno.

Open a CommonJS file, save these lines as `identity.cjs` and run `lumen identity.cjs` with the full runtime.

```javascript
const api = require("bun");
const descriptor = Object.getOwnPropertyDescriptor(globalThis, "Bun");

console.log(api === globalThis.Bun);
console.log(descriptor.enumerable, descriptor.writable);
console.log(Bun.env === process.env);
console.log(Bun.version);
```

On our Linux build of Lumen 0.1.10 we got `true`, `false true`, `true` and `1.2.21`. That last line surprises people. Where did a Bun version come from when the only executable we started was Lumen?

We set it in [our implementation of the Bun namespace](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun.js#L31-L34). It identifies the compatibility target we started with. It tells you very little about which behavior your particular program can rely on. We’ve added support for individual APIs and tested some behaviors against later Bun versions. You can check your actual Lumen build with `lumen --version`.

That distinction matters for libraries. A package might detect `globalThis.Bun` and choose a completely different code path. Suddenly the correctness of our runtime depends on what happens when a file is missing, a transaction throws, or a socket closes while it’s still subscribed to three topics. Here’s how we handle those cases, and where we still have gaps.

## Who puts Bun on the global object?

The parser sees `Bun.file(path)` the same way it sees `photos.open(path)`. Resolve a name, read a property, call a function with a receiver. The engine already knows how to do all three. The interesting question is what value that first lookup finds.

The full CLI builds a runtime around the JavaScript engine. Part of that runtime is written in JavaScript. In [the Node extension’s build list](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/build.rs#L157-L212), you can see files for SQLite, PostgreSQL, MySQL, Redis, cookies, routing and S3. They run before the file that assembles the public `Bun` object. The module loader comes later.

Here’s the end of [that assembly step](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun.js#L2235-L2238), with the descriptor spread out for readability.

```javascript
__builtins.set("bun", Bun);
Object.defineProperty(globalThis, "Bun", {
  value: Bun,
  writable: true,
  enumerable: false,
  configurable: true,
});
```

One object goes into two places. The registry gives the loader a built-in module named `bun`. The property gives scripts a global. The two references initially point at the same object, which is why the first line of our experiment prints `true`.

There’s an ordering constraint hidden here. Early in [module.js](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/module.js#L1-L15) we take the allowed names in the registry and put them in a set called `CORE`. Adding a new global after that step could make a direct call work while `require` still went looking for an installed package. Testing both paths catches an initialization bug that a list of global names would miss.

The property flags matter too. A loop over enumerable globals skips `Bun`. A program can still replace the global binding. Replacing it won’t rewrite the entry we already put in the module registry. The identity test describes the initial state.

If you’re embedding the [standalone engine](/docs/embedding), you choose what to expose to scripts. The examples here depend on the full runtime and its host extensions.

## A getter, a wrapper and a native operation

Take three expressions that look almost identical at the call site.

- `Bun.env` reads `globalThis.process.env` through a getter.
- `Bun.fetch(url)` forwards its arguments to the current `globalThis.fetch`.
- `Bun.hash.xxHash64(bytes)` normalizes its arguments in JavaScript and calls a Rust operation registered under `__bunhash`.

You can find the first two in the [public object definition](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun.js#L2119-L2164) and the native functions in the [Rust extension table](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/lib.rs#L158-L170).

Why bother with a getter for the environment? Imagine copying the environment into a second object at startup. A library changes `process.env` before loading a configuration module. Code that reads `Bun.env` would keep seeing the initial values. Returning the same object lets both paths observe the change without a synchronization mechanism.

The fetch wrapper has a similar consequence. A test that replaces the global fetch function can intercept a call through `Bun.fetch`. We can demonstrate this without opening a network connection. Run the following examples as separate `.mjs` files.

```javascript
const original = globalThis.fetch;
try {
  globalThis.fetch = async (url) => new Response("intercepted " + url);
  const response = await Bun.fetch("https://example.test/");
  console.log(await response.text());
} finally {
  globalThis.fetch = original;
}
```

The result is `intercepted https://example.test/`. If we had copied the function into the namespace once at startup, the test would have called the original implementation.

## The bytes outside a typed array

Consider a parser reading a frame from a larger network buffer. It strips a one-byte header and a one-byte terminator, then hands the payload to a checksum function.

```javascript
const frame = new Uint8Array([255, 49, 50, 51, 52, 53, 54, 55, 56, 57, 0]);
const payload = frame.subarray(1, 10);
const view = new DataView(frame.buffer, 1, 9);

console.log(payload.byteLength, payload.buffer.byteLength);
console.log(Bun.hash.crc32(payload));
console.log(Bun.hash.crc32(view));
console.log(Bun.hash.crc32("123456789"));
```

The lengths are 9 and 11. All three checksums are `3421780262`. The easiest mistake here is to construct a new byte array over `payload.buffer`. That silently puts the header and terminator back into the input. A test with a freshly allocated nine-byte array would pass either way.

Look at [hashBytes](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun.js#L166-L200). For an array buffer view, we construct a byte view over the original buffer using the supplied byte offset and byte length. A `DataView` takes the same route. A string takes a different one through UTF-8 encoding. By the time the native operation receives the input, those three routes describe the same bytes.

Argument count matters even before we inspect the value. Try `Bun.hash.crc32()` and `Bun.hash.crc32(undefined)`. We get 0 and 4275843151. The first hashes an empty input. In the second call there’s an argument, and the conversion produces the string `"undefined"`. A wrapper with a default argument of `""` would erase that distinction.

The [CRC regression test](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-runtime/tests/bun_hash.rs) records expected values from Bun 1.3.10. It also replaces the public `node:zlib` checksum function with one that throws. This time we expect the replacement to have **no effect**. Our wrapper calls a private operation and supplies its own initial value. Compare that with the fetch example. Whether a change to one API is visible through another is a decision we have to test for each one.

## A file can change between two reads

`Bun.file(path)` gives us an object we can hold on to. When do we actually read the contents? Here’s an experiment that also tests what happens when a write fails.

```javascript
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "lumen-blog-"));
try {
  const note = Bun.file(join(dir, "note.txt"));
  console.log(await note.exists());
  console.log(await Bun.write(note, "café"));
  console.log(await note.text());

  try {
    await Bun.write(note, {
      toString() {
        throw new Error("coerced");
      },
    });
  } catch (error) {
    console.log(error.name);
  }
  console.log(await note.text());
  await Bun.write(note, "updated");
  console.log(await note.text());
} finally {
  rmSync(dir, { recursive: true, force: true });
}
```

We get `false`, `5`, `café`, `TypeError`, `café` and `updated`. We created the file object before the path existed. The [constructor](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun.js#L541-L593) kept the path and optional type. Each call to `text()` read what was on disk at that point. The write count is five because the last character takes two bytes in UTF-8.

The failed write is the part we had to fix. Opening an existing destination for writing can truncate it. If we discover an invalid input after opening the file, returning the right error is small comfort to someone who just lost the previous contents.

For local files we convert supported inputs to bytes before calling `writeFileSync`. A response body has to be consumed, a typed array has to be narrowed to its visible range, and an unsupported object has to fail before we write anything. The object in our example would throw a different error if we tried to stringify it. Checking the error class and reading the file again catches both mistakes. That’s the core of [our invalid-data regression test](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-runtime/tests/bun_write_invalid_data.rs).

There’s a practical limit here. In this revision `text()` calls `readFileSync` inside an async method. The caller gets a promise, but a slow disk read can still block other JavaScript. Likewise, `stream()` reads the file into memory and enqueues one chunk. If you’re working with multi-gigabyte inputs, the existence of a stream method alone won’t tell you how much memory the operation needs.

## What happens when a server reloads?

A server has a longer lifetime than any one request. We can use that to test a different kind of compatibility. Start a listener, change its handler, then make a second request to the same address.

```javascript
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch() {
    return new Response("first");
  },
});

try {
  const url = server.url.href;
  console.log(await (await fetch(url)).text());
  server.reload({
    fetch() {
      return new Response("second");
    },
  });
  console.log(await (await fetch(url)).text());
} finally {
  await server.stop();
}
```

The [adapter](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun.js#L909-L931) passes a function to [Lumen.serve](/docs/http). That function closes over two variables, the current fetch handler and the Bun-style server object. When a request arrives, we call the current handler with the request and that server object. A reload assigns a new function to the captured variable. The listener keeps its port and the next request sees the new handler.

There’s a tempting shortcut in a test like this. The returned object has a `server.fetch` method. It directly invokes the handler, so calling it twice would exercise the closure but skip the listener entirely. We used the global `fetch` with the bound URL to make both requests go through HTTP.

WebSockets add a second lifetime. A successful upgrade creates a socket wrapper, adds it to a live set and wires up message and close handlers. We queue the open callback as a microtask so the fetch handler can finish first. When the connection closes, we remove the socket from the live set **and** from every topic it joined. Otherwise a topic could keep an already closed socket reachable indefinitely. You can follow the [upgrade and cleanup code](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun.js#L935-L953) all the way to `queueMicrotask`.

We found three gaps by testing this adapter against Bun 1.4.4. Inside a live loopback request, [the pending count stayed at zero](https://github.com/lucid-softworks/lumen/issues/601) and [the peer address came back as null](https://github.com/lucid-softworks/lumen/issues/600). Bun reported one active request and the address `127.0.0.1`. In a separate test, [calling unref on an idle server](https://github.com/lucid-softworks/lumen/issues/602) left the Lumen process running until we stopped it. The two-response test passes even with all three bugs.

## A transaction inside a transaction

The `bun:sqlite` module gives us a different split between JavaScript and Rust. The native layer [opens a SQLite database](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/sqlite.rs#L419-L453). The JavaScript layer decides when to reuse a prepared statement and what to do when one transaction calls another.

Save this one as `transactions.cjs`. On the 0.1.10 build we tested, `require("bun:sqlite")` worked while [the equivalent static import failed to resolve](https://github.com/lucid-softworks/lumen/issues/599). We reproduced the same problem importing `file` from `"bun"`.

```javascript
const { Database } = require("bun:sqlite");

const db = new Database(":memory:");
try {
  db.run("CREATE TABLE notes (name TEXT)");
  const insert = db.query("INSERT INTO notes VALUES (?)");
  const inner = db.transaction(() => {
    insert.run("discard");
    throw new Error("cancel inner");
  });
  const outer = db.transaction(() => {
    insert.run("before");
    try {
      inner();
    } catch (error) {
      if (error.message !== "cancel inner") throw error;
    }
    insert.run("after");
  });
  outer();
  const rows = db.query("SELECT name FROM notes ORDER BY rowid").all();
  console.log(rows.map((row) => row.name).join(", "));
} finally {
  db.close();
}
```

The output is `before, after`. The inner transaction did execute its insert. We can tell what happened by following the [transaction wrapper](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun_sqlite.js#L434-L461).

At depth zero we issue `BEGIN`. On the nested call we already have an active transaction, so we create a named savepoint. The inner callback throws. We roll back to that savepoint, release it and rethrow the JavaScript error. The outer callback catches it, inserts the last row and returns normally. Only then do we commit.

Move the catch outside `outer()` and the outcome changes. The exception now crosses the outer wrapper too. That wrapper rolls back the entire transaction, including the first row. Where JavaScript catches an exception determines which writes become visible.

Even an ordinary query has a lifetime. [Database.query](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun_sqlite.js#L388-L411) caches a statement by SQL text, checks that the statement is still alive, and prepares a fresh one if necessary. A test that only checks the first result can’t tell whether a finalized statement will be incorrectly reused on a later call.

## The comma that belongs to a database value

We also support database clients through the Bun namespace. One recent PostgreSQL fix illustrates how far down the stack a compatibility issue can take us. Imagine receiving this text representation of a PostgreSQL array.

```javascript
const wireValue = '{"red,green",NULL,"NULL"}';
```

The JavaScript result should have three entries. The first is one string containing a comma. The second is a null value. The third is the four-letter string `"NULL"`. Splitting on commas gives us four entries. Removing the quotes first loses the only clue that distinguishes the last two.

The [array decoder](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun_postgres.js#L36-L69) tracks quoting, consumes escaped characters and recurses for nested dimensions. Only an unquoted `NULL` becomes JavaScript `null`. Then we still need to decide what type each element represents.

For a domain created by the application, we may have to ask PostgreSQL for the underlying type. We collect the cells that need conversion, wait for the server’s ready message, then [look up the element type](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-node/src/js/bun_postgres.js#L234-L250) on the same connection. Another connection might not see a temporary type. Putting the lookup behind the unfinished query in its own queue would make that query wait for itself. We cache the answer on the connection and decode the waiting cells.

That’s quite a distance from adding a property called `SQL` to an object.

## Where Deno fits

Support for `Deno.*` globals is coming. On the Lumen build used for this post, `typeof globalThis.Deno` still prints `"undefined"`.

There are already three ways a project written with Deno in mind can share code with Lumen. It can use standard web APIs such as `Request`, `Response` and `fetch`. It can use supported Node modules. And it can install packages from JSR through [Lumen’s package manager](/blog/packages). Each works independently of the presence of a `Deno` global.

Consider a package that takes a `Uint8Array` and returns a parsed document. Once the package is installed, that function may run unchanged. Now add a convenience function that calls `Deno.readTextFile`. The package still resolves, but the convenience function needs a host API. Installing a package and implementing the globals it calls are separate pieces of work.

The Bun implementation gives us useful starting points. We can share byte conversion routines, dispatch work through the runtime and expose a JavaScript wrapper with the expected return value. We still have to decide what happens when a path is missing, when an operation is cancelled and when a program asks what it’s allowed to do. A familiar method name doesn’t establish a permissions model.

For now, if you’re testing a library, pick one operation it actually performs. Give it a sliced buffer, replace a handler after startup or deliberately fail the second write in a transaction. Those small programs tell us much more about where compatibility ends than a successful `typeof` check.
