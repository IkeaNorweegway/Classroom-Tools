# Payday's live shifts: bots play every job, every shift twist (paycheques 1–8), Gentle and Real.
# Passes when a careful bot reaches great at least 90% of the time on every twist, and an idle or random-tapping bot never
# reaches ok, and a steady bot gets poor at most a quarter of the time. A steady bot (careful, 60% slower: a real student) should mostly reach great or ok, and a sloppy bot (slower,
# about one move in five at random) lands in the middle; both are reported so the middle of the scale can be read.
# A job in task-count mode (J.make(...).goal > 0: no clock, the shift ends after its tasks) is graded on accuracy instead:
# the careful bot must reach great 90% of the time, the steady bot great or ok 90% of the time (speed must not matter),
# idle must never reach ok; a random tapper (played on every seed) must never reach great, reach ok on at most 1 shift in 10
# (a 12-task shift can be lucky) and average under 50% right; neither careful nor steady may lose anyone; careful finishes its tasks.
#   godot --headless --path godot/story-engine -s res://tests/test_jobs.gd -- [job=grocer] [n=40] [v=1]
# The CEFL missions' own floors (games/<mission>/*.gd on the same job base) are in MISSION_JOBS: job=shadow runs one,
# job=missions runs them all; each is tested on every twist it has.
extends SceneTree

const JOBS := ["grocer", "busser", "sports", "warehouse", "bikeshop", "phones", "office", "apprentice", "furniture"]
const MISSION_JOBS := {"shadow": "res://games/careerday/shadow.gd", "fair": "res://games/tworoads/fair.gd", "sweep": "res://games/gardencrew/sweep.gd", "shopper": "res://games/savingup/shopper.gd", "blitz": "res://games/jobshowdown/blitz.gd", "sprint": "res://games/growit/sprint.gd", "quiz": "res://games/coursemap/quiz.gd", "flip": "res://games/opendoors/flip.gd", "sorter": "res://games/futureproof/sorter.gd", "tray": "res://games/taxclinic/tray.gd", "scoreit": "res://games/debtdetective/scoreit.gd", "payfor": "res://games/pathwaypitch/payfor.gd", "resume": "res://games/gethired/resume.gd", "stall": "res://games/pitchit/stall.gd"}


func _init() -> void:
	var args := {}
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=", true, 1)
		args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	var only: String = args.get("job", "")
	var n := int(args.get("n", "40"))
	var fails := 0
	var all: Array = JOBS + MISSION_JOBS.keys()
	for jk in all:
		if only != "" and jk != only and not (only == "missions" and MISSION_JOBS.has(jk)):
			continue
		var path: String = MISSION_JOBS.get(jk, "res://games/payday/jobs/%s.gd" % jk)
		if not ResourceLoader.exists(path):
			print("%-10s (not built yet)" % jk)
			continue
		var J = load(path).new()
		var lay := _layout(J)
		if lay != "":
			print("%-10s LAYOUT %s" % [jk, lay])
			fails += 1
		for real in [false, true]:
			var line := "%-10s %-6s" % [jk, "real" if real else "gentle"]
			for p in range(1, J.twists().size() + 1):
				var c := {"great": 0, "ok": 0, "poor": 0}
				var sl := {"great": 0, "ok": 0, "poor": 0}
				var sd := {"great": 0, "ok": 0, "poor": 0}
				var worst_other := "poor"
				var task_mode: bool = int(J.make(1000, real, p).goal) > 0
				var lost_bots := 0
				var undone := 0
				var rand_tier := {"great": 0, "ok": 0, "poor": 0}
				var rand_q := 0.0
				var q := 0.0
				var cv := 0.0
				for s in n:
					var st: Dictionary = J.play(1000 + s, real, p, "careful")
					c[J.tier(st)] += 1
					q += J.quality(st)
					cv += J.coverage(st)
					if task_mode:
						if int(st.lost) != 0:
							lost_bots += 1
						if J.done(st) != int(st.goal):
							undone += 1
					var st2: Dictionary = J.play(2000 + s, real, p, "sloppy")
					sl[J.tier(st2)] += 1
					var st3: Dictionary = J.play(4000 + s, real, p, "steady")
					sd[J.tier(st3)] += 1
					if task_mode and int(st3.lost) != 0:
						lost_bots += 1
					if task_mode:   # every seed: a lucky short shift is judged as a rate, not as one shift
						var ti: String = J.tier(J.play(3000 + s, real, p, "idle")) if s < maxi(6, n / 4) else "poor"
						if ti != "poor":
							worst_other = ti + "(idle)"
						var rs: Dictionary = J.play(3000 + s, real, p, "random")
						rand_tier[J.tier(rs)] += 1
						rand_q += J.quality(rs)
					elif s < maxi(6, n / 4):
						for k in ["idle", "random"]:
							var t: String = J.tier(J.play(3000 + s, real, p, k))
							if t != "poor":
								worst_other = t + "(" + k + ")"
				var ok: bool
				if task_mode:
					ok = c.great >= ceili(n * 0.9) and (sd.great + sd.ok) >= ceili(n * 0.9) and worst_other == "poor" and lost_bots == 0 and undone == 0 \
						and rand_tier.great == 0 and rand_tier.ok <= floori(n * 0.1) and rand_q / float(n) < 0.5
				else:
					ok = c.great >= ceili(n * 0.9) and worst_other == "poor" and sd.poor <= floori(n * 0.25)
				if not ok:
					fails += 1
				line += "  p%d %s%3d%%" % [p, " " if ok else "!", roundi(100.0 * c.great / n)]
				if args.has("v"):
					print("   %s p%d careful g/o/p %d/%d/%d q=%.2f cov=%.2f · steady %d/%d/%d · sloppy %d/%d/%d · others %s%s" % [jk, p, c.great, c.ok, c.poor, q / n, cv / n, sd.great, sd.ok, sd.poor, sl.great, sl.ok, sl.poor, worst_other, "" if ok else " FAIL lost=%d undone=%d" % [lost_bots, undone]])
			print(line)
	if only == "" or only == "missions" or only == "gamekit":
		fails += _check_games(mini(n, 20), args.has("v"))
	print("JOBS-RESULT fails=%d" % fails)
	quit(1 if fails else 0)


## The mission floors that are panels rather than live shifts (Kit's one-minute games): their MODEL blocks, played by bots
## at the exact cfg the missions use. A careful bot must reach great, and an idle or random-tapping bot must stay poor.
func _check_games(n: int, verbose: bool) -> int:
	var G = load("res://games/cefl_town/panelgames/g8lab.gd")
	var fp = load("res://games/futureproof/game.gd").new()
	var cm = load("res://games/coursemap/game.gd").new()
	var od = load("res://games/opendoors/game.gd").new()
	var cases := [
		["sortRush", fp._floor_cfg(false, 1234, {})],
		["quickPick", cm._quiz_cfg(false, 1234, {})],
		["quickPick", od._flip_cfg(false, 1234, {})]]
	var fails := 0
	for c in cases:
		var kind: String = str(c[0])
		var cfg: Dictionary = c[1]
		for real in [false, true]:
			var cg := {"great": 0, "ok": 0, "poor": 0}
			var sd := {"great": 0, "ok": 0, "poor": 0}
			var sl := {"great": 0, "ok": 0, "poor": 0}
			var bad_other := ""
			for s in n:
				cg[_game_tier(G, kind, cfg, 1000 + s, real, "careful")] += 1
				sd[_game_tier(G, kind, cfg, 3000 + s, real, "steady")] += 1
				sl[_game_tier(G, kind, cfg, 2000 + s, real, "sloppy")] += 1
				for k in ["idle", "random"]:
					var t: String = _game_tier(G, kind, cfg, 4000 + s, real, k)
					if t != "poor" and bad_other == "":
						bad_other = t + "(" + k + ")"
			var ok: bool = cg.great >= ceili(n * 0.9) and bad_other == "" and sd.poor <= floori(n * 0.25)
			if not ok:
				fails += 1
			if verbose or not ok:
				print("   %s %-6s careful %d/%d/%d · steady %d/%d/%d · sloppy %d/%d/%d · others %s %s" % [
					kind, "real" if real else "gentle", cg.great, cg.ok, cg.poor, sd.great, sd.ok, sd.poor, sl.great, sl.ok, sl.poor, bad_other, "" if ok else "FAIL"])
	return fails


func _game_tier(G, kind: String, cfg: Dictionary, seed: int, real: bool, bot: String) -> String:
	var st: Dictionary
	if kind == "sortRush":
		st = G._sort_make(cfg, seed, real)
	else:
		st = G._pick_make(cfg, seed, real)
	var think := float(cfg.get("think", 1400))
	var pace := 1.0
	var err := 0.0
	if bot == "steady":
		pace = 1.6
	elif bot == "sloppy":
		pace = 1.7
		err = 0.15
	var rng := RandomNumberGenerator.new()
	rng.seed = seed * 7 + 11
	var dt := 50.0
	var el := 0.0
	var wait := 0.0
	while el < 60000.0:
		if kind == "sortRush":
			G._sort_update(st, cfg, dt)
		else:
			G._pick_update(st, cfg, dt)
		el += dt
		wait -= dt
		if wait > 0.0 or bot == "idle":
			continue
		var acted := false
		if kind == "sortRush":
			if st.cur != null:
				var b := str(st.cur.bin)
				if bot == "random" or (err > 0.0 and rng.randf() < err):
					b = str(cfg.bins[rng.randi_range(0, (cfg.bins as Array).size() - 1)].id)
				G._sort_act(st, cfg, b)
				acted = true
		elif st.cur != null:
			var a := int(st.cur.ans)
			if bot == "random" or (err > 0.0 and rng.randf() < err):
				a = rng.randi_range(0, (st.cur.opts as Array).size() - 1)
			G._pick_act(st, cfg, a)
			acted = true
		if acted:
			wait = think * pace
	return G._tier(st, cfg)


## The work floor: every station's standing tile is open, next to the station, and reachable from the start.
func _layout(J) -> String:
	var MapData = load("res://engine/world/map_data.gd")
	var m = MapData.new("shift_" + J.id, J.room_map)
	var seen := {J.start: true}
	var q: Array = [J.start]
	if m.blocked(J.start.x, J.start.y):
		return "start tile is blocked"
	if m.blocked(J.boss_at.x, J.boss_at.y):
		return "boss stands on a blocked tile"
	while q.size():
		var t: Vector2i = q.pop_front()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var n: Vector2i = t + d
			if not seen.has(n) and not m.blocked(n.x, n.y) and n != J.boss_at:
				seen[n] = true
				q.append(n)
	for sid in J.stations:
		var st: Dictionary = J.stations[sid]
		var sd: Vector2i = st.stand
		if not seen.has(sd):
			return "%s: standing tile %s can't be reached" % [sid, sd]
		var th = m.things.get(sid)
		if th == null:
			return "%s: no thing with that id on the map" % sid
		var near := false
		for y in range(int(th.y), int(th.y) + int(th.h)):
			for x in range(int(th.x), int(th.x) + int(th.w)):
				if absi(x - sd.x) + absi(y - sd.y) <= 1:
					near = true
		if not near:
			return "%s: standing tile %s is not next to it" % [sid, sd]
	return ""
