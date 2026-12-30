#!/bin/sh
# Native Rust build. Args: <module dir> <output dir>
# Run from the project's manifest directory.
set -e

MODULE_DIR="$1"
OUTPUT_DIR="$2"

missing=""
for tool in cargo rustc toml wasm-bindgen wasm-snip wasm-tools wasm-opt; do
  command -v "$tool" >/dev/null 2>&1 || missing="$missing $tool"
done
if [ -n "$missing" ]; then
  echo "Missing tools for a native build:$missing" >&2
  exit 1
fi
if [ ! -d "$(rustc --print target-libdir --target wasm32-unknown-unknown)" ]; then
  echo "Missing Rust target: run 'rustup target add wasm32-unknown-unknown'" >&2
  exit 1
fi

STAGING="$(mktemp -d)"
cp "$MODULE_DIR/Cargo.toml" "$STAGING/Cargo.toml.orig"

# Cargo.toml is edited for the build, so always put the original back
restore() {
  cp "$STAGING/Cargo.toml.orig" "$MODULE_DIR/Cargo.toml"
  rm -rf "$STAGING"
}
trap restore EXIT
trap 'exit 1' INT TERM

set_toml() {
  toml set "$MODULE_DIR/Cargo.toml" "$1" "$2" > "$STAGING/Cargo.toml"
  cp "$STAGING/Cargo.toml" "$MODULE_DIR/Cargo.toml"
}

# Point linked packages (one "name=path" per line) at their local sources
if [ -n "$POLYWRAP_LINKED_PACKAGES" ]; then
  echo "$POLYWRAP_LINKED_PACKAGES" | while IFS='=' read -r name dir; do
    set_toml "dependencies.$name.path" "$dir"
  done
fi

set_toml package.name module
set_toml lib.crate-type '["cdylib"]'
# toml-cli writes the array as a string: "["cdylib"]" -> ["cdylib"]
sed 's/"\[\\*"cdylib\\*"\]"/["cdylib"]/g' "$MODULE_DIR/Cargo.toml" > "$STAGING/Cargo.toml"
cp "$STAGING/Cargo.toml" "$MODULE_DIR/Cargo.toml"

# The Wasm module must use imported memory
export RUSTFLAGS="-C link-arg=-z -C link-arg=stack-size=65536 -C link-arg=--import-memory"

cargo build --manifest-path "$MODULE_DIR/Cargo.toml" \
  --target wasm32-unknown-unknown --release --target-dir "$MODULE_DIR/target"

# Removes the __wbindgen_throw import
export WASM_INTERFACE_TYPES=1

wasm-bindgen "$MODULE_DIR/target/wasm32-unknown-unknown/release/module.wasm" \
  --out-dir "$STAGING" --out-name module_bg.wasm
wasm-snip "$STAGING/module_bg.wasm" -o "$STAGING/snipped.wasm" -p '.*__wbindgen_throw'
wasm-tools strip "$STAGING/snipped.wasm" -d wasm-interface-types -o "$STAGING/stripped.wasm"

export ASYNCIFY_STACK_SIZE=24576
mkdir -p "$OUTPUT_DIR"
wasm-opt --asyncify -Os "$STAGING/stripped.wasm" -o "$OUTPUT_DIR/wrap.wasm"
