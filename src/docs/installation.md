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

The installer adds `$HOME\.lumen\bin` to your user PATH. Restart your terminal and run `lumen --version`. The Windows bundle includes OpenSSL for HTTPS and other TLS features.

## Install a specific version or roll back

Choose a [release](https://github.com/lucid-softworks/lumen/releases) that includes a runtime for your platform. To roll back, choose an older release. Replace `1.2.3` in the examples with the version you chose.

On Windows x64, run this in PowerShell. Both `1.2.3` and `v1.2.3` work. The release must include `lumen-cli-x86_64-pc-windows-msvc.zip`.

```powershell
iex "& {$(irm https://lumenjs.org/install.ps1)} -Version 1.2.3"
```

On macOS or Linux, use the full release tag, including the `v` prefix.

```bash
curl -fsSL https://lumenjs.org/install.sh | LUMEN_RELEASE=v1.2.3 bash
```

Check the result with `lumen --version`. To switch back to the latest nightly, use `-Version nightly` in PowerShell or `LUMEN_RELEASE=nightly` in Bash. The nightly tag moves with each build, so it cannot select a previous nightly.

## Custom installs

Set `LUMEN_INSTALL` to change the install prefix. Both installers create a `bin` directory inside it.

```bash
curl -fsSL https://lumenjs.org/install.sh | LUMEN_INSTALL="$HOME/tools/lumen" bash
```

Both installers read `LUMEN_RELEASE`. In PowerShell, `-Version` overrides it for one run. If you used a custom `LUMEN_INSTALL`, use the same directory when switching versions.

## Build from source

With Rust and Cargo installed, build the runtime from the repository root.

```bash
git clone https://github.com/lucid-softworks/lumen.git
cd lumen
cargo build --release -p lumen-cli
./target/release/lumen-cli --version
```

The local binary is named `lumen-cli`. Substitute its path for `lumen` in these guides.
