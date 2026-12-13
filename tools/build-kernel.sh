#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p dist
clang --target=wasm32 -O3 -nostdlib src/kernel.c -Wl,--no-entry -Wl,--strip-all -Wl,--export=rptr -Wl,--export=iptr -Wl,--export=cptr -Wl,--export=sptr -Wl,--export=transform -Wl,--export-memory -o dist/core.wasm
