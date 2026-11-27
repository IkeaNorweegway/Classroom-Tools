# CEFL Town v2 mission: Grade 8 Post-Secondary Pathways — "The Course Map" (v1 8-post-secondary.js).
# LO 8-PS. Guide: Ms. Haddad. Four chapters; side story "The old course guide".
# The Prereq Quiz is a live floor (games/coursemap/quiz.gd); it never changes the goal.
extends "res://games/cefl_town/mission.gd"

const GameKit = preload("res://games/cefl_town/panelgames/g8lab.gd")

# ── MODEL START — no DOM. ──
const MATH := {
	"m1": ["Math 10C", "Math 20-1", "Math 30-1"],
	"m1x": ["Math 10C", "Math 20-1", "Math 30-1", "Math 31"],
	"m2": ["Math 10C", "Math 20-2", "Math 30-2"],
	"m3": ["Math 10-3", "Math 20-3", "Math 30-3"]}
const MATH_NAMES := {
	"m1": "Math 10C → 20-1 → 30-1",
	"m1x": "Math 10C → 20-1 → 30-1, plus Math 31",
	"m2": "Math 10C → 20-2 → 30-2",
	"m3": "Math 10-3 → 20-3 → 30-3"}
const SCIENCES := [["bio", "Biology"], ["chem", "Chemistry"], ["phys", "Physics"], ["sci", "Science"]]
const OPTIONS := [["ctselec", "CTS: electrical"], ["ctshealth", "CTS: health care"], ["ctscode", "CTS: computing"], ["ctsbuild", "CTS: construction"], ["art", "Art"], ["music", "Music"], ["french", "French"]]

const PROGRAMS := {
	"eng": {"name": "Engineering degree", "kind": "University", "icon": "🏗️", "competitive": true, "req": [["ELA 30-1"], ["Math 30-1"], ["Math 31"], ["Chemistry 30"], ["Physics 30"]], "contact": "ames", "years": 4, "tuition": 729360, "sample": false},
	"nurse": {"name": "Nursing degree", "kind": "University", "icon": "🩺", "competitive": true, "req": [["ELA 30-1"], ["Math 30-1", "Math 30-2"], ["Biology 30"], ["Chemistry 30"]], "contact": "nurse", "years": 4, "tuition": 729360, "sample": false},
	"elec": {"name": "Electrician apprenticeship", "kind": "Apprenticeship", "icon": "⚡", "competitive": false, "req": [["ELA 20-1", "ELA 20-2"], ["Math 20-1", "Math 20-2"], ["Physics 20", "Science 20"]], "contact": "joe", "years": 4, "tuition": 116400, "sample": false},
	"tech": {"name": "Engineering technology diploma", "kind": "Polytechnic", "icon": "🔩", "competitive": true, "req": [["ELA 30-1", "ELA 30-2"], ["Math 30-1"], ["Physics 30", "Chemistry 30"]], "contact": "cho", "years": 2, "tuition": 650000, "sample": true},
	"vet": {"name": "Vet tech diploma", "kind": "College", "icon": "🐾", "competitive": true, "req": [["ELA 30-1", "ELA 30-2"], ["Biology 30"], ["Chemistry 20"]], "contact": "rosa", "years": 2, "tuition": 480000, "sample": true},
	"biz": {"name": "Business diploma", "kind": "College", "icon": "💼", "competitive": false, "req": [["ELA 30-1", "ELA 30-2"], ["Math 30-1", "Math 30-2"]], "contact": "sam", "years": 2, "tuition": 450000, "sample": true}}
const PROGRAM_KEYS := ["eng", "nurse", "elec", "tech", "vet", "biz"]

const MARCUS := {"ela": "1", "soc": "2", "math": "m3", "sci": {"bio": 0, "chem": 30, "phys": 0, "sci": 20}, "opts": ["art", "music"]}
const RUTHERFORD := 250000
const UA_YEAR := 729360
const POINTS_TO_WIN := 3

const AID := [{"id": "scholar", "label": "Scholarship", "icon": "🏆"}, {"id": "bursary", "label": "Bursary", "icon": "🤝"}, {"id": "grant", "label": "Grant", "icon": "🎁"}, {"id": "loan", "label": "Loan", "icon": "🔁"}]
const AID_ITEMS := [
	["Money for a student who can’t afford school, from a local group", "bursary", "A bursary is based on need."], ["$1,000 for the top mark in Biology 30", "scholar", "A scholarship rewards marks or talents."], ["Money you must pay back after you finish school", "loan", "A loan is paid back."],
	["Money from the government, for students who qualify, that you don’t pay back", "grant", "A grant is not paid back."], ["Up to $2,500 for good Grade 10–12 marks (Rutherford)", "scholar", "It rewards marks: a scholarship."], ["The bank lends you money for tuition", "loan", "Lent money is paid back."],
	["A club helps a student whose family has a hard year", "bursary", "Based on need: a bursary."], ["$500 for the student who volunteers the most", "scholar", "It rewards something you did: a scholarship."]]

const ADMIT_QS := [
	{"id": "min", "label": "The minimum is not a guarantee", "text": "I got the minimum average for my program. So I’m in for sure, right?", "opts": [
		["Not if it’s competitive. They take the highest averages first, so plan for higher and have a backup.", 1, "Okay. Backup plan, here I come."], ["Yes. The minimum guarantees a seat.", 0, "The minimum is the lowest they’ll look at."], ["No. Nobody gets in with the minimum, ever.", 0, "Some do, when there are enough seats."]]},
	{"id": "stream", "label": "Why the -1 stream keeps options open", "text": "Why would someone take Math 20-1 instead of 20-2 if they’re not sure yet?", "opts": [
		["Math 20-1 leads to Math 30-1, which more programs accept.", 1, "Right. It keeps more doors open."], ["Math 20-1 is always easier.", 0, "It’s usually harder, but it opens more programs."], ["There’s no difference.", 0, "Programs often name the stream they need."]]},
	{"id": "cts", "label": "Why take a CTS course", "text": "My son wants to be an electrician. Why take a CTS electrical course in high school?", "opts": [
		["To try the trade and find out if he likes it, before he commits.", 1, "Smart. Try before you buy."], ["Because it replaces his math and science.", 0, "He still needs math and science."], ["Because CTS is required for every program.", 0, "It isn’t required. It helps you explore."]]}]

const NETWORK_QS := [
	{"id": "what", "label": "What networking is", "text": "What does networking mean?", "opts": [
		["Building relationships to share information, ideas and support.", 1, "Yes. It’s not just about getting a job."], ["Asking strangers for a job.", 0, "It starts with people you already know."], ["Using a computer network.", 0, "Wrong network!"]]},
	{"id": "ask", "label": "A good networking question", "text": "Which is a good question to ask someone in a career you’re curious about?", "opts": [
		["“How did you get started, and what courses helped you?”", 1, "Great question."], ["“How much money do you have?”", 0, "That’s a bit personal."], ["“Can you get me a job?”", 0, "Too soon! Learn first."]]},
	{"id": "thanks", "label": "Why say thank you", "text": "Why should you say thank you after someone helps you?", "opts": [
		["It’s kind, and it keeps the relationship going for later.", 1, "Exactly."], ["You don’t need to.", 0, "A thank-you keeps a door open."], ["So they’ll give you money.", 0, "It’s about the relationship."]]}]

const CONTACT_LINES := {
	"ames": ["Calculus. And physics. Physics 30 saved me in first year.", "I wish I’d known that the -1 math stream mattered. I almost took the other one."],
	"nurse": ["Biology and chemistry, every day. Even now.", "I wish I’d known I could upgrade later. I panicked in Grade 12 for nothing."],
	"joe": ["Math 20 and physics. You use fractions every single day.", "I wish I’d known about CTS electrical. I found out about trades late."],
	"cho": ["Math 30-1 and physics. The diploma moves fast.", "I wish I’d known how hands-on polytechnic is. I would have started sooner."],
	"rosa": ["Biology 30, and chemistry. Animal medicine is a lot of science.", "I wish I’d known to volunteer at a shelter. It helped my application."],
	"sam": ["Math 30 and ELA. Writing clearly matters in business.", "I wish I’d known about scholarships for business students. Free money!"]}

const QUIZ_PAY := 800
# ── MODEL END ──


# ── Course plan model ──
static func _courses_of(p: Dictionary) -> Array:
	var c := ["Science 10", "PE 10", "CALM"]
	for g in ["10", "20", "30"]:
		c.append("ELA %s-%s" % [g, str(p.ela)])
		c.append("Social %s-%s" % [g, str(p.soc)])
	c = c + (MATH.get(str(p.math), []) as Array)
	var sci: Dictionary = p.get("sci", {})
	for x in SCIENCES:
		var lv := int(sci.get(x[0], 0))
		if lv >= 20:
			c.append("%s 20" % x[1])
		if lv >= 30:
			c.append("%s 30" % x[1])
	return c


static func _has(c: Array, any: Array) -> bool:
	for x in any:
		if c.has(str(x)):
			return true
	return false


static func _thirty_extra(c: Array) -> int:
	var n := 0
	for x in c:
		var s := str(x)
		if (s.contains(" 30") or s.contains(" 31")) and not (s.begins_with("ELA") or s.begins_with("Social")):
			n += 1
	return n


static func _diploma_rows(p: Dictionary, c: Array) -> Array:
	return [
		{"t": "ELA 30-1 or 30-2", "ok": _has(c, ["ELA 30-1", "ELA 30-2"])},
		{"t": "Social 30-1 or 30-2", "ok": _has(c, ["Social 30-1", "Social 30-2"])},
		{"t": "A 20-level math", "ok": _has(c, ["Math 20-1", "Math 20-2", "Math 20-3"])},
		{"t": "A 20-level science", "ok": _has(c, ["Biology 20", "Chemistry 20", "Physics 20", "Science 20"])},
		{"t": "PE 10 and CALM", "ok": true},
		{"t": "10 credits of options (CTS, arts, languages)", "ok": (p.get("opts", []) as Array).size() >= 2},
		{"t": "10 more 30-level credits (two 30-level courses besides ELA and Social)", "ok": _thirty_extra(c) >= 2}]


static func _req_text(r: Array) -> String:
	return " or ".join(PackedStringArray(r))


static func _check_plan(p: Dictionary, keys: Array) -> Dictionary:
	var c := _courses_of(p)
	var diploma := _diploma_rows(p, c)
	var out := {"diploma": diploma}
	var dipok := true
	for x in diploma:
		if not bool(x.ok):
			dipok = false
	out["dipOK"] = dipok
	var all := dipok
	for k in keys:
		var rows := []
		var okk := true
		for r in PROGRAMS[str(k)].req:
			var has := _has(c, r)
			rows.append({"t": _req_text(r), "ok": has})
			if not has:
				okk = false
		out[str(k)] = rows
		out[str(k) + "OK"] = okk
		if not okk:
			all = false
	out["all"] = all
	return out


static func _plan_for(keys: Array) -> Dictionary:
	var p := {"ela": "2", "soc": "2", "math": "m2", "sci": {"bio": 0, "chem": 0, "phys": 0, "sci": 0}, "opts": ["ctscode", "art"]}
	for k in keys:
		for r in PROGRAMS[str(k)].req:
			var x := str((r as Array)[0])
			if x.begins_with("ELA 30-1"):
				p.ela = "1"
			if x == "Math 31":
				p.math = "m1x"
			elif x.begins_with("Math 30-1") and str(p.math) != "m1x" and (r as Array).size() == 1:
				p.math = "m1"
			for s in SCIENCES:
				if x == ("%s 30" % s[1]):
					(p.sci as Dictionary)[s[0]] = 30
				elif x == ("%s 20" % s[1]) and int((p.sci as Dictionary)[s[0]]) < 20:
					(p.sci as Dictionary)[s[0]] = 20
	var c := _courses_of(p)
	if _thirty_extra(c) < 2:
		if int(p.sci.bio) < 30 and int(p.sci.chem) < 30:
			p.sci.bio = 30
		c = _courses_of(p)
		if _thirty_extra(c) < 2:
			p.sci.chem = 30
	if not _has(_courses_of(p), ["Biology 20", "Chemistry 20", "Physics 20", "Science 20"]):
		p.sci.sci = 20
	return p


static func _default_plan() -> Dictionary:
	return {"ela": "2", "soc": "2", "math": "m2", "sci": {"bio": 0, "chem": 0, "phys": 0, "sci": 20}, "opts": []}


static func _copy_plan(p) -> Dictionary:
	return (p as Dictionary).duplicate(true) if p is Dictionary and not (p as Dictionary).is_empty() else _default_plan()


static func _upgrade20(s: String) -> String:
	if s.ends_with(" 20"):
		return s.substr(0, s.length() - 3) + " 30"
	var i := s.rfind(" 20-")
	if i >= 0 and i == s.length() - 4:
		return s.substr(0, s.length() - 4) + " 30-" + s.substr(s.length() - 1)
	return s


static func _drop_req(c: Array, r: Array) -> Array:
	var kill := {}
	for x in r:
		var s := str(x)
		kill[s] = 1
		kill[_upgrade20(s)] = 1
		if s == "Math 30-1":
			kill["Math 31"] = 1
	return c.filter(func(y): return not kill.has(str(y)))


# ── Helpers: a small RNG and the task builders (ported 1:1 from v1's HELP block) ──
static func _rng(seed: int) -> Array:
	var s := seed & 0xFFFFFFFF
	if s == 0:
		s = 1
	return [s]


static func _r(r: Array) -> float:
	r[0] = (int(r[0]) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(int(r[0])) / 4294967296.0


static func _pickN(r: Array, a: Array, n: int) -> Array:
	var b := a.duplicate()
	var out := []
	while out.size() < n and not b.is_empty():
		var i := int(_r(r) * b.size())
		out.append(b[i])
		b.remove_at(i)
	return out


static func aid_task(seed: int) -> Array:
	var r := _rng(seed * 13 + 1)
	_r(r)
	var out := []
	for k in ["scholar", "bursary", "grant", "loan"]:
		out = out + _pickN(r, AID_ITEMS.filter(func(x): return str(x[1]) == k), 1)
	return _pickN(r, out, 4)


static func left_task(seed: int) -> Dictionary:
	var r := _rng(seed * 17 + 3)
	_r(r)
	var tuition := (3500 + int(_r(r) * 9) * 250) * 100
	var a := (500 + int(_r(r) * 6) * 100) * 100
	var b := (200 + int(_r(r) * 7) * 50) * 100
	return {"tuition": tuition, "bursary": a, "scholar": b, "left": tuition - a - b}


static func req_task(seed: int) -> Dictionary:
	var r := _rng(seed * 19 + 5)
	_r(r)
	var k := str(PROGRAM_KEYS[int(_r(r) * PROGRAM_KEYS.size())])
	var p := _plan_for([k])
	var miss := -1
	if _r(r) < 0.7:
		miss = int(_r(r) * PROGRAMS[k].req.size())
	return {"k": k, "plan": p, "miss": miss}


static func _mail_kind(seed: int, last: int) -> String:
	var k := ["admit"]
	if last >= 1:
		k.append("req")
	if last >= 2:
		k.append("aid")
		k.append("left")
	if last >= 3:
		k.append("net")
	var r := _rng(seed * 7 + 3)
	return str(k[int(_r(r) * k.size())])


# ── Prereq Quiz (quickPick model, ported 1:1) ──
static func _pk(r: Callable, a: Array) -> Variant:
	return a[int(r.call() * a.size())]


static func _shuffle(r: Callable, a: Array) -> Array:
	var b := a.duplicate()
	for i in range(b.size() - 1, 0, -1):
		var j := int(r.call() * (i + 1))
		var t = b[i]
		b[i] = b[j]
		b[j] = t
	return b


static func _quiz_make(r: Callable, _real: bool) -> Dictionary:
	var Q: Array = [
		func():
			var s := str(_pk(r, ["Biology", "Chemistry", "Physics"]))
			return {"q": "What do you need before " + s + " 30?", "r": s + " 20", "w": [str(_pk(r, ["Science 20", "Science 10 only"])), ("Chemistry 20" if s == "Biology" else "Biology 20")]},
		func():
			return {"q": "Which Grade 11 math keeps Math 30-1 open?", "r": "Math 20-1", "w": ["Math 20-2", "Math 20-3"]},
		func():
			return {"q": "Math 31 needs which math?", "r": "Math 30-1", "w": ["Math 30-2", "Math 30-3"]},
		func():
			return {"q": "How many credits for an Alberta High School Diploma?", "r": "100", "w": ["80", "120"]},
		func():
			return {"q": "How many 5-credit courses make 100 credits?", "r": "20", "w": ["10", "25"]},
		func():
			return {"q": "Which never has to be paid back?", "r": str(_pk(r, ["A scholarship", "A grant", "A bursary"])), "w": ["A loan", "A credit card"]},
		func():
			return {"q": "The minimum is 75%. You have 76%. The program is competitive. Are you in?", "r": "Not for sure", "w": ["Yes, guaranteed", "No, never"]},
		func():
			return {"q": "Engineering usually needs Chemistry 30 and…", "r": "Physics 30", "w": ["Art 30", "Biology 20"]},
		func():
			return {"q": "Nursing usually needs Chemistry 30 and…", "r": "Biology 30", "w": ["Physics 20", "Math 31"]},
		func():
			return {"q": "Which stream keeps the most programs open?", "r": "The -1 stream", "w": ["The -2 stream", "The -3 stream"]},
		func():
			return {"q": "Who can help you plan high school courses?", "r": "A school counsellor", "w": ["Nobody: you guess", "Only your friends"]},
		func():
			return {"q": "A scholarship of $2,500 off $7,293.60 tuition leaves…", "r": "$4,793.60", "w": ["$9,793.60", "$5,293.60"]}]
	var x: Dictionary = Q[int(r.call() * Q.size())].call()
	var opts := _shuffle(r, [str(x.r)] + (x.w as Array))
	return {"q": str(x.q), "icon": "🎓", "opts": opts, "ans": opts.find(str(x.r))}


# ── The mission ──
func _init() -> void:
	id = "8-post-secondary"
	title = "The Course Map: Keep Your Doors Open"
	unit_label = "CEFL Grade 8 · Post-Secondary Pathways · Project: My High School Map"
	i_can = "I can plan high school courses that meet a program’s requirements, explain competitive admission, and name ways to pay for school."
	blurb = "In Grade 9 you choose Grade 10 courses. Those choices open or close doors. Pick two programs, build a Grade 10–12 plan that keeps both open, work out how to pay, and bring it to the plan conference. This is a model. Program requirements are typical, not exact: check each school. Rutherford and U of A figures are real (2026–27). The people are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "haddad"
	guide_place = "the School"


func chapters() -> Array:
	return [
		{"name": "The ticket in", "step": "Step 1", "moment": "Moment 1: admission requirements"},
		{"name": "Planning high school", "step": "Step 2", "moment": "Moment 2: planning high school"},
		{"name": "Paying for it", "step": "Step 3", "moment": "Moment 3: paying for it"},
		{"name": "Who you know", "step": "Step 4", "moment": "Moment 4: networking"}]


func init_state(m: Dictionary) -> void:
	m.merge({"progs": [], "plan": {}, "quizzes": {}, "conf": null, "scene": "", "contact": ""})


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


const HADDAD_LOOK := {"skin": 3, "hair": "#231a14", "hair_style": 2, "shirt": "#2e9a9a", "pants": "#3b3f5c"}
const MARCUS_LOOK := {"skin": 1, "hair": "#c0622c", "hair_style": 1, "shirt": "#3f8fd2", "pants": "#2f3a5c"}
const AMES_LOOK := {"skin": 4, "hair": "#8a8580", "hair_style": 0, "shirt": "#3f8fd2", "pants": "#2f2f38"}
const CHO_LOOK := {"skin": 2, "hair": "#231a14", "hair_style": 1, "shirt": "#e2574c", "pants": "#3b3f5c"}
const JOE_LOOK := {"skin": 4, "hair": "#231a14", "hair_style": 4, "shirt": "#f2a93b", "pants": "#3b3f5c"}

func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.haddad = {"name": "Ms. Haddad", "role": "School counsellor", "map": "school", "x": 4, "y": 3, "dir": "down", "look": HADDAD_LOOK}
	out.marcus = {"name": "Marcus", "role": "Grade 12, Avery’s brother", "map": "school", "x": 2, "y": 4, "dir": "right", "look": MARCUS_LOOK}
	out.ames = {"name": "Dr. Ames", "role": "University", "map": "university", "x": 4, "y": 3, "dir": "down", "look": AMES_LOOK}
	out.cho = {"name": "Ms. Cho", "role": "Polytechnic", "map": "polytechnic", "x": 4, "y": 3, "dir": "down", "look": CHO_LOOK}
	out.joe = {"name": "Joe", "role": "Electrician", "map": "electric", "x": 4, "y": 3, "dir": "down", "look": JOE_LOOK}
	return out


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	var conf := str(m.get("scene", "")) == "conf"
	if conf:
		match pid:
			"grandpa": return {"map": "school", "x": 6, "y": 4, "dir": "left"}
			"avery": return {"map": "school", "x": 5, "y": 3, "dir": "down"}
			"marcus": return {"map": "school", "x": 3, "y": 3, "dir": "down"}
	match pid:
		"haddad":
			return {"map": "school", "x": 4, "y": 3, "dir": "down"}
		"marcus":
			if not s.has("marcusOut"):
				return null
			return {"map": "school", "x": 2, "y": 4, "dir": "right"}
		"ames":
			return {"map": "university", "x": 4, "y": 3, "dir": "down"}
		"cho":
			return {"map": "polytechnic", "x": 4, "y": 3, "dir": "down"}
		"joe":
			return {"map": "electric", "x": 4, "y": 3, "dir": "down"}
	return super.where(pid, S)


func nav_states() -> Array:
	return [
		{"ms": {"scene": "", "story": {}}},
		{"ms": {"scene": "", "story": {"marcusOut": 1}}},
		{"ms": {"scene": "conf", "story": {"marcusOut": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := []
	var icons := []
	var names := []
	for k in m.progs:
		icons.append(str(PROGRAMS[str(k)].icon))
		names.append(str(PROGRAMS[str(k)].name))
	out.append({"label": "Programs", "value": " ".join(PackedStringArray(icons)) if icons.size() else "—"})
	if not (m.plan as Dictionary).is_empty() and not (m.progs as Array).is_empty():
		var c := _check_plan(m.plan, m.progs)
		out.append({"label": "Plan", "value": "all doors open ✓" if bool(c.all) else "gaps ✗"})
	if m.get("conf") is Dictionary:
		out.append({"label": "Conference", "value": "%d / 4" % int(m.conf.got)})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "pick", "hunch", "end1", "gate:1",
		"chapter:1", "credits", "plan", "marcus2", "quiz1", "end2", "gate:2",
		"chapter:2", "noor", "mycost", "oldguide", "quiz2", "gate:3",
		"chapter:3", "network", "meet_contact", "conf", "finale"]


# ── The course planner panel ──
func _prog_line(k: String) -> String:
	var p: Dictionary = PROGRAMS[k]
	var needs := []
	for r in p.req:
		needs.append(_req_text(r))
	return "%s %s (%s%s). Needs: %s." % [str(p.icon), str(p.name), str(p.kind), ", competitive" if bool(p.competitive) else "", "; ".join(PackedStringArray(needs))]


func _opt_row(T, body: Control, label: String, opts: Array, cur: String, cb: Callable) -> void:
	var row: HBoxContainer = T.ui.hbox(8)
	row.add_child(T.ui.label(label, "Strong"))
	var ob := OptionButton.new()
	ob.custom_minimum_size = Vector2(260, 44)
	var idx := 0
	for i in opts.size():
		ob.add_item(str(opts[i][1]))
		if str(opts[i][0]) == cur:
			idx = i
	ob.select(idx)
	ob.item_selected.connect(func(i): cb.call(str(opts[i][0])))
	row.add_child(ob)
	body.add_child(row)


func _toggle_opt(arr: Array, id: String, on: bool) -> void:
	var i := arr.find(id)
	if on and i < 0:
		arr.append(id)
	elif not on and i >= 0:
		arr.remove_at(i)


func _check_lines(ch: Dictionary, keys: Array) -> String:
	var out := []
	out.append(("✓ " if bool(ch.dipOK) else "✗ ") + "Diploma")
	for x in ch.diploma:
		out.append(("  ✓ " if bool(x.ok) else "  ✗ ") + str(x.t))
	for k in keys:
		var key := str(k)
		out.append(("✓ " if bool(ch[key + "OK"]) else "✗ ") + str(PROGRAMS[key].name))
		for x in ch[key]:
			out.append(("  ✓ " if bool(x.ok) else "  ✗ ") + str(x.t))
	return "\n".join(PackedStringArray(out))


func _planner(T, keys: Array, o: Dictionary) -> Dictionary:
	var m := ms(T.S)
	var ctx := {"p": _copy_plan(m.get("plan", {})), "tries": 0, "shown": T.mode() == "gentle", "rec": false,
		"done": Callable(), "check_lbl": null, "save_btn": null, "check": Callable(), "refresh": Callable()}
	var build := func(bx: Dictionary, done: Callable) -> void:
		ctx.done = done
		if str(o.get("intro", "")) != "":
			bx.body.add_child(T.ui.rich(T.fill(str(o.intro))))
		var ref: VBoxContainer = T.ui.vbox(4)
		ref.add_child(T.ui.label("The two programs (typical requirements, check each school):", "Strong"))
		for k in keys:
			ref.add_child(T.ui.label(_prog_line(str(k)), "Muted"))
		bx.body.add_child(ref)
		_opt_row(T, bx.body, "English Language Arts", [["1", "ELA 10-1 → 20-1 → 30-1"], ["2", "ELA 10-2 → 20-2 → 30-2"]], str(ctx.p.ela), func(v): ctx.p.ela = v; ctx.refresh.call())
		_opt_row(T, bx.body, "Social Studies", [["1", "Social 10-1 → 20-1 → 30-1"], ["2", "Social 10-2 → 20-2 → 30-2"]], str(ctx.p.soc), func(v): ctx.p.soc = v; ctx.refresh.call())
		var mopts := []
		for mk in MATH_NAMES:
			mopts.append([mk, MATH_NAMES[mk]])
		_opt_row(T, bx.body, "Math", mopts, str(ctx.p.math), func(v): ctx.p.math = v; ctx.refresh.call())
		bx.body.add_child(T.ui.label("Sciences after Science 10 (a 30 needs its 20)", "Strong"))
		for s in SCIENCES:
			var sid := str(s[0])
			_opt_row(T, bx.body, str(s[1]), [["0", "None"], ["20", str(s[1]) + " 20"], ["30", str(s[1]) + " 20 → 30"]], str(int((ctx.p.sci as Dictionary).get(sid, 0))), func(v): (ctx.p.sci as Dictionary)[sid] = int(v); ctx.refresh.call())
		bx.body.add_child(T.ui.label("Options (pick 2 or more)", "Strong"))
		var flow := HFlowContainer.new()
		for x in OPTIONS:
			var cbox := CheckBox.new()
			cbox.text = str(x[1])
			cbox.button_pressed = (ctx.p.opts as Array).has(str(x[0]))
			var oid := str(x[0])
			cbox.toggled.connect(func(on): _toggle_opt(ctx.p.opts, oid, on); ctx.refresh.call())
			flow.add_child(cbox)
		bx.body.add_child(flow)
		bx.body.add_child(T.ui.label("PE 10 and CALM are in every plan. Other options fill your timetable to 100 credits.", "Muted"))
		ctx.check_lbl = T.ui.label("", "Muted")
		bx.body.add_child(ctx.check_lbl)
		bx.foot.add_child(T.ui.button("Check my plan", false, func(): ctx.check.call()))
		ctx.save_btn = T.ui.button("Save my plan", true, func(): ctx.done.call(ctx.p))
		bx.foot.add_child(ctx.save_btn)
		ctx.check = func() -> void:
			ctx.tries = int(ctx.tries) + 1
			ctx.shown = true
			var ch := _check_plan(ctx.p, keys)
			if o.has("key") and not ctx.rec:
				ctx.rec = true
				T.record(str(o.key), str(o.get("label", "Course plan")), "first" if bool(ch.all) else "later")
			ctx.refresh.call()
		ctx.refresh = func() -> void:
			var ch := _check_plan(ctx.p, keys)
			ctx.check_lbl.text = _check_lines(ch, keys) if bool(ctx.shown) else "Real mode: press Check to see what your plan meets."
			ctx.save_btn.visible = bool(ch.all) and (bool(ctx.shown) or int(ctx.tries) > 0)
		ctx.refresh.call()
	var solve := func(how: String) -> void:
		if how != "right":
			ctx.p = {"ela": "2", "soc": "2", "math": "m3", "sci": {"bio": 0, "chem": 0, "phys": 0, "sci": 20}, "opts": ["art"]}
			ctx.check.call()
		ctx.p = _plan_for(keys)
		ctx.check.call()
		if ctx.save_btn != null and ctx.save_btn.visible:
			ctx.save_btn.pressed.emit()
	var res: Dictionary = await T.box("planner", str(o.get("title", "My Grade 10–12 course plan")), build, solve, "", true)
	m.plan = res
	T.save()
	return res


# ── Prereq Quiz ──
func _quiz_cfg(help: bool, seed: int, out: Dictionary) -> Dictionary:
	var tt: Dictionary
	if help:
		tt = Kit.payTiers(QUIZ_PAY)
	else:
		tt = {"great": "Ms. Haddad is impressed. You know your prereqs!", "ok": "Good round.", "poor": "Lots to remember. That’s why people plan early."}
	return {"id": "quiz", "name": "Prereq Quiz", "title": "Prereq Quiz" + (": an extra round" if help else " with Ms. Haddad"),
		"score_word": "Right", "think": 2800, "th": [[12, 5], [12, 5]],
		"how": "[b]Prereq Quiz.[/b] Ms. Haddad fires questions about high school courses, programs and paying for school. Tap the right answer.\n\nA wrong answer costs a point.",
		"make": func(rr, re): return _quiz_make(rr, re), "seed": seed, "seconds": 60, "leave": help,
		"skip_note": "Skipping is okay.", "tier_text": tt, "out": out}


func _quiz_round(T, key: String, n: int) -> void:
	var m := ms(T.S)
	if not m.quizzes.has(key):
		var model = load("res://games/coursemap/quiz.gd").new()
		var t: String = await play_floor(T, model, 1 if key == "ch2" else 2, "haddad", {"title": "Prereq Quiz with Ms. Haddad",
			"stakes": "It never changes your course plan. Skipping is okay."})
		var sc := int(last_floor.get("good", 0)) if t != "skip" else 0
		m.quizzes[key] = {"tier": t, "score": sc, "grade": GAME_TIER.get(t, "")}
		T.log_line("Prereq Quiz (%s): %s, %d right." % ["Chapter 2" if key == "ch2" else "Chapter 3", Kit.TIER_WORD.get(t, t), sc])
		T.save()
	var t: String = m.quizzes[key].tier
	await T.say("haddad", "Wow. Want my job?" if t == "great" else
		("Nice work." if t == "ok" else ("Maybe next time!" if t == "skip" else "Prereqs are tricky. That’s what counsellors are for.")))


# ── Chapter 1: The ticket in ──
func meet(T) -> void:
	await quest(T, "Go to the School and see Ms. Haddad", "haddad")
	await T.say("haddad", ["Hi! I’m Ms. Haddad. In Grade 9 you’ll choose your Grade 10 courses. Those choices can open or close doors.",
		"Meet Jordan, a Grade 12 student who wants to be a nurse. In Grade 10, Jordan skipped Biology 20 and took Math 20-2. Now the nursing program says Jordan is missing courses."])
	await T.ask("haddad", {"text": "What could Jordan have done in Grade 10?", "opts": [
		["Checked the program’s requirements early, and taken Biology 20 so Biology 30 stayed open.", 1, "Yes. Plan backwards from the program."],
		["Nothing. Course choices don’t matter.", 0, "They do. Programs list the courses they need."],
		["Taken more art.", 0, "Art is great, but nursing needs biology."]]},
		"q-jordan", "Jordan: what to do in Grade 10")
	await T.ask("haddad", ADMIT_QS[0], "q-min", "Is the minimum average a guarantee?")


func pick(T) -> void:
	await quest(T, "Go home and pick two programs you might want after high school", "table")
	var optsA := []
	for k in PROGRAM_KEYS:
		var p: Dictionary = PROGRAMS[k]
		var lines := [["Type", str(p.kind) + (", competitive" if bool(p.competitive) else "")]]
		for r in p.req:
			lines.append(["Needs", _req_text(r)])
		optsA.append({"k": k, "title": str(p.name), "icon": str(p.icon), "lines": lines})
	var r1: Dictionary = await Kit.pick(T, {"id": "progA", "title": "Program A: my first choice", "kind": "pickA",
		"intro": "Pick your first choice. Each card shows its typical requirements.", "noReason": true, "options": optsA,
		"footNote": "Typical requirements. Your real project uses a real school’s website."})
	var optsB := []
	for k in PROGRAM_KEYS:
		if k == str(r1.pick):
			continue
		var p: Dictionary = PROGRAMS[k]
		var lines := [["Type", str(p.kind)]]
		for r in p.req:
			lines.append(["Needs", _req_text(r)])
		optsB.append({"k": k, "title": str(p.name), "icon": str(p.icon), "lines": lines})
	var r2: Dictionary = await Kit.pick(T, {"id": "progB", "title": "Program B: a different one", "kind": "pickB",
		"intro": "Pick a [b]different[/b] program, like a backup or a second interest.", "noReason": true, "options": optsB})
	var m := ms(T.S)
	m.progs = [str(r1.pick), str(r2.pick)]
	T.toast("Added to your Bag: Program cards")
	var both := []
	for r in PROGRAMS[m.progs[0]].req:
		for q in PROGRAMS[m.progs[1]].req:
			for x in q:
				if (r as Array).has(x):
					both.append(_req_text(r))
					break
	var uniq := []
	for b in both:
		if not uniq.has(b):
			uniq.append(b)
	if uniq.size():
		await T.say("you", ["Both programs want: " + "; ".join(PackedStringArray(uniq)) + ".", "Those go in my plan for sure."])
	else:
		await T.say("you", ["These two don’t share many requirements.", "My plan will need courses for each."])
	T.save()


func hunch(T) -> void:
	story(T.S).marcusOut = 1
	T.refresh()
	await quest(T, "Avery’s brother Marcus is at the School, looking at a letter", "marcus")
	await T.say("marcus", ["Hey. I’m Marcus, Avery’s brother. Grade 12.",
		"The nursing program says I’m missing courses. But I followed the course guide exactly!",
		"It said Math 20-3 works for everything, and I could skip Biology. Did I ruin everything?"])
	await T.say("you", ["I don’t know yet. I’m just learning about requirements.", "But I’ll find out. I’m keeping notes."])
	story(T.S).marcus1 = 1
	T.toast("Added to your Bag: Course notes")
	T.save()
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Ms. Haddad about Marcus", "haddad")
	await T.say("haddad", ["Hmm. Which course guide? I’ll look into it.",
		"Now do Step 1 of your project: two programs, and their requirements.",
		"Next time: your own Grade 10 to 12 plan."])


# ── Chapter 2: Planning high school ──
func credits(T) -> void:
	await quest(T, "Ms. Haddad wants to talk about planning high school", "haddad")
	await T.say("haddad", ["To graduate with an Alberta High School Diploma, you need 100 credits and some required courses.",
		"Most courses are worth 3 or 5 credits."])
	var g: String = await Kit.calc2(T, {"title": "Credits", "kicker": "Ms. Haddad",
		"intro": "Most core courses are worth [b]5 credits[/b].",
		"fields": [{"name": "How many 5-credit courses make 100 credits?", "ans": 2000,
			"fmt": func(c): return str(roundi(float(c) / 100.0)) + " courses", "hint": "100 ÷ 5."}]})
	T.record("q-credits", "5-credit courses in 100 credits", "first" if g == "first" else "later")
	await T.ask("haddad", ADMIT_QS[1], "q-stream", "Why the -1 stream keeps options open")


func plan(T) -> void:
	await quest(T, "Go home and build your course plan at the kitchen table", "table")
	var m := ms(T.S)
	var names := []
	for k in m.progs:
		names.append(str(PROGRAMS[str(k)].name))
	await _planner(T, m.progs, {"intro": "Build a plan that meets the [b]diploma[/b] and [b]both programs[/b]: " + " and ".join(PackedStringArray(names)) + ".",
		"key": "q-plan", "label": "Course plan: meets the diploma and both programs (first check)", "title": "My Grade 10–12 course plan"})
	T.toast("Added to your Bag: My course plan")
	await T.typed({"id": "openChoice", "title": "In your own words", "prompt": "Name one course choice in your plan that keeps more options open, and why."})


func marcus2(T) -> void:
	await quest(T, "Help Marcus check his courses against nursing", "marcus")
	await T.say("marcus", ["Here’s what I took. Can you check it against the nursing requirements?"])
	var c := _courses_of(MARCUS)
	var items := []
	var reqs: Array = PROGRAMS.nurse.req
	for i in reqs.size():
		var has := _has(c, reqs[i])
		items.append({"id": "r%d" % i, "text": _req_text(reqs[i]), "bin": "yes" if has else "no", "why": "It’s on his list." if has else "It’s not on his list."})
	await Kit.sort(T, {"title": "Marcus’s courses vs. nursing", "kind": "marcuscheck", "key": "story-marcus",
		"label": "Marcus vs. nursing requirements",
		"intro": "Marcus took: " + ", ".join(PackedStringArray(c)) + ". For each nursing requirement (typical), does he have it?",
		"bins": [{"id": "yes", "label": "He has it", "icon": "✅"}, {"id": "no", "label": "Missing", "icon": "❌"}], "items": items})
	await T.say("you", ["You have ELA 30-1 and Chemistry 30. But you’re missing two: Biology 30, and Math 30-1 or 30-2. Math 30-3 doesn’t count for nursing.",
		"Where did the guide say Math 20-3 works for everything?"])
	await T.say("marcus", "Page 4. It’s in the library. Everybody uses it.")
	story(T.S).marcus2 = 1
	T.toast("Added to your Course notes: Marcus’s courses")
	T.save()


func quiz1(T) -> void:
	await quest(T, "Ms. Haddad is running the Prereq Quiz at the School", "haddad")
	await _quiz_round(T, "ch2", 2)


func end2(T) -> void:
	await T.say("haddad", ["Now do Step 2 of your project: your course plan for both programs.", "Next time: paying for it. Some money never has to be paid back."])


# ── Chapter 3: Paying for it ──
func noor(T) -> void:
	await quest(T, "Ms. Haddad has a story about paying for school", "haddad")
	await T.say("haddad", ["Noor earned the Alexander Rutherford Scholarship. It rewards Grade 10–12 marks, up to $2,500.",
		"First-year tuition at the University of Alberta (2026–27) is 10 × $729.36 = $7,293.60."])
	var g: String = await Kit.calc2(T, {"title": "Noor’s first year", "kicker": "Ms. Haddad",
		"intro": "Tuition: [b]$7,293.60[/b]. Rutherford Scholarship: [b]$2,500[/b].",
		"fields": [{"name": "Tuition left to pay", "ans": UA_YEAR - RUTHERFORD, "hint": "$7,293.60 − $2,500."}]})
	T.record("q-noor", "Tuition after the Rutherford Scholarship", "first" if g == "first" else "later")
	await Kit.sort(T, {"title": "Scholarship, bursary, grant or loan?", "kind": "aid", "key": "q-aid",
		"label": "Scholarship, bursary, grant or loan", "wide": true, "intro": "Which kind of money is each one?",
		"bins": AID, "items": _aid_items(AID_ITEMS.slice(0, 6))})


static func _aid_items(list: Array) -> Array:
	var out := []
	for i in list.size():
		var x: Array = list[i]
		out.append({"id": "i%d" % i, "text": str(x[0]), "bin": str(x[1]), "why": str(x[2])})
	return out


func mycost(T) -> void:
	await quest(T, "Go home and compare the tuition for your two programs", "table")
	var m := ms(T.S)
	var A: Dictionary = PROGRAMS[m.progs[0]]
	var B: Dictionary = PROGRAMS[m.progs[1]]
	var intro := "[b]%s[/b]: %s a year%s, %d years. [b]%s[/b]: %s a year%s, %d years." % [
		str(A.name), Money.fmt(int(A.tuition)), " (sample)" if bool(A.sample) else "", int(A.years),
		str(B.name), Money.fmt(int(B.tuition)), " (sample)" if bool(B.sample) else "", int(B.years)]
	var g: String = await Kit.calc2(T, {"title": "Tuition for my two programs", "kicker": "Ms. Haddad", "intro": intro,
		"fields": [
			{"name": "Total tuition: " + str(A.name), "ans": int(A.tuition) * int(A.years), "hint": "%d × %s." % [int(A.years), Money.fmt(int(A.tuition))]},
			{"name": "Total tuition: " + str(B.name), "ans": int(B.tuition) * int(B.years), "hint": "%d × %s." % [int(B.years), Money.fmt(int(B.tuition))]}]})
	T.record("q-mycost", "Total tuition for my two programs", "first" if g == "first" else "later")
	await T.typed({"id": "awards", "title": "Getting awards", "prompt": "What can you do in high school to get scholarships or bursaries?"})


func oldguide(T) -> void:
	await quest(T, "Find the old course guide at the library", "librarian")
	await T.say("librarian", ["The course guide? Right here on the counter. Everyone takes one.",
		"Let me check the date... 2009?! Oh dear."])
	await Kit.inspect(T, {"title": "The old course guide (2009)", "kind": "oldguide", "key": "story-guide",
		"label": "The old course guide: find what is wrong", "find": "Find the 4 things that are wrong or out of date", "cols": 3,
		"intro": "Tap every line that would close doors for a student who believed it.",
		"spots": [
			{"id": "m3", "icon": "➗", "label": "“Math 20-3 gets you into any program.”", "bad": true, "why": "Many programs need Math 30-1 or 30-2.", "hint": "Check against what programs need."},
			{"id": "never", "icon": "🔒", "label": "“Once you pick a stream, you can never change.”", "bad": true, "why": "You can upgrade or switch. It just takes longer."},
			{"id": "g10", "icon": "🙈", "label": "“Grade 10 marks don’t count for anything.”", "bad": true, "why": "Scholarships like Rutherford count Grade 10–12 marks."},
			{"id": "rich", "icon": "💸", "label": "“Scholarships are only for university students.”", "bad": true, "why": "There are awards for colleges, trades and more."},
			{"id": "counsellor", "icon": "🧑‍🏫", "label": "“Talk to your counsellor every year.”", "fine": "Still great advice."},
			{"id": "cts", "icon": "🔧", "label": "“CTS courses let you try a trade.”", "fine": "True, and still useful."}]})
	await T.say("marcus", ["So the guide was wrong. And I thought I couldn’t afford nursing anyway.",
		"But my Grade 10–12 marks might still get me a scholarship."])
	story(T.S).guide = 1
	T.toast("Added to your Course notes: the old guide")
	T.save()


func quiz2(T) -> void:
	await quest(T, "Another Prereq Quiz round at the School", "haddad")
	await _quiz_round(T, "ch3", 3)
	await T.say("haddad", ["A 2009 guide! I’m so sorry. I’ll bring it to the plan conference.",
		"Now do Step 3 of your project: tuition, and two ways to help pay.",
		"Next time: networking. Then the plan conference!"])


# ── Chapter 4: Who you know ──
func network(T) -> void:
	await quest(T, "Ms. Haddad wants to talk about networking", "haddad")
	await T.say("haddad", ["Sam wanted to know what an electrician’s day is like. His soccer coach’s brother is an electrician.",
		"Sam asked his coach to introduce them. They talked for 15 minutes. That’s networking."])
	await T.ask("haddad", NETWORK_QS[0], "q-network", "What networking is")
	var m := ms(T.S)
	m.contact = str(PROGRAMS[m.progs[0]].contact)
	T.save()
	await T.say("haddad", "Want to try? I know someone in " + str(PROGRAMS[m.progs[0]].name).to_lower() + ". I’ll introduce you.")


func meet_contact(T) -> void:
	var m := ms(T.S)
	if str(m.get("contact", "")) == "":
		m.contact = str(PROGRAMS[m.progs[0]].contact)
	var who := str(m.contact)
	var L: Array = CONTACT_LINES.get(who, ["Good question.", "Keep your options open."])
	await quest(T, "Talk to your new contact about " + str(PROGRAMS[m.progs[0]].name).to_lower(), who)
	await T.say("you", "Hi! Ms. Haddad said you might help me. What courses helped you most?")
	await T.say(who, str(L[0]))
	await T.say("you", "What do you wish you’d known in Grade 8?")
	await T.say(who, str(L[1]))
	await T.say("you", "Thank you so much. Can I ask you more questions later?")
	await T.say(who, "Anytime. Good luck!")
	await T.typed({"id": "changePlan", "title": "After the conversation", "prompt": "What will you change in your plan because of this conversation?"})


func conf(T) -> void:
	var m := ms(T.S)
	m.scene = "conf"
	T.refresh()
	await quest(T, "The plan conference is starting at the School", "haddad")
	await T.say("haddad", ["Welcome to plan conferences! Families, ask anything. " + T.player_name() + ", you’re first."])
	if not (m.get("conf") is Dictionary):
		m.conf = {"got": 0, "asked": {}}
	var math_stream := "the Math 30-1 stream" if str((m.get("plan", {}) as Dictionary).get("math", "")).begins_with("m1") else "that math stream"
	var qs := [
		["q-conf-math", "grandpa", {"text": "Why did you pick " + math_stream + "?", "opts": [
			["Because my programs need it, and the stronger stream keeps more doors open.", 1, "Sensible!"],
			["Because my friends picked it.", 0, "Friends are great. Plans need reasons."],
			["It doesn’t matter which math.", 0, "Programs often name the math they need."]]}],
		["q-conf-min", "avery", {"text": "If you get the minimum average, are you in?", "opts": [
			["Not for sure. Competitive programs take the highest averages first, so I have a backup.", 1, "Smart. That’s why you have Program B."],
			["Yes, guaranteed.", 0, "The minimum is the lowest they’ll look at."],
			["No, you need 100%.", 0, "Not 100%. But competitive means higher than the minimum."]]}],
		["q-conf-pay", "marcus", {"text": "How will you pay for it?", "opts": [
			["Scholarships and bursaries first, because they’re not paid back. Then grants, then loans if I need them.", 1, "That’s my plan now too."],
			["A loan is the same as a grant.", 0, "A loan is paid back. A grant isn’t."],
			["I can’t, so why plan?", 0, "There’s more help than most people know."]]}],
		["q-conf-late", "marcus", {"text": "What if someone is missing courses in Grade 12, like me?", "opts": [
			["It’s not too late. You can upgrade the courses, then apply. It just takes a little longer.", 1, "That’s exactly what I’m doing."],
			["Then they can never go.", 0, "Upgrading is a real road."],
			["Just apply anyway and hope.", 0, "Missing requirements means you won’t be admitted. Upgrade first."]]}]]
	for q in qs:
		var key := str(q[0])
		if (m.conf.asked as Dictionary).has(key):
			continue
		var r: Dictionary = await T.ask(str(q[1]), q[2], key, "Plan conference: " + str(q[2].text))
		m.conf.asked[key] = 1
		if bool(r.first):
			m.conf.got = int(m.conf.got) + 1
		T.save()
	m.win = int(m.conf.got) >= POINTS_TO_WIN
	T.save()
	await T.say("haddad", "A plan that keeps doors open, and answers to every question. Excellent." if bool(m.win) else "A good plan! A few answers need work. You can replay this chapter from the Menu.")
	await T.say("marcus", ["I’m upgrading: Biology 30 this summer, Math 30-2 in the fall. Then I apply to nursing.",
		"One year later than I planned. Still a nurse."])
	story(T.S).conf = 1
	T.save()
	await Kit.hero(T, {"who": "haddad", "lines": ["That old 2009 guide is going in the recycling. From now on, every Grade 9 student gets a real course map, built backwards from the programs.",
		T.player_name() + " showed us how. So it’s the " + T.player_name() + " Course Map."],
		"medal": "Open Doors medal", "icon": "🗝️", "kicker": "Plan conference", "title": "The " + T.player_name() + " Course Map",
		"reply": ["Thanks! Check the requirements early. Every door you keep open is a choice later."]})
	story(T.S).hero = 1
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your course map to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	await finish(T, bool(m.get("win", false)))
	await T.say("haddad", [("Doors open, and a course map named after you!" if bool(m.get("win", false)) else "A course map named after you! Next time, ace the conference too."),
		"Your My Plan wall has a new page.",
		"Now do Step 4 of your project: talk to someone about one of your programs.",
		"Show your teacher your report: Menu, then Report for my teacher."])


func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	var names := []
	for k in m.progs:
		names.append(str(PROGRAMS[str(k)].name))
	var math := "—"
	if not (m.get("plan", {}) as Dictionary).is_empty():
		math = str(MATH_NAMES.get(str(m.plan.math), "—"))
	return ["My High School Map", "Programs: %s. Math: %s." % [" and ".join(PackedStringArray(names)), math]]


# ── Idle talk (v1's lines) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var s := story(S)
	var done: bool = ms(S).get("finished", false)
	match pid:
		"haddad": return "Doors open. That’s the whole idea." if done else "Your next goal is on the gold line at the top."
		"marcus": return "Biology 30 starts in July. Then nursing!" if s.has("hero") else ("A 2009 guide. Unbelievable." if s.has("guide") else ("Two courses missing. Okay. Breathe." if s.has("marcus2") else "Did I ruin everything?"))
		"librarian": return "The 2009 guide is gone. Good riddance, shiny paper." if s.has("guide") else "Course guides on the counter! Very popular."
		"ames": return str(CONTACT_LINES.ames[0])
		"cho": return str(CONTACT_LINES.cho[0])
		"joe": return str(CONTACT_LINES.joe[0])
		"nurse": return "Biology and chemistry, every day."
		"avery": return "My brother is going to be a nurse. Eventually!"
		"grandpa": return "Plan on purpose, kid. It’s easier."
		"sam": return "Scholarships: the best kind of money."
	return null


func use(thing: String, T) -> void:
	match thing:
		"table":
			await T.say("", "The kitchen table. Good for big plans.")
		_:
			await super.use(thing, T)


# ── Between lessons (v1's HELPS, GOSSIP and mail) ──
func helps() -> Array:
	return [
		{"id": "ps8-admit", "who": "avery", "after": 0, "pay": 500, "label": "Admission questions", "ask": "Can I ask you about getting into programs?"},
		{"id": "ps8-req", "who": "dev", "after": 1, "pay": 800, "label": "Does a plan meet a program?", "ask": "My cousin’s course list: does it meet the program she wants?"},
		{"id": "ps8-aid", "who": "rosa", "after": 2, "pay": 800, "label": "Ways to pay", "ask": "My niece got a pile of letters about money for school. Which is which?"},
		{"id": "ps8-left", "who": "sam", "after": 2, "pay": 800, "label": "Tuition after awards", "ask": "A customer got two awards. How much tuition is left?"},
		{"id": "ps8-net", "who": "jas", "after": 3, "pay": 500, "label": "Networking", "ask": "How do I start talking to people about careers?"},
		{"id": "ps8-cts", "who": "worker", "after": 1, "pay": 500, "label": "Course choices that help", "ask": "Can I ask you about high school courses?"},
		{"id": "ps8-quiz", "who": "librarian", "after": 1, "pay": QUIZ_PAY, "label": "An extra Prereq Quiz", "game": true, "ask": "Ms. Haddad left her quiz cards here. Want a round?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"ps8-admit":
			return str((await T.ask("avery", ADMIT_QS[seed % ADMIT_QS.size()], "help-admit", "Help: admission questions")).tier)
		"ps8-req":
			var t := req_task(seed)
			var pr: Dictionary = PROGRAMS[t.k]
			var shown: Array = _drop_req(_courses_of(t.plan), pr.req[int(t.miss)]) if int(t.miss) >= 0 else _courses_of(t.plan)
			var items := []
			var reqs: Array = pr.req
			for i in reqs.size():
				var has := _has(shown, reqs[i])
				items.append({"id": "r%d" % i, "text": _req_text(reqs[i]), "bin": "yes" if has else "no", "why": "It’s on her list." if has else "It’s not on her list."})
			var g: String = await Kit.sort(T, {"title": "Help Dev: check the requirements", "kind": "help-sort", "leave": true,
				"intro": "Program: [b]%s[/b]. Dev’s cousin’s courses: %s." % [str(pr.name), ", ".join(PackedStringArray(shown))],
				"bins": [{"id": "yes", "label": "She has it", "icon": "✅"}, {"id": "no", "label": "Missing", "icon": "❌"}], "items": items})
			if g != "":
				await T.say("dev", "One missing. Good thing she checked in Grade 10, not Grade 12." if int(t.miss) >= 0 else "All there! She’s set.")
			return g
		"ps8-aid":
			var t := aid_task(seed)
			var g: String = await Kit.sort(T, {"title": "Help Rosa: scholarship, bursary, grant or loan?", "kind": "help-sort", "leave": true, "wide": true,
				"intro": "Which kind of money is each one?", "bins": AID, "items": _aid_items(t)})
			if g != "":
				await T.say("rosa", "Only one of those has to be paid back. Good to know!")
			return g
		"ps8-left":
			var t := left_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Sam: tuition after awards", "kicker": "Sam", "leave": true,
				"intro": "Tuition for one year: [b]%s[/b] (sample). A bursary of [b]%s[/b] and a scholarship of [b]%s[/b]." % [Kit.fmtW(int(t.tuition)), Kit.fmtW(int(t.bursary)), Kit.fmtW(int(t.scholar))],
				"fields": [{"name": "Tuition left to pay", "ans": int(t.left), "hint": "%s − %s − %s." % [Kit.fmtW(int(t.tuition)), Kit.fmtW(int(t.bursary)), Kit.fmtW(int(t.scholar))]}]})
			if g != "":
				await T.say("sam", "And neither award gets paid back. The best kind of money!")
			return g
		"ps8-net":
			return str((await T.ask("jas", NETWORK_QS[seed % NETWORK_QS.size()], "help-net", "Help: networking")).tier)
		"ps8-cts":
			return str((await T.ask("worker", ADMIT_QS[(seed + 1) % ADMIT_QS.size()], "help-cts", "Help: course choices")).tier)
		"ps8-quiz":
			var model = load("res://games/coursemap/quiz.gd").new()
			var t: String = await play_floor(T, model, 3, "librarian", {"title": "Prereq Quiz: an extra round",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


func gossip() -> Array:
	return [
		{"id": "g-avery-0", "who": "avery", "after": -1, "lines": ["My brother Marcus wants to be a nurse.", "He says he planned his courses “by the book.” Some old book from the library."]},
		{"id": "g-lin-0", "who": "librarian", "after": -1, "lines": ["We still have the old course guide on the counter. Students love it. It’s very shiny.", "It’s also from 2009. I keep meaning to check it."]},
		{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["I took shop class because my friends did.", "Best accident of my life. But plan on purpose, kid. It’s easier."]},
		{"id": "g-marcus-1", "who": "marcus", "after": 0, "lines": ["The guide said Math 20-3 works for everything.", "The nursing website says Math 30-1 or 30-2. Who do I believe?"]},
		{"id": "g-dev-1", "who": "dev", "after": 0, "lines": ["My cousin took Math 20-1 “just in case.”", "Now she wants engineering. Just in case paid off!"]},
		{"id": "g-sam-2", "who": "sam", "after": 1, "lines": ["People think scholarships are only for straight-A students.", "There are awards for volunteering, sports, trades, even essays."]},
		{"id": "g-haddad-2", "who": "haddad", "after": 1, "lines": ["The “-1” or “-2” choice in Grade 10 matters more than students think.", "But it’s not a locked door. You can upgrade later. It just takes longer."]},
		{"id": "g-marcus-3", "who": "marcus", "after": 2, "lines": ["I thought I couldn’t afford nursing anyway.", "Then I found out the Rutherford Scholarship counts my Grade 10–12 marks. I have some good ones!"]},
		{"id": "g-nurse-3", "who": "nurse", "after": 2, "lines": ["I upgraded my chemistry as an adult, at night.", "Hardest year of my life. Worth it."]},
		{"id": "g-marcus-4", "who": "marcus", "after": 3, "lines": ["Upgrading: Biology 30 this summer, Math 30-2 in the fall. Then I apply.", "One year later than I planned. Still a nurse."]},
		{"id": "g-haddad-4", "who": "haddad", "after": 3, "lines": ["The {name} Course Map is up in every Grade 9 classroom.", "The old guide? Recycled. Shiny paper, though."]},
		{"id": "g-lin-4", "who": "librarian", "after": 3, "lines": ["A student asked me for “the course map.” Not the guide. The map!", "Your name is on it, you know."]}]


func mail(T, ch: int, seed: int) -> String:
	var k := _mail_kind(seed, ch)
	match k:
		"admit":
			var q: Dictionary = ADMIT_QS[seed % ADMIT_QS.size()]
			await T.say("", "A letter from Ms. Haddad. She has a question.")
			return str((await T.ask("haddad", q, "mail-admit", "Town Mail: " + str(q.label))).tier)
		"req":
			var rq: Dictionary = ADMIT_QS[(seed + 2) % ADMIT_QS.size()]
			await T.say("", "A letter from Ms. Haddad. She has a question.")
			return str((await T.ask("haddad", rq, "mail-req", "Town Mail: " + str(rq.label))).tier)
		"aid":
			var t := aid_task(seed)
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Haddad", "leave": true, "wide": true,
				"intro": "A letter from Ms. Haddad: “Which kind of money is each one?”", "bins": AID, "items": _aid_items(t)})
		"left":
			var l := left_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Haddad", "leave": true,
				"intro": "A letter from Ms. Haddad: “%s tuition, a %s bursary and a %s scholarship. What’s left?”" % [Kit.fmtW(int(l.tuition)), Kit.fmtW(int(l.bursary)), Kit.fmtW(int(l.scholar))],
				"fields": [{"name": "Tuition left", "ans": int(l.left), "hint": "Subtract both awards."}]})
	var n: Dictionary = NETWORK_QS[seed % NETWORK_QS.size()]
	await T.say("", "A letter from Ms. Haddad. She has a question.")
	return str((await T.ask("haddad", n, "mail-net", "Town Mail: " + str(n.label))).tier)


# ── The Bag and the report ──
func _plan_html(p: Dictionary) -> String:
	var c := _courses_of(p)
	var g10 := []
	var g11 := []
	var g12 := []
	for x in c:
		var s := str(x)
		if s.contains(" 10") or s == "CALM":
			g10.append(s)
		if s.contains(" 20"):
			g11.append(s)
		if s.contains(" 30") or s.contains(" 31"):
			g12.append(s)
	var opt_labels := []
	for o in p.get("opts", []):
		var lab := str(o)
		for x in OPTIONS:
			if x[0] == o:
				lab = str(x[1])
		opt_labels.append(lab)
	return "Grade 10: " + ", ".join(PackedStringArray(g10)) + "\nGrade 11: " + ", ".join(PackedStringArray(g11)) + "\nGrade 12: " + ", ".join(PackedStringArray(g12)) + "\nOptions: " + ", ".join(PackedStringArray(opt_labels))


func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var li := []
	if s.has("marcus1"):
		li.append("Marcus: Grade 12, wants nursing. The program says he’s missing courses. He followed “the course guide” exactly.")
	if s.has("marcus2"):
		li.append("Marcus’s courses: he has ELA 30-1 and Chemistry 30, but he is missing Biology 30, and Math 30-1 or 30-2 (his Math 30-3 doesn’t count for nursing).")
	if s.has("guide"):
		li.append("The course guide: from 2009. It says Math 20-3 gets you into anything, streams are forever, Grade 10 marks don’t count, and scholarships are only for university.")
	if s.has("conf"):
		li.append("Plan conference: Marcus will upgrade Biology 30 and Math 30-2, then apply.")
	if s.has("hero"):
		li.append("The %s Course Map: built backwards from the programs, for every Grade 9 student." % nm)
	return li


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var m := ms(S)
	var s := story(S)
	var it := []
	var rich := func(text: String) -> Callable: return func(body): body.add_child(T.ui.label(text))
	if not (m.progs as Array).is_empty():
		var lines := []
		for k in m.progs:
			lines.append(_prog_line(str(k)))
		it.append({"name": "Program cards", "about": "Typical requirements", "view": rich.call("\n\n".join(PackedStringArray(lines)))})
	if not (m.get("plan", {}) as Dictionary).is_empty():
		it.append({"name": "My course plan", "about": str(MATH_NAMES.get(str(m.plan.math), "")), "view": rich.call(_plan_html(m.plan) + "\n\n" + _check_lines(_check_plan(m.plan, m.progs), m.progs))})
	if s.has("marcus1"):
		it.append({"name": "Course notes", "about": "The old course guide", "view": rich.call("\n\n".join(PackedStringArray(_notes(S, T.player_name())))), "wide": true})
	if s.has("hero"):
		it.append({"name": "Open Doors medal", "about": "The " + T.player_name() + " Course Map", "view": rich.call("🗝️\n\nOpen Doors\nFor replacing an old guide with a real map.")})
	return it


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	if (m.progs as Array).is_empty():
		return [{"title": "The Course Map", "text": "Not started yet."}]
	var names := []
	for k in m.progs:
		names.append(str(PROGRAMS[str(k)].name))
	var head := [["Programs", " and ".join(PackedStringArray(names))]]
	if bool(m.get("finished", false)) and m.get("conf") is Dictionary:
		head.append(["Plan conference", "%d of 4 (%s)" % [int(m.conf.got), "convinced" if bool(m.get("win", false)) else "goal not reached"]])
	var out := [{"title": "The Course Map", "rows": head}]
	if not (m.get("plan", {}) as Dictionary).is_empty():
		out.append({"title": "Course plan", "text": _plan_html(m.plan) + "\n\n" + _check_lines(_check_plan(m.plan, m.progs), m.progs)})
	var qz := []
	for k in m.quizzes:
		var x: Dictionary = m.quizzes[k]
		qz.append(["Chapter 2" if str(k) == "ch2" else "Chapter 3", str(int(x.score)), str(Kit.TIER_WORD.get(str(x.tier), str(x.tier)))])
	if qz.size():
		out.append({"title": "Prereq Quiz", "rows": qz})
	var wrote := []
	for k in ["openChoice", "awards", "changePlan"]:
		var v = S.typed.get(k, null)
		if v is Dictionary and str(v.get("text", "")) != "":
			wrote.append([str(v.get("prompt", k)), str(v.text)])
	if wrote.size():
		out.append({"title": "In your own words", "rows": wrote})
	out.append({"title": "The old course guide", "text": (
		"Solved: the 2009 guide was replaced by their course map, named after them." if s.has("hero") else
		("Found the old guide." if s.has("guide") else ("Collecting clues." if s.has("marcus1") else "Not started.")))})
	return out


func summary(S: Dictionary) -> Dictionary:
	var m := ms(S)
	var out: Dictionary = super.summary(S)
	out.merge({"programs": (m.progs as Array).size(), "conference": int((m.get("conf", {}) as Dictionary).get("got", 0)) if m.get("conf") is Dictionary else 0, "win": bool(m.get("win", false))}, true)
	return out
