# Model checks for the two Grade 9 missions, against the workbook numbers (worksheets/cefl-9/…). Money in cents.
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
	print("MODELS-RESULT fails=%d" % fails)
	quit(1 if fails else 0)


func _eq(name: String, got, want) -> int:
	if int(got) != int(want):
		print("  ✗ %s: got %s, want %s" % [name, got, want])
		return 1
	return 0
