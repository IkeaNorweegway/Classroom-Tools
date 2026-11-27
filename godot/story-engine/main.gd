# Starts the game. game=demo (command line `-- game=demo`, or ?game=demo on the web) runs the café demo;
# game=payday runs Payday (CEFL 7 Income and Tax); game=careerday runs Career Day (CEFL 7 Labour Market); otherwise CEFL Town. To make a new game, write games/<name>/game.gd and add it here.
extends Node

const GAMES := {"town": "res://games/cefl_town/game.gd", "demo": "res://games/demo_cafe/game.gd", "payday": "res://games/payday/game.gd", "careerday": "res://games/careerday/game.gd", "tworoads": "res://games/tworoads/game.gd", "gardencrew": "res://games/gardencrew/game.gd", "jobshowdown": "res://games/jobshowdown/game.gd", "growit": "res://games/growit/game.gd", "futureproof": "res://games/futureproof/game.gd", "coursemap": "res://games/coursemap/game.gd", "opendoors": "res://games/opendoors/game.gd", "taxclinic": "res://games/taxclinic/game.gd", "debtdetective": "res://games/debtdetective/game.gd", "realm": "res://games/realm/game.gd", "gethired": "res://games/gethired/game.gd", "pathwaypitch": "res://games/pathwaypitch/game.gd", "pitchit": "res://games/pitchit/game.gd", "savingup": "res://games/savingup/game.gd"}


func _ready() -> void:
	var which := "town"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("game="):
			which = a.substr(5)
	if OS.has_feature("web"):
		var q = JavaScriptBridge.eval("new URLSearchParams(location.search).get('game') || ''")
		if q is String and q != "":
			which = q
	Town.start(load(GAMES.get(which, GAMES.town)).new())
