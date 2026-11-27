# Tax Clinic's Report It? (v1: the kit's sortRush "Report It?"), as a live floor: the clinic's drop-off tray. Clients' money
# slips ride the tray and line up, each with a patience ring. Take the front slip, then file it at REPORT IT (money earned: pay,
# tips, gigs, self-employment) or NOT INCOME (gifts, lottery wins, loans, the GST credit). Right: +1. A wrong pile costs 2, and
# the slip says why. A slip left too long drops off the tray. It never changes your advice; skipping is okay, and as a help
# request it pays. Twists by p: 1 tax night (Chapter 3), 2 the last week of April, 3 an extra tray (a help request).
extends "res://games/cefl_town/sort_floor.gd"


func _init() -> void:
	id = "tray"
	name = "Report It?"
	place = "Tax Clinic · the drop-off tray"
	hour = 18
	pay = "wage"
	score_word = "Sorted"
	wrong_cost = 2
	item_icon = "🧾"
	take_label = "Take the slip"
	give_label = "File it here"
	start = Vector2i(6, 6)
	boss_at = Vector2i(11, 7)
	belt_id = "tray"
	belt_label = "The drop-off tray"
	belt_stand = Vector2i(1, 3)
	belt_tile = Vector2i(1, 2)
	queue = [Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3)]
	bins = [{"id": "yes", "label": "Report it", "stand": Vector2i(6, 4), "tile": Vector2i(6, 5)},
		{"id": "no", "label": "Not income", "stand": Vector2i(10, 4), "tile": Vector2i(10, 5)}]
	react = {"great": "You sort faster than our longest-serving volunteer. Don’t tell him.",
		"ok": "Nicely done.",
		"poor": "All income is reportable. Even the cash kind."}
	controls = ["Slips arrive in the tray. Take the front slip and read it.",
		"File it at Report it (money you earned: pay, tips, gigs, self-employment) or Not income (gifts, lottery wins, loans, the GST credit).",
		"A wrong pile costs 2 points. A slip left too long costs 1."]
	tips = {"wrong": "All income is reportable, including tips, gigs and self-employment.",
		"late": "Take the next slip as soon as you’ve filed one."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "carpet", "wall": "#e7e0d4", "exit": 6, "windows": [4, 9]},
		"props": [
			{"k": "counter", "x": 1, "y": 2, "w": 6, "id": "tray", "label": "The drop-off tray", "color": "#9a6b45", "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 6, "title": "DROP-OFF TRAY"},
			{"k": "desk", "x": 6, "y": 5, "w": 2, "id": "yes", "label": "Report it", "solid": true},
			{"k": "tag", "x": 6, "y": 5, "w": 2, "title": "REPORT IT"},
			{"k": "shelf", "x": 10, "y": 5, "w": 2, "id": "no", "label": "Not income", "solid": true},
			{"k": "tag", "x": 10, "y": 5, "w": 2, "title": "NOT INCOME"},
			{"k": "table", "x": 3, "y": 6, "solid": true}, {"k": "chair", "x": 5, "y": 6, "solid": true},
			{"k": "chair", "x": 7, "y": 6, "solid": true}, {"k": "printer", "x": 10, "y": 2, "solid": true},
			{"k": "plant", "x": 11, "y": 3, "solid": true}]}
	build_stations()


func twists() -> Array:
	return [
		{"name": "Tax night", "line": "Clients drop their money slips in the tray. Does each one go on the return?", "len": 90.0},
		{"name": "The last week of April", "line": "The tray is filling up fast.", "len": 90.0, "rate": 1.15},
		{"name": "An extra tray", "line": "More slips came in.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	st.G = load("res://games/taxclinic/game.gd")
	super.setup(st)


func items(st: Dictionary) -> Array:
	return st.G.report_cfg(int(st.seed), false).items
