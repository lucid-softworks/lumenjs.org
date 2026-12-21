A benchmark finished successfully and printed nothing. We could make the missing result come back by removing a single await.

Here’s a small version of the program that exposed the problem. The important part is the last line. It gives us a way to tell whether JavaScript actually finished the work we gave it.

```javascript
async function count() {
  for (let i = 0; i < 99999; i++) {
    await 0;
  }
  return "done";
}

count().then((message) => console.log(message));
```

## Counting the last job

Even though zero is immediately available, `await 0` suspends the function. A job goes on the microtask queue to resume it. When that job runs, we go around the loop and queue the next one.

After 99,999 resumptions, the function returns. There’s still one piece of work left. The promise returned by `count()` has fulfilled, and its `.then()` handler needs a turn. That puts the only visible effect of this program at job **100,000**.

Our queue had a cutoff. When we reached it, we discarded that job and cleared the rest of the queue. From the runtime’s point of view, there was nothing left to run. From the benchmark’s point of view, the answer had vanished.

## What we changed

We changed the engine to keep draining the queue until it’s empty, including jobs added by other jobs. We left the benchmark and its checks alone.

We tried chains from 99,998 through 100,001 awaits on both rebuilt binaries. All of them finished. The [regression test and fix](https://github.com/lucid-softworks/lumen/commit/32c21dea980e6deb667d3f77c57c75193d613226) go one step beyond the old cutoff, checking the final reaction after 100,000 awaits.

## Who decides when to stop?

A job can always enqueue another job. An endless chain can now keep the engine draining microtasks indefinitely. That matters if you’re [embedding Lumen](/docs/embedding) in an application that also needs time to draw a frame or handle input.

We expose a way for the host to run one job at a time. A host with a time budget can yield and come back for the remaining jobs. Clearing the queue took that choice away.

The most useful assertion in this whole exercise was also the simplest one. Did the last callback run?
