Lumen is a JavaScript engine and runtime written from scratch in Rust. Use it to run scripts, build HTTP servers or embed JavaScript in a Rust application.

## Install Lumen

On macOS or Linux, run this command in your terminal to install the nightly runtime.

```bash
curl -fsSL https://lumenjs.org/install.sh | bash
```

On Windows x64, run this command in PowerShell.

```powershell
powershell -NoProfile -c "irm https://lumenjs.org/install.ps1 | iex"
```

Installing to a custom directory? See [installation options](/docs/installation).

## Run your first script

Open a new terminal. Create a file called `hello.mjs` with the following code.

```javascript
const name = "Lumen";
console.log(`Hello from ${name}!`);
```

Run the file with the Lumen CLI.

```bash
lumen hello.mjs
```

You should see `Hello from Lumen!`. For a quick experiment without installing anything, try the [browser playground](https://lucid-softworks.github.io/lumen/). It runs the engine with WebAssembly. Examples that use runtime APIs such as `Lumen.serve` need the CLI.

## Where to go next

- [Start an HTTP server](/docs/quickstart) and test it from a second terminal.
- [Import modules](/docs/modules) from local files and installed packages.
- [Embed Lumen in Rust](/docs/embedding) and read JavaScript exports from your application.
