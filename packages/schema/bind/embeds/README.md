# Embedded binding generators

The WRAPs used by `codegen`, so that it works without network access.
They come from https://github.com/polywrap/wrap-abi-bindgen (MIT).

| Directory | Origin |
| --- | --- |
| `app-kotlin`, `app-python`, `app-swift`, `app-typescript`, `plugin-*`, `wrap-assemblyscript` | prebuilt `build/` output committed upstream, at `3baccc3^` |
| `wrap-rust` (2.0.2) | built from source at `949e0a3` |
| `app-rust` (2.0.0), `wrap-typescript` | built from source at `949e0a3`, against `polywrap-wasm-rs` 0.12.2 |

Building from source needed two changes to the upstream sources: add
`pub use wrap::prelude::*;` to `src/lib.rs`, and, for `app-rust` and
`wrap-typescript`, depend on `polywrap-wasm-rs` 0.12.2 in `Cargo.toml`.
