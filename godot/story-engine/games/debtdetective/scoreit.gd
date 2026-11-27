# Debt Detective's Score It (v1: the kit's sortRush "Score It"), as a live floor: the Community Centre's money clinic. Habit
# cards ride the counter and line up, each with a patience ring. Take the front card, then put it under HELPS (on-time payments,
# low balances, a long steady history) or HURTS (late payments, maxed-out cards, lots of new applications). Right: +1. A wrong
# board costs 2, and the card says why. A card left too long drops off. It never changes your plan; skipping is okay, and as a
# help request it pays. Twists by p: 1 credit check night (Chapter 3), 2 a full room, 3 an extra round (a help request).
extends "res://games/cefl_town/sort_floor.gd"


func _init() -> void:
	id = "scoreit"
	name = "Score It"
	place = "Community Centre · the money clinic"
	hour = 17
	pay = "wage"
	score_word = "Sorted"
	wrong_cost = 2
	item_icon = "💳"
	take_label = "Take the card"
	give_label = "Put it here"
	start = Vector2i(6, 6)
	boss_at = Vector2i(11, 7)
	belt_id = "habits"
	belt_label = "The habit cards"
	belt_stand = Vector2i(1, 3)
	belt_tile = Vector2i(1, 2)
	queue = [Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3)]
	bins = [{"id": "help", "label": "Helps a score", "stand": Vector2i(9, 3), "tile": Vector2i(8, 2)},
		{"id": "hurt", "label": "Hurts a score", "stand": Vector2i(9, 4), "tile": Vector2i(8, 5)}]
	react = {"great": "Faster than my credit report loads. Impressive.",
		"ok": "Nicely done.",
		"poor": "Paying on time and keeping balances low matter most."}
	controls = ["Habit cards arrive on the counter. Take the front card and read it.",
		"Put it under Helps a score (on-time payments, low balances, a long steady history) or Hurts a score (late payments, maxed-out cards, lots of new applications).",
		"A wrong board costs 2 points. A card left too long costs 1."]
	tips = {"wrong": "Lenders like on-time payments, low balances and a long, steady history.",
		"late": "Take the next card as soon as you’ve placed one."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "wood", "wall": "#e6ddc9", "exit": 6, "windows": [4, 8]},
		"props": [
			{"k": "counter", "x": 1, "y": 2, "w": 5, "id": "habits", "label": "The habit cards", "color": "#9a6b45", "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 5, "title": "HABITS"},
			{"k": "board", "x": 8, "y": 2, "w": 2, "id": "help", "label": "Helps a score", "solid": true},
			{"k": "tag", "x": 8, "y": 2, "w": 2, "title": "HELPS"},
			{"k": "board", "x": 8, "y": 5, "w": 2, "id": "hurt", "label": "Hurts a score", "solid": true},
			{"k": "tag", "x": 8, "y": 5, "w": 2, "title": "HURTS"},
			{"k": "table", "x": 3, "y": 6, "solid": true}, {"k": "chair", "x": 2, "y": 6, "solid": true},
			{"k": "chair", "x": 4, "y": 6, "solid": true}, {"k": "bench", "x": 11, "y": 4, "solid": true},
			{"k": "plant", "x": 1, "y": 7, "solid": true}, {"k": "rug", "x": 2, "y": 4, "w": 2, "h": 2}]}
	build_stations()


func twists() -> Array:
	return [
		{"name": "Credit check night", "line": "People bring their habits to Ms. Delgado’s table. Does each one help a credit score or hurt it?", "len": 90.0},
		{"name": "A full room", "line": "Word got out. More people came.", "len": 90.0, "rate": 1.15},
		{"name": "An extra round", "line": "More habit cards came in.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	st.G = load("res://games/debtdetective/game.gd")
	super.setup(st)


func items(st: Dictionary) -> Array:
	return st.G.score_cfg(int(st.seed), false).items
