Use the Rust crate `lumen-runtime` to run JavaScript inside a host application. The builder lets you choose which Node modules a script can import.

## Add the runtime

From a Cargo application next to a local checkout named `lumen`, add the runtime as a path dependency. Adjust the path if your checkout lives elsewhere.

```bash
cargo add lumen-runtime --path ../lumen/crates/lumen-runtime
```

## Evaluate a module

Put this code in `src/main.rs` and run `cargo run`. The host enables the path module, evaluates an ES module and reads its default export.

```rust
use lumen_runtime::{Runtime, Value};

fn main() -> Result<(), String> {
    let mut runtime = Runtime::builder()
        .with_builtins(["path"])
        .build()?;
    let mut module = runtime.eval_module(
        r#"import { join } from "node:path";
           export default join("logs", "app.log");"#,
        "paths.mjs",
    )?;
    if let Value::Str(path) = module.get("default")? {
        println!("{path}");
    }
    Ok(())
}
```

## Module identity

The second argument to `eval_module` identifies the module and determines how relative imports resolve. Use a distinct key for each module. Evaluation drains the event loop before returning a live namespace. A missing export yields `Value::Undefined`.

## Built-in access

The builder starts with no public Node modules. Bare names and their `node:` equivalents match the same entry. Add subpaths such as `fs/promises` separately.

This allowlist controls module imports. Host globals and separate worker runtimes may remain available. Only use it with trusted code. See the [embedding tests](https://github.com/lucid-softworks/lumen/blob/main/crates/lumen-runtime/tests/embedding.rs) for additional examples.
