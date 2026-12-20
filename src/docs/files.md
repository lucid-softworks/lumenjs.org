Read and write local files with the runtime’s `node:fs` module. File paths passed to these functions resolve from the process working directory.

## Read a text file

Save this example as `read.mjs` and run `lumen read.mjs` in the same directory. It reads its own source file and prints the first line.

```javascript
import { readFileSync } from "node:fs";

const source = readFileSync("read.mjs", "utf8");
console.log(source.split("\n")[0]);
```

Supply `"utf8"` to decode the contents as text. Synchronous reads block JavaScript execution until the operation finishes.

## Write asynchronously

Use `fs.promises` when the event loop should remain available. Run this in a scratch directory because it replaces any existing `message.txt`.

```javascript
import { promises as fs } from "node:fs";

await fs.writeFile("message.txt", "Hello from Lumen!");
const text = await fs.readFile("message.txt", "utf8");
console.log(text);
```

## Handle missing files

A failed synchronous read throws. A failed asynchronous read rejects its promise. Wrap the read and `await` together to catch the failure.

```javascript
import { promises as fs } from "node:fs";

try {
  console.log(await fs.readFile("settings.json", "utf8"));
} catch (error) {
  console.error(error.message);
}
```
