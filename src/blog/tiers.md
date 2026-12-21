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

## Remember the lookup

Our bytecode compiler turns eligible functions into instructions for a stack machine. At the instruction that reads `x`, we can remember something useful across calls. Objects with the same layout can share a description called a **shape**. For a plain data property, we can cache the shape and the slot where we found the value.

That little record belongs to the place in the program that performed the read. It’s called an inline cache. Each trip around our loop creates a fresh object, yet the first 500 objects can all use the same lookup information.

Then we put `y` first. Blindly reading the old slot could give us 9. Checking the shape lets us spot the change and take the general lookup path again.

## Put the check in machine code

On x86-64 and ARM64, our just-in-time compiler can emit the check and the load as native instructions. If the check fails, a runtime helper handles the lookup. That escape route is what makes a narrow optimization useful in a language where the next caller can pass almost anything.

Try the three settings with the [Lumen CLI](/docs/installation).

```bash
lumen --tier=interp points.js
lumen --tier=bytecode points.js
lumen --tier=jit points.js
```

Each run should print `2500`. The [tier flag](/docs/execution) controls which optimizations are available. The output alone can’t tell us whether a particular read hit the cache.

For a tougher test, replace the second object with `{ get x() { return 3; } }`. Now the same line of JavaScript has to call a function to get its answer.
