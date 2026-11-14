#!/usr/bin/env bash
# Realm v2: render the rigged Realm people pack in Blender to 32 px frames, build one .aseprite per person
# (scripts/blender/sprite_render.py + scripts/aseprite/from_frames.lua), then export them to Godot.
#   scripts/aseprite/sprites_from_blender.sh hesper,pell,orrin           # refuses to replace existing sprites
#   scripts/aseprite/sprites_from_blender.sh hesper,pell,orrin force     # replaces them (hand touch-ups are lost)
# Aseprite: $ASEPRITE, else ~/Documents/aseprite/build/bin/aseprite, else aseprite on PATH.
# Blender: $BLENDER, else the Blender Flatpak.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
names="${1:-}"
force=""
[ "${2:-}" = "force" ] && force=1
[ -n "$names" ] || { echo "usage: scripts/aseprite/sprites_from_blender.sh name[,name...] [force]"; exit 1; }
cd "$ROOT"

ASE="${ASEPRITE:-$HOME/Documents/aseprite/build/bin/aseprite}"
[ -x "$ASE" ] || ASE="$(command -v aseprite || true)"
[ -n "$ASE" ] || { echo "Aseprite not found: set ASEPRITE=/path/to/aseprite"; exit 1; }
if [ -n "${BLENDER:-}" ]; then BLENDER_CMD=("$BLENDER"); else BLENDER_CMD=(flatpak run org.blender.Blender); fi

# Never replace a sprite that may have been touched up by hand.
if [ -z "$force" ]; then
  clash=()
  IFS=, read -ra want <<< "$names"
  for name in "${want[@]}"; do
    [ -f "$ROOT/art/realm2/sprites/$name.aseprite" ] && clash+=("$name")
  done
  if [ ${#clash[@]} -gt 0 ]; then
    echo "refusing to overwrite: ${clash[*]} (pass force to replace them)"
    exit 1
  fi
fi

TMP="$(mktemp -d "$ROOT/.sprite-frames.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT
echo "rendering $names to $TMP"
"${BLENDER_CMD[@]}" -b --python "$ROOT/scripts/blender/sprite_render.py" -- "dir=$TMP" "only=$names"

IFS=, read -ra want <<< "$names"
for name in "${want[@]}"; do
  params=(--script-param "frames=$TMP/$name" --script-param "name=$name")
  [ -n "$force" ] && params+=(--script-param "force=1")
  "$ASE" -b "${params[@]}" --script "$ROOT/scripts/aseprite/from_frames.lua"
done

"$ROOT/scripts/aseprite/export_sprites.sh"
