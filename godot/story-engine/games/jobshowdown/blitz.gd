# Job Offer Showdown's Bracket Blitz, as a live quiz floor: the Tax Forum's help tables. Questions about tax
# brackets, tax systems and total compensation pop up at the tables; walk to one and press the right answer.
# Right: +1. Wrong: the answer and why (a point lost). Left too long: the question is missed.
# It never changes Sam's decision. Skipping is okay, and as a help request it pays.
# Twists by p: 1 the Tax Forum (Chapter 3), 2 a packed forum, 3 an extra Bracket Blitz (a help request).
extends "res://games/cefl_town/quiz_floor.gd"


func _init() -> void:
	id = "blitz"
	name = "Bracket Blitz"
	place = "Town Hall · the Tax Forum help tables"
	hour = 18
	start = Vector2i(6, 6)
	boss_at = Vector2i(11, 7)
	ask = "Tap the right answer. Round numbers only."
	score_word = "Right"
	th = {"gentle": [0.86, 0.75, 0.6, 0.45], "real": [0.86, 0.72, 0.6, 0.45]}
	react = {"great": "Big play! You’d make a great tax volunteer.", "ok": "Nice round!", "poor": "Brackets trip up adults too. Practise the slices."}
	tips = {"wrong": "Only the part above each line is taxed at the higher rate.", "late": "Go to the smallest ring first."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "carpet", "wall": "#e7dcc8", "exit": 6, "windows": [3, 9]},
		"props": [
			{"k": "counter", "x": 1, "y": 2, "w": 3, "id": "info", "label": "Info desk", "color": "#4c6fa8", "solid": true},
			{"k": "table", "x": 5, "y": 2, "id": "help1", "label": "Help table 1", "solid": true},
			{"k": "table", "x": 8, "y": 2, "id": "help2", "label": "Help table 2", "solid": true},
			{"k": "board", "x": 10, "y": 2, "w": 2, "id": "board", "label": "Bracket chart", "solid": true},
			{"k": "shelf", "x": 1, "y": 5, "w": 2, "id": "shelf", "label": "Brochure rack", "color": "#7a5a3a", "solid": true},
			{"k": "phone", "x": 11, "y": 5, "id": "phone", "label": "Phone line", "solid": true},
			{"k": "chair", "x": 4, "y": 5, "solid": true}, {"k": "chair", "x": 7, "y": 5, "solid": true},
			{"k": "flagpole", "x": 12, "y": 3, "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 3, "title": "INFO"}, {"k": "tag", "x": 10, "y": 2, "w": 2, "title": "BRACKETS"},
			{"k": "mat", "x": 6, "y": 7}]}
	stations = {"info": {"stand": Vector2i(2, 3), "tile": Vector2i(2, 2)},
		"help1": {"stand": Vector2i(5, 3), "tile": Vector2i(5, 2)}, "help2": {"stand": Vector2i(8, 3), "tile": Vector2i(8, 2)},
		"board": {"stand": Vector2i(10, 3), "tile": Vector2i(10, 2)}, "shelf": {"stand": Vector2i(3, 5), "tile": Vector2i(1, 5)},
		"phone": {"stand": Vector2i(11, 6), "tile": Vector2i(11, 5)}}


func twists() -> Array:
	return [
		{"name": "The Tax Forum", "line": "Half the town uses TaxZapper. Answer their bracket questions.", "len": 90.0},
		{"name": "A packed forum", "line": "Word got out. More people came.", "len": 90.0, "rate": 1.15},
		{"name": "An extra Bracket Blitz", "line": "Break time! Quiz yourself on brackets.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	super.setup(st)
	st.G = load("res://games/jobshowdown/game.gd")
	st.qr = st.G.GameKit.gkRng(int(st.seed))
	st.G.GameKit.gkRnd(st.qr)


func question(st: Dictionary) -> Dictionary:
	return st.G._blitz_make(st.qr)
