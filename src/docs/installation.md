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

On Windows x64, [review the PowerShell installer](/install.ps1) and run this command in PowerShell or Command Prompt.

```powershell
powershell -NoProfile -c "irm https://lumenjs.org/install.ps1 | iex"
```

The installer adds `$HOME\.lumen\bin` to your user PATH. Restart your terminal and run `lumen --version`. For HTTPS and other TLS features, see [Windows OpenSSL setup](https://github.com/lucid-softworks/lumen/blob/main/docs/development.md).

## Custom installs

Set `LUMEN_INSTALL` to change the install prefix. Both installers create a `bin` directory inside it.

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
