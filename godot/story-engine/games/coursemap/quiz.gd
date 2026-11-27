# Course Map's Prereq Quiz, as a live quiz floor: the school counselling office. Questions about high school
# courses, programs and paying for school pop up at the stations; walk to one and press the right answer.
# Right: +1. Wrong: the answer and why (a point lost). Left too long: the question is missed.
# It never changes your course plan. Skipping is okay, and as a help request it pays.
# Twists by p: 1 course selection week (Chapter 2), 2 the last days to choose (Chapter 3), 3 an extra Prereq Quiz (a help request).
extends "res://games/cefl_town/quiz_floor.gd"


func _init() -> void:
	id = "quiz"
	name = "Prereq Quiz"
	place = "School · the counselling office"
	hour = 11
	start = Vector2i(6, 6)
	boss_at = Vector2i(9, 7)
	ask = "Tap the right answer."
	score_word = "Right"
	th = {"gentle": [0.86, 0.75, 0.6, 0.45], "real": [0.86, 0.72, 0.6, 0.45]}
	react = {"great": "Ms. Haddad is impressed. You know your prereqs!", "ok": "Good round.", "poor": "Lots to remember. That’s why people plan early."}
	tips = {"wrong": "A 30 needs its 20, and the -1 stream keeps the most doors open.", "late": "Go to the smallest ring first."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "carpet", "wall": "#e8e4d8", "exit": 6, "windows": [3, 9]},
		"props": [
			{"k": "desk", "x": 1, "y": 2, "w": 3, "id": "desk", "label": "Ms. Haddad’s desk", "solid": true},
			{"k": "shelf", "x": 5, "y": 2, "w": 2, "id": "shelf", "label": "Course guide shelf", "color": "#7a5a3a", "solid": true},
			{"k": "board", "x": 8, "y": 2, "w": 2, "id": "program", "label": "Program board", "solid": true},
			{"k": "board", "x": 10, "y": 5, "w": 2, "id": "scholarship", "label": "Scholarship board", "solid": true},
			{"k": "table", "x": 5, "y": 5, "id": "table", "label": "Planning table", "solid": true},
			{"k": "printer", "x": 1, "y": 6, "id": "printer", "label": "Printer", "solid": true},
			{"k": "chair", "x": 4, "y": 5, "solid": true}, {"k": "chair", "x": 7, "y": 5, "solid": true},
			{"k": "chair", "x": 3, "y": 6, "solid": true}, {"k": "plant", "x": 11, "y": 7, "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 3, "title": "COUNSELLOR"}, {"k": "tag", "x": 8, "y": 2, "w": 2, "title": "PROGRAMS"},
			{"k": "tag", "x": 10, "y": 5, "w": 2, "title": "SCHOLARSHIPS"}, {"k": "mat", "x": 6, "y": 7}]}
	stations = {"desk": {"stand": Vector2i(2, 3), "tile": Vector2i(1, 2)},
		"shelf": {"stand": Vector2i(6, 3), "tile": Vector2i(5, 2)}, "program": {"stand": Vector2i(8, 3), "tile": Vector2i(8, 2)},
		"scholarship": {"stand": Vector2i(10, 6), "tile": Vector2i(10, 5)}, "table": {"stand": Vector2i(5, 6), "tile": Vector2i(5, 5)},
		"printer": {"stand": Vector2i(2, 6), "tile": Vector2i(1, 6)}}


func twists() -> Array:
	return [
		{"name": "Course selection week", "line": "Students drop in with questions about courses and programs.", "len": 90.0},
		{"name": "The last days to choose", "line": "Forms are due Friday. The office is busy.", "len": 90.0, "rate": 1.15},
		{"name": "An extra Prereq Quiz", "line": "Ms. Haddad left her quiz cards here.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	super.setup(st)
	st.G = load("res://games/coursemap/game.gd")


func question(st: Dictionary) -> Dictionary:
	return st.G._quiz_make(func(): return rnd(st), st.real)
