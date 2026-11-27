# Tax Clinic: The Instant Refund — CEFL Grade 9 Income and Tax, companion to the project Tax Clinic. LO 9-IT.
# The v1 mission (public/materials/cefl/town/missions/9-income-tax.js) on the five-area 3D town. Four chapters, one after each
# project step: the T4 and the return · credits and deductions · RRSP or TFSA? · gigs, tips and self-employment. You volunteer at
# the town's free Tax Clinic and do the brief's client case (Priya) step by step.
# Model (the workbook's simplified 2026 method): federal tax = 14% × taxable income − $2,303.28 − tuition credit (14% × tuition),
# not below $0; Alberta tax = 8% × taxable income − $1,821.52, not below $0 (no Alberta tuition credit since 2020); an RRSP
# deduction lowers taxable income; self-employed CPP = 11.9% of earnings above $3,500 (or of all gig earnings when a job already
# used the exemption); refund = tax already paid (T4 box 22) − tax and CPP owed. TFSA limit $7,000; RRSP limit 18% of last year's
# earned income, up to $33,810. Goal: Tax Clinic Night: every client leaves with an answer (at least 3 of 4 first-try).
# Side story, "The instant refund": Mo's scam text (Ch 1) → QuickRefund filed Jas's return for a fee and skipped the tuition credit
# (Ch 2) → Mr. Lark's "Tax-Free Super Account" that isn't a TFSA (Ch 3) → the free-filing night named after you (Ch 4).
# Simplifications (the workbook's): CPP and EI credits and other details are left out; non-refundable credits stop at $0.
# Not in v2 yet: the "taxpro" cardigan for the closet (v1's outfit reward).
# The Report It? game is a live floor (games/taxclinic/tray.gd); it never changes your advice.
extends "res://games/cefl_town/mission.gd"

# ── Model (no nodes). Money in cents. ──
const FED_RATE := 0.14
const AB_RATE := 0.08
const FED_CREDIT := 230328
const AB_CREDIT := 182152
const TUITION_RATE := 0.14
const CPP_SE := 0.119
const CPP_EXEMPT := 350000
const TFSA_LIMIT := 700000
const RRSP_PCT := 0.18
const RRSP_MAX := 3381000
const PRIYA := {"t4": 1800000, "box22": 70000, "tips": 150000, "gig": 250000, "tuition": 400000, "save": 150000}
const JAMIE := {"t4": 2400000, "box22": 140000}
const MO := {"t4": 4200000, "box22": 620000}
const JAS := {"t4": 2600000, "box22": 180000, "tuition": 300000, "fee": 9900}
const DEDCRED := [
	["Tuition", "credit", "It takes a set amount off your tax."], ["An RRSP contribution", "deduction", "It lowers the income that gets taxed."],
	["The basic personal amount", "credit", "It takes a set amount off your tax."], ["Union dues", "deduction", "They lower the income that gets taxed."],
	["Charitable donations", "credit", "They take an amount off your tax."], ["Child care expenses", "deduction", "They lower the income that gets taxed."]]
const ACCOUNTS := [
	["Withdrawals are tax-free", "tfsa"], ["Contributions lower your taxable income", "rrsp"], ["The 2026 yearly limit is $7,000", "tfsa"],
	["Taxed when you take the money out", "rrsp"], ["Good for a goal 3 years away, like a car", "tfsa"],
	["Limit: 18% of last year’s earned income, up to $33,810", "rrsp"], ["Saves more tax when your income is high", "rrsp"],
	["Can hold investments, not just cash", "both"]]
const REPORT := [
	["Cash tips from a restaurant job", "yes"], ["Food-delivery gig earnings", "yes"], ["Babysitting money", "yes"], ["Freelance design work", "yes"],
	["Pay from a job (on a T4)", "yes"], ["Interest from a savings account", "yes"], ["EI benefits", "yes"], ["Selling crafts you make as a business", "yes"],
	["A birthday gift from Grandma", "no"], ["A lottery win", "no"], ["A loan from the bank", "no"], ["A GST/HST credit payment", "no"]]
const POINTS_TO_WIN := 3
const WHO_QS := [
	{"id": "student", "label": "RRSP or TFSA: a student", "text": "I’m 19, earn $16,000, and might need my savings for school next year. RRSP or TFSA?", "opts": [
		["A TFSA: a low income means little tax to save now, and I can take it out tax-free anytime.", 1, "TFSA it is."],
		["An RRSP: it always saves the most.", 0, "At $16,000, an RRSP saves little or nothing this year."],
		["Neither. Keep it under the bed.", 0, "Both accounts beat a mattress."]]},
	{"id": "high", "label": "RRSP or TFSA: a high earner", "text": "I earn $110,000 and I’m saving for retirement. RRSP or TFSA?", "opts": [
		["An RRSP: at a high income, the deduction saves a lot of tax now.", 1, "Good point. Higher bracket, bigger saving."],
		["A TFSA: RRSPs never help.", 0, "At a high income, RRSPs help a lot."],
		["Only a plain bank account.", 0, "Registered accounts give tax advantages."]]},
	{"id": "refund", "label": "What a refund is", "text": "Isn’t a tax refund a bonus from the government?", "opts": [
		["No. It’s your own money, coming back because too much was taken off your pay.", 1, "Oh. It was mine all along."],
		["Yes, a reward for filing early.", 0, "It’s your own over-withheld money."],
		["Yes, everyone gets the same amount.", 0, "It depends on what was withheld and what you owe."]]},
	{"id": "file", "label": "Why file with low income", "text": "I earn very little. Why should I file a tax return at all?", "opts": [
		["Benefits like the GST/HST credit are paid through the tax system. You only get them if you file.", 1, "Free money I was missing!"],
		["You shouldn’t bother.", 0, "Not filing can mean missing benefits and refunds."],
		["Only rich people file.", 0, "Everyone with income should."]]},
	{"id": "gift", "label": "The CRA and gift cards", "text": "A text says the CRA wants me to pay a tax debt with gift cards today. What should I do?", "opts": [
		["Ignore it and don’t pay. The CRA never asks for gift cards. Check your account on the real CRA site or call the CRA.", 1, "Deleted."],
		["Pay fast so I don’t get arrested.", 0, "That’s exactly what scammers want."],
		["Reply with your SIN to check.", 0, "Never send personal information to a text."]]}]
const SUPER_SPOTS := [
	{"id": "limit", "label": "“No limit! Put in as much as you want!”", "bad": true, "why": "A real TFSA has a yearly limit ($7,000 in 2026).", "hint": "What is the TFSA limit?"},
	{"id": "fee", "label": "“A small 8% yearly fee”", "bad": true, "why": "8% a year eats most of any growth."},
	{"id": "guar", "label": "“Guaranteed 20% growth”", "bad": true, "why": "No real account guarantees 20%."},
	{"id": "nosin", "label": "“No SIN needed. No bank. Just cash.”", "bad": true, "why": "A real TFSA is opened at a financial institution, with your SIN."},
	{"id": "withdraw", "label": "“Take money out when you need it”", "fine": "Real TFSAs allow that too. It isn’t the problem."},
	{"id": "save", "label": "“Saving is smart!”", "fine": "True! Just not here."}]
const GOSSIP := [
	{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["I got a call last year: “This is the tax office. Pay now or else.”", "I hung up. The real tax office sends letters. And it never wants gift cards."]},
	{"id": "g-sam-0", "who": "sam", "after": -1, "lines": ["People ask me to cash their “instant refund” cheques from QuickRefund.", "The cheques are always smaller than they should be."]},
	{"id": "g-avery-0", "who": "avery", "after": -1, "lines": ["I made $900 in tips last summer.", "Someone told me cash is “invisible” to taxes. Is that true?"]},
	{"id": "g-jas-1", "who": "jas", "after": 0, "lines": ["QuickRefund did my taxes in five minutes! I got my refund on the spot.", "Well, most of it. They kept a fee."]},
	{"id": "g-lark-1", "who": "lark", "after": 0, "lines": ["QuickRefund! Your refund, today! Why wait?", "The fee? Small. Very small. Medium, at most."]},
	{"id": "g-fournier-2", "who": "fournier", "after": 1, "lines": ["Free tax clinics file for free. That’s the whole point.", "We also look for credits people miss. Like tuition."]},
	{"id": "g-dev-2", "who": "dev", "after": 1, "lines": ["I opened a TFSA at the bank. Real one.", "Mr. Lark tried to sell me a “Tax-Free SUPER Account.” Super what?"]},
	{"id": "g-mayor-3", "who": "mayor", "after": 2, "lines": ["People keep asking if Mr. Lark’s “Super Account” is a real TFSA.", "A real TFSA is opened at a bank or another financial institution, with your SIN, and a yearly limit."]},
	{"id": "g-nurse-3", "who": "nurse", "after": 2, "lines": ["I put money in my RRSP every year.", "At my income, it saves me a lot of tax now. Retirement me says thanks."]},
	{"id": "g-jas-4", "who": "jas", "after": 3, "lines": ["I re-filed at the clinic. Free! And I got my tuition credit.", "That’s $420 more, and no $99 fee."]},
	{"id": "g-fournier-4", "who": "fournier", "after": 3, "lines": ["The {name} Free File Night is on the town calendar every March now.", "Last year we filed 140 returns. Free."]},
	{"id": "g-avery-4", "who": "avery", "after": 3, "lines": ["I reported my tips. All of them.", "And I still got a refund! Because of the basic personal amount!"]}]


static func fed_tax(taxable: int, tuition: int = 0) -> int:
	return maxi(0, roundi(taxable * FED_RATE) - FED_CREDIT - roundi(tuition * TUITION_RATE))


static func ab_tax(taxable: int) -> int:
	return maxi(0, roundi(taxable * AB_RATE) - AB_CREDIT)


static func income_tax(taxable: int, tuition: int = 0) -> int:
	return fed_tax(taxable, tuition) + ab_tax(taxable)


static func cpp_se(gig: int, used: bool) -> int:
	return roundi(maxf(0.0, float(gig) - (0.0 if used else float(CPP_EXEMPT))) * CPP_SE)


static func rrsp_limit(last: int) -> int:
	return mini(RRSP_MAX, roundi(last * RRSP_PCT))


static func refund_of(t4: int, box22: int, tuition: int = 0) -> int:
	return box22 - income_tax(t4, tuition)


static func priya_income() -> int:
	return int(PRIYA.t4) + int(PRIYA.tips) + int(PRIYA.gig)


static func priya_return(rrsp: int = 0) -> Dictionary:
	var taxable := priya_income() - rrsp
	var f := fed_tax(taxable, int(PRIYA.tuition))
	var a := ab_tax(taxable)
	var c := cpp_se(int(PRIYA.gig), true)
	return {"taxable": taxable, "fed": f, "ab": a, "tax": f + a, "cpp": c, "owed": f + a + c, "refund": int(PRIYA.box22) - (f + a + c)}


static func rng(seed: int) -> Dictionary:
	return {"s": (seed & 0xFFFFFFFF) if seed != 0 else 1}


static func rnd(r: Dictionary) -> float:
	r.s = (int(r.s) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(r.s) / 4294967296.0


static func pick_n(r: Dictionary, a: Array, n: int) -> Array:
	var b := a.duplicate()
	var out := []
	while out.size() < n and b.size():
		out.append(b.pop_at(int(rnd(r) * b.size())))
	return out


static func t4_task(seed: int) -> Dictionary:
	var r := rng(seed * 13 + 1)
	rnd(r)
	var t4 := (20 + int(rnd(r) * 35)) * 100000
	var tax := income_tax(t4)
	var box22 := roundi(float(tax) * (0.7 + rnd(r) * 0.6) / 1000.0) * 1000
	return {"t4": t4, "box22": box22, "fed": fed_tax(t4), "ab": ab_tax(t4), "tax": tax, "refund": box22 - tax}


static func rrsp_task(seed: int) -> Dictionary:
	var r := rng(seed * 17 + 3)
	rnd(r)
	var inc := (28 + int(rnd(r) * 30)) * 100000
	var amt := (5 + int(rnd(r) * 16)) * 10000
	return {"inc": inc, "amt": amt, "saved": income_tax(inc) - income_tax(inc - amt)}


static func limit_task(seed: int) -> Dictionary:
	var r := rng(seed * 19 + 5)
	rnd(r)
	var last := (30 + int(rnd(r) * 180)) * 100000
	return {"last": last, "limit": rrsp_limit(last)}


static func cpp_task(seed: int) -> Dictionary:
	var r := rng(seed * 23 + 7)
	rnd(r)
	var gig := (5 + int(rnd(r) * 26)) * 50000
	var used := rnd(r) < 0.4
	return {"gig": gig, "used": used, "cpp": cpp_se(gig, used)}


static func report_task(seed: int) -> Array:
	var r := rng(seed * 29 + 11)
	rnd(r)
	var yes := REPORT.filter(func(x): return x[1] == "yes")
	var no := REPORT.filter(func(x): return x[1] == "no")
	return pick_n(r, pick_n(r, yes, 2) + pick_n(r, no, 2), 4)


static func mail_kind(seed: int, last: int) -> String:
	var k := ["t4"]
	if last >= 1:
		k.append("rrsp")
	if last >= 2:
		k.append("limit")
	if last >= 3:
		k.append("cpp")
		k.append("report")
	return k[int(rnd(rng(seed * 7 + 3)) * k.size())]


static func report_cfg(seed: int, leave: bool) -> Dictionary:
	var items := []
	for x in REPORT:
		items.append({"t": x[0], "bin": x[1], "why": "All income is reportable, including tips, gigs and self-employment." if x[1] == "yes" else "Gifts, lottery wins, loans and the GST credit are not income in Canada."})
	return {"id": "report", "name": "Report It?" + (": an extra tray" if leave else ""), "kind": "sortRush", "score_word": "Sorted", "win": [6500, 4800], "think": 1300,
		"th": [[15, 6], [15, 6]],
		"how": "<p><b>Report It?</b> Clients drop money slips in the clinic tray. Must each one be <b>reported</b> as income on a tax return, or is it <b>not income</b>?</p><p>A wrong pick costs 2 points.</p>",
		"bins": [{"id": "yes", "label": "Report it"}, {"id": "no", "label": "Not income"}], "items": items, "seed": seed, "leave": leave, "out": {}}


# ── The mission ──
func _init() -> void:
	id = "9-income-tax"
	title = "Tax Clinic: The Instant Refund"
	unit_label = "CEFL Grade 9 · Income and Tax · Project: Tax Clinic"
	i_can = "I can read a T4, work out tax with credits and deductions, compare an RRSP and a TFSA, and handle tips, gigs and self-employed CPP."
	blurb = "This is a model. Tax rules are the workbook’s simplified 2026 method; client amounts are samples. The people and businesses are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "fournier"
	guide_place = "the Tax Clinic"


func chapters() -> Array:
	return [
		{"name": "The T4 and the return", "step": "Step 1", "moment": "Moment 1: the T4 and the tax return"},
		{"name": "Credits and deductions", "step": "Step 2", "moment": "Moment 2: credits and deductions"},
		{"name": "RRSP or TFSA?", "step": "Step 3", "moment": "Moment 3: RRSP or TFSA"},
		{"name": "Gigs and tips", "step": "Step 4", "moment": "Moment 4: gigs, tips and self-employment"}]


func init_state(m: Dictionary) -> void:
	m.merge({"reports": {}, "priya": {}, "night": null, "scene": "", "entry": "", "advice": ""})


var _patched := false

func maps() -> Dictionary:
	var m: Dictionary = super.maps()
	if not _patched:
		_patched = true
		for p in m.home.props:
			if p.k == "desk":
				p.id = "table"
				p.label = "Kitchen table"
		m.taxclinic.props.append({"k": "desk", "x": 2, "y": 4, "w": 1, "id": "priyafile", "label": "Priya’s file", "solid": true})
	return m


const FOURNIER_LOOK := {"skin": 2, "hair": "#b9b3a8", "hair_style": 2, "shirt": "#2e9a9a", "pants": "#3b3f5c"}
const LARK_LOOK := {"skin": 1, "hair": "#5a3a22", "hair_style": 0, "shirt": "#e8c23a", "pants": "#2f2f38"}

func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.fournier = {"name": "Ms. Fournier", "role": "Tax Clinic volunteer", "map": "taxclinic", "x": 4, "y": 3, "dir": "down", "look": FOURNIER_LOOK}
	out.lark = {"name": "Mr. Lark", "role": "QuickRefund", "map": "quickcash", "x": 4, "y": 3, "dir": "down", "look": LARK_LOOK}
	return out


const NIGHT_SPOTS := {"avery": [1, 3, "right"], "jas": [6, 3, "left"], "grandpa": [7, 3, "left"], "worker": [5, 3, "down"]}

func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "night" and NIGHT_SPOTS.has(pid):
		var p: Array = NIGHT_SPOTS[pid]
		return {"map": "taxclinic", "x": p[0], "y": p[1], "dir": p[2]}
	match pid:
		"fournier":
			return {"map": "taxclinic", "x": 4, "y": 3, "dir": "down"}
		"lark":
			if s.has("larkOut") and str(m.get("scene", "")) != "night":
				return {"map": "quickcash", "x": 4, "y": 3, "dir": "down"}
			return null
		"worker":
			if s.has("moIn") and not s.has("mo2"):
				return {"map": "taxclinic", "x": 6, "y": 3, "dir": "left"}
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"scene": "", "story": {}}}, {"ms": {"scene": "", "story": {"larkOut": 1}}},
		{"ms": {"scene": "", "story": {"moIn": 1}}}, {"ms": {"scene": "night", "story": {"larkOut": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "Client", "value": "Priya"}]
	if (m.get("priya", {}) as Dictionary).has("done"):
		out.append({"label": "Refund", "value": Money.fmt(int(m.priya.done))})
	if m.get("night") != null:
		out.append({"label": "Clients", "value": "%d / 4" % int(m.night.got)})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "hunch", "jamie", "mot4", "end1", "gate:1",
		"chapter:1", "dc", "priya1", "jas2", "end2", "gate:2",
		"chapter:2", "accounts", "priya2", "super_acct", "rep3", "gate:3",
		"chapter:3", "kai", "priya3", "night", "finale"]


# ── Documents ──
func _tax_card(T, body) -> void:
	body.add_child(T.ui.label("Simplified 2026 method (from the workbook)", "Strong"))
	body.add_child(T.ui.rich("• Federal tax = 14% × taxable income − $2,303.28 − tuition credit (14% × tuition). Not below $0.\n• Alberta tax = 8% × taxable income − $1,821.52. Not below $0. (No Alberta tuition credit since 2020.)\n• An RRSP contribution is a deduction: it lowers taxable income.\n• Self-employed CPP: 11.9% of earnings above $3,500.\n• Refund = tax already paid (box 22) − what you owe."))


func _t4_doc(T, body, name: String, t4: int, box22: int) -> void:
	Kit.doc(T, body, "T4: Statement of Remuneration Paid  ·  %s · 2026" % name,
		[["Box 14: employment income", "", Money.fmt(t4)], ["Box 22: income tax deducted", "", Money.fmt(box22)]])


func _priya_doc(T, body) -> void:
	Kit.doc(T, body, "Priya, 20, college student  ·  2026 tax year (sample)", [
		["T4 box 14: employment income", "a café", Money.fmt(int(PRIYA.t4))],
		["T4 box 22: income tax deducted", "", Money.fmt(int(PRIYA.box22))],
		["Cash tips", "not on the T4", Money.fmt(int(PRIYA.tips))],
		["Food-delivery gig (self-employed)", "after expenses", Money.fmt(int(PRIYA.gig))],
		["Tuition (T2202)", "", Money.fmt(int(PRIYA.tuition))]])
	body.add_child(T.ui.label("Priya wants to save $1,500 this year: RRSP or TFSA?", "Muted"))


# ── Steps ──
func meet(T) -> void:
	await quest(T, "Go to the Tax Clinic on Market Lane and meet Ms. Fournier", "fournier")
	await T.say("fournier", ["Welcome! I’m Ms. Fournier. Every spring, our volunteers file taxes for free.", "Some people miss refunds and benefits because they never file. That’s what we fix."])
	var opts := ["A bonus from the government", "Your own money, coming back", "No idea yet"]
	var i: int = await T.choose("fournier", "Quick question: where does a tax refund come from?", opts)
	ms(T.S).entry = opts[i]


func hunch(T) -> void:
	story(T.S).moIn = 1
	T.refresh()
	await quest(T, "Mo runs into the Tax Clinic, holding his phone", "worker")
	await T.say("worker", ["Look at this text! “CRA: you owe $1,200. Pay with gift cards TODAY or be arrested.”", "I have my T4 right here. Do I really owe them?"])
	await T.say("you", ["I don’t know how to read a T4 yet. Ms. Fournier is about to teach me.", "Don’t buy any gift cards. Please."])
	story(T.S).mo1 = 1
	T.toast("Added to your Bag: Clinic notes")
	T.save()
	T.refresh()


func jamie(T) -> void:
	await quest(T, "Learn to read a T4 with Ms. Fournier", "fournier")
	await T.say("fournier", ["A T4 sums up a year of pay. Box 14 is your employment income. Box 22 is the income tax already taken off.", "The return works out the tax you really owed, and compares it with box 22."])
	await Kit.calc2(T, {"title": "Jamie’s return", "key": "q-jamie", "label": "Jamie’s return: federal, Alberta, refund",
		"show": func(body): _t4_doc(T, body, "Jamie, 19", int(JAMIE.t4), int(JAMIE.box22)); _tax_card(T, body),
		"intro": "Use the T4 and the simplified method.",
		"fields": [
			{"name": "Federal tax", "ans": fed_tax(int(JAMIE.t4)), "hint": "0.14 × $24,000 − $2,303.28."},
			{"name": "Alberta tax", "ans": ab_tax(int(JAMIE.t4)), "hint": "0.08 × $24,000 − $1,821.52."},
			{"name": "Refund", "ans": refund_of(int(JAMIE.t4), int(JAMIE.box22)), "hint": "$1,400 − (federal + Alberta)."}]})
	await T.ask("fournier", WHO_QS[2], "q-refund", "What a refund really is")


func mot4(T) -> void:
	await quest(T, "Now check Mo’s T4", "worker")
	await Kit.calc2(T, {"title": "Mo’s T4", "key": "story-mo", "label": "Mo’s T4: refund, not a debt",
		"show": func(body): _t4_doc(T, body, "Mo", int(MO.t4), int(MO.box22)); _tax_card(T, body),
		"intro": "Work out Mo’s refund. If he owes money, type a minus before the amount.",
		"fields": [{"name": "Mo’s refund (or balance owing, with a minus)", "ans": refund_of(int(MO.t4), int(MO.box22)), "hint": "Box 22 − (0.14 × $42,000 − $2,303.28 + 0.08 × $42,000 − $1,821.52)."}]})
	await T.say("you", ["Mo, you don’t owe anything. You’re getting %s BACK." % Money.fmt(refund_of(int(MO.t4), int(MO.box22))), "That text is a scam."])
	await T.ask("fournier", WHO_QS[4], "q-scam", "The CRA and gift cards")
	await T.say("worker", "Deleting it. And blocking the number. Thank you!")
	story(T.S).mo2 = 1
	T.save()


func end1(T) -> void:
	await quest(T, "Check in with Ms. Fournier", "fournier")
	await T.say("fournier", ["Good catch on Mo’s text. Those scams spike every spring.", "Now do Step 1 of your project: read your client’s T4 and list all their income.", "Next time: credits and deductions."])


func dc(T) -> void:
	await quest(T, "Ms. Fournier wants to teach credits and deductions", "fournier")
	await T.say("fournier", ["Jamie pays $3,000 tuition and puts $1,000 in an RRSP. Both lower tax, in different ways.", "A deduction lowers the income that gets taxed. A credit lowers the tax itself."])
	var items := []
	for i in DEDCRED.size():
		items.append({"id": "i%d" % i, "text": DEDCRED[i][0], "bin": DEDCRED[i][1], "why": DEDCRED[i][2]})
	await Kit.sort(T, {"title": "Deduction or credit?", "kind": "dedcred", "key": "q-dedcred", "label": "Deduction or credit", "intro": "Sort each one.",
		"bins": [{"id": "deduction", "label": "Deduction"}, {"id": "credit", "label": "Credit"}], "items": items})
	await Kit.calc2(T, {"title": "Jamie’s RRSP and tuition", "key": "q-jamie2", "label": "An RRSP deduction and a tuition credit",
		"show": func(body): _tax_card(T, body),
		"intro": "Jamie earns $24,000, puts $1,000 in an RRSP, and pays $3,000 tuition.",
		"fields": [
			{"name": "Tax saved by the $1,000 RRSP (federal + Alberta)", "ans": income_tax(int(JAMIE.t4)) - income_tax(int(JAMIE.t4) - 100000), "hint": "14% + 8% of $1,000."},
			{"name": "Federal tuition credit", "ans": roundi(300000 * TUITION_RATE), "hint": "14% × $3,000."}]})


func priya1(T) -> void:
	await quest(T, "Your client case: Priya. Open her file at the Tax Clinic.", "priyafile")
	await Kit.sort(T, {"title": "Priya’s income: must she report it?", "kind": "priyaincome", "key": "q-priyaincome", "label": "Priya’s income: what must be reported",
		"show": func(body): _priya_doc(T, body), "intro": "Sort each of Priya’s papers.",
		"bins": [{"id": "yes", "label": "Report it"}, {"id": "no", "label": "Not income"}],
		"items": [
			{"id": "i0", "text": "T4 employment income, $18,000", "bin": "yes", "why": "All income is reportable, even cash and gigs."},
			{"id": "i1", "text": "Cash tips, $1,500 (not on the T4)", "bin": "yes", "why": "All income is reportable, even cash and gigs."},
			{"id": "i2", "text": "Food-delivery gig, $2,500", "bin": "yes", "why": "All income is reportable, even cash and gigs."},
			{"id": "i3", "text": "A $100 birthday gift from her aunt", "bin": "no", "why": "A gift isn’t income."}]})
	var R := priya_return(0)
	await Kit.calc2(T, {"title": "Priya’s tax", "key": "q-priyatax", "label": "Priya’s income and tax",
		"show": func(body): _tax_card(T, body); _priya_doc(T, body),
		"intro": "Total income first, then tax. No deductions yet.",
		"fields": [
			{"name": "Total income", "ans": priya_income(), "hint": "$18,000 + $1,500 + $2,500."},
			{"name": "Federal tax", "sub": "14% × income − $2,303.28 − 14% × $4,000 tuition", "ans": int(R.fed), "hint": "0.14 × $22,000 − $2,303.28 − $560."},
			{"name": "Alberta tax", "sub": "not below $0", "ans": int(R.ab), "hint": "0.08 × $22,000 − $1,821.52 is below $0, so…"},
			{"name": "Total income tax", "ans": int(R.tax), "hint": "Federal + Alberta."}]})
	ms(T.S).priya["tax"] = 1
	T.save()


func jas2(T) -> void:
	await quest(T, "Jas wants to show you a QuickRefund receipt", "jas")
	await T.say("jas", ["I worked full-time last year, before school. QuickRefund did my return in five minutes. Look, a cheque! They kept a $99 fee.", "I’m a student. I paid $3,000 tuition. Does that matter?"])
	var r0 := refund_of(int(JAS.t4), int(JAS.box22), 0)
	var r1 := refund_of(int(JAS.t4), int(JAS.box22), int(JAS.tuition))
	await Kit.calc2(T, {"title": "Jas’s return, done right", "key": "story-jas", "label": "Jas’s return: the missed tuition credit",
		"show": func(body): _t4_doc(T, body, "Jas", int(JAS.t4), int(JAS.box22)); _tax_card(T, body); body.add_child(T.ui.label("Tuition paid: $3,000. QuickRefund’s fee: $99.", "Muted")),
		"intro": "Work out both refunds.",
		"fields": [
			{"name": "Refund without the tuition credit (what QuickRefund filed)", "ans": r0, "hint": "Box 22 − (federal + Alberta), no tuition."},
			{"name": "Refund with the tuition credit", "ans": r1, "hint": "Federal tax also subtracts 14% × $3,000, but stops at $0."}]})
	await T.say("you", ["QuickRefund skipped your tuition credit and kept $99. Filed right, your refund is %s, not %s." % [Money.fmt(r1), Money.fmt(r0 - int(JAS.fee))], "The clinic here files for free."])
	story(T.S).jas = 1
	story(T.S).larkOut = 1
	T.toast("Added to your Clinic notes: QuickRefund")
	T.save()
	T.refresh()


func end2(T) -> void:
	await quest(T, "Tell Ms. Fournier about QuickRefund", "fournier")
	await T.say("fournier", ["Instant refunds, big fees, missed credits. I’ve seen it before.", "Now do Step 2 of your project: your client’s credits and deductions.", "Next time: RRSP or TFSA?"])


func accounts(T) -> void:
	await quest(T, "Ms. Fournier wants to compare RRSPs and TFSAs", "fournier")
	await T.say("fournier", ["Two registered accounts get special tax treatment. RRSP: contributions lower your taxable income, and you pay tax when you take it out.", "TFSA: no tax saving now, but growth and withdrawals are tax-free. In 2026: $7,000 a year for a TFSA, and 18% of last year’s earned income for an RRSP, up to $33,810."])
	var items := []
	for i in ACCOUNTS.size():
		items.append({"id": "i%d" % i, "text": ACCOUNTS[i][0], "bin": ACCOUNTS[i][1]})
	await Kit.sort(T, {"title": "RRSP or TFSA?", "kind": "accounts", "key": "q-accounts", "label": "RRSP or TFSA features", "intro": "Which account is each one about?",
		"bins": [{"id": "rrsp", "label": "RRSP"}, {"id": "tfsa", "label": "TFSA"}, {"id": "both", "label": "Both"}], "items": items})
	await Kit.calc2(T, {"title": "An RRSP limit", "key": "q-limit", "label": "An RRSP limit (18%)", "intro": "Sam earned $50,000 last year.",
		"fields": [{"name": "Sam’s RRSP limit this year", "ans": rrsp_limit(5000000), "hint": "0.18 × $50,000."}]})


func priya2(T) -> void:
	await quest(T, "Back to Priya’s file: RRSP or TFSA?", "priyafile")
	var A := priya_return(0)
	var B := priya_return(int(PRIYA.save))
	await Kit.calc2(T, {"title": "Priya with a $1,500 RRSP", "key": "q-priyarrsp", "label": "Priya: what an RRSP would save",
		"show": func(body): _tax_card(T, body); _priya_doc(T, body),
		"intro": "If Priya puts $1,500 in an RRSP, her taxable income drops by $1,500.",
		"fields": [
			{"name": "Taxable income with the RRSP", "ans": int(B.taxable), "hint": "$22,000 − $1,500."},
			{"name": "Federal tax with the RRSP", "ans": int(B.fed), "hint": "0.14 × $20,500 − $2,303.28 − $560."},
			{"name": "Tax saved by the RRSP", "ans": int(A.tax) - int(B.tax), "hint": "Tax without − tax with. (Alberta tax was already $0.)"}]})
	var adv: Dictionary = await Kit.pick(T, {"id": "advice", "title": "Our advice for Priya", "kind": "pickadvice",
		"intro": "The RRSP saves Priya %s this year. A TFSA saves nothing now, but she can take it out tax-free anytime." % Money.fmt(int(A.tax) - int(B.tax)),
		"options": [
			{"k": "rrsp", "title": "RRSP", "lines": [["Saves now", Money.fmt(int(A.tax) - int(B.tax))], ["Later", "Taxed when she takes it out"]]},
			{"k": "tfsa", "title": "TFSA", "lines": [["Saves now", "$0"], ["Later", "Tax-free; take it out anytime"]]}],
		"reason": "Why? Think about her tax rate now, later, and when she might need the money."})
	ms(T.S).advice = str(adv.pick)
	T.save()


func super_acct(T) -> void:
	await quest(T, "Mr. Lark runs QuickRefund out of the Quick Cash shop. He’s selling a new account. Take a look.", "lark")
	await T.say("lark", ["QuickRefund presents: the Tax-Free SUPER Account! Better than a TFSA! Ask me how!"])
	await Kit.inspect(T, {"title": "The Tax-Free SUPER Account", "kind": "super", "key": "story-super", "label": "The Super Account: what is wrong", "find": "Find the 4 problems", "cols": 3,
		"intro": "Tap every line that shows this is not a real TFSA, or not a good deal.", "spots": SUPER_SPOTS})
	await T.say("lark", ["It’s not technically a... TFSA. It’s a SUPER account. Different. Excuse me."])
	story(T.S).super = 1
	T.toast("Added to your Clinic notes: the Super Account")
	T.save()


func _rep_round(T, key: String, n: int) -> void:
	var m := ms(T.S)
	if not (m.reports as Dictionary).has(key):
		var model = load("res://games/taxclinic/tray.gd").new()
		var t: String = await play_floor(T, model, 1, "fournier", {"title": "Report It? Tax night at the clinic",
			"stakes": "It never changes your advice. Skipping is okay."})
		var sc := int(last_floor.get("good", 0)) if t != "skip" else 0
		m.reports[key] = {"tier": t, "score": sc}
		T.log_line("Report It? (Chapter 3): %s, %d sorted." % [Kit.TIER_WORD.get(t, t), sc])
		T.save()
		T.refresh()
	var t := str(m.reports[key].tier)
	await T.say("fournier", "You sort faster than our longest-serving volunteer. Don’t tell him." if t == "great" else ("Nicely done." if t == "ok" else ("Another time!" if t == "skip" else "All income is reportable. Even the cash kind.")))


func rep3(T) -> void:
	await quest(T, "The clinic tray is full. Help Ms. Fournier sort.", "fournier")
	await _rep_round(T, "ch3", 3)
	await T.say("fournier", ["Now do Step 3 of your project: RRSP or TFSA for your client.", "Next time: gigs, tips and self-employment. Then Tax Clinic Night!"])


func kai(T) -> void:
	await quest(T, "Ms. Fournier has a self-employment example", "fournier")
	await T.say("fournier", ["Kai edits videos and earns $10,000 a year. Self-employed: no T4, no tax taken off.", "CPP isn’t charged on the first $3,500, and the self-employed pay both halves: 11.9%."])
	await Kit.calc2(T, {"title": "Self-employed CPP", "key": "q-kaicpp", "label": "Self-employed CPP",
		"intro": "Kai: $10,000, no other job. A tutor: $8,000, no other job.",
		"fields": [
			{"name": "Kai’s CPP", "ans": cpp_se(1000000, false), "hint": "0.119 × ($10,000 − $3,500)."},
			{"name": "The tutor’s CPP", "ans": cpp_se(800000, false), "hint": "0.119 × ($8,000 − $3,500)."}]})
	await T.ask("fournier", WHO_QS[3], "q-file", "Why file with a low income")


func priya3(T) -> void:
	await quest(T, "Finish Priya’s return", "priyafile")
	var use_rrsp: bool = str(ms(T.S).get("advice", "")) == "rrsp"
	var R := priya_return(int(PRIYA.save) if use_rrsp else 0)
	await Kit.calc2(T, {"title": "Finish Priya’s return", "key": "q-priyafinal", "label": "Priya’s return: CPP, total owed, refund",
		"show": func(body): _tax_card(T, body); _priya_doc(T, body),
		"intro": "Using your advice (%s). Her café job already used the $3,500 CPP exemption, so she pays 11.9%% on all her gig earnings." % ("RRSP" if use_rrsp else "TFSA"),
		"fields": [
			{"name": "Self-employed CPP on the gig", "ans": int(R.cpp), "hint": "0.119 × $2,500."},
			{"name": "Total owed", "sub": "income tax + CPP", "ans": int(R.owed), "hint": "%s + the CPP." % Money.fmt(int(R.tax))},
			{"name": "Refund (or balance owing, with a minus)", "sub": "box 22 − total owed", "ans": int(R.refund), "hint": "$700 − total owed."}]})
	ms(T.S).priya["done"] = int(R.refund)
	T.save()
	await T.typed({"id": "tip", "title": "A tip for Priya", "prompt": "Write one tip for Priya for next year (receipts, tips, setting money aside, or filing).", "min": 10})


func night(T) -> void:
	var m := ms(T.S)
	m.scene = "night"
	T.refresh()
	await quest(T, "Tax Clinic Night is starting!", "fournier")
	await T.say("fournier", ["Welcome to Tax Clinic Night! Free returns, all evening. Volunteers, to your tables.", "%s, your first clients are waiting." % T.player_name()])
	if m.get("night") == null:
		m.night = {"got": 0, "asked": {}}
	var Qs := [
		["q-night-tips", "avery", {"text": "I made $900 in cash tips. Do I really have to report them?", "opts": [
			["Yes. All income is reportable, including tips. You may still get a refund.", 1, "Okay. Honest Avery."],
			["No. Cash is invisible.", 0, "That’s what someone told her. It isn’t true."],
			["Only if your boss reports them.", 0, "You report them yourself."]]}],
		["q-night-quick", "jas", {"text": "Should I keep using QuickRefund next year?", "opts": [
			["No need. Free clinics file for free, and they look for credits like tuition.", 1, "Free AND my tuition credit. Easy choice."],
			["Yes. Fast is always better.", 0, "Fast cost Jas a fee and a missed credit."],
			["Don’t file at all.", 0, "Not filing means missing refunds and benefits."]]}],
		["q-night-dc", "grandpa", {"text": "What’s the difference between a credit and a deduction, in plain words?", "opts": [
			["A deduction makes your taxed income smaller. A credit makes your tax smaller.", 1, "Plain words. I like it."],
			["They’re the same.", 0, "They work differently."],
			["A credit is a loan.", 0, "Not a loan. It lowers the tax itself."]]}],
		["q-night-gift", "worker", {"text": "What do I say if that “CRA” text comes back?", "opts": [
			["Nothing. The CRA never asks for gift cards. Check your real CRA account or call the CRA directly.", 1, "Nothing it is."],
			["Pay a little, to be safe.", 0, "Never pay a scammer."],
			["Send them my SIN to prove who I am.", 0, "Never send personal information."]]}]]
	for q in Qs:
		if (m.night.asked as Dictionary).has(q[0]):
			continue
		var r: Dictionary = await T.ask(q[1], q[2], q[0], "Tax Clinic Night: " + str(q[2].text))
		m.night.asked[q[0]] = 1
		if r.first:
			m.night.got = int(m.night.got) + 1
		T.save()
		T.refresh()
	m.win = int(m.night.got) >= POINTS_TO_WIN
	T.save()
	await T.say("fournier", "Every client left with an answer and a return. Wonderful." if m.win else "A good night! A few clients need follow-up. You can replay this chapter from the Menu.")
	await T.say("jas", ["I re-filed here, free. With my tuition credit!", "And QuickRefund put up a “closed” sign. Mr. Lark says he’s “retiring.”"])
	story(T.S).night = 1
	T.save()
	await Kit.hero(T, {"who": "fournier", "lines": ["From now on, the town will hold a free-filing night every March. With scam warnings at the door.", "%s made it happen. So it’s the %s Free File Night." % [T.player_name(), T.player_name()]],
		"medal": "Tax Clinic medal", "kicker": "Tax Clinic Night", "title": "The %s Free File Night" % T.player_name(),
		"thanks": [["worker", "My refund came. My real one. Thank you."]], "reply": ["Thanks! File every year. Report everything. Ignore scams."]})
	story(T.S).hero = 1
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your clinic summary to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	await finish(T, bool(m.get("win", false)))
	await T.say("you", ["At the start I said a refund was: %s." % (str(m.get("entry", "")) if str(m.get("entry", "")) != "" else "—"), "Now I know: it’s your own money, coming back."])
	await T.say("fournier", [("A full night of happy clients, and a night named after you!" if m.win else "A night named after you! Next time, answer every client."), "Your My Plan wall has a new page.", "Now do Step 4 of your project: finish your client’s return.", "Show your teacher your report: Menu, then Report for my teacher."])


# ── Between lessons ──
func helps() -> Array:
	return [
		{"id": "it9-t4", "who": "rosa", "after": 0, "pay": 1000, "label": "A refund from a T4", "ask": "I got my T4. Will I get a refund? Can you work it out?"},
		{"id": "it9-q", "who": "grandpa", "after": 0, "pay": 500, "label": "Tax questions", "ask": "Help an old man with a tax question?"},
		{"id": "it9-rrsp", "who": "dev", "after": 1, "pay": 1000, "label": "What an RRSP saves", "ask": "If I put money in an RRSP, how much tax do I save?"},
		{"id": "it9-dc", "who": "jas", "after": 1, "pay": 800, "label": "Deduction or credit", "ask": "Deductions and credits confuse me. Can you sort these?"},
		{"id": "it9-limit", "who": "sam", "after": 2, "pay": 800, "label": "RRSP limit", "ask": "A customer wants to know their RRSP limit. Can you work it out?"},
		{"id": "it9-which", "who": "librarian", "after": 2, "pay": 500, "label": "RRSP or TFSA", "ask": "Two patrons asked me about savings accounts. Can you help?"},
		{"id": "it9-cpp", "who": "worker", "after": 3, "pay": 800, "label": "Self-employed CPP", "ask": "I do side jobs on weekends. How much CPP do I owe on them?"},
		{"id": "it9-report", "who": "avery", "after": 3, "pay": 600, "label": "Report it or not?", "ask": "Which of these do I have to report on my taxes?"},
		{"id": "it9-game", "who": "agent", "after": 1, "pay": 800, "label": "An extra Report It? tray", "ask": "Our tray is overflowing. Want to sort some slips?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"it9-t4":
			var t := t4_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Rosa: refund or balance owing?", "key": "help-t4", "label": "Help: a refund from a T4",
				"show": func(body): _t4_doc(T, body, "Rosa", int(t.t4), int(t.box22)); _tax_card(T, body),
				"intro": "Work out Rosa’s tax, then her refund.",
				"fields": [
					{"name": "Federal tax", "ans": int(t.fed), "hint": "0.14 × %s − $2,303.28." % Kit.fmtW(int(t.t4))},
					{"name": "Alberta tax", "ans": int(t.ab), "hint": "0.08 × %s − $1,821.52." % Kit.fmtW(int(t.t4))},
					{"name": "Refund (or balance owing, with a minus)", "ans": int(t.refund), "hint": "Box 22 − (federal + Alberta)."}]})
			await T.say("rosa", "A refund! My own money, coming home." if int(t.refund) >= 0 else "I owe a little. Better to know now.")
			return g
		"it9-q":
			var q: Dictionary = WHO_QS[2 + seed % 3]
			return str((await T.ask("grandpa", q, "", "")).tier)
		"it9-rrsp":
			var t2 := rrsp_task(seed)
			var g2: String = await Kit.calc2(T, {"title": "Help Dev: an RRSP deduction", "key": "help-rrsp", "label": "Help: what an RRSP saves",
				"show": func(body): _tax_card(T, body),
				"intro": "Dev earns %s and puts %s in an RRSP." % [Kit.fmtW(int(t2.inc)), Kit.fmtW(int(t2.amt))],
				"fields": [{"name": "Tax saved (federal + Alberta)", "ans": int(t2.saved), "hint": "14%% + 8%% of %s, if both taxes stay above $0." % Kit.fmtW(int(t2.amt))}]})
			await T.say("dev", "22 cents on every dollar. Not bad.")
			return g2
		"it9-dc":
			var r := rng(seed * 31 + 9)
			rnd(r)
			var t3 := pick_n(r, DEDCRED, 4)
			var items := []
			for i in t3.size():
				items.append({"id": "i%d" % i, "text": t3[i][0], "bin": t3[i][1], "why": t3[i][2]})
			var g3: String = await Kit.sort(T, {"title": "Help Jas: deduction or credit?", "kind": "help-sort", "leave": true, "label": "Help: deduction or credit",
				"intro": "A deduction lowers the income that gets taxed. A credit lowers the tax itself.",
				"bins": [{"id": "deduction", "label": "Deduction"}, {"id": "credit", "label": "Credit"}], "items": items})
			await T.say("jas", "Deduction: smaller income. Credit: smaller tax. Got it.")
			return g3
		"it9-limit":
			var t4 := limit_task(seed)
			var g4: String = await Kit.calc2(T, {"title": "Help Sam: an RRSP limit", "key": "help-limit", "label": "Help: RRSP limit",
				"intro": "The customer earned %s last year. The limit is 18%% of that, up to $33,810 (2026)." % Kit.fmtW(int(t4.last)),
				"fields": [{"name": "RRSP limit this year", "ans": int(t4.limit), "hint": "0.18 × %s, but not more than $33,810." % Kit.fmtW(int(t4.last))}]})
			await T.say("sam", "And the TFSA limit is $7,000 this year. Two accounts, two limits.")
			return g4
		"it9-which":
			var q2: Dictionary = WHO_QS[seed % 2]
			return str((await T.ask("librarian", q2, "", "")).tier)
		"it9-cpp":
			var t5 := cpp_task(seed)
			var intro := "Mo earned %s from weekend side jobs. " % Kit.fmtW(int(t5.gig)) + ("His main job already used the $3,500 exemption, so he pays 11.9% on all of it." if bool(t5.used) else "This is his only work, so the first $3,500 is exempt.")
			var g5: String = await Kit.calc2(T, {"title": "Help Mo: self-employed CPP", "key": "help-cpp", "label": "Help: self-employed CPP", "intro": intro,
				"fields": [{"name": "CPP owed", "ans": int(t5.cpp), "hint": ("0.119 × %s." % Kit.fmtW(int(t5.gig))) if bool(t5.used) else ("0.119 × (%s − $3,500)." % Kit.fmtW(int(t5.gig)))}]})
			await T.say("worker", "I’m setting that aside now. No surprise in April.")
			return g5
		"it9-report":
			var t6 := report_task(seed)
			var items2 := []
			for i in t6.size():
				items2.append({"id": "i%d" % i, "text": t6[i][0], "bin": t6[i][1]})
			var g6: String = await Kit.sort(T, {"title": "Help Avery: report it?", "kind": "help-sort", "leave": true, "label": "Help: report it or not?",
				"intro": "All income must be reported, including tips and gigs. Some money isn’t income at all.",
				"bins": [{"id": "yes", "label": "Report it"}, {"id": "no", "label": "Not income"}], "items": items2})
			await T.say("avery", "So my tips go on the return. Okay. Honest Avery.")
			return g6
		"it9-game":
			var model = load("res://games/taxclinic/tray.gd").new()
			var t: String = await play_floor(T, model, 3, "fournier", {"title": "Report It?: an extra tray",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


func mail(T, ch: int, seed: int) -> String:
	var k := mail_kind(seed, ch)
	await T.say("", "A letter from Ms. Fournier.")
	match k:
		"t4":
			var t := t4_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Fournier", "key": "mail-%d-t4" % ch, "label": "Town Mail: refund or owing",
				"show": func(body): _t4_doc(T, body, "A client", int(t.t4), int(t.box22)); _tax_card(T, body),
				"intro": "“Work out this client’s refund.”",
				"fields": [{"name": "Refund (or balance owing, with a minus)", "ans": int(t.refund), "hint": "Box 22 − (federal + Alberta tax)."}]})
		"rrsp":
			var r := rrsp_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Fournier", "key": "mail-%d-rrsp" % ch, "label": "Town Mail: an RRSP saving",
				"intro": "“Income %s, RRSP %s. Tax saved?”" % [Kit.fmtW(int(r.inc)), Kit.fmtW(int(r.amt))],
				"fields": [{"name": "Tax saved", "ans": int(r.saved), "hint": "22% of the RRSP amount."}]})
		"limit":
			var l := limit_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Fournier", "key": "mail-%d-limit" % ch, "label": "Town Mail: an RRSP limit",
				"intro": "“Earned %s last year. RRSP limit?”" % Kit.fmtW(int(l.last)),
				"fields": [{"name": "RRSP limit", "ans": int(l.limit), "hint": "18%, up to $33,810."}]})
		"cpp":
			var c := cpp_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Fournier", "key": "mail-%d-cpp" % ch, "label": "Town Mail: self-employed CPP",
				"intro": "“%s of self-employment income%s. CPP?”" % [Kit.fmtW(int(c.gig)), ", exemption already used" if bool(c.used) else ", no other job"],
				"fields": [{"name": "CPP owed", "ans": int(c.cpp), "hint": "0.119 × all of it." if bool(c.used) else "0.119 × (income − $3,500)."}]})
	var rp := report_task(seed)
	var items := []
	for i in rp.size():
		items.append({"id": "i%d" % i, "text": rp[i][0], "bin": rp[i][1]})
	return await Kit.sort(T, {"title": "Town Mail", "kicker": "Ms. Fournier", "kind": "mail", "leave": true, "key": "mail-%d-report" % ch, "label": "Town Mail: report it?",
		"intro": "A letter from Ms. Fournier: “Report it, or not income?”",
		"bins": [{"id": "yes", "label": "Report it"}, {"id": "no", "label": "Not income"}], "items": items})


func gossip() -> Array:
	return GOSSIP


func idle(pid: String, S: Dictionary, _T) -> Variant:
	var s := story(S)
	var done := bool(ms(S).get("finished", false))
	match pid:
		"fournier": return "File every year. Report everything. Ignore scams." if done else "Your next goal is on the gold line at the top."
		"lark": return "QuickRefund! Your refund today! Fees... apply."
		"worker": return "A refund! From the real CRA! Not gift cards!" if s.has("mo2") else ("Do I really owe $1,200?" if s.has("mo1") else "Hard hats on!")
		"jas": return "Free filing! With my tuition credit!" if s.has("night") else ("$99 fee and no tuition credit. Ugh." if s.has("jas") else "QuickRefund is so fast!")
		"avery": return "Is cash really invisible to taxes? Asking for a friend. The friend is me."
		"agent": return "Service Canada: benefits, EI, CPP. The CRA handles taxes."
		"grandpa": return "The real tax office sends letters."
		"sam": return "Instant refund cheques are always smaller than they should be."
	return null


func use(thing: String, T) -> void:
	match thing:
		"priyafile":
			await T.say("", "Priya’s file: a T4, tips, a delivery gig, and tuition.")
		"table":
			await T.say("", "The kitchen table. Good for paperwork.")
		_:
			await super.use(thing, T)


# ── The Bag and the report ──
func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var li := []
	if s.has("mo1"):
		li.append("Mo: a text says “CRA: pay $1,200 in gift cards today or be arrested.”")
	if s.has("mo2"):
		li.append("Mo’s T4: he’s getting %s back. The CRA never asks for gift cards. It was a scam." % Money.fmt(refund_of(int(MO.t4), int(MO.box22))))
	if s.has("jas"):
		li.append("Jas and QuickRefund: a $99 fee, and the tuition credit was skipped. Filed right, Jas gets %s back." % Money.fmt(refund_of(int(JAS.t4), int(JAS.box22), int(JAS.tuition))))
	if s.has("super"):
		li.append("The Super Account: no limit, an 8% fee, “guaranteed 20%,” and no SIN or bank. Not a TFSA.")
	if s.has("night"):
		li.append("Tax Clinic Night: free returns; Jas re-filed and got the credit; QuickRefund closed.")
	if s.has("hero"):
		li.append("The %s Free File Night: every March, with scam warnings at the door." % nm)
	return li


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var s := story(S)
	var it := []
	it.append({"name": "Priya’s file", "about": "The client case", "view": func(body): _priya_doc(T, body)})
	it.append({"name": "Tax method card", "about": "Simplified 2026", "view": func(body): _tax_card(T, body)})
	if s.has("mo1"):
		it.append({"name": "Clinic notes", "about": "The instant refund", "view": func(body):
			for l in _notes(S, T.player_name()):
				body.add_child(T.ui.rich(l))
			})
	if s.has("hero"):
		it.append({"name": "Tax Clinic medal", "about": "The %s Free File Night" % T.player_name(),
			"view": func(body): body.add_child(T.ui.label("Tax Clinic\nFile every year. Report everything. Ignore scams.", "Strong"))})
	return it


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	var head := [["Client", "Priya"]]
	if (m.get("priya", {}) as Dictionary).has("done"):
		head.append(["Refund", Money.fmt(int(m.priya.done))])
	if str(m.get("advice", "")) != "":
		head.append(["Advice", str(m.advice).to_upper()])
	if bool(m.get("finished", false)):
		head.append(["Tax Clinic Night", "%d of 4 (%s)" % [int(m.night.got), "every client helped" if m.win else "goal not reached"]])
	head.append(["First answer about refunds", str(m.get("entry", "")) if str(m.get("entry", "")) != "" else "—"])
	var out := [{"title": "Tax Clinic", "rows": head}]
	var rp := []
	for k in m.reports:
		var x: Dictionary = m.reports[k]
		rp.append(["Chapter 3", str(int(x.get("score", 0))), str(Kit.TIER_WORD.get(str(x.get("tier", "")), str(x.get("tier", ""))))])
	if rp.size():
		out.append({"title": "Report It?", "rows": rp})
	out.append({"title": "The instant refund", "text": ("Solved: the town filed for free at Tax Clinic Night, Jas got the tuition credit, and the night was named after them." if s.has("hero") else ("Found the Super Account’s problems." if s.has("super") else ("Collecting clues." if s.has("mo1") else "Not started.")))})
	return out


func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	return ["Tax Clinic", "Priya’s refund: %s. Advice: %s. A refund is my own money coming back." % [Money.fmt(int((m.get("priya", {}) as Dictionary).get("done", 0))), str(m.get("advice", "")).to_upper() if str(m.get("advice", "")) != "" else "—"]]
