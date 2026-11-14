#!/usr/bin/env bash
# Make a starter Realm v2 sprite (palette, layers, tags already set), then open it in Aseprite to draw.
#   scripts/aseprite/new_sprite.sh hero person     # 32×32, idle/walk × s/n/e
#   scripts/aseprite/new_sprite.sh barrel prop     # 32×32, one frame
#   scripts/aseprite/new_sprite.sh meadow tiles    # 128×128 sheet of 16 px tiles
#   NOOPEN=1 …                                     # make it but don't open Aseprite
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
ASE="${ASEPRITE:-$HOME/Documents/aseprite/build/bin/aseprite}"
[ -x "$ASE" ] || ASE="$(command -v aseprite || true)"
[ -n "$ASE" ] || { echo "Aseprite not found: set ASEPRITE=/path/to/aseprite"; exit 1; }
name="${1:?name}"; kind="${2:-person}"
dir="sprites"; [ "$kind" = tiles ] && dir="tiles"
dest="$ROOT/art/realm2/$dir/$name.aseprite"
[ -e "$dest" ] && { echo "$dest already exists"; exit 1; }
cd "$ROOT"
"$ASE" -b --script-param name="$name" --script-param kind="$kind" --script-param root="art/realm2" \
  --script scripts/aseprite/new_sprite.lua
[ -z "${NOOPEN:-}" ] && ("$ASE" "$dest" >/dev/null 2>&1 &)
true
