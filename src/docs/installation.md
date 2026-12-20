The nightly runtime includes the `lumen` command, the JavaScript engine and host APIs for files, networking and timers. Choose the build for your platform.

## macOS and Linux

On ARM64 or x86-64, [review the installer](/install.sh) and run it with Bash. You need `curl` and a writable home directory.

```bash
curl -fsSL https://lumenjs.org/install.sh | bash
```

The script downloads the matching nightly binary into `~/.lumen/bin`. It can update your Bash, Zsh or Fish profile. Restart the shell and check the version.

```bash
lumen --version
```

If the command is missing, try `~/.lumen/bin/lumen --version`. If that works, add `~/.lumen/bin` to your shell’s `PATH`.

## Windows

The [Windows x64 download](https://github.com/lucid-softworks/lumen/releases/download/nightly/lumen-x86_64-pc-windows-msvc.exe) is the standalone engine. Run it from PowerShell in the same directory as your script.

```powershell
.\lumen-x86_64-pc-windows-msvc.exe example.js
```

The engine does not include the runtime’s web server, Node modules or event loop. For a Rust application, see [embedding](/docs/embedding).

## Custom installs

Set `LUMEN_INSTALL` on the Bash process to change the install prefix. The installer creates a `bin` directory inside it.

```bash
curl -fsSL https://lumenjs.org/install.sh | LUMEN_INSTALL="$HOME/tools/lumen" bash
```

Set `LUMEN_RELEASE` to a [release tag](https://github.com/lucid-softworks/lumen/releases) with a matching runtime asset to pin a version. Run the installer again to update the binary.

## Build from source

With Rust and Cargo installed, build the runtime from the repository root.

```bash
git clone https://github.com/lucid-softworks/lumen.git
cd lumen
cargo build --release -p lumen-cli
./target/release/lumen-cli --version
```

The local binary is named `lumen-cli`. Substitute its path for `lumen` in these guides.
