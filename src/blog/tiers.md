How much work does it take to read point.x? In Lumen, the answer depends on how often we’ve seen that line and what we know about the object.

Lumen started life inside [our browser](https://github.com/lucid-softworks/browser). We pulled the JavaScript engine out into its own Rust crate, and the browser still uses it. That gives us a handy way to study a tiny piece of JavaScript. We can run it three different ways without opening a browser.

Save this as `points.js`. Halfway through the loop we change how the object stores its coordinates.

```javascript
function readX(point) {
  return point.x;
}

let total = 0;
for (let i = 0; i < 1000; i++) {
  const point = i < 500 ? { x: 2, y: 9 } : { y: 9, x: 3 };
  total += readX(point);
}
console.log(total);
```

## Start with the answer

The first 500 reads contribute 1,000. The next 500 contribute 1,500. We should get 2,500 even though we swapped the order of the keys.

Our interpreter walks the syntax tree. When it reaches the property expression, it looks up the name `x` on the object. That’s the behavior we use as a reference when we change the other tiers. For a more interesting object, a lookup might have to follow a prototype or call a getter.

## Three zeros in the instruction stream

We can ask Lumen to show us what it compiled. The filter matches local slot names, so use the parameter name `point`. These commands use the [Lumen CLI](/docs/installation).

```bash
lumen --tier=interp points.js
lumen --tier=bytecode points.js
LUMEN_JIT_DUMP=point lumen --tier=jit points.js
```

All three printed `2500`. On our Linux x86-64 build of Lumen 0.1.7, the last command also printed a long line for the enclosing script and this much shorter one for the function.

```bash
[jit-x64] ["point"] [GetPropLocal(0, 0, 0), Return, ReturnUndef]
```

Those three zeros refer to three different places in memory. The first picks a local slot in this call’s frame. That’s where the argument lives. The second indexes the function’s name table. Entry zero is the string `"x"`. The third indexes a group of cache entries shared across calls to this function.

That last zero **doesn’t tell us where x lives**. We compiled the function without knowing what object the next caller would pass. We allocated space to remember what we learn at run time.

The [bytecode compiler](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/bytecode.rs#L4245-L4282) picks this instruction when it can address the receiver through a local slot. For a more complicated receiver like `makePoint().x`, it can evaluate the expression onto the operand stack and emit a separate `GetProp`. Here we skip the extra stack traffic. The read puts one value on the stack, and `Return` takes it. We never reach the trailing implicit return.

## What a cache entry remembers

Suppose the first object stores its properties in insertion order. Call its layout A. A lookup of `x` finds the first entry. Now pass a fresh `{ x: 17, y: 9 }`. It has a different identity and a different value for `x`, but the same layout. We can reuse the location and load 17 from the new object.

We give layouts identifiers called **shapes**. Here’s a simplified picture of the information in two [IcState records](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/bytecode.rs#L104-L124) after both layouts have reached the same read.

- For shape A, the keys are `x, y`. Read slot 0 on the receiver.
- For shape B, the keys are `y, x`. Read slot 1 on the receiver.

Both records have depth zero because the receiver owns the property. The slot belongs to the object’s property storage. It has nothing to do with the frame slot that gave us `point`.

A single cache entry would work quite well for our two batches of 500. Now change the condition to `i % 2 === 0`. The answer stays the same, but a cache that always replaces its only entry would miss on every switch. We reserve **four entries per property site**. The alternating case can keep both layouts around.

In the [Rust lookup path](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/interpreter.rs#L2887-L2936), we check those entries first. If none works, we try a second cache indexed by shape and name. A hit there can repopulate the local cache. Failing that, we walk the object and its prototypes to work out a fresh entry. Insertion shifts the older entries down one position.

## When the answer lives two objects away

There’s a more subtle failure than accidentally reading `y`. Try this as a separate script.

```javascript
function readX(point) {
  return point.x;
}

const base = { x: 2 };
const middle = Object.create(base);
const point = Object.create(middle);
for (let i = 0; i < 1000; i++) readX(point);

console.log(readX(point));
middle.x = 7;
console.log(readX(point));
delete middle.x;
base.x = 11;
console.log(readX(point));
```

We get `2`, `7`, then `11`. At the first read, a cached answer needs two facts. The object two hops away has `x` in a particular slot, and **neither object in front of it has x**.

When we assign `middle.x`, both endpoints stay exactly as they were. Checking just the receiver and the holder would happily return 2. That’s why a depth-two entry has a `mid_shape` field. We follow the live prototype links and [check the intermediate layout](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/interpreter.rs#L2938-L3059) too. After the deletion, the last read illustrates why we cache a location and load its current contents.

There’s a related case where the result is missing altogether. For a short chain of ordinary objects, Lumen can remember the shapes it visited. To return `undefined` from that entry, it also checks that the chain still ends where it used to. Adding a prototype at the old end can introduce a property without changing any of the keys we inspected.

## What the JIT does on a miss

The instruction dump shows the input to the JIT. To see what happens when the second shape arrives, we need the [x86-64 code generator](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/jit_x64.rs#L2687-L2769).

At compilation time we may already have a preferred layout for the site. We can emit a check specialized for it. But the machine code might outlive that prediction by millions of calls. A failed prediction can branch to a second piece of generated code that consults the **live** cache.

In the [native probe](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/jit_x64.rs#L1116-L1150), register `r8` points at the cache and `r10` holds the receiver. We save the receiver in `rdx` before trying the entries. A probe can walk up to a prototype and fail halfway. The next attempt has to start back at the original receiver. That saved copy is what makes the retry possible.

If the probes can’t establish a safe read, the generated code can call the Rust helper. Consider changing the second literal to `{ get x() { return 3; } }`. The [cache fill routine](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/interpreter.rs#L3062-L3108) sees an accessor and declines the data read. The ordinary lookup gets to run JavaScript, including any side effects or exceptions inside the getter.

Try adding a counter to that getter. It should finish at 500 in [every execution tier](/docs/execution). A compiler that remembered the number 3 could produce the right total and still fail that test.
