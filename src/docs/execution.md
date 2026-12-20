Lumen has three ways to execute JavaScript. The runtime selects the native JIT by default on supported platforms. You can choose a tier for a single run to investigate a performance or correctness difference.

## Compare tiers

- **Interpreter** walks the syntax tree directly and provides the reference implementation for language semantics.
- **Bytecode VM** compiles functions to stack-machine instructions and caches repeated property lookups.
- **Native JIT** emits machine code for eligible functions on ARM64 and x86-64. Other architectures use the bytecode VM.

## Choose a tier

Use the `hello.mjs` file from the [introduction](/docs). Each command should produce the same greeting.

```bash
lumen --tier=interp hello.mjs
lumen --tier=bytecode hello.mjs
lumen --tier=jit hello.mjs
```

## Set a default

Use `LUMEN_TIER` to select a tier for a process. A command-line flag takes precedence over the environment variable.

```bash
LUMEN_TIER=bytecode lumen hello.mjs
```

Selecting the JIT allows functions to move to native code as they run. It does not force every function to compile immediately.
