#!/bin/sh
# Native JavaScript build. Args: <module dir> <output dir> <script file>
# Run from the project's manifest directory.
set -e

PWR="$(command -v pwr || echo "$HOME/.pwr/bin/pwr")"
if [ ! -x "$PWR" ]; then
  echo "Missing tool for a native build: pwr" >&2
  exit 1
fi

"$PWR" js build -f "$3" -o "$2"
