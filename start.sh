#!/bin/bash
# Wrapper to launch PrettyCodeX (Electron) with the correct library paths on Replit/NixOS

MESA_GBM="/nix/store/wilz94hzz4q3fss6qvv625zvww4a6s4s-mesa-libgbm-25.0.1/lib"

export LD_LIBRARY_PATH="$MESA_GBM:$LD_LIBRARY_PATH"

exec npx electron . --disable-gpu --no-sandbox "$@"
