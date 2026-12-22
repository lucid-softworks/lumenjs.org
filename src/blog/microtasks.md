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

## Where the loop goes while it waits

To see how an integer turns into queued work, follow a compiled async function in Lumen 0.1.7. The bytecode VM can stop in the middle of an expression. Take the slightly more interesting expression from our regression test.

```javascript
total += await one;
```

We’ve already evaluated the left side of the addition when we reach the await. Starting the statement over could repeat observable work. The [suspended VM frame](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/bytecode.rs#L5787-L5836) keeps the program counter, local slots, operand stack and exception handlers. The VM reports `Suspend::Await` to the code driving the function.

The [async driver](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/interpreter.rs#L7813-L7847) puts the suspended computation back in a table, resolves the awaited value to a promise and attaches two reactions. Success resumes the VM with `Resume::Next(value)`. It pushes the value on the saved operand stack so the addition can finish. Failure resumes with `Resume::Throw(error)` at the same point. That distinction lets a `try` around the expression catch a rejected await.

Now look at the [reaction registration code](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/eval.rs#L3447-L3485). A pending promise stores the reactions until it settles. For an already fulfilled promise we know which handler to use, so we immediately append a job to the back of the queue. The handler still has to wait its turn.

You can see that delay without a long loop.

```javascript
async function probe() {
  console.log("before");
  await 0;
  console.log("resumed");
}

probe().then(() => console.log("finished"));
console.log("caller");
```

The output is `before`, `caller`, `resumed`, `finished`. The call runs up to the first suspension. The caller gets control back. One job resumes the function and settles its result promise. Another runs the final handler.

## Counting the last job

Even though zero is immediately available, `await 0` suspends the function. A job goes on the microtask queue to resume it. When that job runs, we go around the loop and queue the next one.

After 99,999 resumptions, the function returns. There’s still one piece of work left. The promise returned by `count()` has fulfilled, and its `.then()` handler needs a turn. That puts the only visible effect of this program at job **100,000**.

Our queue had a cutoff. When we reached it, we discarded that job and cleared the rest of the queue. From the runtime’s point of view, there was nothing left to run. From the benchmark’s point of view, the answer had vanished.

## The order of three lines

Here’s the old checkpoint loop. Watch what happens to the local variable `job` on the last iteration.

```rust
let mut budget = 100_000u32;
while let Some(job) = self.microtasks.pop_front() {
    budget -= 1;
    if budget == 0 {
        self.microtasks.clear();
        break;
    }
    self.run_job(job);
}
```

By the time we check the budget, we’ve already removed the next job. Even if we deleted the call to `clear()`, breaking out would drop that job. For this particular program the queue can be empty at that instant. The only remaining work is sitting in the local variable.

That explains the sharp boundary. With 99,998 awaits, the print runs as job 99,999. Add one await and we lose the print. Add one more and we lose the final resumption itself. In that case the outer promise never fulfills, so the print job never even gets created.

This also explains why watching peak queue length would have been a poor diagnostic. One reaction can consume the last queued job and enqueue its successor a hundred thousand times without ever building a backlog.

## What we changed

We changed the engine to keep draining the queue until it’s empty, including jobs added by other jobs. We left the benchmark and its checks alone.

The whole [checkpoint in 0.1.7](https://github.com/lucid-softworks/lumen/blob/47b4b224a65e1bb33be6a4499311fc186b874a96/crates/lumen/src/eval.rs#L3535-L3559) fits in three lines.

```rust
while let Some(job) = self.microtasks.pop_front() {
    self.run_job(job);
}
```

There’s an important detail in the test. We initialize a JavaScript variable to zero, accumulate the result of awaiting the same fulfilled promise 100,000 times and assign the total **inside the final reaction**. A second call to the engine reads the variable. Asserting that the first evaluation succeeded would have passed with the broken loop.

We tried chains from 99,998 through 100,001 awaits on both rebuilt binaries. All of them finished. The [regression test and fix](https://github.com/lucid-softworks/lumen/commit/32c21dea980e6deb667d3f77c57c75193d613226) go one step beyond the old cutoff, checking the final reaction after 100,000 awaits.

## Who decides when to stop?

A job can always enqueue another job. An endless chain can now keep the engine draining microtasks indefinitely. That matters if you’re [embedding Lumen](/docs/embedding) in an application that also needs time to draw a frame or handle input.

We expose a way for the host to run one job at a time. A host with a time budget can yield and come back for the remaining jobs. Clearing the queue took that choice away.

The most useful assertion in this whole exercise was also the simplest one. Did the last callback run?
