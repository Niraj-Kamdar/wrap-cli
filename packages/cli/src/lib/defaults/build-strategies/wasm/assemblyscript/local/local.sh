#!/bin/sh
# Native AssemblyScript build. Args: <module dir> <output dir>
# Run from the project's manifest directory.
set -e

MODULE_DIR="$1"
OUTPUT_DIR="$2"

for tool in node yarn; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "Missing tool for a native build: $tool" >&2
    exit 1
  fi
done

STAGING="$(mktemp -d)"
cp package.json "$STAGING/package.json.orig"

# package.json may be edited for linked packages, so always put it back
restore() {
  cp "$STAGING/package.json.orig" package.json
  rm -rf "$STAGING"
}
trap restore EXIT
trap 'exit 1' INT TERM

# Point linked packages (one "name=path" per line) at their local sources
if [ -n "$POLYWRAP_LINKED_PACKAGES" ]; then
  node -e '
    const fs = require("fs");
    const json = JSON.parse(fs.readFileSync("package.json"));
    json.dependencies = json.dependencies || {};
    for (const line of process.env.POLYWRAP_LINKED_PACKAGES.split("\n")) {
      const at = line.indexOf("=");
      json.dependencies[line.slice(0, at)] = "file:" + line.slice(at + 1);
    }
    fs.writeFileSync("package.json", JSON.stringify(json, null, 2));
  '
fi

yarn install

if [ ! -x ./node_modules/.bin/asc ]; then
  echo "asc not found: add assemblyscript 0.19.23 to your devDependencies" >&2
  exit 1
fi

export ASYNCIFY_STACK_SIZE=24576
mkdir -p "$OUTPUT_DIR"
./node_modules/.bin/asc "$MODULE_DIR/wrap/entry.ts" \
  --path ./node_modules \
  --outFile "$OUTPUT_DIR/wrap.wasm" \
  --use abort="$MODULE_DIR/wrap/entry/wrapAbort" \
  --optimize --optimizeLevel 3 --shrinkLevel 2 \
  --importMemory \
  --runtime stub \
  --runPasses asyncify
