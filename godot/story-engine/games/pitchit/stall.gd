# Pitch It's Stall Rush (v1: the kit's quickPick making change), as a live quiz floor: the Saturday Market in Town Square.
# Customers bring questions about a total or the change; walk to a station and press the right amount. Right: +1. Wrong: the
# answer (a point lost). Left too long: the customer is missed. There is arithmetic in each question, so they wait longer than
# the other quizzes. It never changes your plan; skipping is okay, and as a help request it pays. Twists by p: 1 Market Day 1,
# 2 Market Day 2, 3 an extra market hour (a help request).
extends "res://games/cefl_town/quiz_floor.gd"


func _init() -> void:
	id = "stall"
	name = "Stall Rush"
	place = "Town Square · the Saturday Market"
	hour = 10
	pay = "wage"
	start = Vector2i(6, 6)
	boss_at = Vector2i(11, 6)
	ask = "Tap the right amount. Cash rounds to the nearest 5 cents."
	score_word = "Customers served"
	patience = [24.0, 18.0]
	react = {"great": "A fast stall sells more. Great hour!", "ok": "Good selling.", "poor": "Count the change back. It gets faster."}
	tips = {"wrong": "Total = how many × the price. Change = what they paid − the total.", "late": "Serve the customer who has waited longest."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "concrete", "wall": "#dcd8cf", "exit": 6, "windows": [6, 9]},
		"props": [
			{"k": "counter", "x": 1, "y": 2, "w": 3, "id": "stall", "label": "Your stall", "color": "#4caf7a", "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 3, "title": "YOUR STALL"},
			{"k": "counter", "x": 5, "y": 2, "w": 2, "id": "cashbox", "label": "Cash box", "color": "#9a6b45", "solid": true},
			{"k": "table", "x": 9, "y": 2, "w": 2, "id": "plants", "label": "Plant table", "solid": true},
			{"k": "shelf", "x": 1, "y": 5, "w": 2, "id": "buttons", "label": "Button display", "solid": true},
			{"k": "bench", "x": 5, "y": 5, "id": "tune", "label": "Tune-up stand", "solid": true},
			{"k": "board", "x": 9, "y": 5, "w": 2, "id": "prices", "label": "Price board", "solid": true},
			{"k": "tag", "x": 9, "y": 5, "w": 2, "title": "PRICES"},
			{"k": "crate", "x": 3, "y": 7, "solid": true}, {"k": "cone", "x": 4, "y": 4},
			{"k": "plant", "x": 11, "y": 3, "solid": true}, {"k": "plant", "x": 11, "y": 7, "solid": true}]}
	stations = {"stall": {"stand": Vector2i(1, 3), "tile": Vector2i(1, 2)},
		"cashbox": {"stand": Vector2i(5, 3), "tile": Vector2i(5, 2)},
		"plants": {"stand": Vector2i(9, 3), "tile": Vector2i(9, 2)},
		"buttons": {"stand": Vector2i(1, 4), "tile": Vector2i(1, 5)},
		"tune": {"stand": Vector2i(5, 6), "tile": Vector2i(5, 5)},
		"prices": {"stand": Vector2i(9, 6), "tile": Vector2i(9, 5)}}


func twists() -> Array:
	return [
		{"name": "Market Day 1", "line": "Customers line up at your stall. Work out each total or the change.", "len": 90.0},
		{"name": "Market Day 2", "line": "A sunny Saturday. A longer line.", "len": 90.0, "rate": 1.15},
		{"name": "An extra market hour", "line": "The market is still busy.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	super.setup(st)
	st.G = load("res://games/pitchit/game.gd")
	st.qr = st.G.rng(int(st.seed))


func question(st: Dictionary) -> Dictionary:
	return st.G._make_change(st.qr)
