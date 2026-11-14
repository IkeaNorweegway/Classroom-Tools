#!/usr/bin/env bash
# Realm v2 sprite pipeline: art/realm2/**/*.aseprite → godot/story-engine/assets/realm2/<same folders>/<name>.png + .json
# The .aseprite file is the source; the PNG and JSON are rebuilt from it (don't edit them).
#   scripts/aseprite/export_sprites.sh            # export everything that changed, then let Godot import
#   scripts/aseprite/export_sprites.sh hero       # only files whose name contains "hero"
#   ALL=1 scripts/aseprite/export_sprites.sh      # export everything, changed or not
#   NOIMPORT=1 …                                  # skip the Godot import step
# Aseprite: $ASEPRITE, else ~/Documents/aseprite/build/bin/aseprite, else aseprite on PATH.
# Hidden layers and layers named Guide* are left out. Tags become animations in Godot (engine/sprites/aseprite_sheet.gd).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$ROOT/art/realm2"
OUT="$ROOT/godot/story-engine/assets/realm2"
ASE="${ASEPRITE:-$HOME/Documents/aseprite/build/bin/aseprite}"
[ -x "$ASE" ] || ASE="$(command -v aseprite || true)"
[ -n "$ASE" ] || { echo "Aseprite not found: set ASEPRITE=/path/to/aseprite"; exit 1; }

only="${1:-}"
n=0
while IFS= read -r -d '' f; do
  rel="${f#$SRC/}"; rel="${rel%.aseprite}"
  [ -n "$only" ] && [[ "$(basename "$rel")" != *"$only"* ]] && continue
  png="$OUT/$rel.png"; json="$OUT/$rel.json"
  if [ -z "${ALL:-}" ] && [ -z "$only" ] && [ "$png" -nt "$f" ] && [ "$json" -nt "$f" ]; then continue; fi
  mkdir -p "$(dirname "$png")"
  "$ASE" -b "$f" \
    --ignore-layer "Guide" \
    --sheet "$png" --data "$json" \
    --format json-array --sheet-type packed --sheet-pack \
    --list-tags --list-slices --list-layers \
    --shape-padding 1 --border-padding 0 \
    --filename-format '{tag}#{tagframe}' >/dev/null
  echo "exported $rel"
  n=$((n + 1))
done < <(find "$SRC" -name '*.aseprite' -print0 | sort -z)

echo "$n file(s) exported to ${OUT#$ROOT/}"
if [ "$n" -gt 0 ] && [ -z "${NOIMPORT:-}" ] && command -v godot >/dev/null; then
  godot --headless --path "$ROOT/godot/story-engine" --import >/dev/null 2>&1 && echo "Godot import done"
fi
