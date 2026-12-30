# Embedded wraps

- `github-uri-resolver`: built from
  [polywrap/uri-resolvers](https://github.com/polywrap/uri-resolvers)
  `implementations/github` (MIT), commit 83d4d34, with `polywrap-wasm-rs`
  0.12.2. Source changes: `pub use wrap::prelude::*;` and
  `use polywrap_wasm_rs::ByteBuf;` in `src/lib.rs`, `get_file` returns
  `ByteBuf`, and the two imported interfaces are provided as local `import_abis`.
