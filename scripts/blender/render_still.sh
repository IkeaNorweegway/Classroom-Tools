#!/usr/bin/env bash
# Render one cutscene still: scripts/blender/render_still.sh bridge_fall
# Needs BLEND=/path/to/hero.blend. Finds Blender like scripts/aseprite/sprites_from_blender.sh.
# The manifest is scripts/blender/stills/<shot>.json. Nothing is saved back to the .blend.
# NOIMPORT=1 skips the Godot import step.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
shot="${1:-}"
[ -n "$shot" ] || { echo "usage: scripts/blender/render_still.sh NAME"; exit 1; }
[ -n "${BLEND:-}" ] || { echo "BLEND is not set: pass BLEND=/absolute/path/to/hero.blend"; exit 1; }
[ -f "$BLEND" ] || { echo "BLEND is not a file: $BLEND"; exit 1; }
[ -f "$ROOT/scripts/blender/stills/$shot.json" ] || { echo "no manifest: scripts/blender/stills/$shot.json"; exit 1; }
cd "$ROOT"

if [ -n "${BLENDER:-}" ]; then
  "${BLENDER}" -b --python "$ROOT/scripts/blender/still_render.py" -- "shot=$shot"
else
  flatpak run --env=BLEND="$BLEND" org.blender.Blender -b --python "$ROOT/scripts/blender/still_render.py" -- "shot=$shot"
fi

if [ -z "${NOIMPORT:-}" ] && command -v godot >/dev/null; then
  godot --headless --path "$ROOT/godot/story-engine" --import >/dev/null 2>&1 && echo "Godot import done"
fi
