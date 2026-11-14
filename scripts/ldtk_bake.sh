#!/bin/sh
# Bake LDtk levels into <level>.map.json so the game (and an exported build) can read them.
#   scripts/ldtk_bake.sh                              # every .ldtk under godot/story-engine/games
#   scripts/ldtk_bake.sh games/realm/levels           # one folder
#   scripts/ldtk_bake.sh games/realm/levels/x.ldtk    # one file
# Needs Godot 4.7.2 at ~/.local/bin/godot (GODOT=... to override).
set -e
GODOT=${GODOT:-$HOME/.local/bin/godot}
cd "$(dirname "$0")/.."
"$GODOT" --headless --path godot/story-engine -s res://tools/ldtk_bake.gd -- "$@"
