# Starts the game (the Realm web export starts Realm with no game=, from its "realm" feature tag). game=demo (command line `-- game=demo`, or ?game=demo on the web) runs the café demo;
# game=payday runs Payday (CEFL 7 Income and Tax); game=careerday runs Career Day (CEFL 7 Labour Market); otherwise CEFL Town. To make a new game, write games/<name>/game.gd and add it here.
extends Node

const GAMES := {"town": "res://games/cefl_town/game.gd", "demo": "res://games/demo_cafe/game.gd", "payday": "res://games/payday/game.gd", "realm": "res://games/realm/game.gd", "lab": "res://games/lab/game.gd", "careerday": "res://games/careerday/game.gd", "tworoads": "res://games/tworoads/game.gd", "gardencrew": "res://games/gardencrew/game.gd", "jobshowdown": "res://games/jobshowdown/game.gd", "growit": "res://games/growit/game.gd", "futureproof": "res://games/futureproof/game.gd", "coursemap": "res://games/coursemap/game.gd", "opendoors": "res://games/opendoors/game.gd", "taxclinic": "res://games/taxclinic/game.gd", "debtdetective": "res://games/debtdetective/game.gd", "gethired": "res://games/gethired/game.gd", "pathwaypitch": "res://games/pathwaypitch/game.gd", "pitchit": "res://games/pitchit/game.gd", "savingup": "res://games/savingup/game.gd"}


func _ready() -> void:
	var which := "realm" if OS.has_feature("realm") else "town"   # the Realm web export carries the feature tag "realm" (preset Web-Realm)
	for a in OS.get_cmdline_user_args():
		if a.begins_with("game="):
			which = a.substr(5)
	if OS.has_feature("web") and not OS.has_feature("realm"):   # the Realm export carries no other game
		var q = JavaScriptBridge.eval("new URLSearchParams(location.search).get('game') || ''")
		if q is String and q != "":
			which = q
	Town.start(load(GAMES.get(which, GAMES.town)).new())
