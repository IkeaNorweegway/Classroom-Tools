# Pathway Pitch: The Easy Loan — CEFL Grade 9 Post-Secondary Pathways, companion to the project Pathway Pitch. LO 9-PS.
# The v1 mission (public/materials/cefl/town/missions/9-post-secondary.js) on the v2 town. Four chapters, one after each project
# step: student loans (how you'd pay) · return on investment · learning while you earn · getting in, and a Plan B.
# Model (no nodes, v1's MODEL block): three pathways from the workbook (RN degree: U of A 2026–27 tuition $729.36 a course, 10 a
# year; electrician apprenticeship: Portage College tuition $4,656 total, paid on the job; vet tech diploma: $6,000 a year, sample);
# ALIS 2023 average salaries; lost earnings $2,400 a month in school; the $31,200 minimum-wage baseline; payback = true cost ÷
# (salary − $31,200). Student loans: the federal part is interest-free; the Alberta part charges prime (4.5% is a sample); monthly
# payments from the standard loan formula over 10 years. Goal: the family panel is convinced by your pitch (at least 3 of 4 first-try
# answers). The Pay for School game (a live floor,
# games/pathwaypitch/payfor.gd) counts sorted cards; it never changes the goal.
# Side story, "The easy loan": Kira and the Bright Star Game Academy (Ch 1) → its true cost and payback are far worse than the
# polytechnic's (Ch 2) → no co-op, unrecognized credential, and the lender and academy are partners (Ch 3) → at the Pathway Pitch,
# Kira switches to a polytechnic program with co-op and a student loan, and the counsellor's check is named after you (Ch 4).
extends "res://games/cefl_town/mission.gd"

# ── Model (v1's MODEL block). Money in cents. ──
const LOST := 240000        # lost earnings a month in school
const BASE := 3120000       # $31,200 a year: full-time at the minimum wage
const PRIME := 0.045        # sample
const UA_YEAR := 729360     # $7,293.60 a year: ten courses at $729.36
const PATHS := {
	"nurse": {"name": "Registered nurse degree", "short": "RN degree", "icon": "🩺", "school": "University", "years": 4,
		"tuitionYear": UA_YEAR, "tuitionTotal": 4 * UA_YEAR, "monthsLost": 4 * 8, "salary": 7382300, "paid": false,
		"coop": "Paid co-op terms at some schools; clinical placements are part of every program",
		"planB": "A practical nursing diploma (and bridge to RN later)", "planBbad": "A business diploma",
		"demand": "Alberta may be short more than 4,000 nurses (2023–2033 forecast)."},
	"elec": {"name": "Electrician apprenticeship", "short": "Electrician", "icon": "⚡", "school": "Portage College (classes)", "years": 4,
		"tuitionYear": null, "tuitionTotal": 465600, "monthsLost": 4 * 2, "salary": 8191900, "paid": true,
		"coop": "An apprenticeship IS work-integrated learning: paid on the job",
		"planB": "A different trade, like plumbing or a pre-employment electrical program", "planBbad": "An art history degree",
		"demand": "Alberta may be short more than 4,000 electricians (2023–2033 forecast)."},
	"vet": {"name": "Vet tech diploma", "short": "Vet tech", "icon": "🐾", "school": "College", "years": 2,
		"tuitionYear": 600000, "tuitionTotal": 1200000, "monthsLost": 2 * 8, "salary": 4781200, "paid": false,
		"coop": "Practicums at animal clinics", "planB": "An animal care certificate, then bridge later", "planBbad": "A welding apprenticeship",
		"demand": "Check ALIS for the outlook."}}
const PATH_KEYS := ["nurse", "elec", "vet"]
const MAYA := {"fed": 1200000, "ab": 800000}          # the workbook's $20,000 split
const COOP := {"wage": 2000, "hours": 40, "weeks": 16, "terms": 3}   # $20/hour (sample), three 16-week terms
const KIRA := {"academy": "Bright Star Game Academy", "tuition": 2000000, "years": 2, "salary": 3900000, "loan": 1200000,
	"rate": 0.19, "polyTuition": 650000, "polyCoop": 1280000}          # samples: the story's numbers
const POINTS_TO_WIN := 3
const PAY_PAY := 800

const LOAN_QS := [
	{"id": "grant", "label": "Loans vs. grants", "text": "What’s the difference between a student loan and a grant?", "opts": [
		["A loan is paid back after school. A grant is not paid back.", true, "Right. Grants first, then loans."],
		["They’re the same thing.", false, "One is paid back. One isn’t."],
		["A grant is paid back with interest.", false, "That’s a loan."]]},
	{"id": "fed", "label": "The federal part", "text": "Which part of an Alberta student loan charges interest?", "opts": [
		["Only the Alberta part, at prime. The federal part is interest-free.", true, "Good to know."],
		["Both parts charge 19%.", false, "Student loans are much cheaper than that."],
		["Neither. Student loans are free.", false, "The Alberta part charges prime."]]},
	{"id": "faster", "label": "Paying a loan faster", "text": "If I pay my loan back in 5 years instead of 10, do I pay more or less interest?", "opts": [
		["Less, because the money is borrowed for less time.", true, "Bigger payments, less interest overall."],
		["More, because the payments are bigger.", false, "Payments are bigger, but total interest is smaller."],
		["The same.", false, "Time changes the total interest."]]}]
const PLAN_QS := [
	{"id": "related", "label": "A good contingency", "text": "Why should a Plan B usually be related to Plan A?", "opts": [
		["So it still leads toward your goal, and many of the same steps help both.", true, "Makes sense."],
		["It shouldn’t. Pick something totally different.", false, "A related Plan B keeps you on your path."],
		["Because Plan A will fail.", false, "Plan B isn’t expecting failure. It’s staying flexible."]]},
	{"id": "beyond", "label": "Beyond grades", "text": "What can competitive programs look at besides grades?", "opts": [
		["Portfolios, interviews, references and experience.", true, "So I should start volunteering now."],
		["Nothing. Only grades count.", false, "Many look at more."],
		["How much money your family has.", false, "Admission isn’t about family money."]]},
	{"id": "mature", "label": "Going back to school later", "text": "A 30-year-old wants to change careers and go back to school. Is that possible?", "opts": [
		["Yes. Mature students can take different paths in, and their work experience counts.", true, "Never too late."],
		["No. School is only for teens.", false, "Lots of adults go back."],
		["Only if they never worked before.", false, "Work experience often helps."]]},
	{"id": "cred", "label": "Credential recognition", "text": "Why check if a credential is recognized before you enroll?", "opts": [
		["Some credentials aren’t accepted by employers, other schools, or other provinces.", true, "Check before you pay."],
		["All credentials are the same.", false, "They aren’t."],
		["Only to frame it nicely.", false, "It decides where you can work."]]}]


static func payment(P: int, rate: float, months: int) -> int:
	if rate == 0.0:
		return roundi(float(P) / months)
	var r := rate / 12.0
	return roundi(float(P) * r / (1.0 - pow(1.0 + r, -months)))


static func repaid(P: int, rate: float, months: int) -> int:
	return payment(P, rate, months) * months if rate != 0.0 else P


static func true_cost(k: String) -> int:
	var p: Dictionary = PATHS[k]
	return int(p.tuitionTotal) + int(p.monthsLost) * LOST


static func extra_pay(k: String) -> int:
	return int(PATHS[k].salary) - BASE


static func payback(k: String) -> float:
	return float(true_cost(k)) / float(extra_pay(k))


static func coop_earn(c: Dictionary) -> int:
	return int(c.wage) * int(c.hours) * int(c.weeks) * int(c.terms)


static func kira_true() -> int:
	return int(KIRA.tuition) * int(KIRA.years) + int(KIRA.years) * 8 * LOST


static func rng(seed: int) -> Dictionary:
	return {"s": (seed & 0xFFFFFFFF) if seed != 0 else 1}


static func rnd(r: Dictionary) -> float:
	r.s = (int(r.s) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(r.s) / 4294967296.0


static func loan_task(seed: int) -> Dictionary:
	var r := rng(seed * 13 + 1)
	rnd(r)
	var P := (4 + int(floor(rnd(r) * 13))) * 100000
	var yrs: int = [5, 10][int(floor(rnd(r) * 2))]
	var pm := payment(P, PRIME, yrs * 12)
	return {"P": P, "years": yrs, "pay": pm, "total": pm * yrs * 12, "interest": pm * yrs * 12 - P}


static func roi_task(seed: int) -> Dictionary:
	var r := rng(seed * 17 + 3)
	rnd(r)
	var years: int = [1, 2, 3, 4][int(floor(rnd(r) * 4))]
	var tuition := (4 + int(floor(rnd(r) * 7))) * 100000
	var salary := (40 + int(floor(rnd(r) * 41))) * 100000
	var cost := years * tuition + years * 8 * LOST
	var extra := salary - BASE
	return {"years": years, "tuition": tuition, "salary": salary, "cost": cost, "extra": extra, "payback": roundf(float(cost) / float(extra) * 10.0) / 10.0}


static func coop_task(seed: int) -> Dictionary:
	var r := rng(seed * 19 + 5)
	rnd(r)
	var c := {"wage": [1600, 1800, 2000, 2200][int(floor(rnd(r) * 4))], "hours": [35, 37, 40][int(floor(rnd(r) * 3))],
		"weeks": 16, "terms": [1, 2, 3][int(floor(rnd(r) * 3))]}
	return {"c": c, "earn": coop_earn(c)}


static func mail_kind(seed: int, last: int) -> String:
	var k := ["loanq", "loan"]
	if last >= 1: k.append("roi")
	if last >= 2: k.append("coop")
	if last >= 3: k.append("plan")
	return str(k[int(rnd(rng(seed * 7 + 3)) * k.size())])


static func pay_cfg(seed: int, help: bool) -> Dictionary:
	var bins := [{"id": "back", "label": "Paid back", "icon": "🔁"}, {"id": "free", "label": "Not paid back", "icon": "🎁"},
		{"id": "earn", "label": "Earned while learning", "icon": "💼"}]
	var raw := [["Federal student loan", "back"], ["Alberta student loan", "back"], ["A bank line of credit", "back"],
		["A private “EZ Tuition” loan", "back"], ["A credit card", "back"], ["Borrowing from a relative", "back"],
		["A scholarship for your marks", "free"], ["A government grant", "free"], ["A bursary from a local club", "free"],
		["The Rutherford Scholarship", "free"], ["A gift from Grandpa", "free"], ["An award for volunteering", "free"],
		["Pay from a co-op work term", "earn"], ["An apprentice’s wages", "earn"], ["A summer job", "earn"],
		["A paid internship", "earn"], ["A part-time job during school", "earn"], ["Pay from a work placement", "earn"]]
	var why := {"back": "Loans and credit are paid back, often with interest.", "free": "Grants, scholarships, bursaries and gifts are not paid back.", "earn": "You earn it by working while you learn."}
	var items := []
	for x in raw:
		items.append({"t": x[0], "bin": x[1], "icon": ("🔁" if x[1] == "back" else ("🎁" if x[1] == "free" else "💼")), "why": why[x[1]]})
	return {"id": "pay", "name": "Pay for School" + (": an extra round" if help else ""), "seed": seed, "bins": bins, "items": items,
		"win": [7000, 5200], "think": 1400, "th": [[15, 6], [15, 6]], "seconds": 60, "leave": help, "scoreWord": "Sorted",
		"how": "[b]Pay for School.[/b] Ways to pay for school slide in. Is each one money you [b]pay back[/b], money you [b]don’t pay back[/b], or money you [b]earn[/b] while you learn?\nA wrong pick costs a point. So does a card that runs out of time."}


# ── The mission ──
func _init() -> void:
	id = "9-post-secondary"
	title = "Pathway Pitch: The Easy Loan"
	unit_label = "CEFL Grade 9 · Post-Secondary Pathways · Project: Pathway Pitch"
	i_can = "I can work out a pathway’s true cost, payback and loan costs, explain work-integrated learning, and build a plan with a contingency."
	blurb = "This is a model. Tuition (U of A 2026–27, Portage College) and salaries (ALIS 2023) are real; the 4.5% prime rate, the vet tech tuition, co-op wages and Kira’s academy are samples. The people are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "haddad"
	guide_place = "the School"


func chapters() -> Array:
	return [
		{"name": "Student loans", "step": "Step 1", "moment": "Moment 1: student loans"},
		{"name": "Return on investment", "step": "Step 2", "moment": "Moment 2: return on investment"},
		{"name": "Learning while you earn", "step": "Step 3", "moment": "Moment 3: learning while you earn"},
		{"name": "Plan B", "step": "Step 4", "moment": "Moment 4: getting in, and having a Plan B"}]


func init_state(m: Dictionary) -> void:
	m.merge({"path": "", "rounds": {}, "pitch": {}, "loan": 0, "scene": "", "story": {}})


var _patched := false

func maps() -> Dictionary:
	var m: Dictionary = super.maps()
	if not _patched:
		_patched = true
		for p in m.home.props:
			if p.k == "desk":
				p.id = "table"
				p.label = "Kitchen table"
	return m


func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.haddad = {"name": "Ms. Haddad", "role": "School counsellor", "map": "school", "x": 4, "y": 3, "dir": "down",
		"look": {"skin": 3, "hair": "#231a14", "hair_style": 0, "shirt": "#2f9c95", "pants": "#3b3f5c"}}
	out.cho = {"name": "Ms. Cho", "role": "Polytechnic", "map": "polytechnic", "x": 4, "y": 3, "dir": "down",
		"look": {"skin": 2, "hair": "#231a14", "hair_style": 0, "shirt": "#e2574c", "pants": "#3b3f5c"}}
	out.kira = {"name": "Kira", "role": "Rosa’s niece", "map": "schoolgrounds", "x": 39, "y": 19, "dir": "down",
		"look": {"skin": 3, "hair": "#e08ac0", "hair_style": 1, "shirt": "#8a63c4", "pants": "#3d4a6b"}}
	out.sterling = {"name": "Ms. Sterling", "role": "EZ Tuition Loans", "map": "quickcash", "x": 4, "y": 3, "dir": "down",
		"look": {"skin": 1, "hair": "#d9b46a", "hair_style": 0, "shirt": "#8a8a8a", "pants": "#2f2f38"}}
	return out


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "pitch":
		match pid:
			"haddad":
				return {"map": "school", "x": 4, "y": 3, "dir": "down"}
			"rosa":
				return {"map": "school", "x": 2, "y": 4, "dir": "right"}
			"kira":
				return {"map": "school", "x": 6, "y": 4, "dir": "left"}
			"grandpa":
				return {"map": "school", "x": 5, "y": 3, "dir": "down"}
	match pid:
		"haddad":
			return {"map": "school", "x": 4, "y": 3, "dir": "down"}
		"cho":
			return {"map": "polytechnic", "x": 4, "y": 3, "dir": "down"}
		"kira":
			if s.has("kiraOut"):
				return {"map": "schoolgrounds", "x": 39, "y": 19, "dir": "down"}
			return null
		"sterling":
			if s.has("sterlingOut") and not s.has("hero"):
				return {"map": "quickcash", "x": 4, "y": 3, "dir": "down"}
			return null
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"story": {}}}, {"ms": {"story": {"kiraOut": 1, "sterlingOut": 1}}},
		{"ms": {"scene": "pitch", "story": {"kiraOut": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "Pathway", "value": str(PATHS[m.path].short) if str(m.get("path", "")) != "" else "—"}]
	if str(m.get("path", "")) != "" and _roi_done(S):
		out.append({"label": "Payback", "value": "%s yrs" % _one_dec(payback(str(m.path)))})
	if not (m.get("pitch", {}) as Dictionary).is_empty():
		out.append({"label": "Panel", "value": "%d / 4" % int(m.pitch.got), "title": "3 strong answers convince the panel"})
	return out


func _roi_done(S: Dictionary) -> bool:
	for k in S.answers:
		if str(k).begins_with("q-roi"):
			return true
	return false


static func _one_dec(x: float) -> String:
	return str(roundf(x * 10.0) / 10.0)


func steps() -> Array:
	return ["chapter:0", "meet", "hunch", "loans", "mypay", "end1", "gate:1",
		"chapter:1", "roi", "kira2", "pay2", "gate:2",
		"chapter:2", "coop", "academy", "pay3", "gate:3",
		"chapter:3", "planb", "pitch", "finale"]


func P(S: Dictionary) -> Dictionary:
	return PATHS.get(str(ms(S).get("path", "")), {})


func _path_line(S: Dictionary) -> String:
	var p: Dictionary = P(S)
	return "%s · %s, %d years · tuition %s · salary %s (ALIS 2023)" % [str(p.name), str(p.school), int(p.years),
		(Kit.fmt(int(p.tuitionYear)) + " a year") if p.tuitionYear != null else (Kit.fmt(int(p.tuitionTotal)) + " total"), Kit.fmtW(int(p.salary))]


func _pay_round(T, key: String, n: int) -> void:
	var m := ms(T.S)
	if not (m.rounds as Dictionary).has(key):
		var model = load("res://games/pathwaypitch/payfor.gd").new()
		var t: String = await play_floor(T, model, 1 if key == "ch2" else 2, "haddad", {"title": "Pay for School: the counselling office",
			"stakes": "It never changes your pitch. Skipping is okay."})
		var sc := int(last_floor.get("good", 0)) if t != "skip" else 0
		m.rounds[key] = {"tier": t, "score": sc, "grade": GAME_TIER.get(t, "")}
		T.log_line("Pay for School (%s): %s, %d sorted." % ["Chapter 2" if key == "ch2" else "Chapter 3", Kit.TIER_WORD.get(t, t), sc])
		T.save()
		T.refresh()
	var t := str((m.rounds[key] as Dictionary).get("tier", ""))
	await T.say("haddad", "Free money first, earned money next, borrowed money last. You’ve got it." if t == "great" else
		("Good sorting!" if t == "ok" else ("Another time!" if t == "skip" else "The question is always: do I pay it back?")))


# ── Chapter 1: student loans ──
func meet(T) -> void:
	await quest(T, "Go to the School and see Ms. Haddad", "haddad")
	await T.say("haddad", ["Grade 9 already! Time to ask a big question: is a pathway worth what it costs?",
		"Alex takes a 4-year university degree and borrows $30,000. Riley takes a 2-year polytechnic diploma with a paid co-op term and borrows $6,000. Both want to work with computers."])
	var opts := ["Alex", "Riley", "It depends. I need more facts."]
	var i: int = await T.choose("haddad", "Five years after high school, who is better off?", opts, 2)
	T.S.typed.entry = {"prompt": "Who is better off five years after high school?", "text": opts[i]}
	T.save()
	await T.say("haddad", ["Hold that thought. Pick a pathway for yourself, and we’ll work out what it really costs."])
	var po := []
	for k in PATH_KEYS:
		var p: Dictionary = PATHS[k]
		po.append({"k": k, "title": p.name, "icon": p.icon, "lines": [["Years", str(p.years)],
			["Tuition", (Kit.fmt(int(p.tuitionYear)) + "/yr") if p.tuitionYear != null else (Kit.fmt(int(p.tuitionTotal)) + " total")],
			["Average salary", Kit.fmtW(int(p.salary))]]})
	var r: Dictionary = await Kit.pick(T, {"id": "path", "title": "My primary pathway", "kind": "pickpath", "noReason": true,
		"intro": "Pick one pathway to plan and pitch. Each uses real Alberta numbers.", "options": po})
	ms(T.S).path = str(r.pick)
	T.give("pathway")
	T.refresh()


func hunch(T) -> void:
	story(T.S).kiraOut = 1
	T.refresh()
	await quest(T, "Rosa’s niece Kira is outside the School, showing off a brochure", "kira")
	await T.say("kira", ["Look! Bright Star Game Academy! Two years and I make video games!",
		"Tuition is $20,000 a year, but the EZ Tuition guy gave me a loan in ten minutes.",
		"He said 19% is “basically nothing.” Is it?"])
	await T.say("you", ["I don’t know how loans work yet. Ms. Haddad is about to teach me.",
		"Don’t sign anything else. I’ll keep notes."])
	story(T.S).kira1 = 1
	T.give("pathway_notes")
	T.refresh()


func loans(T) -> void:
	await quest(T, "Learn about student loans with Ms. Haddad", "haddad")
	await T.say("haddad", ["Maya plans a nursing degree and needs to borrow $20,000. An Alberta student loan has two parts.",
		"The federal part, $12,000: interest-free. The Alberta part, $8,000: interest at the prime rate. We’ll use 4.5% as a sample.",
		"Over 10 years, the Alberta part’s payment is $82.91 a month."])
	await Kit.calc2(T, {"title": "Maya’s loan", "key": "q-maya", "label": "Maya’s loan",
		"intro": "Federal part: [b]$12,000[/b], no interest. Alberta part: [b]$8,000[/b], paid back at [b]$82.91[/b] a month for [b]120 months[/b].",
		"fields": [
			{"name": "Alberta part: total repaid", "sub": "$82.91 × 120", "ans": repaid(MAYA.ab, PRIME, 120), "alts": [994929], "hint": "82.91 × 120."},
			{"name": "Interest on the Alberta part", "ans": repaid(MAYA.ab, PRIME, 120) - MAYA.ab, "alts": [194929], "hint": "Total repaid − $8,000."},
			{"name": "Total repaid, both parts", "ans": MAYA.fed + repaid(MAYA.ab, PRIME, 120), "alts": [2194929], "hint": "$12,000 + the Alberta total."}]})
	await T.ask("haddad", LOAN_QS[0], "q-grant", "Loans vs. grants")


func mypay(T) -> void:
	await quest(T, "Go home and plan how you’d pay", "table")
	var p: Dictionary = P(T.S)
	var save := 300000
	var schol := 250000
	var work: int = 0 if bool(p.paid) else (1200000 if int(p.years) == 4 else 600000)
	var loan: int = maxi(0, int(p.tuitionTotal) - save - schol - work)
	await Kit.calc2(T, {"title": "How I’d pay: " + str(p.short), "key": "q-mypay", "label": "How I’d pay: loan needed",
		"intro": "Total tuition: [b]%s[/b]. Savings and family help: [b]%s[/b]. Rutherford Scholarship: [b]%s[/b]. %s" % [
			Kit.fmt(int(p.tuitionTotal)), Kit.fmtW(save), Kit.fmtW(schol),
			("You’re paid on the job, so no summer-work money goes to tuition here." if bool(p.paid) else ("Summer work: [b]%s[/b] (sample)." % Kit.fmtW(work)))],
		"fields": [{"name": "Student loan needed", "sub": "tuition − everything else (0 if nothing is left)", "ans": loan,
			"hint": "Tuition − savings − scholarship − work."}]})
	ms(T.S).loan = loan
	T.save()
	await T.say("you", ["I’d borrow %s. The federal part is interest-free." % Kit.fmt(loan)] if loan > 0 else
		["I wouldn’t need a loan at all. Being paid while I learn really helps."])


func end1(T) -> void:
	await quest(T, "Tell Ms. Haddad about Kira’s loan", "haddad")
	await T.say("haddad", ["19%? On a $12,000 loan over 10 years, that’s about $224 a month: almost $15,000 in interest. A student loan costs a fraction of that.",
		"Now do Step 1 of your project: your pathway, and how you’d pay.",
		"Next time: return on investment. Is it worth it?"])


# ── Chapter 2: return on investment ──
func roi(T) -> void:
	await quest(T, "Ms. Haddad wants to talk about return on investment", "haddad")
	await T.say("haddad", ["ROI compares what a pathway costs with what it gives back. One simple way: how many years of higher pay does it take to pay back the true cost?",
		"Full-time at the $15 minimum wage is about $31,200 a year. That’s our baseline."])
	var k := str(ms(T.S).path)
	await Kit.calc2(T, {"title": "ROI: " + str(PATHS[k].name), "key": "q-roi", "label": "True cost and payback for my pathway",
		"show": func(body): body.add_child(T.ui.label(_path_line(T.S), "Muted")),
		"intro": "True cost = total tuition + lost earnings ($2,400 for each month in class). Round payback to one decimal.",
		"fields": [
			{"name": "True cost", "ans": true_cost(k), "hint": "%s + %d × $2,400." % [Kit.fmt(int(PATHS[k].tuitionTotal)), int(PATHS[k].monthsLost)]},
			{"name": "Extra pay each year", "sub": "salary − $31,200", "ans": extra_pay(k), "hint": "%s − $31,200." % Kit.fmtW(int(PATHS[k].salary))},
			{"name": "Payback", "sub": "true cost ÷ extra pay", "unit": "year", "ans": roundi(payback(k) * 10.0) * 10, "alts": [roundi(payback(k) * 100.0)], "hint": "True cost ÷ extra pay."}]})
	await T.ask("haddad", {"text": "What could make the real payback longer than the estimate?", "opts": [
		["Not graduating, not finding work in the field, or a weak job market where you live.", true, "Yes. ROI depends on finishing and finding work."],
		["Nothing. The estimate is exact.", false, "Real life adds risks."],
		["Getting a scholarship.", false, "A scholarship lowers the cost, which shortens payback."]]}, "q-roirisk", "What makes ROI worse")


func kira2(T) -> void:
	await quest(T, "Show Kira the numbers", "kira")
	await T.say("kira", ["Okay, do Bright Star. $20,000 a year, 2 years. Game designers from there earn about $39,000 (that’s what their brochure says)."])
	await Kit.calc2(T, {"title": "Kira’s Bright Star numbers", "key": "story-kira", "label": "Kira’s academy: true cost and payback",
		"intro": "Tuition [b]$20,000[/b] a year for [b]2 years[/b], 8 months a year in class. Salary (the brochure’s): [b]$39,000[/b]. (Sample numbers.)",
		"fields": [
			{"name": "True cost", "ans": kira_true(), "hint": "2 × $20,000 + 2 × 8 × $2,400."},
			{"name": "Payback (to one decimal)", "sub": "true cost ÷ ($39,000 − $31,200)", "unit": "year",
				"ans": roundi(kira_true() / float(KIRA.salary - BASE) * 10.0) * 10, "alts": [roundi(kira_true() / float(KIRA.salary - BASE) * 100.0)], "hint": "True cost ÷ $7,800."}]})
	await T.say("you", ["About ten years to pay back. And that’s before 19% interest on the loan.",
		"The polytechnic’s game program is a third of the tuition."])
	await T.say("kira", "Ten years?! The man said a month!")
	story(T.S).roi = 1
	T.toast("Added to your Pathway notes: Kira’s payback")
	T.save()


func pay2(T) -> void:
	await quest(T, "Ms. Haddad is running Pay for School at the School", "haddad")
	await _pay_round(T, "ch2", 2)
	await T.say("haddad", ["Now do Step 2 of your project: true cost and payback, with ALIS income data.",
		"Next time: earning while you learn."])


# ── Chapter 3: learning while you earn ──
func coop(T) -> void:
	await quest(T, "Ms. Haddad has a co-op example", "haddad")
	await T.say("haddad", ["Work-integrated learning mixes school with real work: co-op, internships and apprenticeships.",
		"In a co-op, you take turns: school terms and paid work terms. It lowers cost and builds experience."])
	await Kit.calc2(T, {"title": "Three co-op terms", "key": "q-coop", "label": "Co-op earnings",
		"intro": "Three paid co-op terms, [b]16 weeks[/b] each, [b]40 hours[/b] a week, at [b]$20[/b] an hour (sample).",
		"fields": [{"name": "Total co-op earnings", "ans": coop_earn(COOP), "hint": "$20 × 40 × 16 × 3."}]})
	await T.ask("haddad", PLAN_QS[3], "q-cred", "Credential recognition")
	var p: Dictionary = P(T.S)
	await T.typed({"id": "wil", "min": 8, "title": "Earn while I learn",
		"prompt": "For your pathway (%s): %s. How would that lower your cost or build experience?" % [str(p.short), str(p.coop)]})


func academy(T) -> void:
	story(T.S).sterlingOut = 1
	T.refresh()
	await quest(T, "Kira wants you to look at the Bright Star contract, at Quick Cash", "sterling")
	await T.say("sterling", ["Ms. Sterling, EZ Tuition Loans. And the Bright Star office is right... here. Same desk! Convenient!",
		"Here’s the contract. Sign at the bottom."])
	await Kit.inspect(T, {"title": "The Bright Star and EZ Tuition contract", "kind": "contract", "key": "story-contract",
		"label": "The academy contract: find the problems", "find": "Find the 4 problems", "cols": 3,
		"intro": "Tap every line Kira should worry about before signing.",
		"spots": [
			{"id": "rate", "label": "Loan interest: 19% a year", "bad": true, "why": "A student loan’s federal part is interest-free. 19% is very expensive.", "hint": "Compare with a student loan."},
			{"id": "cred", "label": "“Diploma recognized by Bright Star”", "bad": true, "why": "Only the academy recognizes it. Employers and other schools may not."},
			{"id": "coop", "label": "Work placements: none", "bad": true, "why": "No co-op means no paid experience and no references."},
			{"id": "refund", "label": "No refunds after day 1", "bad": true, "why": "If it’s wrong for her, she can’t get out."},
			{"id": "length", "label": "Program length: 2 years", "fine": "Two years is a normal diploma length."},
			{"id": "name", "label": "Program: Game Design", "fine": "Game design is a real field. The problem isn’t the topic."}]})
	await T.say("sterling", ["Recognized... by us. Which is a kind of recognition. Excuse me, my phone is ringing. It isn’t, but it might."])
	story(T.S).contract = 1
	T.toast("Added to your Pathway notes: the contract")
	T.save()


func pay3(T) -> void:
	await quest(T, "Another Pay for School round", "haddad")
	await _pay_round(T, "ch3", 3)
	await T.say("haddad", ["Now do Step 3 of your project: work-integrated learning, and a credential check.",
		"Next time: Plan B, and your pitch. Bring Kira."])


# ── Chapter 4: Plan B and the pitch ──
func planb(T) -> void:
	await quest(T, "Ms. Haddad wants to talk about Plan B", "haddad")
	await T.say("haddad", ["Competitive programs look at more than grades: portfolios, interviews, references, experience.",
		"Because seats are limited, a smart plan has a primary pathway, a contingency, and a rationale."])
	await T.ask("haddad", PLAN_QS[1], "q-beyond", "Beyond grades")
	var p: Dictionary = P(T.S)
	await T.ask("haddad", {"text": "Which is the best contingency for your %s plan?" % str(p.short).to_lower(), "opts": [
		[str(p.planB), true, "Yes: related, so it still leads toward your goal."],
		[str(p.planBbad), false, "That’s unrelated. Your steps so far wouldn’t help much."],
		["No Plan B. Just hope.", false, "Hope isn’t a plan."]]}, "q-planb", "Choosing a related contingency")
	await Kit.pick(T, {"id": "rationale", "title": "My plan", "kind": "pickplan",
		"intro": "Primary: [b]%s[/b]. Contingency: [b]%s[/b]. Give your rationale." % [str(p.name), str(p.planB)],
		"options": [{"k": "go", "title": "This is my plan", "icon": p.icon, "lines": [["True cost", Kit.fmt(true_cost(str(ms(T.S).path)))],
			["Payback", "%s years" % _one_dec(payback(str(ms(T.S).path)))], ["Outlook", str(p.demand)]]}],
		"reason": "My rationale (a money reason, a personal reason, and a labour market reason):",
		"tradeoff": "How I’ll strengthen my application, beyond grades:"})


func pitch(T) -> void:
	var m := ms(T.S)
	m.scene = "pitch"
	T.refresh()
	await quest(T, "The Pathway Pitch is starting at the School", "haddad")
	await T.say("haddad", ["Welcome to the Pathway Pitch! A family panel will hear your plans. Rosa and Kira are on the panel today."])
	if (m.pitch as Dictionary).is_empty():
		m.pitch = {"got": 0, "asked": {}}
	var k := str(m.path)
	var p: Dictionary = P(T.S)
	var qs := [
		["q-pitch-worth", "rosa", {"text": "Is your pathway worth the cost?", "opts": [
			["The true cost is %s, and it pays back in about %s years at the average salary." % [Kit.fmt(true_cost(k)), _one_dec(payback(k))], true, "Real numbers. I like it."],
			["Yes, every pathway is worth it.", false, "Show me the numbers."],
			["I didn’t check.", false, "That’s Kira’s mistake. Check!"]]}],
		["q-pitch-pay", "grandpa", {"text": "How will you pay?", "opts": [
			["Free money first: savings and scholarships. Then work. Then a student loan, where the federal part is interest-free.", true, "Sensible!"],
			["A 19% loan. It’s fast.", false, "Fast isn’t cheap."],
			["I’ll figure it out later.", false, "A plan needs a funding plan."]]}],
		["q-pitch-b", "rosa", {"text": "What if you don’t get in?", "opts": [
			["My contingency: %s. It’s related, so it keeps me on my path." % str(p.planB).to_lower(), true, "Good backup."],
			["Then my plan has failed.", false, "That’s what a contingency is for."],
			["I’ll pick something random.", false, "A related Plan B keeps your steps useful."]]}],
		["q-pitch-kira", "kira", {"text": "What should I check before I sign for a program?", "opts": [
			["The true cost, the payback, if the credential is recognized, work placements, and the loan’s interest rate.", true, "Okay. I’m checking all five."],
			["Just the brochure.", false, "The brochure is an ad."],
			["Nothing. Sign fast before the deal ends.", false, "Pressure to sign fast is a red flag."]]}]]
	for q in qs:
		if (m.pitch.asked as Dictionary).has(q[0]):
			continue
		var r: Dictionary = await T.ask(str(q[1]), q[2], str(q[0]), "Pathway Pitch: " + str(q[2].text))
		m.pitch.asked[q[0]] = 1
		if bool(r.first):
			m.pitch.got = int(m.pitch.got) + 1
		T.save()
		T.refresh()
	m.win = int(m.pitch.got) >= POINTS_TO_WIN
	T.save()
	await T.say("rosa", "Convinced. That’s a plan a family can get behind." if m.win else "Thank you. A few answers need work. You can replay this chapter from the Menu.")
	await T.say("kira", ["I cancelled Bright Star before classes started, so the no-refund rule never kicked in.",
		"I’m going to the polytechnic: two paid co-op terms and a real student loan."])
	story(T.S).pitch = 1
	T.save()
	await Kit.hero(T, {"who": "haddad", "lines": ["From now on, my office door has five questions for every student: true cost, payback, credential, work placements, and the loan’s rate.",
		"They’re {name}’s questions. So it’s the {name} Check."],
		"medal": "Pathway Pitch medal", "kicker": "Pathway Pitch", "title": "The {name} Check",
		"thanks": [["rosa", "Family dinner on Sunday. You’re invited."]], "reply": ["Thanks! Check before you sign. Every time."]})
	story(T.S).hero = 1
	ms(T.S).scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your plan to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	await finish(T, bool(m.win))
	var entry := str((T.S.typed.get("entry", {}) as Dictionary).get("text", "—"))
	await T.say("you", ["At the start, I said: %s." % entry, "Now I’d say: it depends on true cost, payback, co-op, and loans. Riley’s co-op probably helped a lot."])
	await T.say("haddad", ["A convinced panel, and a check named after you!" if m.win else "A check named after you! Next time, convince the panel too.",
		"Your closet has a new Co-op hoodie, and your My Plan wall has a new page.",
		"Now do Step 4 of your project: Plan B and your rationale.",
		"Show your teacher your report: Menu, then Report for my teacher."])


# ── The My Plan page and the report ──
func plan_page(S: Dictionary) -> Array:
	var k := str(ms(S).get("path", ""))
	if k == "":
		return ["Pathway Pitch", "A pathway plan."]
	var p: Dictionary = PATHS[k]
	return ["Pathway Pitch", "Primary: %s (true cost %s, payback about %s years). Plan B: %s." % [
		str(p.name), Kit.fmt(true_cost(k)), _one_dec(payback(k)), str(p.planB)]]


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	if str(m.get("path", "")) == "":
		return [{"title": "Pathway Pitch", "text": "Not started yet."}]
	var k := str(m.path)
	var p: Dictionary = PATHS[k]
	var head := [["Pathway", str(p.name)], ["Plan B", str(p.planB)]]
	if m.get("finished", false):
		head.append(["Pitch", "%d of 4 (%s)" % [int(m.pitch.got), "the panel was convinced" if m.win else "goal not reached"]])
	var out := [{"title": "Pathway Pitch", "rows": head},
		{"title": "The numbers", "text": "True cost %s; payback about %s years; loan needed %s." % [Kit.fmt(true_cost(k)), _one_dec(payback(k)), Kit.fmt(int(m.get("loan", 0)))]}]
	var rs := []
	for key in (m.get("rounds", {}) as Dictionary):
		var x: Dictionary = m.rounds[key]
		rs.append(["Chapter 2" if key == "ch2" else "Chapter 3", str(Kit.TIER_WORD.get(str(x.get("tier", "")), ""))])
	if rs.size():
		out.append({"title": "Pay for School", "rows": rs})
	out.append({"title": "The easy loan", "text": ("Solved: Kira switched to a polytechnic program with co-op and a student loan, and the counsellor’s check was named after them." if story(S).has("hero") else ("Found the contract’s problems." if story(S).has("contract") else ("Collecting clues." if story(S).has("kira1") else "Not started.")))})
	return out


func items() -> Dictionary:
	var it: Dictionary = super.items()
	it.pathway = {"name": "Pathway card", "about": "My primary pathway"}
	it.pathway_notes = {"name": "Pathway notes", "about": "The easy loan"}
	it.pathway_pitch_medal = {"name": "Pathway Pitch medal", "about": "Your check"}
	return it


func bag(S: Dictionary) -> Array:
	var m := ms(S)
	var T = Engine.get_main_loop().root.get_node("Town")
	var rich := func(text: String) -> Callable: return func(body): body.add_child(T.ui.label(text))
	var out := []
	if str(m.get("path", "")) != "":
		var k := str(m.path)
		var p: Dictionary = PATHS[k]
		out.append({"name": "Pathway card: " + str(p.short), "about": str(p.name),
			"view": rich.call("%s\n%s, %d years\nTuition: %s\nSalary: %s (ALIS 2023)\nTrue cost %s; payback about %s years." % [
				str(p.name), str(p.school), int(p.years), (Kit.fmt(int(p.tuitionYear)) + " a year") if p.tuitionYear != null else (Kit.fmt(int(p.tuitionTotal)) + " total"),
				Kit.fmtW(int(p.salary)), Kit.fmt(true_cost(k)), _one_dec(payback(k))])})
	if story(S).has("kira1"):
		out.append({"name": "Pathway notes", "about": "The easy loan", "view": rich.call("\n\n".join(_notes(S)))})
	if story(S).has("hero"):
		out.append({"name": "Pathway Pitch medal", "about": "Your check", "view": rich.call("Pathway Pitch\nTrue cost, payback, credential, work placements, loan rate.")})
	return out


func _notes(S: Dictionary) -> Array:
	var s := story(S)
	var li := []
	if s.has("kira1"): li.append("Kira: signed up for Bright Star Game Academy ($20,000 a year) with an EZ Tuition loan at 19%, approved in ten minutes.")
	if s.has("roi"): li.append("Kira’s numbers: true cost %s; at the brochure’s $39,000 salary, payback takes about %s years, before 19%% interest." % [Kit.fmt(kira_true()), _one_dec(kira_true() / float(KIRA.salary - BASE))])
	if s.has("contract"): li.append("The contract: 19% interest, a diploma “recognized by Bright Star” only, no work placements, and no refunds. The lender and the academy share a desk.")
	if s.has("pitch"): li.append("The Pathway Pitch: Kira cancelled and chose a polytechnic program with two paid co-op terms and a student loan.")
	if s.has("hero"): li.append("The Check: true cost, payback, credential, work placements, and the loan’s rate, before you sign.")
	return li


# ── Idle talk (v1's lines) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var m := ms(S)
	var s := story(S)
	var done: bool = m.get("finished", false)
	match pid:
		"haddad": return "Five questions before you sign anything." if done else "Your next goal is on the gold line at the top."
		"kira": return "Polytechnic, here I come! Co-op and a real student loan." if s.has("hero") else ("Recognized by Bright Star. Only by Bright Star." if s.has("contract") else ("Ten years to pay back? The man said a month." if s.has("roi") else "Bright Star Game Academy! So shiny!"))
		"sterling": return "EZ Tuition! Approved in ten minutes! Questions are... not encouraged."
		"cho": return "Game development diploma: two paid co-op terms."
		"rosa": return "Kira’s on a real path now. Thank you." if s.has("hero") else "My niece got a loan in ten minutes. Is that normal?"
		"sam": return "The federal part of a student loan: zero interest. People don’t believe me."
		"agent": return "Service Canada: we can help with student loan questions."
		"grandpa": return "I paid for trade school by working nights."
		"okafor": return "Big questions, big plans. Ask Ms. Haddad."
		"librarian": return "A patron asked me about programs. You seem to know your stuff."
		"avery": return "My co-op term pays for tuition. Imagine that."
		"dev": return "True cost and payback. That’s the way to compare programs."
		"jas": return "A related Plan B keeps your steps useful."
		"mayor": return "Council wants everyone to check before they sign."
		"table": return "The kitchen table. Good for big plans."
	return null


func use(thing: String, T) -> void:
	if thing == "table":
		await T.say("", "The kitchen table. Good for big plans.")
		return
	await super.use(thing, T)


# ── Between lessons (v1's HELPS, GOSSIP and mail) ──
func helps() -> Array:
	return [
		{"id": "ps9-loan", "who": "sam", "after": 0, "pay": 1000, "label": "What a loan really costs", "ask": "A customer asked what their student loan will really cost. Can you check?"},
		{"id": "ps9-loanq", "who": "grandpa", "after": 0, "pay": 500, "label": "Student loans", "ask": "My granddaughter is starting university. Can I ask you about loans?"},
		{"id": "ps9-roi", "who": "dev", "after": 1, "pay": 1000, "label": "True cost and payback", "ask": "I’m looking at a program. Is it worth it? Can you work out the payback?"},
		{"id": "ps9-plan", "who": "jas", "after": 1, "pay": 500, "label": "Plans and applications", "ask": "Can I ask you about getting into a program?"},
		{"id": "ps9-coop", "who": "avery", "after": 2, "pay": 800, "label": "Co-op earnings", "ask": "My program has co-op terms. How much would I earn?"},
		{"id": "ps9-cred", "who": "librarian", "after": 3, "pay": 500, "label": "Credentials and contingencies", "ask": "A patron asked me something about programs. Can you answer?"},
		{"id": "ps9-pay", "who": "agent", "after": 1, "pay": PAY_PAY, "label": "An extra Pay for School round", "ask": "We get so many questions about paying for school. Want to sort some?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"ps9-loan":
			var t := loan_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Sam: a loan’s real cost", "key": "help-loan-%d" % seed, "label": "A loan’s real cost",
				"intro": "An Alberta student loan of [b]%s[/b] at 4.5%% (sample) over [b]%d years[/b]: the payment is [b]%s[/b] a month." % [Kit.fmtW(int(t.P)), int(t.years), Kit.fmt(int(t.pay))],
				"fields": [
					{"name": "Total repaid", "sub": "%d payments" % (int(t.years) * 12), "ans": int(t.total), "hint": "%s × %d." % [Kit.fmt(int(t.pay)), int(t.years) * 12]},
					{"name": "Interest paid", "ans": int(t.interest), "hint": "Total repaid − %s." % Kit.fmtW(int(t.P))}]})
			await T.say("sam", "And that’s the CHEAP kind of loan. Imagine 19%.")
			return g
		"ps9-loanq":
			var r: Dictionary = await T.ask("grandpa", LOAN_QS[seed % LOAN_QS.size()], "help-loanq-%d" % seed, "Help: student loans")
			return str(r.tier)
		"ps9-roi":
			var t := roi_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Dev: true cost and payback", "key": "help-roi-%d" % seed, "label": "True cost and payback",
				"intro": "A [b]%d-year[/b] program, [b]%s[/b] a year in tuition (sample), 8 months a year in school. Average salary after: [b]%s[/b].\nLost earnings: $2,400 a month in school. Baseline: $31,200 a year. Round payback to one decimal." % [
					int(t.years), Kit.fmtW(int(t.tuition)), Kit.fmtW(int(t.salary))],
				"fields": [
					{"name": "True cost", "ans": int(t.cost), "hint": "%d × %s + %d × 8 × $2,400." % [int(t.years), Kit.fmtW(int(t.tuition)), int(t.years)]},
					{"name": "Extra pay each year", "ans": int(t.extra), "hint": "%s − $31,200." % Kit.fmtW(int(t.salary))},
					{"name": "Payback", "unit": "year", "ans": roundi(float(t.payback) * 100.0), "alts": [roundi(float(t.cost) / float(t.extra) * 100.0)], "hint": "True cost ÷ extra pay."}]})
			await T.say("dev", "Pays back in under 3 years. Not bad!" if float(t.payback) < 3.0 else "Hmm. That’s a long payback. Worth thinking about.")
			return g
		"ps9-plan":
			var r: Dictionary = await T.ask("jas", PLAN_QS[seed % PLAN_QS.size()], "help-plan-%d" % seed, "Help: plans and applications")
			return str(r.tier)
		"ps9-coop":
			var t := coop_task(seed)
			var c: Dictionary = t.c
			var g: String = await Kit.calc2(T, {"title": "Help Avery: co-op earnings", "key": "help-coop-%d" % seed, "label": "Co-op earnings",
				"intro": "%d co-op term%s, 16 weeks each, [b]%d hours[/b] a week at [b]%s[/b] an hour (sample)." % [
					int(c.terms), "" if int(c.terms) == 1 else "s", int(c.hours), Kit.fmt(int(c.wage))],
				"fields": [{"name": "Total co-op earnings", "ans": int(t.earn), "hint": "%s × %d × 16 × %d." % [Kit.fmt(int(c.wage)), int(c.hours), int(c.terms)]}]})
			await T.say("avery", "That’s tuition I don’t have to borrow. And experience!")
			return g
		"ps9-cred":
			var r: Dictionary = await T.ask("librarian", PLAN_QS[3 - (seed % 2) * 3], "help-cred-%d" % seed, "Help: credentials")
			return str(r.tier)
		"ps9-pay":
			var model = load("res://games/pathwaypitch/payfor.gd").new()
			var t: String = await play_floor(T, model, 3, "haddad", {"title": "Pay for School: an extra round",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


func gossip() -> Array:
	return [
		{"id": "g-rosa-0", "who": "rosa", "after": -1, "lines": ["My niece Kira just signed up for a game design academy. Very fancy brochure.", "She got the loan in ten minutes. Ten minutes! Is that... normal?"]},
		{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["I paid for trade school by working nights.", "Didn’t owe a dime when I finished. Tired, though. So tired."]},
		{"id": "g-sam-0", "who": "sam", "after": -1, "lines": ["Student loans from the government are some of the cheapest money around.", "The federal part charges no interest at all. People don’t believe me."]},
		{"id": "g-kira-1", "who": "kira", "after": 0, "lines": ["Bright Star Game Academy! Two years, then I make games!", "The loan is 19% but the man said I’d earn it back in, like, a month."]},
		{"id": "g-cho-1", "who": "cho", "after": 0, "lines": ["Our game development diploma has two paid co-op terms.", "Tuition is a third of that academy’s. Just saying."]},
		{"id": "g-sterling-2", "who": "sterling", "after": 1, "lines": ["EZ Tuition Loans! Approved in ten minutes! No questions!", "Interest rate? Look, it’s on page nine. Somewhere."]},
		{"id": "g-haddad-2", "who": "haddad", "after": 1, "lines": ["A good program lists its graduation rate and job rate.", "If they won’t tell you, that tells you something."]},
		{"id": "g-dev-3", "who": "dev", "after": 2, "lines": ["My cousin went to Bright Star. Employers didn’t recognize the diploma.", "He’s back at the polytechnic now. Paying two loans."]},
		{"id": "g-mayor-3", "who": "mayor", "after": 2, "lines": ["Council got a complaint: the EZ loan office and Bright Star share an office manager.", "Funny how that works."]},
		{"id": "g-kira-4", "who": "kira", "after": 3, "lines": ["I switched to the polytechnic! Two co-op terms and a real student loan.", "Federal part: zero interest. ZERO. Why didn’t anyone tell me?"]},
		{"id": "g-haddad-4", "who": "haddad", "after": 3, "lines": ["The {name} Check is on my office door now: true cost, payback, credential, co-op, loan rate.", "Five questions before you sign anything."]},
		{"id": "g-rosa-4", "who": "rosa", "after": 3, "lines": ["Kira’s happy. I’m happy. My wallet is happy.", "Next family dinner, you’re invited."]}]


func mail(T, ch: int, seed: int) -> String:
	var k := mail_kind(seed, ch)
	match k:
		"loan":
			var t := loan_task(seed)
			await T.say("", "A letter from Ms. Haddad.")
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Haddad", "key": "mail-loan-%d" % ch,
				"intro": "“A payment of %s a month for %d months. Total repaid?”" % [Kit.fmt(int(t.pay)), int(t.years) * 12],
				"fields": [{"name": "Total repaid", "ans": int(t.total), "hint": "%s × %d." % [Kit.fmt(int(t.pay)), int(t.years) * 12]}]})
		"roi":
			var r := roi_task(seed)
			await T.say("", "A letter from Ms. Haddad.")
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Haddad", "key": "mail-roi-%d" % ch,
				"intro": "“A true cost of %s, and %s extra pay a year. Payback, to one decimal?”" % [Kit.fmt(int(r.cost)), Kit.fmt(int(r.extra))],
				"fields": [{"name": "Payback", "unit": "year", "ans": roundi(float(r.payback) * 100.0),
					"alts": [roundi(float(r.cost) / float(r.extra) * 100.0)], "hint": "True cost ÷ extra pay."}]})
		"coop":
			var c := coop_task(seed)
			await T.say("", "A letter from Ms. Haddad.")
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Haddad", "key": "mail-coop-%d" % ch,
				"intro": "“%d term(s) of 16 weeks, %d hours a week, at %s an hour. Total?”" % [int(c.c.terms), int(c.c.hours), Kit.fmt(int(c.c.wage))],
				"fields": [{"name": "Co-op earnings", "ans": int(c.earn), "hint": "Wage × hours × weeks × terms."}]})
	var q: Dictionary = PLAN_QS[seed % PLAN_QS.size()] if k == "plan" else LOAN_QS[seed % LOAN_QS.size()]
	await T.say("", "A letter from Ms. Haddad. She has a question.")
	var r: Dictionary = await T.ask("haddad", q, "mail-q-%d-%s" % [ch, str(q.id)], "Town Mail: " + str(q.label))
	return str(r.tier)
