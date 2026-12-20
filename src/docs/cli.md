Use the `lumen` command to run a file, evaluate a single expression or start a persistent interactive session.

## Run a file

Pass the entry point first, followed by the arguments your script needs. Save this as `greet.mjs`.

```javascript
const name = process.argv[2] ?? "world";
console.log(`Hello, ${name}!`);
```

```bash
lumen greet.mjs Ada
```

This prints `Hello, Ada!`. The first two entries in `process.argv` identify the CLI and entry file.

## Evaluate a string

Use `-e` to execute a short script without creating a file. Use `console.log` to print a result.

```bash
lumen -e 'console.log(6 * 7)'
```

## Interactive shell

Run `lumen` without arguments to open the REPL. Enter the lines below one at a time. Variables persist between inputs and you can use top-level `await`.

```javascript
const numbers = [1, 2, 3];
await Promise.resolve(numbers.map((n) => n * 2));
```

The shell waits for incomplete expressions and drains pending work before the next prompt. Press **Ctrl+D** on an empty line to exit on macOS or Linux.

## Execution flags

Place [tier flags](/docs/execution) before the filename. Arguments after the filename are passed to your script.

```bash
lumen --tier=bytecode greet.mjs Ada
```
