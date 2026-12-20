Lumen runs ES modules and CommonJS. Use explicit file extensions to make the module format independent of the surrounding package.

## Choose a format

- `.mjs` always uses ES modules.
- `.cjs` always uses CommonJS.
- `.js` follows the nearest `package.json` file’s `"type"` setting. Use `"type": "module"` for ES modules.

## Import a local file

Create `math.mjs` and export a function.

```javascript
export function double(value) {
  return value * 2;
}
```

In the same directory, create `app.mjs` and run it with `lumen app.mjs`. Relative imports resolve from the importing module.

```javascript
import { double } from "./math.mjs";
console.log(double(21));
```

## CommonJS

Use `require` inside a `.cjs` file. You can import a CommonJS module’s `module.exports` value as the default export from an ES module.

```javascript
const path = require("node:path");
console.log(path.join("logs", "app.log"));
```

## Packages and built-ins

Lumen resolves installed dependencies in `node_modules` and reads package entry points from `main` and `exports`. Install dependencies with your package manager before running a project.

Lumen provides a subset of Node.js APIs. Check the [compatibility implementation](https://github.com/lucid-softworks/lumen/tree/main/crates/lumen-node) if a package depends on a specific built-in or native addon.
