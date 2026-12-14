#!/bin/sh
# Export the Math 9 Realm game (Godot) to the site. Needs Godot 4.7.2 at ~/.local/bin/godot with its web export templates.
# Runs the Realm tests first; stops if they fail. Output: public/materials/math-9/realm/
set -e
cd "$(dirname "$0")/../godot/story-engine"
GODOT=${GODOT:-$HOME/.local/bin/godot}
# Music: the .ogg files are git-ignored (like the sources in art/realm2/music-src/). Build any that are missing; warn, never fail.
SRC=../../art/realm2/music-src
OUT=assets/realm/music
mkdir -p "$OUT"
for n in title_theme emberdale_day emberdale_night highstead_market travel_road riverholm_day riverholm_flood bridge_falls hesper_lesson orrin_theme hollow_theme false_rune sigil_earned chamber_puzzle journal_report; do
	[ -f "$OUT/$n.ogg" ] && continue
	if [ -f "$SRC/$n.mp3" ]; then
		ffmpeg -y -loglevel error -i "$SRC/$n.mp3" -ac 1 -c:a libvorbis -q:a 2 "$OUT/$n.ogg" || echo "WARNING: could not convert $n.mp3"
	else
		echo "WARNING: music source $SRC/$n.mp3 is missing; the web build will have no $n track"
	fi
done
"$GODOT" --headless --path . --import >/dev/null 2>&1 || true
"$GODOT" --headless --path . -s res://tests/test_realm.gd
"$GODOT" --headless --path . -s res://tests/test_nav.gd -- game=realm
mkdir -p ../../public/materials/math-9/realm
"$GODOT" --headless --path . --export-release "Web-Realm" >/dev/null 2>&1
# Godot titles the page from the shared project name ("CEFL Town v2"). The rest of the page shell is the preset's html/head_include.
HTML=../../public/materials/math-9/realm/math9-realm-game-v1.html
sed 's|<title>[^<]*</title>|<title>The Measure of the Realm · Mr. Bremness</title>|' "$HTML" > "$HTML.tmp"
mv "$HTML.tmp" "$HTML"
ls -la ../../public/materials/math-9/realm/
