# Pathway Pitch's Pay for School (v1: the kit's sortRush "Pay for School"), as a live floor: the School's counselling office.
# Cards ride the counter and line up, each with a patience ring. Take the front card, then place it under PAID BACK (loans and
# credit), NOT PAID BACK (grants, scholarships, bursaries, gifts) or EARNED (pay from work while you learn). Right: +1. A wrong
# place costs 1 (v1's rule), and the card says why. A card left too long drops off. It never changes your pitch; skipping is
# okay, and as a help request it pays. Twists by p: 1 planning week (Chapter 2), 2 scholarship season (Chapter 3), 3 an extra
# round (a help request).
extends "res://games/cefl_town/sort_floor.gd"


func _init() -> void:
	id = "payfor"
	name = "Pay for School"
	place = "School · the counselling office"
	hour = 11
	pay = "wage"
	score_word = "Sorted"
	wrong_cost = 1
	take_label = "Take the card"
	give_label = "Put it here"
	start = Vector2i(6, 6)
	boss_at = Vector2i(11, 7)
	belt_id = "pay"
	belt_label = "The ways to pay"
	belt_stand = Vector2i(1, 3)
	belt_tile = Vector2i(1, 2)
	queue = [Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3)]
	bins = [{"id": "back", "label": "Paid back", "stand": Vector2i(7, 3), "tile": Vector2i(7, 2)},
		{"id": "free", "label": "Not paid back", "stand": Vector2i(3, 4), "tile": Vector2i(3, 5)},
		{"id": "earn", "label": "Earned while learning", "stand": Vector2i(8, 4), "tile": Vector2i(8, 5)}]
	react = {"great": "Free money first, earned money next, borrowed money last. You’ve got it.",
		"ok": "Good sorting!",
		"poor": "The question is always: do I pay it back?"}
	controls = ["Ways to pay arrive on the counter. Take the front card and read it.",
		"Place it under Paid back (loans and credit), Not paid back (grants, scholarships, bursaries, gifts) or Earned while learning (pay from work while you learn).",
		"A wrong place or a card left too long costs a point."]
	tips = {"wrong": "The question is always: do I pay it back?",
		"late": "Take the next card as soon as you’ve placed one."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "carpet", "wall": "#e7e0d4", "exit": 6, "windows": [5, 10]},
		"props": [
			{"k": "counter", "x": 1, "y": 2, "w": 4, "id": "pay", "label": "Ways to pay", "color": "#9a6b45", "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 4, "title": "WAYS TO PAY"},
			{"k": "desk", "x": 7, "y": 2, "w": 2, "id": "back", "label": "Paid back", "solid": true},
			{"k": "tag", "x": 7, "y": 2, "w": 2, "title": "PAID BACK"},
			{"k": "table", "x": 3, "y": 5, "id": "free", "label": "Not paid back", "solid": true},
			{"k": "tag", "x": 3, "y": 5, "title": "NOT PAID BACK"},
			{"k": "board", "x": 8, "y": 5, "w": 2, "id": "earn", "label": "Earned while learning", "solid": true},
			{"k": "tag", "x": 8, "y": 5, "w": 2, "title": "EARNED"},
			{"k": "shelf", "x": 1, "y": 5, "w": 2, "label": "Course guides", "solid": true},
			{"k": "chair", "x": 5, "y": 6, "solid": true}, {"k": "chair", "x": 7, "y": 6, "solid": true},
			{"k": "plant", "x": 11, "y": 3, "solid": true}]}
	build_stations()


func twists() -> Array:
	return [
		{"name": "Planning week", "line": "Students bring ways to pay for school. Is each one paid back, not paid back, or earned?", "len": 90.0},
		{"name": "Scholarship season", "line": "Applications are due. The office is busy.", "len": 90.0, "rate": 1.15},
		{"name": "An extra round", "line": "More questions about paying for school.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	st.G = load("res://games/pathwaypitch/game.gd")
	super.setup(st)


func items(st: Dictionary) -> Array:
	return st.G.pay_cfg(int(st.seed), false).items
