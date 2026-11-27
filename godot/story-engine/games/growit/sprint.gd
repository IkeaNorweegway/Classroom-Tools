# Grow It's Interest Sprint, as a live quiz floor: the bank's front counter. Questions about simple and compound
# interest, costs, and saving or investing pop up at the stations; walk to one and press the right answer.
# Right: +1. Wrong: the answer and why (a point lost). Left too long: the question is missed.
# It never changes your goals. Skipping is okay, and as a help request it pays.
# Twists by p: 1 a quiet afternoon (Chapter 2), 2 Money Fair week (Chapter 3), 3 an extra Interest Sprint (a help request).
extends "res://games/cefl_town/quiz_floor.gd"


func _init() -> void:
	id = "sprint"
	name = "Interest Sprint"
	place = "Bank · the front counter"
	hour = 15
	start = Vector2i(6, 6)
	boss_at = Vector2i(11, 7)
	ask = "Tap the right answer. Round numbers only."
	score_word = "Right"
	th = {"gentle": [0.86, 0.75, 0.6, 0.45], "real": [0.86, 0.72, 0.6, 0.45]}
	react = {"great": "I’d tell you a joke about compound interest, but it builds slowly. Great sprint!", "ok": "Nice work!", "poor": "Change the percent to a decimal first. It helps."}
	tips = {"wrong": "Change the percent to a decimal first. It helps.", "late": "Go to the smallest ring first."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "tile", "wall": "#e4ead9", "exit": 6, "windows": [4, 8]},
		"props": [
			{"k": "counter", "x": 1, "y": 2, "w": 3, "id": "teller1", "label": "Teller 1", "color": "#b07a3a", "solid": true},
			{"k": "counter", "x": 5, "y": 2, "w": 3, "id": "teller2", "label": "Teller 2", "color": "#b07a3a", "solid": true},
			{"k": "board", "x": 9, "y": 2, "w": 2, "id": "rates", "label": "Rates board", "solid": true},
			{"k": "vending", "x": 11, "y": 5, "id": "atm", "label": "ATM", "solid": true},
			{"k": "shelf", "x": 1, "y": 5, "w": 2, "id": "shelf", "label": "Brochure rack", "color": "#7a5a3a", "solid": true},
			{"k": "desk", "x": 5, "y": 5, "w": 2, "id": "desk", "label": "Advice desk", "solid": true},
			{"k": "plant", "x": 9, "y": 7, "solid": true}, {"k": "plant", "x": 10, "y": 7, "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 3, "title": "TELLERS"}, {"k": "tag", "x": 9, "y": 2, "w": 2, "title": "RATES"},
			{"k": "tag", "x": 11, "y": 5, "title": "ATM"}, {"k": "tag", "x": 5, "y": 5, "w": 2, "title": "ADVICE"},
			{"k": "rug", "x": 6, "y": 6}]}
	stations = {"teller1": {"stand": Vector2i(2, 3), "tile": Vector2i(1, 2)},
		"teller2": {"stand": Vector2i(6, 3), "tile": Vector2i(5, 2)}, "rates": {"stand": Vector2i(9, 3), "tile": Vector2i(9, 2)},
		"atm": {"stand": Vector2i(11, 6), "tile": Vector2i(11, 5)}, "shelf": {"stand": Vector2i(3, 5), "tile": Vector2i(1, 5)},
		"desk": {"stand": Vector2i(5, 6), "tile": Vector2i(5, 5)}}


func twists() -> Array:
	return [
		{"name": "A quiet afternoon", "line": "Customers have questions about interest. Sam is busy: help out.", "len": 90.0},
		{"name": "Money Fair week", "line": "Everyone is asking about saving and investing.", "len": 90.0, "rate": 1.15},
		{"name": "An extra Interest Sprint", "line": "Quiz break!", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	super.setup(st)
	st.G = load("res://games/growit/game.gd")
	st.qr = st.G.GameKit.gkRng(int(st.seed))
	st.G.GameKit.gkRnd(st.qr)


func question(st: Dictionary) -> Dictionary:
	return st.G._sprint_make(st.qr)
