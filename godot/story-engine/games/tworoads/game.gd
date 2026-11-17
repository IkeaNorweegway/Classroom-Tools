# Two Roads: Pathways Night (CEFL Grade 7 Post-Secondary Pathways, companion to the project Two Roads). LO 7-PS.
# The v1 mission (public/materials/cefl/town/missions/7-post-secondary.js) on the five-area town. Four chapters, one after
# each project step: Four kinds of pathways (campus tours) · The true cost · Shortages and surpluses · Making the choice.
# You advise one family whose teen has two roads, and present at Pathways Night.
# Model (v1's MODEL block): three families, each with two roads; true cost = total tuition + lost earnings ($2,400 a month in
# school full-time, the project's figure; an apprentice loses only the weeks in class). Goal: the family takes your advice,
# meaning at least 3 of 4 first-try answers to their questions at Pathways Night. The Campus Fair game (kit sortRush) counts
# the visitors you help; it never changes the goal.
# Side story, "The road Tyler didn't take": Mo's nephew Tyler quit his electrician apprenticeship for a university program he
# dislikes. Mo's worry (Ch 1) → Tyler's true cost (Ch 2) → the electrician shortage, and who told Tyler "university is the
# only real choice": Mo himself (Ch 3) → at Pathways Night you show both roads fairly; Tyler goes back to his apprenticeship,
# and the night is named after you (Ch 4).
# Figures: U of A 2026–27 tuition $729.36 per course (10 a year); Portage College electrician apprenticeship $1,044 (periods
# 1–3) and $1,524 (period 4); Alberta's 2023–2033 forecast (shortages of more than 4,000 nurses and electricians); ALIS 2023
# wages. The polytechnic and early-learning tuitions are labelled samples. Simplifications: 8 months of school a year; an
# apprentice spends about 2 months a year in class, unpaid (some get EI then); no books, fees, travel or living costs unless
# the task says so. Not in v2 yet: the Campus hoodie for the closet.
extends "res://games/cefl_town/mission.gd"

const GameKit = preload("res://games/cefl_town/panelgames/g7.gd")

# ── Model (no nodes). Money in cents. ──
const LOST_PER_MONTH := 240000          # full-time work at $15 an hour: 40 h × 4 weeks × $15 (the project's figure)
const UA_COURSE := 72936
const UA_YEAR := 10 * UA_COURSE         # U of A 2026–27, a 3-credit course; about 10 a year
const ROADS := {
	"uni": {"name": "University degree", "school": "University of Alberta", "kind": "university", "years": 4, "months": 8,
		"tuition": [UA_YEAR, UA_YEAR, UA_YEAR, UA_YEAR], "paid": false, "learn": "Lectures, labs and essays: theory first", "sample": false},
	"appr": {"name": "Electrician apprenticeship", "school": "Portage College (classes)", "kind": "apprenticeship", "years": 4, "months": 2,
		"tuition": [104400, 104400, 104400, 152400], "paid": true, "learn": "On the job, plus a few weeks of classes a year", "sample": false},
	"poly": {"name": "Polytechnic diploma", "school": "A polytechnic", "kind": "polytechnic", "years": 2, "months": 8,
		"tuition": [650000, 650000], "paid": false, "learn": "Hands-on labs and projects", "sample": true},
	"cert": {"name": "Early learning certificate", "school": "A college", "kind": "college", "years": 1, "months": 8,
		"tuition": [450000], "paid": false, "learn": "Classes and a practicum in a daycare", "sample": true},
	"dip": {"name": "Early learning diploma", "school": "A college", "kind": "college", "years": 2, "months": 8,
		"tuition": [450000, 450000], "paid": false, "learn": "Classes and two practicums in daycares", "sample": true}}
const FAMILIES := {
	"liam": {"teen": "Liam", "who": "liamdad", "parent": "Liam’s dad", "age": 17,
		"wants": "Liam likes building things and is good at math. He could go to university or become an electrician.",
		"roads": ["uni", "appr"], "career": {"uni": "A university career (many options)", "appr": "Electrician"},
		"wage": {"appr": 3841}, "outlook": {"appr": "Shortage: Alberta may be short more than 4,000 electricians (2023–2033 forecast)."}},
	"mira": {"teen": "Mira", "who": "dev", "parent": "Dev (Mira’s big brother)", "age": 17,
		"wants": "Mira, Dev’s sister, wants to build apps. Both roads lead to software developer.",
		"roads": ["uni", "poly"], "career": {"uni": "Software developer", "poly": "Software developer"}, "wage": {"uni": 4455, "poly": 4455}, "outlook": {}},
	"avery": {"teen": "Avery", "who": "avery", "parent": "Avery", "age": 17,
		"wants": "Avery wants to work with young kids. Both roads lead to early childhood educator.",
		"roads": ["cert", "dip"], "career": {"cert": "Early childhood educator", "dip": "Early childhood educator"}, "wage": {"cert": 1905, "dip": 1905}, "outlook": {}}}
const LIAM_YEAR := {"tuition": UA_YEAR, "lost": 8 * LOST_PER_MONTH, "total": UA_YEAR + 8 * LOST_PER_MONTH}
const POINTS_TO_WIN := 3
const USUAL := [   # a career and its usual pathway (workbook Moment 1)
	["Registered nurse", "university", "A 4-year nursing degree."], ["Electrician", "apprenticeship", "A trade: paid on the job, with classes each year."],
	["Vet tech", "college", "A 2-year college diploma."], ["Teacher", "university", "A university degree in education."],
	["Plumber", "apprenticeship", "A trade, learned on the job."], ["Early childhood educator", "college", "A college certificate or diploma."],
	["Carpenter", "apprenticeship", "A trade, learned on the job."], ["Pharmacist", "university", "Years of university."],
	["Dental assistant", "college", "A short college program."]]
const BOOTHS := [{"id": "university", "label": "University"}, {"id": "college", "label": "College or polytechnic"}, {"id": "apprenticeship", "label": "Apprenticeship"}]
const MARKET := [   # shortage or surplus (workbook Moment 3)
	["300 people apply for 5 jobs at a new store", "surplus", "More workers than jobs."], ["A hospital can’t find enough nurses to fill its shifts", "shortage", "More jobs than workers."],
	["Builders wait months to hire an electrician", "shortage", "More jobs than workers."], ["80 graduates apply for 2 museum jobs", "surplus", "More workers than jobs."],
	["Daycares close rooms because they can’t hire staff", "shortage", "More jobs than workers."], ["A store gets 200 résumés for one cashier job", "surplus", "More workers than jobs."],
	["Farms can’t find enough truck drivers at harvest", "shortage", "More jobs than workers."], ["Every film school grad applies for the same 3 jobs", "surplus", "More workers than jobs."]]
const FAIR_RAW := [
	["I want a 4-year degree", "university"], ["I want to study theory and do research", "university"], ["I want to become a teacher", "university"],
	["I want to become a registered nurse", "university"], ["Lectures, essays and a bachelor’s degree, please", "university"], ["I want to be a pharmacist someday", "university"],
	["I want a 2-year hands-on diploma", "college"], ["I want to be a vet tech", "college"], ["I want to be an early childhood educator", "college"],
	["Small classes and labs, about 2 years", "college"], ["I want a 1-year certificate", "college"], ["I want a hands-on computing diploma", "college"],
	["I want to get paid while I learn", "apprenticeship"], ["I want to be an electrician", "apprenticeship"], ["I want to be a plumber", "apprenticeship"],
	["Work on job sites, plus a few weeks of classes a year", "apprenticeship"], ["I want to become a certified journeyperson", "apprenticeship"], ["I want to learn a trade from a boss on the job", "apprenticeship"]]
const FAIR_WHY := {"university": "Degrees, theory and research happen at a university.",
	"college": "Diplomas and certificates, hands-on and shorter, happen at a college or polytechnic.",
	"apprenticeship": "Trades are learned on the job, paid, with classes each year."}
const MYTHS := [
	{"id": "onlyuni", "label": "Is university the only real choice?", "text": "My neighbour says university is the only real choice. Everything else is second best. True?", "opts": [
		["No. University, college, polytechnic and apprenticeship can all lead to a good career.", 1, "Right. Different roads, different ways to learn."],
		["Yes. Only university leads to a real career.", 0, "Electricians, vet techs and many more have great careers without a degree."],
		["Yes, unless you can’t get in.", 0, "Other roads aren’t backups. They’re roads."]]},
	{"id": "paidlearn", "label": "What an apprenticeship offers", "text": "What does an apprenticeship give you that a university degree doesn’t?", "opts": [
		["Pay while you learn, on a real job site.", 1, "Yes. Apprentices earn while they train."],
		["A bachelor’s degree.", 0, "That’s a university thing."],
		["Free tuition forever.", 0, "Apprentices still pay some tuition for their classes."]]},
	{"id": "change", "label": "Can you change pathways?", "text": "If my grandson starts at college, is he stuck there?", "opts": [
		["No. Pathways are flexible. He could move to a university later, or go back to school after working.", 1, "Good. I worried for nothing."],
		["Yes. You can never switch.", 0, "Lots of people switch roads. Credits can even transfer."],
		["Yes, unless he starts over from Grade 10.", 0, "No need to start over."]]}]
const CHECK_QS := [
	{"id": "again", "label": "Why check the forecast again", "text": "The job forecast is for 2023 to 2033. Why should a Grade 7 student check it again later?", "opts": [
		["The labour market changes. A shortage now could be a surplus by the time you finish school.", 1, "Right. Check close to when you choose."],
		["There’s no need. Forecasts never change.", 0, "They change all the time."],
		["Only adults need to check forecasts.", 0, "Anyone choosing a pathway should check."]]},
	{"id": "why", "label": "Why check the labour market", "text": "Why look at the labour market before choosing a pathway?", "opts": [
		["To see if there are likely to be jobs when you finish.", 1, "Yes. It helps, along with what you enjoy."],
		["To find out which school is the most fun.", 0, "The labour market is about jobs and workers."],
		["So you can skip thinking about your interests.", 0, "Interests still matter most. The market is one more thing to weigh."]]}]
const TRADE_QS := [
	{"id": "priya", "label": "A trade-off: vet tech or vet", "text": "Priya chose to be a vet tech, not a vet. What is she giving up?", "opts": [
		["Higher pay and the chance to do surgery. She gains years and much less cost.", 1, "Right. A trade-off, and it fits her goal."],
		["Nothing at all.", 0, "Every choice gives something up."],
		["Working with animals.", 0, "Both roads work with animals every day."]]},
	{"id": "grades", "label": "Why Grades 10–12 matter", "text": "Why do my high school courses and grades matter for post-secondary?", "opts": [
		["Most programs choose students using their high school courses and grades.", 1, "Yes. Choices in Grades 10–12 open doors."],
		["They don’t. Everyone gets in.", 0, "Many programs are competitive."],
		["Only for university, never for college or trades.", 0, "Many college and trade program have course requirements too."]]},
	{"id": "longer", "label": "What a longer pathway costs", "text": "What might someone give up by choosing a longer pathway?", "opts": [
		["Years of earnings, and more tuition.", 1, "Yes: time and money."],
		["Nothing. Longer is always better.", 0, "Longer means more time and money. Sometimes it’s worth it, sometimes not."],
		["Their high school diploma.", 0, "You keep your diploma."]]}]
const TOURS := [["ames", "Dr. Ames at the University"], ["cho", "Ms. Cho at the Polytechnic"], ["banks", "Instructor Banks at the Trades Centre"]]


func fmt(c) -> String:
	return Kit.fmt(c)


func fmtW(c) -> String:
	return Kit.fmtW(c)


static func tuition_of(rk: String) -> int:
	var t := 0
	for x in ROADS[rk].tuition:
		t += int(x)
	return t


static func lost_of(rk: String) -> int:
	var r: Dictionary = ROADS[rk]
	return int(r.years) * int(r.months) * LOST_PER_MONTH


static func true_cost(rk: String) -> int:
	return tuition_of(rk) + lost_of(rk)


# ── Help and mail generators (v1's HELP block), on fresh seeds ──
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


static func usual_task(seed: int) -> Array:
	var r := rng(seed * 13 + 1)
	rnd(r)
	var out := []
	for k in ["university", "college", "apprenticeship"]:
		out += pick_n(r, USUAL.filter(func(x): return x[1] == k), 1)
	return out


static func market_task(seed: int) -> Array:
	var r := rng(seed * 17 + 3)
	rnd(r)
	var s := pick_n(r, MARKET.filter(func(x): return x[1] == "shortage"), 2)
	var u := pick_n(r, MARKET.filter(func(x): return x[1] == "surplus"), 2)
	return pick_n(r, s + u, 4)


static func cost_task(seed: int) -> Dictionary:
	var r := rng(seed * 19 + 5)
	rnd(r)
	var years: int = [1, 2, 3, 4][int(rnd(r) * 4)]
	var months := 8
	var tuition := (3000 + int(rnd(r) * 9) * 500) * 100
	return {"years": years, "months": months, "tuition": tuition, "total_tuition": years * tuition,
		"lost": years * months * LOST_PER_MONTH, "true_cost": years * tuition + years * months * LOST_PER_MONTH}


static func periods_task(seed: int) -> Dictionary:
	var r := rng(seed * 23 + 7)
	rnd(r)
	var n: int = [3, 4][int(rnd(r) * 2)]
	var a := (900 + int(rnd(r) * 7) * 50) * 100
	var last := a + (int(rnd(r) * 6) + 2) * 5000
	var list := []
	for i in n - 1:
		list.append(a)
	list.append(last)
	var total := 0
	for x in list:
		total += int(x)
	return {"periods": list, "total": total}


static func mail_kind(seed: int, last_ch: int) -> String:
	var k := ["usual"]
	if last_ch >= 1:
		k.append("cost")
	if last_ch >= 2:
		k.append("market")
	if last_ch >= 3:
		k.append("trade")
	return k[int(rnd(rng(seed * 7 + 3)) * k.size())]


static func _sort_items(list: Array) -> Array:
	var out := []
	for i in list.size():
		out.append({"id": "i%d" % i, "text": list[i][0], "bin": list[i][1], "why": list[i][2] if list[i].size() > 2 else ""})
	return out


static func fair_cfg(seed: int, leave: bool) -> Dictionary:
	var items := []
	for i in FAIR_RAW.size():
		items.append({"t": "“" + str(FAIR_RAW[i][0]) + "”", "bin": str(FAIR_RAW[i][1]), "why": FAIR_WHY[str(FAIR_RAW[i][1])]})
	return {"id": "fair", "name": "Campus Fair", "bins": BOOTHS, "items": items, "win": [7500, 5500], "think": 1500,
		"th": [[15, 6], [15, 6]], "scoreWord": "Visitors helped", "seed": seed, "secs": 60, "leave": leave,
		"how": "[b]Campus Fair.[/b] Visitors tell you what they want. Send each one to the right booth: [b]University[/b], [b]College or polytechnic[/b], or [b]Apprenticeship[/b]."}


# ── The mission ──
func _init() -> void:
	id = "7-post-secondary"
	title = "Two Roads: Pathways Night"
	unit_label = "CEFL Grade 7 · Post-Secondary Pathways · Project: Two Roads"
	i_can = "I can compare two post-secondary pathways by true cost, time, how you learn and jobs, and name the trade-off."
	blurb = "This is a model. U of A and Portage College tuition are real (2026–27); amounts marked “sample” are examples. Lost earnings use $2,400 a month. The people are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "haddad"
	guide_place = "the School"


func chapters() -> Array:
	return [
		{"name": "Four kinds of pathways", "step": "Step 1", "moment": "Moment 1: four kinds of pathways"},
		{"name": "The true cost", "step": "Step 2", "moment": "Moment 2: the true cost"},
		{"name": "Shortages and surpluses", "step": "Step 3", "moment": "Moment 3: shortages and surpluses"},
		{"name": "Making the choice", "step": "Step 4", "moment": "Moment 4: making the choice"}]


func init_state(m: Dictionary) -> void:
	m.merge({"fam": "", "stamps": {}, "fair": {}, "costs": {}, "night": {}, "scene": "", "tour": false})


var _patched := false

func maps() -> Dictionary:
	var m: Dictionary = super.maps()
	if not _patched:
		_patched = true
		for p in m.home.props:
			if str(p.get("k", "")) == "desk":
				p["id"] = "table"
				p["label"] = "Kitchen table"
	return m


const HADDAD_LOOK := {"skin": 3, "hair": "#231a14", "hair_style": 2, "shirt": "#2e9a9a", "pants": "#3b3f5c", "glasses": true}
const AMES_LOOK := {"skin": 5, "hair": "#8a8580", "hair_style": 0, "shirt": "#3f8fd2", "pants": "#2f2f38"}
const CHO_LOOK := {"skin": 2, "hair": "#231a14", "hair_style": 1, "shirt": "#e2574c", "pants": "#3b3f5c"}
const BANKS_LOOK := {"skin": 4, "hair": "#231a14", "hair_style": 4, "shirt": "#e8892a", "pants": "#3b3f5c", "outfit": "hardhat"}
const TYLER_LOOK := {"skin": 4, "hair": "#5a3a22", "hair_style": 0, "shirt": "#8a9096", "pants": "#2f3a5c"}
const LIAMDAD_LOOK := {"skin": 1, "hair": "#5a3a22", "hair_style": 0, "shirt": "#4caf7a", "pants": "#3b3f5c"}


func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.haddad = {"name": "Ms. Haddad", "role": "School counsellor", "map": "school", "x": 4, "y": 3, "dir": "down", "look": HADDAD_LOOK}
	out.ames = {"name": "Dr. Ames", "role": "University", "map": "university", "x": 4, "y": 3, "dir": "down", "look": AMES_LOOK}
	out.cho = {"name": "Ms. Cho", "role": "Polytechnic", "map": "polytechnic", "x": 4, "y": 3, "dir": "down", "look": CHO_LOOK}
	out.banks = {"name": "Instructor Banks", "role": "Trades Centre", "map": "trades", "x": 4, "y": 3, "dir": "down", "look": BANKS_LOOK}
	out.tyler = {"name": "Tyler", "role": "Mo’s nephew", "map": "university", "x": 2, "y": 4, "dir": "right", "look": TYLER_LOOK}
	out.liamdad = {"name": "Liam’s dad", "role": "Parent", "map": "community", "x": 6, "y": 3, "dir": "down", "look": LIAMDAD_LOOK}
	return out


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "night":
		match pid:
			"haddad":
				return {"map": "community", "x": 4, "y": 3, "dir": "down"}
			"tyler":
				return {"map": "community", "x": 1, "y": 3, "dir": "down"}
			"worker":
				return {"map": "community", "x": 2, "y": 3, "dir": "down"}
			"grandpa":
				return {"map": "community", "x": 7, "y": 3, "dir": "down"}
			"dev":
				return {"map": "community", "x": 6, "y": 3, "dir": "down"} if str(m.fam) == "mira" else null
			"avery":
				return {"map": "community", "x": 6, "y": 3, "dir": "down"} if str(m.fam) == "avery" else null
			"liamdad":
				return {"map": "community", "x": 6, "y": 3, "dir": "down"} if str(m.fam) == "liam" else null
	match pid:
		"haddad":
			return {"map": "school", "x": 4, "y": 3, "dir": "down"}
		"ames":
			return {"map": "university", "x": 4, "y": 3, "dir": "down"}
		"cho":
			return {"map": "polytechnic", "x": 4, "y": 3, "dir": "down"}
		"banks":
			return {"map": "trades", "x": 4, "y": 3, "dir": "down"}
		"tyler":
			if not s.has("tylerOut"):
				return null
			if s.has("hero"):
				return {"map": "trades", "x": 6, "y": 4, "dir": "left"}
			return {"map": "university", "x": 2, "y": 4, "dir": "right"}
		"liamdad":
			return null
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"scene": "", "story": {}}}, {"ms": {"scene": "", "story": {"tylerOut": 1}}},
		{"ms": {"scene": "night", "fam": "liam", "story": {"tylerOut": 1}}},
		{"ms": {"scene": "night", "fam": "mira", "story": {"tylerOut": 1}}},
		{"ms": {"scene": "", "story": {"tylerOut": 1, "hero": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "Advising", "value": FAMILIES[m.fam].teen if str(m.get("fam", "")) != "" else "—"}]
	out.append({"label": "Stamps", "value": "%d / 3" % (m.stamps as Dictionary).size()})
	if not (m.get("night", {}) as Dictionary).is_empty():
		out.append({"label": "Convinced", "value": "%d / 4" % int(m.night.get("got", 0))})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "tours", "usual", "fair1", "hunch", "end1", "gate:1",
		"chapter:1", "liamyear", "famcost", "tyler2", "end2", "gate:2",
		"chapter:2", "market", "fair2", "tyler3", "end3", "gate:3",
		"chapter:3", "priya", "decide", "night", "finale"]


# ── Chapter 1 ──
func meet(T) -> void:
	await quest(T, "Go to the School and meet Ms. Haddad, the counsellor", "haddad")
	await T.say("haddad", ["Hi! You must be {name}. I’m Ms. Haddad, the school counsellor.",
		"Pathways Night is coming. Families come to get advice about school after high school. That’s called post-secondary.",
		"This year, students give the advice. Including you!"])
	await T.say("haddad", ["First, a puzzle. Sam and Jess are both software developers in Calgary.",
		"Sam went to university for 4 years. Jess went to a polytechnic for 2 years. They do the same job today."])
	var i: int = await T.choose("haddad", "Who made the better choice?", ["Sam: university is better", "Jess: shorter is better", "Maybe both, for different people"])
	T.S.typed["entry"] = {"prompt": "Sam and Jess: who made the better choice?", "text": ["Sam", "Jess", "Both, for different people"][i]}
	await T.say("haddad", ["Keep that answer. We’ll check it at the end.", "Now, here’s who needs your advice. Pick one family."])
	var keys := ["liam", "mira", "avery"]
	var j: int = await T.choose("haddad", "Which family will you help?", ["Liam: university or an electrician apprenticeship?",
		"Mira: university or polytechnic, to build apps?", "Avery: a 1-year certificate or a 2-year diploma, to work with kids?"])
	ms(T.S).fam = keys[j]
	T.toast("Added to your Bag: Family card: " + str(FAMILIES[keys[j]].teen))
	T.refresh()
	await T.say("haddad", ["Great. Before you can compare roads, you need to see them. Tour all three campuses on College Hill."])


func tour(T, who: String) -> void:
	var L := {
		"ames": [["Welcome to the University! Degrees take about 4 years here.", "You learn a lot of theory: lectures, labs, essays, research.", "Nurses, teachers, engineers and many more start here."], "University: about 4 years, theory first. A degree."],
		"cho": [["Welcome to the Polytechnic! Most of our diplomas take 2 years.", "It’s hands-on: labs, projects, real equipment. Colleges are a lot like this too.", "And our apprentices come here for a few weeks of classes each year."], "Polytechnic or college: 1–2 years, hands-on. A diploma or certificate."],
		"banks": [["Welcome to the Trades Centre! An apprenticeship is a job and a school in one.", "You work for an employer and get paid while you learn. Then a few weeks of classes each year.", "An electrician apprenticeship takes about 4 years. Then you write an exam to become a certified journeyperson."], "Apprenticeship: about 4 years, paid on the job, short classes each year."]}
	var d: Array = L[who]
	await T.say(who, d[0])
	ms(T.S).stamps[who] = d[1]
	T.toast("Campus stamp (%d of 3)" % (ms(T.S).stamps as Dictionary).size())
	T.save()
	T.refresh()


func tours(T) -> void:
	ms(T.S).tour = true
	T.save()
	while true:
		var left := []
		for t in TOURS:
			if not (ms(T.S).stamps as Dictionary).has(t[0]):
				left.append(t)
		if left.is_empty():
			break
		var names := []
		for t in left:
			names.append(str(t[1]))
		await quest(T, "Tour the campuses: %s (%d of 3 stamps)" % [", ".join(names), 3 - left.size()], str(left[0][0]))
		await tour(T, str(left[0][0]))
	ms(T.S).tour = false
	T.save()


func talk(pid: String, T) -> void:   # a campus tour out of order still counts
	var m := ms(T.S)
	if bool(m.get("tour", false)) and ["ames", "cho", "banks"].has(pid) and not (m.stamps as Dictionary).has(pid):
		await tour(T, pid)
		var left := []
		for t in TOURS:
			if not (m.stamps as Dictionary).has(t[0]):
				left.append(t)
		T.set_goal_text("Tour the campuses: %d of 3 stamps. Keep going." % (3 - left.size()))
		return
	await super.talk(pid, T)


func usual(T) -> void:
	await quest(T, "Show Ms. Haddad your campus stamps", "haddad")
	await T.say("haddad", "Three stamps! So which road usually leads where? Try these.")
	await Kit.sort(T, {"title": "Careers and their usual pathways", "kind": "usual", "key": "q-usual", "label": "Match careers to their usual pathway",
		"intro": "Sort each career by its usual pathway.", "bins": BOOTHS, "items": _sort_items(USUAL.slice(0, 6))})


func fair_shift(T, key: String, n: int) -> void:
	var m := ms(T.S)
	if not (m.fair as Dictionary).has(key):
		await GameKit.sort_rush(T, fair_cfg(int(T.S.seed) * 41 + n, false))
		m.fair[key] = {"tier": GameKit.last.game, "score": GameKit.last.score}
		T.save()
		T.refresh()
	var t := str(m.fair[key].tier)
	await T.say("haddad", "You know your roads! Every visitor found the right booth." if t == "great" else
		("Thanks for the help. Most people found the right booth." if t == "ok" else
		("No problem. I’ve got the table." if t == "skip" else "It gets busy, doesn’t it? Next time, think: degree, diploma, or paid on the job?")))


func fair1(T) -> void:
	await T.say("haddad", ["The Campus Fair is today, in the gym. Visitors don’t know which booth to go to.",
		"Can you work the info table for a minute?"])
	await fair_shift(T, "ch1", 1)


func hunch(T) -> void:
	story(T.S).mo1 = 1
	T.refresh()
	await quest(T, "Mo is at the building site. He looks worried.", "worker")
	await T.say("worker", ["Hey. You were on College Hill today? Did you see my nephew Tyler?",
		"He was an electrician apprentice. Good at it, too. Then he quit and started university.",
		"Now he says he’s miserable. And it’s costing a fortune. But university is the best road. Right?"])
	await T.say("you", ["I just learned there are four kinds of roads. I don’t know which one is right for Tyler.",
		"But I’ll find out more. I’ll keep notes."])
	await T.say("worker", "Thanks, kid. He won’t talk to me about it.")
	T.toast("Added to your Bag: Road notes")
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Ms. Haddad about Tyler", "haddad")
	await T.ask("haddad", MYTHS[0], "q-onlyuni", "Is university the only real choice?")
	await T.typed({"id": "apprOffers", "title": "In your own words", "prompt": "Name one thing an apprenticeship offers that university does not. Why might that matter to someone?"})
	await T.say("haddad", ["Good thinking. Now do Step 1 of your project: pick a career and two roads.",
		"Next time: the true cost. It’s bigger than tuition. A lot bigger."])


# ── Chapter 2 ──
func liamyear(T) -> void:
	await quest(T, "Sam at the bank wants to show you something about cost", "sam")
	await T.say("sam", ["Here’s a secret. Tuition is only part of what school costs.",
		"While you’re in school full-time, you’re not earning. That’s called lost earnings. Add it to tuition and you get the true cost.",
		"Try one year at the University of Alberta, living at home."])
	await Kit.calc2(T, {"title": "One year at the U of A (2026–27)", "key": "q-liamyear", "label": "True cost of one year at university",
		"intro": "A full year is about [b]10 courses[/b] at [b]$729.36[/b] each. School runs about [b]8 months[/b]. Full-time work at $15 an hour is about [b]$2,400 a month[/b].",
		"fields": [{"name": "Tuition for one year", "sub": "10 × $729.36", "ans": LIAM_YEAR.tuition, "hint": "10 × 729.36."},
			{"name": "Lost earnings", "sub": "8 months × $2,400", "ans": LIAM_YEAR.lost, "hint": "8 × 2,400."},
			{"name": "True cost for one year", "sub": "tuition + lost earnings", "ans": LIAM_YEAR.total, "hint": "Add them."}]})
	await T.say("sam", ["$26,493.60 for one year, before books and bus fare! And look: the lost earnings are bigger than the tuition.",
		"Most of the true cost is hidden."])


func cost_calc(T, rk: String) -> void:
	var r: Dictionary = ROADS[rk]
	var tl: Array = r.tuition
	var tuition_hint := "%d × %s." % [int(r.years), fmt(int(tl[0]))]
	if tl.size() > 1 and int(tl[0]) != int(tl[tl.size() - 1]):
		var bits := []
		for x in tl:
			bits.append(fmt(int(x)))
		tuition_hint = "Add the periods: " + " + ".join(bits) + "."
	var sub := "%d × %s" % [int(r.years), fmt(int(tl[0]))]
	if tl.size() > 1 and int(tl[0]) != int(tl[tl.size() - 1]):
		sub = "add the periods"
	await Kit.calc2(T, {"title": "True cost: " + str(r.name), "key": "q-cost-" + rk, "label": "True cost: " + str(r.name),
		"intro": "%s at %s: %d %s, about [b]%d months a year in class[/b]%s. Lost earnings: [b]$2,400 a month[/b] in class." % [
			str(r.name), str(r.school), int(r.years), "year" if int(r.years) == 1 else "years", int(r.months),
			", [b]paid on the job[/b] the rest of the year" if bool(r.paid) else ""],
		"show": func(body): _fam_view(T, body, T.S),
		"fields": [{"name": "Total tuition", "sub": sub, "ans": tuition_of(rk), "hint": tuition_hint},
			{"name": "Lost earnings", "sub": "%d × %d months × $2,400" % [int(r.years), int(r.months)], "ans": lost_of(rk), "hint": "%d × %d × 2,400." % [int(r.years), int(r.months)]},
			{"name": "True cost", "sub": "total tuition + lost earnings", "ans": true_cost(rk), "hint": "Add the total tuition and the lost earnings."}]})


func famcost(T) -> void:
	var m := ms(T.S)
	var f: Dictionary = FAMILIES[m.fam]
	await quest(T, "Go to the kitchen table and work out the true cost of both roads for " + str(f.teen), "table")
	for rk in f.roads:
		if (m.costs as Dictionary).has(rk):
			continue
		await cost_calc(T, str(rk))
		m.costs[rk] = true
		T.save()
	var A: String = f.roads[0]
	var B: String = f.roads[1]
	var lo: String = A if true_cost(A) <= true_cost(B) else B
	var hi: String = B if lo == A else A
	await Kit.calc2(T, {"title": "Which road costs less?", "key": "q-costdiff", "label": "Which road costs less, and by how much",
		"intro": "%s has the lower true cost. By how much?" % str(ROADS[lo].name),
		"show": func(body): _cost_view(T, body, m),
		"fields": [{"name": "Difference in true cost", "sub": "%s − %s" % [str(ROADS[hi].name), str(ROADS[lo].name)],
			"ans": true_cost(hi) - true_cost(lo), "hint": "%s − %s." % [fmt(true_cost(hi)), fmt(true_cost(lo))]}]})
	T.toast("Added to your Bag: True cost table")
	T.refresh()


func tyler2(T) -> void:
	story(T.S).tylerOut = 1
	T.refresh()
	await quest(T, "Find Tyler at the University", "tyler")
	await T.say("tyler", ["You’re the one my uncle sent? Fine. Sit.",
		"Everyone said university was the only real choice. So I quit my apprenticeship. Now I’m paying tuition AND I don’t get paid."])
	await T.say("you", ["Let me show you something. One year here costs about $26,493.60 in true cost. Four years is %s." % fmt(true_cost("uni")),
		"Your apprenticeship’s true cost was about %s. For all four years." % fmt(true_cost("appr"))])
	await T.ask("tyler", {"text": "Wait. The apprenticeship had tuition too. Why is its true cost so much lower?", "opts": [
		["You’re paid while you learn, so you only lose earnings during the weeks in class.", 1, "Huh. I never thought of it that way."],
		["Because apprenticeships are worse, so they cost less.", 0, "Cost isn’t the same as worth. It’s about lost earnings."],
		["Because tuition is the whole cost.", 0, "Tuition is only part. Lost earnings are the hidden part."]]}, "story-tyler", "Why an apprenticeship’s true cost is lower")
	await T.say("tyler", "So I gave up getting paid... to pay. Huh.")
	story(T.S).tyler = 1
	T.toast("Added to your Road notes: Tyler’s true cost")
	T.save()


func end2(T) -> void:
	await quest(T, "Tell Ms. Haddad what you found", "haddad")
	await T.typed({"id": "hidden", "title": "In your own words", "prompt": "Most of the true cost is hidden. What is the hidden part, and why can it be bigger than tuition?"})
	await T.say("haddad", ["Exactly. Now do Step 2 of your project: the true cost of both roads.",
		"Next time: jobs. Will there be work when you finish? That’s the labour market."])


# ── Chapter 3 ──
func market(T) -> void:
	await quest(T, "Mx. Lin at the library has the job forecast", "librarian")
	await T.say("librarian", ["The labour market is all the people looking for work and all the employers looking for workers.",
		"A shortage means more jobs than workers. A surplus means more workers than jobs.",
		"Alberta’s forecast for 2023 to 2033 says we may be short more than 4,000 nurses and more than 4,000 electricians."])
	await Kit.sort(T, {"title": "Shortage or surplus?", "kind": "market", "key": "q-market", "label": "Shortage or surplus",
		"intro": "Sort each one.", "bins": [{"id": "shortage", "label": "Shortage"}, {"id": "surplus", "label": "Surplus"}],
		"items": _sort_items(MARKET.slice(0, 6))})
	await T.ask("librarian", CHECK_QS[0], "q-again", "Why check the forecast again later")


func fair2(T) -> void:
	await quest(T, "The Campus Fair is back at the School. Ms. Haddad needs you.", "haddad")
	await fair_shift(T, "ch3", 3)


func tyler3(T) -> void:
	await quest(T, "Tell Tyler what the forecast says", "tyler")
	await T.say("you", ["Tyler, the forecast says Alberta may be short more than 4,000 electricians.",
		"That means jobs waiting for people like you."])
	await T.say("tyler", ["I knew the shop was busy. I didn’t know it was that busy.",
		"You want to know who told me university was the only real choice? My uncle. Mo.",
		"He said, “Don’t end up like me.” He meant well. But I liked ending up like him."])
	story(T.S).shortage = 1
	story(T.S).source = 1
	T.toast("Added to your Road notes: who told Tyler")
	T.save()
	await quest(T, "Go talk to Mo at the building site", "worker")
	await T.say("worker", ["He told you? Yeah. It was me.",
		"I never went past high school. I thought university was the only way to do better than me.",
		"But I love building. Why did I tell him to run from it?"])
	await T.say("you", ["Both roads can lead to a good career. You just have to look at both fairly.",
		"Come to Pathways Night. Bring Tyler."])
	await T.say("worker", "I’ll be there. Front row.")


func end3(T) -> void:
	await quest(T, "Check in with Ms. Haddad", "haddad")
	await T.say("haddad", ["Now do Step 3 of your project: the job outlook for your career.",
		"Next time: Pathways Night! You’ll make a choice and defend it. Bring your true cost table."])


# ── Chapter 4 ──
func priya(T) -> void:
	await quest(T, "Ms. Haddad has one last example before Pathways Night", "haddad")
	await T.say("haddad", ["Priya loves animals. She could be a vet (many years of university, very hard to get in) or a vet tech (a 2-year diploma).",
		"Both work with animals every day."])
	await T.ask("haddad", TRADE_QS[0], "q-priya", "A trade-off: vet tech or vet")
	await T.ask("haddad", TRADE_QS[1], "q-grades", "Why Grades 10–12 matter")


func decide(T) -> void:
	var m := ms(T.S)
	var f: Dictionary = FAMILIES[m.fam]
	await quest(T, "Go home and decide which road to recommend for " + str(f.teen), "table")
	var options := []
	for rk in f.roads:
		var r: Dictionary = ROADS[rk]
		var lines := [["Time", "%d %s" % [int(r.years), "year" if int(r.years) == 1 else "years"]],
			["True cost", fmt(true_cost(rk))], ["How you learn", str(r.learn)],
			["Paid while learning?", "Yes" if bool(r.paid) else "No"], ["Leads to", str(f.career[rk])]]
		if (f.wage as Dictionary).has(rk):
			lines.append(["Average wage", fmt(int(f.wage[rk])) + "/h (2023)"])
		if (f.outlook as Dictionary).has(rk):
			lines.append(["Outlook", str(f.outlook[rk])])
		options.append({"k": rk, "title": str(r.name), "lines": lines})
	var res: Dictionary = await Kit.pick(T, {"id": "decide", "title": "Our recommendation for " + str(f.teen),
		"intro": str(f.wants) + " Weigh everything, then pick one road to recommend.", "options": options,
		"reason": "Our main reason:", "tradeoff": "The trade-off (what %s gives up on this road), and why it’s OK:" % str(f.teen),
		"foot": "There’s no wrong road here. You need a reason and a trade-off."})
	ms(T.S).pick = str(res.pick)
	T.save()
	T.toast("Added to your Bag: Recommendation card")
	T.refresh()


func night(T) -> void:
	var m := ms(T.S)
	var f: Dictionary = FAMILIES[m.fam]
	m.scene = "night"
	T.refresh()
	await quest(T, "Pathways Night is starting at the Community Centre!", "haddad")
	await T.say("haddad", ["Welcome to Pathways Night! Families, ask our students anything.",
		"{name} is advising " + ("Avery" if str(m.fam) == "avery" else str(f.parent)) + "."])
	if (m.night as Dictionary).is_empty():
		m.night = {"got": 0, "asked": {}}
	var pick := str(m.get("pick", str(f.roads[0])))
	var other := str(f.roads[0]) if str(f.roads[1]) == pick else str(f.roads[1])
	var who := str(FAMILIES[m.fam].who)
	var cn := str(ROADS[pick].name).to_lower()
	var on := str(ROADS[other].name).to_lower()
	var qs := [
		["q-night-worth", who, {"text": "Why is %s worth the cost?" % cn, "opts": [
			["We compared the true cost, the time, how you learn and the jobs, and this road fits %s best." % str(f.teen), 1, "That’s a real reason. Thank you."],
			["Because it has the lowest tuition.", 0, "Tuition is only part of the cost. And cost isn’t everything."],
			["Because university is always best.", 0, "Is it? Both roads can lead to a good career."]]}],
		["q-night-change", who, {"text": "What if %s changes their mind later?" % str(f.teen), "opts": [
			["Pathways are flexible. They can switch roads or go back to school later.", 1, "That takes some pressure off."],
			["Then the money is wasted and they’re stuck.", 0, "People switch roads all the time. Skills and some credits carry over."],
			["They can never change once they start.", 0, "Pathways are flexible."]]}],
		["q-night-in", who, {"text": "What if %s doesn’t get in?" % str(f.teen), "opts": [
			["Grades 10–12 courses and grades matter. And there’s another good road, or they can upgrade and apply again.", 1, "Good to know there’s a plan B."],
			["Then they can’t have any career.", 0, "There’s always another road."],
			["Everyone who applies gets in.", 0, "Many programs are competitive."]]}],
		["q-night-other", "worker", {"text": "Is %s a bad choice, then?" % on, "opts": [
			["No. Both roads can lead to a good career. They have different trade-offs.", 1, "Huh. Both roads. I wish I’d heard that sooner."],
			["Yes. It’s second best.", 0, "That’s the myth Tyler heard. Is it true?"],
			["Yes. Only the cheaper road is good.", 0, "Cheaper isn’t the same as better. It’s about fit and trade-offs."]]}]]
	for q in qs:
		if (m.night.asked as Dictionary).has(q[0]):
			continue
		var r: Dictionary = await T.ask(str(q[1]), q[2], str(q[0]), "Pathways Night: " + str(q[2].text))
		m.night.asked[q[0]] = true
		if bool(r.first):
			m.night.got = int(m.night.got) + 1
			T.toast("+1 convinced")
		T.save()
		T.refresh()
	var won: bool = int(m.night.got) >= POINTS_TO_WIN
	await T.say(who, ["You convinced us. We’re going with %s." % cn, "And we know what we’re giving up, and why it’s okay."] if won else
		["Thank you. We’re not sure yet. We need a few more answers.", "You can replay this chapter from the Menu and try again."])
	m.win = won
	T.save()
	await T.say("tyler", ["Can I say something? I quit my apprenticeship because I thought university was the only real road.",
		"{name} showed me the true cost of both. And the shortage. And that switching back isn’t failing.", "I’m going back to the job site."])
	await T.say("worker", ["That’s my nephew. I’m proud of you, Tyler. Either road. I mean it.", "And I owe this kid a thank-you."])
	story(T.S).night = 1
	T.save()
	await Kit.hero(T, {"who": "haddad", "lines": ["Every road side by side, fairly. That’s what tonight should always be.",
		"So from now on, the school will hold this every year. The {name} Two Roads Night."],
		"medal": "Two Roads medal", "kicker": "Pathways Night", "title": "The {name} Two Roads Night",
		"reply": ["Thanks, everyone! Check both roads. Every time."]})
	story(T.S).hero = 1
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your plan to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	var f: Dictionary = FAMILIES[m.fam]
	var pick := str(m.get("pick", str(f.roads[0])))
	await finish(T, bool(m.win))
	await T.say("you", ["Remember Sam and Jess, the two software developers? I said: %s." % str(T.S.typed.get("entry", {}).get("text", "I wasn’t sure")),
		"Now I think both made a good choice, for different reasons."])
	await T.say("haddad", ["Your family took your advice. And a night named after you!" if m.win else "A night named after you! And next time, go for a convinced family.",
		"Your My Plan wall has a new page.",
		"Now do Step 4 of your project: decide, and name the trade-off.",
		"Show your teacher your report: Menu, then Report for my teacher."])


func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	var f: Dictionary = FAMILIES[m.fam] if str(m.get("fam", "")) != "" else {}
	var pick := str(m.get("pick", ""))
	if f.is_empty() or pick == "":
		return ["Two Roads", "For the family, I recommended a road (to be decided)."]
	return ["Two Roads", "For %s, I recommended %s (true cost %s)." % [str(f.teen), str(ROADS[pick].name).to_lower(), fmt(true_cost(pick))]]


# ── Between lessons (v1's HELPS, GOSSIP and mail) ──
func helps() -> Array:
	return [
		{"id": "ps-usual", "who": "jas", "after": 0, "pay": 600, "label": "Match careers to pathways", "ask": "My cousin is making a poster about pathways. Can you sort these?"},
		{"id": "ps-myth", "who": "grandpa", "after": 0, "pay": 500, "label": "Pathway myths", "ask": "Help an old man with a question about schools?"},
		{"id": "ps-cost", "who": "sam", "after": 1, "pay": 1000, "label": "Work out a true cost", "ask": "A customer asked me about the true cost of a program. Can you work it out?"},
		{"id": "ps-periods", "who": "worker", "after": 1, "pay": 800, "label": "Add up apprenticeship tuition", "ask": "My buddy’s kid is starting an apprenticeship. What’s the tuition in total?"},
		{"id": "ps-market", "who": "librarian", "after": 2, "pay": 800, "label": "Shortage or surplus", "ask": "I’m making a display about jobs. Shortage or surplus? Can you sort these?"},
		{"id": "ps-check", "who": "dev", "after": 2, "pay": 500, "label": "Why check the job outlook", "ask": "Quick question about job forecasts?"},
		{"id": "ps-trade", "who": "avery", "after": 3, "pay": 500, "label": "Trade-offs", "ask": "Can you help me think about a trade-off?"},
		{"id": "ps-fair", "who": "cho", "after": 0, "pay": 800, "label": "An extra Campus Fair shift", "ask": "The Campus Fair is busy again, and I’m stuck at the Polytechnic booth. Can you take the info table?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"ps-usual":
			var t := usual_task(seed)
			var g: String = await Kit.sort(T, {"title": "Help Jas: which pathway?", "kind": "help-sort", "leave": true,
				"intro": "Each career has a usual pathway. Sort them.", "bins": BOOTHS, "items": _sort_items(t)})
			if g != "":
				await T.say("jas", "Three kinds of roads. My cousin says thanks!")
			return g
		"ps-myth":
			var q: Dictionary = MYTHS[seed % MYTHS.size()]
			return Kit.askGrade(await T.ask("grandpa", q, "help-myth", "Help: " + str(q.label)))
		"ps-cost":
			var t := cost_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Sam: a true cost", "key": "help-cost", "label": "Help: a true cost",
				"intro": "Sam: “A program takes [b]%d %s[/b], with [b]%d months[/b] of school a year. Tuition is [b]%s[/b] a year (sample). Lost earnings are $2,400 a month in school.”" % [
					int(t.years), "year" if int(t.years) == 1 else "years", int(t.months), fmtW(int(t.tuition))],
				"fields": [{"name": "Total tuition", "ans": int(t.total_tuition), "hint": "%d × %s." % [int(t.years), fmtW(int(t.tuition))]},
					{"name": "Lost earnings", "ans": int(t.lost), "hint": "%d × %d × 2,400." % [int(t.years), int(t.months)]},
					{"name": "True cost", "ans": int(t.true_cost), "hint": "Tuition + lost earnings."}]})
			if g != "":
				await T.say("sam", "Most of it is lost earnings! Who knew? You did.")
			return g
		"ps-periods":
			var t := periods_task(seed)
			var bits := []
			for x in t.periods:
				bits.append(fmtW(int(x)))
			var g: String = await Kit.calc2(T, {"title": "Help Mo: apprenticeship tuition", "key": "help-periods", "label": "Help: apprenticeship tuition",
				"intro": "Mo: “Tuition for each period of the apprenticeship (sample): %s. What’s the total? And remember, the kid gets paid on the job.”" % ", ".join(bits),
				"fields": [{"name": "Total tuition", "sub": "%d periods" % (t.periods as Array).size(), "ans": int(t.total), "hint": "Add the periods: " + " + ".join(bits) + "."}]})
			if g != "":
				await T.say("worker", "Way less than I thought. And paid the whole time on the job site!")
			return g
		"ps-market":
			var t := market_task(seed)
			var g: String = await Kit.sort(T, {"title": "Help Mx. Lin: shortage or surplus?", "kind": "help-sort", "leave": true,
				"intro": "A [b]shortage[/b] means more jobs than workers. A [b]surplus[/b] means more workers than jobs.",
				"bins": [{"id": "shortage", "label": "Shortage"}, {"id": "surplus", "label": "Surplus"}], "items": _sort_items(t)})
			if g != "":
				await T.say("librarian", "Perfect for the display. I’ll put your name on it. Small font.")
			return g
		"ps-check":
			var q: Dictionary = CHECK_QS[seed % CHECK_QS.size()]
			return Kit.askGrade(await T.ask("dev", q, "help-check", "Help: " + str(q.label)))
		"ps-trade":
			var q: Dictionary = TRADE_QS[seed % TRADE_QS.size()]
			return Kit.askGrade(await T.ask("avery", q, "help-trade", "Help: " + str(q.label)))
		"ps-fair":
			await GameKit.sort_rush(T, fair_cfg(seed, true))
			return GameKit.last.tier
	return "later"


func gossip() -> Array:
	return [
		{"id": "g-lin-0", "who": "librarian", "after": -1, "lines": ["Pathways Night is coming. Families ask students for advice.",
			"Last year someone said “just go to university.” That’s not advice. That’s a slogan."]},
		{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["I apprenticed as a mechanic at 17.",
			"Got paid to learn. Best deal I ever made. Well, that and your grandma."]},
		{"id": "g-mo-0", "who": "worker", "after": -1, "lines": ["My nephew Tyler started a university program this fall.",
			"I told him: get a degree, don’t end up like me. He doesn’t call much."]},
		{"id": "g-sam-1", "who": "sam", "after": 0, "lines": ["People ask me about student loans for tuition.",
			"Nobody asks about lost earnings. That’s the big one."]},
		{"id": "g-avery-1", "who": "avery", "after": 0, "lines": ["I toured the college. Tiny classes! Real daycares for practice!",
			"The teacher knew everyone’s name by lunch."]},
		{"id": "g-dev-1", "who": "dev", "after": 0, "lines": ["Mira wants to build apps. University or polytechnic?",
			"Same job at the end. Different roads. My brain hurts."]},
		{"id": "g-tyler-2", "who": "tyler", "after": 1, "lines": ["I miss the job site. I was good at it.",
			"Now I sit in a lecture hall and think about wiring."]},
		{"id": "g-haddad-2", "who": "haddad", "after": 1, "lines": ["A student asked me if college is “for people who can’t get into university.”",
			"I said no. It’s for people who want what college offers."]},
		{"id": "g-joe-3", "who": "banks", "after": 2, "lines": ["We can’t train electricians fast enough.",
			"Every shop in town is asking me for apprentices."]},
		{"id": "g-mayor-3", "who": "mayor", "after": 2, "lines": ["The province says Alberta may be short more than 4,000 electricians.",
			"And more than 4,000 nurses. Both roads are wide open."]},
		{"id": "g-mo-3", "who": "worker", "after": 2, "lines": ["Tyler’s doing badly in his classes. He says he misses the job site.",
			"Did I push him the wrong way?"]},
		{"id": "g-tyler-4", "who": "tyler", "after": 3, "lines": ["Back on the job site! Third-year apprentice now.",
			"And no, the university year wasn’t wasted. I learned how to study. Kind of."]},
		{"id": "g-haddad-4", "who": "haddad", "after": 3, "lines": ["The {name} Two Roads Night is on the school calendar for every year now.",
			"Every road, side by side. Fair."]},
		{"id": "g-mo-4", "who": "worker", "after": 3, "lines": ["I told Tyler I’m proud of him. Both roads.",
			"And I signed up for a night course. Never too late, right?"]}]


func mail(T, ch: int, seed: int) -> String:
	var k := mail_kind(seed, ch)
	await T.say("", "A letter from Ms. Haddad.")
	match k:
		"usual":
			var t := usual_task(seed)
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Haddad", "intro": "“Which pathway is usual for each career?”",
				"bins": BOOTHS, "items": _sort_items(t)})
		"cost":
			var c := cost_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Haddad", "key": "mail-cost-%d" % ch, "label": "Town Mail: a true cost",
				"intro": "“A %d-year program, %d months a year, %s a year in tuition (sample). Lost earnings: $2,400 a month. What is the true cost?”" % [
					int(c.years), int(c.months), fmtW(int(c.tuition))],
				"fields": [{"name": "True cost", "ans": int(c.true_cost), "hint": "%d × %s + %d × %d × 2,400." % [int(c.years), fmtW(int(c.tuition)), int(c.years), int(c.months)]}]})
		"market":
			var m := market_task(seed)
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Haddad", "intro": "“Shortage or surplus?”",
				"bins": [{"id": "shortage", "label": "Shortage"}, {"id": "surplus", "label": "Surplus"}], "items": _sort_items(m)})
	var q: Dictionary = TRADE_QS[seed % TRADE_QS.size()]
	await T.say("", "A letter from Ms. Haddad. She has a question.")
	return Kit.askGrade(await T.ask("haddad", q, "mail-trade-%d" % ch, "Town Mail: " + str(q.label)))


# ── Idle talk (v1's lines) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var m := ms(S)
	var s := story(S)
	var done: bool = m.get("finished", false)
	match pid:
		"haddad":
			return "Every road, side by side. Come back anytime." if done else "Your next goal is on the gold line at the top."
		"ames":
			return "Theory, research and a lot of reading. Some people love it. Is it you?"
		"cho":
			return "Hands-on, two years, real equipment. Want to see the robot arm? It waves."
		"banks":
			return "Paid to learn. Best deal in town. We need more apprentices, too."
		"tyler":
			return "Third-year apprentice! Back where I belong." if s.has("hero") else ("Uncle Mo meant well. I know that." if s.has("source") else ("Paying to not get paid. Still thinking about that." if s.has("tyler") else "Lecture in ten minutes. Yay."))
		"worker":
			return "Night course starts Monday. Wish me luck!" if s.has("hero") else ("I’ll be at Pathways Night. Front row." if s.has("source") else ("Did you see Tyler? Tell him to call his uncle." if s.has("mo1") else "Hard hats on! This site is busy."))
		"sam":
			return "Tuition is the price tag. True cost is the real bill."
		"librarian":
			return "The job forecast is on the second shelf. It’s a page-turner. Sort of."
		"grandpa":
			return "Paid to learn! Back in my day, that was called an apprenticeship. Still is."
		"avery":
			return "Certificate or diploma? You tell me!" if str(m.get("fam", "")) == "avery" else "Kids are the best. They tell you exactly what they think."
		"dev":
			return "Mira says hi. She’s already building an app. It’s a calculator. For cats." if str(m.get("fam", "")) == "mira" else "Payday is the best day. Pizza day is second."
		"rosa":
			return "I paid off my student loan last year. Cake was eaten."
	return null


func use(thing: String, T) -> void:
	match thing:
		"table":
			await T.say("", "The kitchen table. Good for big decisions.")
		_:
			await super.use(thing, T)


# ── The Bag and the report ──
func _fam_view(T, body: Control, S: Dictionary) -> void:
	var m := ms(S)
	if str(m.get("fam", "")) == "":
		body.add_child(T.ui.label("No family picked yet.", "Muted"))
		return
	var f: Dictionary = FAMILIES[m.fam]
	body.add_child(T.ui.label(str(f.wants)))
	for rk in f.roads:
		var r: Dictionary = ROADS[rk]
		var years := "%d %s" % [int(r.years), "year" if int(r.years) == 1 else "years"]
		Kit.doc(T, body, str(r.name), [["School", str(r.school)], ["Years", years], ["Months in class a year", "%d%s" % [int(r.months), " (paid on the job the rest)" if bool(r.paid) else ""]],
			["Tuition", "", fmt(tuition_of(rk))], ["How you learn", "", str(r.learn)]])
	body.add_child(T.ui.label("Lost earnings: $2,400 for each month in school full-time (full-time work at $15 an hour). Amounts marked “sample” are examples; look up real ones for your project.", "Muted"))


func _cost_view(T, body: Control, m: Dictionary) -> void:
	if str(m.get("fam", "")) == "":
		return
	var f: Dictionary = FAMILIES[m.fam]
	var rows := []
	for rk in f.roads:
		var c: bool = (m.costs as Dictionary).has(rk)
		rows.append([str(ROADS[rk].name), fmt(tuition_of(rk)) if c else "?", fmt(lost_of(rk)) if c else "?", fmt(true_cost(rk)) if c else "?"])
	Kit.table(T, body, rows, ["Road", "Total tuition", "Lost earnings", "True cost"])


func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var li := []
	if s.has("mo1"):
		li.append("Mo: his nephew Tyler quit an electrician apprenticeship for university, and is miserable. “University is the best road. Right?”")
	if s.has("tyler"):
		li.append("Tyler’s true cost: university, 4 years: %s. The apprenticeship, all 4 years: %s, because apprentices are paid while they learn." % [fmt(true_cost("uni")), fmt(true_cost("appr"))])
	if s.has("shortage"):
		li.append("The forecast: Alberta may be short more than 4,000 electricians (2023–2033). Tyler’s road had jobs waiting.")
	if s.has("source"):
		li.append("Who told him: Mo. “Don’t end up like me.” He meant well, but he only looked at one road.")
	if s.has("night"):
		li.append("Pathways Night: both roads, side by side. Tyler is going back to the job site.")
	if s.has("hero"):
		li.append("The %s Two Roads Night: every year, every road, fairly." % nm)
	return li


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var m := ms(S)
	var s := story(S)
	var it := []
	if str(m.get("fam", "")) != "":
		it.append({"name": "Family card: " + str(FAMILIES[m.fam].teen), "about": "Two roads", "view": func(body): _fam_view(T, body, S), "wide": true})
	if not (m.stamps as Dictionary).is_empty():
		it.append({"name": "Campus stamps", "about": "%d of 3" % (m.stamps as Dictionary).size(), "view": func(body): Kit.notes(T, body, (m.stamps as Dictionary).values())})
	if not (m.costs as Dictionary).is_empty():
		it.append({"name": "True cost table", "about": "Both roads", "view": func(body): _cost_view(T, body, m), "wide": true})
	if S.typed.has("decide") and str(m.get("pick", "")) != "":
		var d: Dictionary = S.typed["decide"]
		var pk := str(m.pick)
		it.append({"name": "Recommendation card", "about": str(ROADS[pk].name), "view": func(body): Kit.notes(T, body,
			["We recommend: " + str(ROADS[pk].name), str(d.get("text", ""))])})
	if s.has("mo1"):
		it.append({"name": "Road notes", "about": "The road Tyler didn’t take", "view": func(body): Kit.notes(T, body, _notes(S, T.player_name()))})
	if s.has("hero"):
		it.append({"name": "Two Roads medal", "about": "The %s Two Roads Night" % T.player_name(), "view": func(body): body.add_child(T.ui.label("Two Roads: for showing every road fairly: true cost, time, how you learn, and jobs."))})
	return it


func summary(S: Dictionary) -> Dictionary:
	var o: Dictionary = super.summary(S)
	var m := ms(S)
	o["fam"] = str(m.get("fam", ""))
	o["stamps"] = (m.get("stamps", {}) as Dictionary).size()
	o["fair"] = m.get("fair", {})
	o["convinced"] = int((m.get("night", {}) as Dictionary).get("got", 0))
	return o


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	if str(m.get("fam", "")) == "":
		return [{"title": "Two Roads", "text": "Not started yet."}]
	var f: Dictionary = FAMILIES[m.fam]
	var roads := []
	for k in f.roads:
		roads.append(str(ROADS[k].name))
	var head := [["Advised", "%s (%s)" % [str(f.teen), " or ".join(roads)]]]
	if m.get("finished", false):
		head.append(["Pathways Night", "%d of 4 convincing answers (%s)" % [int(m.night.get("got", 0)), "the family took the advice" if m.win else "goal not reached"]])
	head.append(["First answer about Sam and Jess", str(S.typed.get("entry", {}).get("text", "—"))])
	var out := [{"title": "Two Roads", "rows": head}]
	if not (m.costs as Dictionary).is_empty():
		var rows := []
		for rk in f.roads:
			rows.append([str(ROADS[rk].name), fmt(tuition_of(rk)), fmt(lost_of(rk)), fmt(true_cost(rk))])
		out.append({"title": "True cost", "rows": rows})
	if not (m.fair as Dictionary).is_empty():
		var fr := []
		for k in m.fair:
			var x: Dictionary = m.fair[k]
			fr.append(["Chapter 1" if k == "ch1" else "Chapter 3", str(x.score), str(Kit.TIER_WORD.get(x.tier, x.tier))])
		out.append({"title": "Campus Fair", "rows": fr})
	var wrote := []
	if S.typed.has("apprOffers"):
		wrote.append(["What an apprenticeship offers", str(S.typed["apprOffers"].get("text", ""))])
	if S.typed.has("hidden"):
		wrote.append(["The hidden part of the true cost", str(S.typed["hidden"].get("text", ""))])
	if S.typed.has("decide") and str(m.get("pick", "")) != "":
		var d: Dictionary = S.typed["decide"]
		wrote.append(["Recommendation for " + str(f.teen), "%s. %s" % [str(ROADS[str(m.pick)].name), str(d.get("text", ""))]])
	if not wrote.is_empty():
		out.append({"title": "What I wrote", "rows": wrote})
	var story_text := "Solved: showed both roads fairly; Tyler went back to his apprenticeship, and the night was named after them." if s.has("hero") else ("Found out who told Tyler university was the only road." if s.has("source") else ("Collecting clues." if s.has("mo1") else "Not started."))
	out.append({"title": "The road Tyler didn’t take", "text": story_text})
	return out
