#!/bin/sh
# Native Go build. Args: <module dir> <output dir>
# Run from the project's manifest directory.
set -e

OUTPUT_DIR="$2"

missing=""
for tool in go tinygo wasm2wat wasm-snip wasm-opt; do
  command -v "$tool" >/dev/null 2>&1 || missing="$missing $tool"
done
if [ -n "$missing" ]; then
  echo "Missing tools for a native build:$missing" >&2
  exit 1
fi

# Ensure all go mod deps are correct
go mod tidy

STAGING="$(mktemp -d)"
trap 'rm -rf "$STAGING"' EXIT

tinygo build -o "$STAGING/module.wasm" \
  -target ./.polywrap/wasm/build/strategy-used/wasm-target.json \
  ./module/wrap/main/main.go

# Remove all exports except the ones used by wraps and asyncify
wasm2wat "$STAGING/module.wasm" > "$STAGING/module.wat"
EXTRA_EXPORTS=$(
  sed -n 's/.*(export "\([^"]*\)".*/\1/p' "$STAGING/module.wat" |
  grep -vE '_wrap_invoke|asyncify_start_unwind|asyncify_stop_unwind|asyncify_start_rewind|asyncify_stop_rewind|asyncify_get_state' |
  tr '\n' ' '
)
if [ -z "$EXTRA_EXPORTS" ]; then
  cp "$STAGING/module.wasm" "$STAGING/exports.wasm"
else
  wasm-snip "$STAGING/module.wasm" -o "$STAGING/exports.wasm" $EXTRA_EXPORTS
fi

# Remove the unsupported WASI imports that Go adds
wasm2wat "$STAGING/exports.wasm" > "$STAGING/exports.wat"
EXTRA_IMPORTS=$(
  sed -n 's/.*(import "wasi_snapshot_preview1" "\([^"]*\)".*/\1/p' "$STAGING/exports.wat" |
  tr '\n' ' '
)
if [ -z "$EXTRA_IMPORTS" ]; then
  cp "$STAGING/exports.wasm" "$STAGING/imports.wasm"
else
  wasm-snip "$STAGING/exports.wasm" -o "$STAGING/imports.wasm" -p $EXTRA_IMPORTS
fi

mkdir -p "$OUTPUT_DIR"
wasm-opt "$STAGING/imports.wasm" -Oz --converge -o "$OUTPUT_DIR/wrap.wasm"
