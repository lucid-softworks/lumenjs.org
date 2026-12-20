The runtime runs scheduled callbacks and pending I/O after the entry script finishes. The standalone engine has no host event loop.

## Schedule work

Run this example in a script. It prints `start`, then `microtask`, then `timer`.

```javascript
console.log("start");
setTimeout(() => console.log("timer"), 10);
queueMicrotask(() => console.log("microtask"));
```

A microtask runs after the current synchronous work. A timeout becomes eligible once its delay in milliseconds has elapsed. The callback can run later if JavaScript is busy.

## Cancel an interval

Use the handle returned by `setInterval` to stop a recurring callback. This script prints three numbers and exits.

```javascript
let count = 0;
const timer = setInterval(() => {
  console.log(++count);
  if (count === 3) clearInterval(timer);
}, 100);
```

## Wait in an ES module

Wrap a timer in a promise to pause an async function or use top-level `await` in a `.mjs` file.

```javascript
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
await sleep(50);
console.log("ready");
```
