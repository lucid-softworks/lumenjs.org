Package a JavaScript entry point and the Lumen runtime into one executable. The default build targets the operating system and CPU architecture of the machine running the build.

## Compile a script

Create `app.mjs` in an empty directory.

```javascript
console.log("Running a standalone Lumen app");
```

Build and run the executable. The destination must be a new file.

```bash
lumen build --compile app.mjs --outfile my-app
./my-app
```

Omit `--outfile` to use the entry filename without its extension. The default build includes the CLI and a pre-parsed application. It does not execute your program at build time.

## What gets bundled

The compiler follows static imports, re-exports and resolvable literal dynamic imports. CommonJS entry points can include dependencies referenced by literal `require` calls.

Computed module paths, native addons and files read through filesystem APIs may still be needed at runtime. Test the executable in a fresh directory. The output can contain source text and absolute build paths.

## Native compilation

The experimental `--native` mode generates Rust and uses Cargo to compile and link the application. It requires a build toolchain. See the [compiler implementation](https://github.com/lucid-softworks/lumen/tree/main/crates/lumen-cli) for current support.
