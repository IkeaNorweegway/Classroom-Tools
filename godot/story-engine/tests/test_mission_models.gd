# Model checks for the two Grade 9 missions (against the workbook numbers, worksheets/cefl-9/…) and Saving Up (7-MM),
# against v1's model run in Node. Money in cents.
#   godot --headless --path godot/story-engine -s res://tests/test_mission_models.gd
extends SceneTree


func _init() -> void:
	var fails := 0
	var Tax = load("res://games/taxclinic/game.gd")
	var Debt = load("res://games/debtdetective/game.gd")
	# ── Income and Tax ──
	fails += _eq("fed 24,000", Tax.fed_tax(2400000), 105672)
	fails += _eq("ab 24,000", Tax.ab_tax(2400000), 9848)
	fails += _eq("Jamie refund", Tax.refund_of(2400000, 140000), 24480)
	fails += _eq("Mo refund", Tax.refund_of(4200000, 620000), 108480)
	fails += _eq("Jas no credit", Tax.refund_of(2600000, 180000, 0), 20480)
	fails += _eq("Jas with credit", Tax.refund_of(2600000, 180000, 300000), 62480)
	fails += _eq("Priya income", Tax.priya_income(), 2200000)
	var p0 = Tax.priya_return(0)
	var p1 = Tax.priya_return(150000)
	fails += _eq("Priya tax", p0.tax, 21672)
	fails += _eq("Priya refund", p0.refund, 18578)
	fails += _eq("Priya RRSP saves", int(p0.tax) - int(p1.tax), 21000)
	fails += _eq("Priya RRSP refund", p1.refund, 39578)
	fails += _eq("RRSP limit 50k", Tax.rrsp_limit(5000000), 900000)
	fails += _eq("Kai CPP", Tax.cpp_se(1000000, false), 77350)
	fails += _eq("Tutor CPP", Tax.cpp_se(800000, false), 53550)
	# ── Money, Interest and Credit ──
	var A = Debt.plan_of(Debt.avalanche(Debt.JORDAN.debts))
	var B = Debt.plan_of(Debt.snowball(Debt.JORDAN.debts))
	var M = Debt.plan_of(null)
	fails += _eq("avalanche months", A.months, 17)
	fails += _eq("avalanche interest", A.interest, 50931)
	fails += _eq("snowball months", B.months, 17)
	fails += _eq("snowball interest", B.interest, 56643)
	fails += _eq("minimums months", M.months, 46)
	fails += _eq("minimums interest", M.interest, 171229)
	fails += _eq("Sam months", Debt.sam_min(100000).months, 185)
	fails += _eq("Sam interest", Debt.sam_min(100000).interest, 161390)
	fails += _eq("Sam $100 interest", Debt.sam_min(100000, 10000).interest, 10887)
	fails += _eq("card month interest", Debt.month_int(240000, 0.2099), 4198)
	fails += _eq("util Jordan", Debt.pct(240000, 250000), 9600)
	fails += _eq("debt-to-income", Debt.pct(17000, 300000), 567)
	fails += _eq("payday cap", Debt.payday_max(30000), 4200)
	fails += _eq("line of credit", Debt.loc_cost(30000, 0.095, 14), 109)
	fails += _eq("overcharged", Debt.over_total(), 12500)
	# ── Saving Up (7-MM): v1's model, compared with Node on Ava, seeds 11 and 5 ──
	var Saving = load("res://games/savingup/game.gd")
	for ck in ["ava", "noah", "ty"]:
		for seed in [11, 5]:
			for dispute in [true, false]:
				var rc: Dictionary = _mm_play(Saving, str(ck), int(seed), "careful", bool(dispute), true)
				fails += _eq("mm careful %s seed %d dispute %s" % [ck, seed, str(dispute)], int(Saving.outcome(rc).win), 1)
		var r5: Dictionary = _mm_play(Saving, str(ck), 11, "noef", true, true)
		fails += _eq("mm no-ef %s month 5" % ck, int(Saving.outcome(r5).win), 1)
		var r6: Dictionary = _mm_play(Saving, str(ck), 5, "noef", true, true)
		fails += _eq("mm no-ef %s month 6" % ck, int(Saving.outcome(r6).win), 0)
		var r5n: Dictionary = _mm_play(Saving, str(ck), 11, "noef", false, true)
		fails += _eq("mm no-ef %s month 5 no dispute" % ck, int(Saving.outcome(r5n).win), 0)
		for seed in [11, 5]:
			for kind in ["wants", "nofun", "allfund", "nothing"]:
				var rk: Dictionary = _mm_play(Saving, str(ck), int(seed), str(kind), true, true)
				fails += _eq("mm %s %s seed %d" % [kind, ck, seed], int(Saving.outcome(rk).win), 0)
	var a11: Dictionary = _mm_play(Saving, "ava", 11, "careful", true, true)
	fails += _eq("mm node ava 11 jar", int(a11.jar), 45500)
	fails += _eq("mm node ava 11 ef", int(a11.ef), 8000)
	fails += _eq("mm node ava 11 debt", int(a11.debt), 0)
	var a11n: Dictionary = _mm_play(Saving, "ava", 11, "careful", false, true)
	fails += _eq("mm node ava 11 no dispute jar", int(a11n.jar), 42503)
	fails += _eq("mm node ava 11 no dispute ef", int(a11n.ef), 7001)
	var a5: Dictionary = _mm_play(Saving, "ava", 5, "careful", true, true)
	fails += _eq("mm node ava 5 jar", int(a5.jar), 52000)
	var a5n: Dictionary = _mm_play(Saving, "ava", 5, "careful", false, true)
	fails += _eq("mm node ava 5 no dispute jar", int(a5n.jar), 49003)
	print("MODELS-RESULT fails=%d" % fails)
	quit(1 if fails else 0)


func _mm_plan(Saving, kind: String, run: Dictionary) -> Dictionary:
	var m := int(run.m) + 1
	var c: Dictionary = Saving.CARDS[str(run.card)]
	var free := int(Saving.free_of(run, m))
	match kind:
		"careful":
			return Saving.careful(run)
		"noef":
			var fn1 := mini(free, int(c.floor))
			return {"fun": fn1, "ef": 0, "jar": free - fn1}
		"wants":
			var fn2 := roundi(float(free) * 0.55)
			return {"fun": fn2, "ef": 0, "jar": free - fn2}
		"nofun":
			return {"fun": 0, "ef": 0, "jar": free}
		"allfund":
			return {"fun": 0, "ef": free, "jar": 0}
	return {"fun": 0, "ef": 0, "jar": 0}


func _mm_play(Saving, ck: String, seed: int, kind: String, dispute: bool, trial: bool) -> Dictionary:
	var run: Dictionary = Saving.new_run(ck, seed)
	run.trial = trial
	for i in 6:
		var p: Dictionary = _mm_plan(Saving, kind, run)
		Saving.run_month(run, p)
		if dispute and bool(Saving.trial_on_statement(run)):
			Saving.dispute_trial(run)
	return run


func _eq(name: String, got, want) -> int:
	if int(got) != int(want):
		print("  ✗ %s: got %s, want %s" % [name, got, want])
		return 1
	return 0
