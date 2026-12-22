A one-line script can start a runtime full of functions it will never call. We taught Lumen to skip their bodies at startup. An arrow function that mentions two names shows why that was tricky.

Take a command as small as this one.

```bash
lumen -e 'console.log(42)'
```

There’s almost nothing for the JIT to optimize in the user’s program. Yet the runtime has already done enough work to make a console, a module loader and a collection of web APIs available. Some of that machinery is itself JavaScript. If we parse all of it on every launch, a script that prints a number pays for a lot of code it never uses.

We’ll follow the change we made in Lumen 0.1.7. It moved one particular job, finding the ends of function bodies, into the build that produces the executable.

## What we put in the binary

The [Node extension’s build script](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen-node/build.rs#L226-L240) assembles its JavaScript and asks the engine to compile a snapshot. The snapshot stores the parser’s representation of the program. It can describe a function declaration without running that function or choosing native instructions for the CPU that will eventually execute it.

There are two opportunities to save work here. We can avoid parsing the original source on each launch. And when we encounter a function declaration, we can create the function without immediately turning every statement inside it back into Rust objects.

The second part sounds straightforward. Keep the position where the body begins and come back later. But the decoder is reading a sequence of declarations. How does it find the next one?

## Skipping a body still costs time

Imagine a snapshot containing a function, an arrow nested inside that function and another top-level declaration. A reader that knows only the start of the first body has to walk the encoded statements to discover where they end. It can avoid allocating a syntax tree and still spend time reading every nested expression.

We already had a [validator](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/snapshot/validate.rs) that could do that walk. For ordinary snapshots it checks the encoding and records boundaries as it goes. For the exact bytes we embed in the executable, every launch would rediscover the same boundaries.

So we generate a small companion index. Each entry has a start offset, an end offset and one byte of flags. The offsets are positions in the encoded snapshot. They aren’t character positions in the original JavaScript source.

At build time we [decode and re-encode the snapshot](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/snapshot.rs#L292-L306), recording entries during the second pass. We require the bytes to match the original before we publish any offsets. Then we sort the entries by start position and emit a Rust constant containing a fingerprint and the index.

Why sort? A nested function can finish encoding before the outer function enclosing it. The order in which we finish bodies isn’t the order in which the reader will encounter their starts.

## A closure that needs its parent

Try the example from our regression test with one extra line that calls the function.

```javascript
function outer(n) {
  return () => this.value + n + arguments.length;
}

const read = outer.call({ value: 10 }, 5, 99);
console.log(read());
```

The answer is 17. The arrow reads 10 from the receiver passed to `outer.call`, 5 from the parameter and 2 from the argument count. The arrow itself was called with no arguments.

Now imagine scanning the declaration of `outer` during startup. The only references to `this` and `arguments` are inside the nested arrow. An arrow inherits both from its enclosing function. If we skip the body without retaining the information that it uses them, we can make the wrong decision about what the outer call needs to provide.

We could open the body to answer those questions. That would undo the saving we just made. Instead we record the function’s scan flags when building the index. The decoder can initialize that information even while the body remains deferred.

## What actually happens on a launch

The [embedded decoder](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/snapshot.rs#L409-L426) first checks that the index and byte array belong together. It borrows the embedded bytes. When the reader reaches a deferred body, it [looks up the current offset](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/snapshot.rs#L1665-L1714) with a binary search.

The end has to be after the start and within the buffer. With those checks satisfied, the reader moves straight to the end. It saves the source, start, end and nesting depth in a deferred body. When we eventually need the statements, we have enough information to decode that range.

There’s still work at startup. We read declarations, install globals and execute the top-level code that connects them. What we’ve removed is the repeated walk through the internals of embedded functions just to reach the next declaration.

The optimization is deliberately specific to trusted build output. An ordinary snapshot loaded from disk still goes through validation. The fingerprint catches mismatched build artifacts. It doesn’t grant an arbitrary file permission to supply its own trusted offsets.

## Testing the work we avoided

A test that just prints 17 would also pass if we eagerly decoded every function. So the [engine test](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/snapshot.rs#L1939-L1962) checks something a JavaScript program can’t see.

It expects two entries, one for each function. It checks that the outer function knows it needs both `this` and `arguments`, **then checks that its body is still unmaterialized**. Finally it re-encodes the program and compares the bytes, and tries to pair the index with a different snapshot. The mismatched pair has to fail.

That middle assertion is the one we’d miss most. Without it, a change that quietly brought back all the startup work could pass every test of the program’s output. For the measurements and launch conditions behind this change, see [the original startup work](https://github.com/lucid-softworks/lumen/pull/117).
