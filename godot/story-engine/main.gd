# Starts the game. game=demo (command line `-- game=demo`, or ?game=demo on the web) runs the café demo;
# game=payday runs Payday (CEFL 7 Income and Tax); game=careerday runs Career Day (CEFL 7 Labour Market); game=tax8 runs
# Job Offer Showdown (CEFL 8 Income and Tax); game=money8 runs Grow It (CEFL 8 Money, Interest, and Credit); otherwise CEFL Town. To make a new game, write games/<name>/game.gd and add it here.
extends Node

const GAMES := {"town": "res://games/cefl_town/game.gd", "demo": "res://games/demo_cafe/game.gd", "payday": "res://games/payday/game.gd", "careerday": "res://games/careerday/game.gd", "two-roads": "res://games/two_roads/game.gd", "garden-crew": "res://games/garden_crew/game.gd", "futureproof": "res://games/futureproof/game.gd", "coursemap": "res://games/coursemap/game.gd", "opendoors": "res://games/opendoors/game.gd", "tax8": "res://games/tax8/game.gd", "money8": "res://games/money8/game.gd", "taxclinic": "res://games/taxclinic/game.gd", "debtdetective": "res://games/debtdetective/game.gd", "9-labour-market": "res://games/cefl_town/missions/labour_market.gd", "9-post-secondary": "res://games/cefl_town/missions/post_secondary.gd", "9-experiences": "res://games/cefl_town/missions/experiences.gd", "realm": "res://games/realm/game.gd"}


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
