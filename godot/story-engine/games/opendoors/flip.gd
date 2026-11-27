# Open Doors' Mindset Flip, as a live quiz floor: the Community Centre's Career Corner. A fixed thought pops
# up at a poster wall or station; walk to it and press the growth thought that flips it.
# Right: +1. Wrong: the answer and why (a point lost). Left too long: the question is missed.
# It never changes your campaign. Skipping is okay, and as a help request it pays.
# Twists by p: 1 poster day (Chapter 3), 2 family night, 3 an extra Mindset Flip (a help request).
extends "res://games/cefl_town/quiz_floor.gd"


func _init() -> void:
	id = "flip"
	name = "Mindset Flip"
	place = "Community Centre · the Career Corner"
	hour = 16
	start = Vector2i(6, 5)
	boss_at = Vector2i(9, 7)
	ask = "Tap the growth thought that flips it."
	score_word = "Flipped"
	th = {"gentle": [0.86, 0.75, 0.6, 0.45], "real": [0.86, 0.72, 0.6, 0.45]}
	react = {"great": "Every thought flipped. A growth mindset is a skill too.", "ok": "Nice flipping.", "poor": "Fixed thoughts are sneaky. They sound true."}
	tips = {"wrong": "A growth thought says the skill can grow with practice.", "late": "Go to the smallest ring first."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "wood", "wall": "#e6ddc9", "exit": 6, "windows": [4, 8]},
		"props": [
			{"k": "board", "x": 1, "y": 2, "w": 2, "id": "poster1", "label": "Poster wall 1", "solid": true},
			{"k": "board", "x": 4, "y": 2, "w": 2, "id": "poster2", "label": "Poster wall 2", "solid": true},
			{"k": "board", "x": 7, "y": 2, "w": 2, "id": "poster3", "label": "Poster wall 3", "solid": true},
			{"k": "counter", "x": 10, "y": 2, "w": 2, "id": "signup", "label": "Sign-up desk", "color": "#8a63c8", "solid": true},
			{"k": "table", "x": 3, "y": 5, "id": "table", "label": "Craft table", "solid": true},
			{"k": "bench", "x": 7, "y": 5, "w": 2, "id": "bench", "label": "Bench", "solid": true},
			{"k": "plant", "x": 1, "y": 7, "solid": true}, {"k": "plant", "x": 11, "y": 7, "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 2, "title": "POSTERS"}, {"k": "tag", "x": 4, "y": 2, "w": 2, "title": "POSTERS"},
			{"k": "tag", "x": 7, "y": 2, "w": 2, "title": "POSTERS"}, {"k": "tag", "x": 10, "y": 2, "w": 2, "title": "SIGN UP"},
			{"k": "rug", "x": 5, "y": 6}]}
	stations = {"poster1": {"stand": Vector2i(1, 3), "tile": Vector2i(1, 2)},
		"poster2": {"stand": Vector2i(4, 3), "tile": Vector2i(4, 2)}, "poster3": {"stand": Vector2i(7, 3), "tile": Vector2i(7, 2)},
		"signup": {"stand": Vector2i(10, 3), "tile": Vector2i(10, 2)}, "table": {"stand": Vector2i(3, 6), "tile": Vector2i(3, 5)},
		"bench": {"stand": Vector2i(7, 6), "tile": Vector2i(7, 5)}}


func twists() -> Array:
	return [
		{"name": "Poster day", "line": "Visitors read the posters and say what they think. Flip each fixed thought.", "len": 90.0},
		{"name": "Family night", "line": "More visitors, more thoughts to flip.", "len": 90.0, "rate": 1.15},
		{"name": "An extra Mindset Flip", "line": "Help flip some thoughts.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	super.setup(st)
	st.G = load("res://games/opendoors/game.gd")


func question(st: Dictionary) -> Dictionary:
	return st.G._flip_make(func(): return rnd(st), st.real)
