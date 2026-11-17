# The Garden Crew (CEFL Grade 7 Experiences and Employment, companion to the project Experience Plan). LO 7-EX.
# The v1 mission (public/materials/cefl/town/missions/7-experiences.js) on the five-area town. Four chapters, one after each
# project step: My experiences · Work preferences · Plan one experience (work-life balance, the rules for your age) ·
# Welcome and safety (the three rights, belonging). You plan a volunteer experience and help the Community Garden.
# Model (v1's MODEL block): kinds of experiences, types of work, a week's hours, Alberta's youth employment rules for ages
# 13–14 (with a parent's OK: up to 2 hours on a school day, up to 8 on a non-school day, never 9 pm to 6 am; the rules cover
# employees, not volunteers or the self-employed), and the three rights (know, participate, refuse). Goal: the Grade 6 class
# signs up to volunteer, meaning at least 3 of 4 first-try answers to their questions. The Safety sweep game (kit spotRush)
# counts the hazards you find; it never changes the goal.
# Side story, "The empty garden": every new volunteer quits after one day. Rosa's worry (Ch 1) → Kai worked alone, left out
# (Ch 2) → the sign-up sheet asks too much of a week (Ch 3) → the shed inspection: hazards and no first-day plan; Mr. Pruitt
# never made one. Your Welcome and Safety checklist becomes the garden's first-day plan, named after you (Ch 4).
# Between lessons: townspeople's own questions about experiences, work, balance and safety, an extra Safety sweep, and Town Mail.
# Simplifications: a week is 168 hours; the age rules are the 13–14 rules only. Not in v2 yet: the Volunteer vest for the closet.
extends "res://games/cefl_town/mission.gd"

const GameKit = preload("res://games/cefl_town/panelgames/g7.gd")

# ── Model (no DOM). Time in hours. ──
const KINDS := [{"id": "cur", "label": "Curricular"}, {"id": "extra", "label": "Extracurricular"}, {"id": "work", "label": "Work-related"}]
const EXPERIENCES := [   # workbook Moment 1
	["Being on the school volleyball team", "extra", "Outside class, by choice."], ["Selling bracelets you make at a craft fair", "work", "A small business: entrepreneurship."], ["Building a bridge model in science class", "cur", "Part of a class."],
	["Shovelling snow for neighbours, $10 a driveway", "work", "A small business."], ["Sorting food at the food bank", "work", "Volunteering is work-related."], ["Art club at lunch", "extra", "Outside class, by choice."],
	["Writing a book report for ELA", "cur", "Part of a class."], ["Walking a neighbour’s dog for pay", "work", "A small business."], ["Chess club after school", "extra", "Outside class, by choice."], ["A wind-power project for the science fair", "cur", "Part of science class."]]
const NOAH_WEEK := {"total": 168.0, "sleep": 63.0, "school": 32.5, "band": 3.0, "other": 4.0}   # workbook Moment 3
const SHIFTS := [   # Alberta youth employment rules, ages 13–14, with a parent's OK (employees only)
	{"t": "Tuesday (a school day), 4 pm to 6 pm", "school": true, "start": 16.0, "end": 18.0}, {"t": "Friday (a school day), 6 pm to 10 pm", "school": true, "start": 18.0, "end": 22.0},
	{"t": "Saturday, 9 am to 5 pm", "school": false, "start": 9.0, "end": 17.0}, {"t": "Sunday, 8 am to 6 pm", "school": false, "start": 8.0, "end": 18.0},
	{"t": "Wednesday (a school day), 7 pm to 8:30 pm", "school": true, "start": 19.0, "end": 20.5}, {"t": "Saturday, 5 am to 9 am", "school": false, "start": 5.0, "end": 9.0},
	{"t": "Thursday (a school day), 3:30 pm to 6:30 pm", "school": true, "start": 15.5, "end": 18.5}, {"t": "Sunday, 10 am to 4 pm", "school": false, "start": 10.0, "end": 16.0},
	{"t": "Monday (a school day), 3:30 pm to 5 pm", "school": true, "start": 15.5, "end": 17.0}, {"t": "Saturday, 1 pm to 9:30 pm", "school": false, "start": 13.0, "end": 21.5}]
const RIGHTS := [{"id": "know", "label": "Right to know"}, {"id": "part", "label": "Right to participate"}, {"id": "refuse", "label": "Right to refuse"}]
const RIGHT_ITEMS := [   # workbook Moment 4
	["Sam joins the store’s safety meeting and suggests a non-slip mat", "part", "Taking part in keeping work safe."], ["On the first day, Lee is shown where the fire exits are", "know", "Being told about safety."],
	["Jo says no to climbing a broken ladder", "refuse", "Saying no to dangerous work."], ["Mia is trained on the cash register before she uses it", "know", "Being trained first."],
	["Raj tells the manager the freezer door sticks, so it gets fixed", "part", "Speaking up about safety."], ["Kim refuses to lift a box that is far too heavy", "refuse", "Saying no to dangerous work."],
	["Ana is told which cleaner is poisonous before she starts", "know", "Being told about dangers."], ["Ty joins the team that writes the new safety rules", "part", "Helping make work safer."]]
const POINTS_TO_WIN := 3
const SWEEP_CFG := {"id": "sweep", "name": "Safety sweep", "scoreWord": "Hazards found", "every": [1500, 1200], "life": [5200, 3900],
	"th": [[12, 5], [12, 5]],
	"how": "[b]Safety sweep.[/b] Volunteers arrive soon. Things pop up around the garden. Tap every [b]hazard[/b]. Leave the safe things alone.\n\nTapping a safe thing costs 2 points. A hazard you miss costs 1.",
	"cards": [
		{"t": "Rake lying teeth-up", "bad": true, "why": "Someone could step on it."}, {"t": "Hose stretched across the path", "bad": true, "why": "A tripping hazard."},
		{"t": "Broken ladder", "bad": true, "why": "It could collapse."}, {"t": "Water spilled by the outlet", "bad": true, "why": "Water and electricity don’t mix."},
		{"t": "Wasp nest by the shed door", "bad": true, "why": "People could get stung."}, {"t": "Broken glass on the ground", "bad": true, "why": "It could cut someone."},
		{"t": "Frayed extension cord", "bad": true, "why": "It could shock someone."}, {"t": "Open fertilizer bag by the kids’ bed", "bad": true, "why": "Kids could touch it."},
		{"t": "Gloves in the bin", "bad": false, "fine": "Gloves keep hands safe."}, {"t": "Tools on the wall hooks", "bad": false, "fine": "Put away is safe."},
		{"t": "First-aid kit on the shelf", "bad": false, "fine": "Exactly where it should be."}, {"t": "Water jug in the shade", "bad": false, "fine": "Staying cool is good."},
		{"t": "Hose coiled up", "bad": false, "fine": "Coiled and out of the way."}, {"t": "Sign-in sheet at the gate", "bad": false, "fine": "Good for knowing who is here."},
		{"t": "Fire extinguisher by the door", "bad": false, "fine": "Right where you need it."}, {"t": "Seed packets in a box", "bad": false, "fine": "Nothing dangerous there."}]}
const JOBS := [   # types of work: describe a job (workbook Moment 2)
	{"who": "A town lifeguard, about 20 hours a week, summer only", "a": {"emp": 0, "ft": 1, "perm": 1}}, {"who": "A nurse at the hospital, 40 hours a week, all year", "a": {"emp": 0, "ft": 0, "perm": 0}},
	{"who": "Noah, shovelling snow for neighbours each winter", "a": {"emp": 1, "ft": 1, "perm": 1}}, {"who": "A grocery cashier, 15 hours a week, all year", "a": {"emp": 0, "ft": 1, "perm": 0}},
	{"who": "A farm helper hired for harvest only, full-time for 6 weeks", "a": {"emp": 0, "ft": 0, "perm": 1}}, {"who": "A dog walker who runs her own business, all year", "a": {"emp": 1, "ft": 1, "perm": 0}}]
const TYPE_SETTINGS := [{"k": "emp", "name": "Employee or self-employed?", "opts": ["Employee", "Self-employed"], "hint": "Who pays them? A boss, or their own customers?"},
	{"k": "ft", "name": "Full-time or part-time?", "opts": ["Full-time", "Part-time"], "hint": "About 40 hours a week is full-time. Less is part-time."},
	{"k": "perm", "name": "Permanent or temporary?", "opts": ["Permanent (all year)", "Temporary (seasonal)"], "hint": "Does it last all year, or only part of it?"}]
const PAID_QS := [
	{"id": "paid", "label": "Does unpaid work count?", "text": "My grandson says volunteering doesn’t count as experience because there’s no pay. True?", "opts": [
		["No. Volunteering is work-related experience. It builds skills and shows what you like.", 1, "Good. He volunteers every Saturday!"], ["Yes. Only paid jobs count.", 0, "Volunteering builds real skills. It counts."], ["Only if he gets a certificate.", 0, "It counts with or without one."]]},
	{"id": "business", "label": "Is a small business experience?", "text": "My neighbour’s kid sells lemonade every summer. Is that real experience?", "opts": [
		["Yes. Running a small business is work-related experience: entrepreneurship.", 1, "Ha! I’ll tell her she’s an entrepreneur."], ["No. Kids’ businesses don’t count.", 0, "Planning, selling and handling money all count."], ["Only if she makes over $100.", 0, "It’s the experience that counts, not the amount."]]},
	{"id": "pattern", "label": "What experiences show you", "text": "I loved running the school store and planning the science fair. What might that tell me?", "opts": [
		["You might like work where you plan things and make decisions.", 1, "Huh. I do like being in charge of things."], ["Nothing. Experiences don’t tell you anything.", 0, "They show what you enjoy and what you’re good at."], ["That you must become a teacher.", 0, "Experiences point to patterns, not one job."]]}]
const PREF_QS := [
	{"id": "outteam", "label": "A job that fits my preferences", "text": "I love being outside and working with a team. Which job fits me best?", "opts": [
		["Landscaping crew member", 1, "Outside and a team. Perfect."], ["Data entry from home, alone", 0, "That’s inside and alone."], ["Night security guard, alone", 0, "That’s mostly alone."]]},
	{"id": "virtual", "label": "Virtual or in person", "text": "Which of these jobs can only be done in person?", "opts": [
		["Hairstylist", 1, "Yes. You can’t cut hair over video!"], ["Website designer", 0, "That can be done from anywhere."], ["Online tutor", 0, "That one is virtual."]]},
	{"id": "part", "label": "Why choose part-time", "text": "Why might someone choose part-time work instead of full-time?", "opts": [
		["To have time for school, family or other things.", 1, "Right. It can help with balance."], ["Because part-time always pays more per hour.", 0, "Not always. Usually the hourly pay is similar."], ["Because part-time jobs have no rules.", 0, "Part-time workers have the same rights."]]}]
const UNSAFE_QS := [
	{"id": "slicer", "label": "What to say about unsafe work", "text": "My boss wants me to use a machine I’ve never been trained on. What should I say?", "opts": [
		["“I haven’t been trained on that. I’m not comfortable using it until someone shows me.”", 1, "That’s your right to refuse, and your right to know."], ["Nothing. Just try it so you don’t get in trouble.", 0, "You can’t be punished for refusing dangerous work in Alberta."], ["“Fine, but if I get hurt, it’s your fault.”", 0, "Better to say no clearly and ask to be trained."]]},
	{"id": "belong", "label": "Making someone feel they belong", "text": "A new volunteer is left out and others joke about his accent. What could someone do?", "opts": [
		["Include him, stop the jokes, and tell a supervisor if it keeps happening.", 1, "Yes. Everyone should feel they belong."], ["Nothing. He’ll toughen up.", 0, "Being left out makes people quit, and it isn’t fair."], ["Tell him to change his accent.", 0, "The jokes are the problem, not his accent."]]},
	{"id": "speak", "label": "Why young workers stay quiet", "text": "Why might a young worker not speak up about something unsafe?", "opts": [
		["They might be new, nervous, or worried about getting in trouble.", 1, "Right. A good workplace makes speaking up easy."], ["Young workers never see anything unsafe.", 0, "Young workers get hurt more often than older ones."], ["Because speaking up is against the rules.", 0, "Speaking up is your right to participate."]]}]
const PREFS := [["inout", "Indoor", "Outdoor"], ["place", "In person", "Virtual"], ["team", "Alone", "Team"], ["near", "Near home", "Far away"], ["tasks", "Same tasks each day", "Something new each day"]]
const MY_EXP := [["band", "Band or choir"], ["sport", "A sports team"], ["club", "A club"], ["chores", "Chores at home"], ["sibling", "Looking after a sibling"], ["babysit", "Babysitting"],
	["fair", "A science fair or school project"], ["sell", "Selling something I made"], ["volunteer", "Volunteering"], ["pet", "Caring for a pet"], ["coach", "Helping coach younger kids"], ["game", "Making games, videos or art"]]
const PLANS := {
	"garden": {"name": "Garden crew volunteer", "where": "Community Garden", "when": "Saturdays, 9 to 11", "hours": 2.0, "kind": "Volunteering", "ok": "A parent’s OK, and a sign-in at the gate"},
	"reading": {"name": "Reading buddy", "where": "The library", "when": "Tuesdays after school, 1 hour", "hours": 1.0, "kind": "Volunteering", "ok": "A parent’s OK, and Mx. Lin"},
	"dogs": {"name": "Dog-walking business", "where": "Riverside Homes", "when": "Three walks a week, 1 hour each", "hours": 3.0, "kind": "A small business (self-employed)", "ok": "A parent’s OK, and each dog owner"},
	"food": {"name": "Food bank sorter", "where": "The Community Centre", "when": "One Saturday a month, 3 hours", "hours": 0.75, "kind": "Volunteering", "ok": "A parent’s OK, and Mr. Osei"}}
const RULES_HTML := "[b]Alberta’s rules for employees aged 13 and 14[/b] (alberta.ca): a parent’s OK; up to [b]2 hours on a school day[/b]; up to [b]8 hours on a non-school day[/b]; [b]never between 9 pm and 6 am[/b]. The rules cover employees, not volunteers or people running their own small business."
const RIGHTS_HTML := "[b]Every worker’s three rights[/b] (Alberta’s Occupational Health and Safety Act): the [b]right to know[/b] about dangers and be trained; the [b]right to participate[/b] in keeping work safe; the [b]right to refuse[/b] dangerous work."


static func _num(h: float) -> String:
	return str(int(h)) if is_equal_approx(h, roundf(h)) else str(h)


static func hrs(h: float) -> String:
	return _num(roundf(h * 10.0) / 10.0) + (" hour" if h == 1.0 else " hours")


static func h_fmt(c) -> String:
	return _num(roundf(float(c)) / 100.0) + " h"


static func hours_left(w: Dictionary) -> float:
	return float(w.total) - (float(w.sleep) + float(w.school) + float(w.band) + float(w.other))


static func shift_ok(sh: Dictionary) -> Dictionary:
	var length: float = float(sh.end) - float(sh.start)
	var no := []
	if bool(sh.school) and length > 2.0:
		no.append("It is %s hours, and only 2 are allowed on a school day." % _num(length))
	if not bool(sh.school) and length > 8.0:
		no.append("It is %s hours, and only 8 are allowed on a non-school day." % _num(length))
	if float(sh.start) < 6.0 or float(sh.end) > 21.0:
		no.append("No work between 9 pm and 6 am.")
	if not no.is_empty():
		return {"ok": false, "why": " ".join(no)}
	return {"ok": true, "why": "Up to 2 hours on a school day, before 9 pm." if bool(sh.school) else "Up to 8 hours on a non-school day, between 6 am and 9 pm."}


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


static func kinds_task(seed: int) -> Array:
	var r := rng(seed * 13 + 1)
	rnd(r)
	var out := []
	for k in ["cur", "extra", "work"]:
		out += pick_n(r, EXPERIENCES.filter(func(x): return x[1] == k), 1)
	return out


static func shifts_task(seed: int) -> Array:
	var r := rng(seed * 17 + 3)
	rnd(r)
	var ok := pick_n(r, SHIFTS.filter(func(s): return bool(shift_ok(s).ok)), 2)
	var no := pick_n(r, SHIFTS.filter(func(s): return not bool(shift_ok(s).ok)), 2)
	return pick_n(r, ok + no, 4)


static func rights_task(seed: int) -> Array:
	var r := rng(seed * 19 + 5)
	rnd(r)
	var out := []
	for k in ["know", "part", "refuse"]:
		out += pick_n(r, RIGHT_ITEMS.filter(func(x): return x[1] == k), 1)
	return out


static func balance_task(seed: int) -> Dictionary:
	var r := rng(seed * 23 + 7)
	rnd(r)
	var w := {"total": 168.0, "sleep": [8, 9, 10][int(rnd(r) * 3)] * 7.0, "school": 32.5,
		"band": [2, 3, 4, 5][int(rnd(r) * 4)], "other": [2, 4, 6, 8][int(rnd(r) * 4)]}
	return {"w": w, "busy": float(w.sleep) + float(w.school) + float(w.band) + float(w.other), "left": hours_left(w)}


static func job_task(seed: int) -> Dictionary:
	var r := rng(seed * 29 + 11)
	rnd(r)
	return JOBS[int(rnd(r) * JOBS.size())]


static func mail_kind(seed: int, last: int) -> String:
	var k := ["kinds"]
	if last >= 1:
		k.append("job")
	if last >= 2:
		k.append("shifts")
	if last >= 3:
		k.append("rights")
	return k[int(rnd(rng(seed * 7 + 3)) * k.size())]


static func _items3(list: Array) -> Array:
	var out := []
	for i in list.size():
		out.append({"id": "i%d" % i, "text": list[i][0], "bin": list[i][1], "why": list[i][2]})
	return out


static func _shift_items(list: Array) -> Array:
	var out := []
	for i in list.size():
		var c := shift_ok(list[i])
		out.append({"id": "i%d" % i, "text": list[i].t, "bin": "yes" if bool(c.ok) else "no", "why": str(c.why)})
	return out


static func sweep_cfg(seed: int, help: bool) -> Dictionary:
	var c := SWEEP_CFG.duplicate(true)
	c["seed"] = seed
	c["secs"] = 60
	c["leave"] = help
	if help:
		c["how"] = "[b]Safety sweep: an extra sweep.[/b] Things keep popping up. Tap every hazard. Leave the safe things alone."
	return c


# ── The mission ──
func _init() -> void:
	id = "7-experiences"
	title = "The Garden Crew"
	unit_label = "CEFL Grade 7 · Experiences and Employment · Project: Experience Plan"
	i_can = "I can explain what my experiences tell me about work, check that work fits a balanced week and the rules, and name my three safety rights."
	blurb = "This is a model. The age rules and the three rights are Alberta’s (alberta.ca). The people and places are made up."
	done_goal = "Mission complete. The garden is open every Saturday. Open Menu → Report to show your teacher."
	guide = "osei"
	guide_place = "the Community Centre"


func chapters() -> Array:
	return [
		{"name": "My experiences", "step": "Step 1", "moment": "Moment 1: kinds of experiences"},
		{"name": "Work preferences", "step": "Step 2", "moment": "Moment 2: where and how people work"},
		{"name": "Plan one experience", "step": "Step 3", "moment": "Moment 3: work-life balance"},
		{"name": "Welcome and safety", "step": "Step 4", "moment": "Moment 4: belonging and safety at work"}]


func init_state(m: Dictionary) -> void:
	m.merge({"sweeps": {}, "share": {}, "scene": "", "plan": {}, "audit": {}, "prefs": {}})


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


const OSEI_LOOK := {"skin": 5, "hair": "#231a14", "hair_style": 0, "shirt": "#4caf7a", "pants": "#2f3a5c"}
const PRUITT_LOOK := {"skin": 4, "hair": "#8a8580", "hair_style": 0, "shirt": "#6f8f62", "pants": "#3b3f5c", "outfit": "apron"}
const KAI_LOOK := {"skin": 3, "hair": "#231a14", "hair_style": 1, "shirt": "#3f8fd2", "pants": "#3b3f5c"}
const PATEL_LOOK := {"skin": 2, "hair": "#5a3a22", "hair_style": 2, "shirt": "#7a5aa8", "pants": "#3b3f5c"}
const KID_LOOKS := [{"skin": 4, "hair": "#231a14", "hair_style": 0, "shirt": "#e8c547", "pants": "#3d4a6b"},
	{"skin": 3, "hair": "#231a14", "hair_style": 0, "shirt": "#e2574c", "pants": "#3d4a6b"},
	{"skin": 1, "hair": "#b5651d", "hair_style": 1, "shirt": "#2e9a9a", "pants": "#3d4a6b"}]


func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.osei = {"name": "Mr. Osei", "role": "Volunteer coordinator", "map": "community", "x": 4, "y": 3, "dir": "down", "look": OSEI_LOOK}
	out.pruitt = {"name": "Mr. Pruitt", "role": "Garden coordinator", "map": "neighbourhoods", "x": 8, "y": 26, "dir": "down", "look": PRUITT_LOOK}
	out.kai = {"name": "Kai", "role": "Used to volunteer", "map": "neighbourhoods", "x": 12, "y": 26, "dir": "down", "look": KAI_LOOK}
	out.patel = {"name": "Ms. Patel", "role": "Grade 6 teacher", "map": "neighbourhoods", "x": 16, "y": 26, "dir": "up", "look": PATEL_LOOK}
	out.kid1 = {"name": "Lily", "role": "Grade 6", "map": "neighbourhoods", "x": 14, "y": 26, "dir": "up", "look": KID_LOOKS[0]}
	out.kid2 = {"name": "Omar", "role": "Grade 6", "map": "neighbourhoods", "x": 18, "y": 26, "dir": "up", "look": KID_LOOKS[1]}
	out.kid3 = {"name": "Zoe", "role": "Grade 6", "map": "neighbourhoods", "x": 20, "y": 26, "dir": "up", "look": KID_LOOKS[2]}
	return out


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	var scene := str(m.get("scene", ""))
	match pid:
		"osei":
			return {"map": "community", "x": 4, "y": 3, "dir": "down"}
		"pruitt":
			return {"map": "neighbourhoods", "x": 8, "y": 26, "dir": "down"} if s.has("pruittOut") else null
		"kai":
			return {"map": "neighbourhoods", "x": 12, "y": 26, "dir": "down"} if s.has("kaiOut") else null
		"rosa":
			if s.has("rosa") or scene != "":
				return {"map": "neighbourhoods", "x": 4, "y": 26, "dir": "down"}
			return super.where(pid, S)
		"patel":
			return {"map": "neighbourhoods", "x": 16, "y": 26, "dir": "up"} if scene == "share" else null
		"kid1":
			return {"map": "neighbourhoods", "x": 14, "y": 26, "dir": "up"} if scene == "share" else null
		"kid2":
			return {"map": "neighbourhoods", "x": 18, "y": 26, "dir": "up"} if scene == "share" else null
		"kid3":
			return {"map": "neighbourhoods", "x": 20, "y": 26, "dir": "up"} if scene == "share" else null
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"scene": "", "story": {}}},
		{"ms": {"scene": "", "story": {"rosa": 1, "pruittOut": 1, "kaiOut": 1}}},
		{"ms": {"scene": "share", "story": {"rosa": 1, "pruittOut": 1, "kaiOut": 1}}},
		{"ms": {"scene": "", "story": {"rosa": 1, "pruittOut": 1, "kaiOut": 1, "hero": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "My plan", "value": str(PLANS[str(m.plan.pick)].name) if not (m.get("plan", {}) as Dictionary).is_empty() else "—"}]
	var n := 0
	for k in (m.get("sweeps", {}) as Dictionary):
		var x: Dictionary = m.sweeps[k]
		if str(x.tier) != "skip":
			n += maxi(0, int(x.score))
	out.append({"label": "Hazards found", "value": str(n)})
	if not (m.get("share", {}) as Dictionary).is_empty():
		out.append({"label": "Grade 6", "value": "%d / 4" % int(m.share.get("got", 0))})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "noah", "audit", "hunch", "end1", "gate:1",
		"chapter:1", "types", "prefs", "sweep2", "kai", "end2", "gate:2",
		"chapter:2", "noahweek", "rules", "plan", "sheet", "sweep3", "end3", "gate:3",
		"chapter:3", "rights", "shed", "checklist", "share", "finale"]


# ── Chapter 1 ──
func meet(T) -> void:
	await quest(T, "Go to the Community Centre and meet Mr. Osei, the volunteer coordinator", "osei")
	await T.say("osei", ["Welcome! I’m Mr. Osei. I match people with volunteer jobs all over town.",
		"Every experience you have tells you something about the work you’d like. Paid or not.",
		"Quick warm-up. For each one, tell me: would you love it, or not?"])
	var L := [["Running a lemonade stand"], ["Coaching kids’ soccer"], ["Helping at an animal shelter"], ["Fixing computers for seniors"]]
	var loved := []
	for item in L:
		var c: int = await T.choose("osei", str(item[0]) + "?", ["I’d love this", "Not for me"])
		if c == 0:
			loved.append(str(item[0]))
	T.S.typed["loved"] = {"prompt": "Experiences I’d love", "text": ", ".join(loved) if not loved.is_empty() else "none of these"}
	await T.say("osei", ["You picked: " + ", ".join(loved) + ". Interesting!" if not loved.is_empty() else "None of those? That’s useful to know too!",
		"Let’s look at the kinds of experiences people have."])


func noah(T) -> void:
	await T.say("osei", ["This is Noah, 13. He plays in the school band, did a wind-power project for the science fair, shovels snow for neighbours, and helps at the food bank.",
		"Experiences come in three kinds. Can you sort these?"])
	var picks := [0, 1, 2, 3, 4, 6]
	var items := []
	for i in picks.size():
		items.append({"id": "i%d" % i, "text": EXPERIENCES[picks[i]][0], "bin": EXPERIENCES[picks[i]][1], "why": EXPERIENCES[picks[i]][2]})
	await Kit.sort(T, {"title": "Kinds of experiences", "kind": "kinds", "key": "q-kinds", "label": "Sort experiences: curricular, extracurricular or work-related",
		"intro": "[b]Curricular[/b]: part of your classes. [b]Extracurricular[/b]: outside class, by choice. [b]Work-related[/b]: volunteering, a job, or a small business.",
		"bins": KINDS, "items": items})
	await T.ask("osei", PAID_QS[0], "q-paid", "Does unpaid work count as experience?")


func audit(T) -> void:
	await quest(T, "Go home and fill in your experience list at the kitchen table", "table")
	var opts := []
	for x in MY_EXP:
		opts.append({"k": x[0], "label": x[1]})
	var res: Dictionary = await Kit.chips(T, {"id": "audit", "title": "My experiences", "kind": "audit",
		"intro": "Pick the experiences you have had: at school, outside school, paid and unpaid.",
		"groups": [{"k": "x", "label": "Experiences I’ve had", "min": 2, "max": 6, "opts": opts}],
		"texts": [{"k": "taught", "label": "What did one of them teach you about yourself?", "min": 6}], "save": "Save my list"})
	ms(T.S).audit = res
	T.save()
	await T.typed({"id": "pattern", "title": "A pattern", "prompt": "Look at your list. What pattern do you notice? What kind of work might you like?"})
	T.toast("Added to your Bag: Experience list")
	T.refresh()


func hunch(T) -> void:
	await quest(T, "Rosa is at the Community Garden. She looks puzzled.", "rosa")
	await T.say("rosa", ["Hi! I help run the Community Garden. Well, I try.",
		"Every new volunteer quits after one day. Every single one.",
		"The work is fun! Tomatoes! Sunshine! I don’t get it."])
	await T.say("you", ["I don’t know why yet. Maybe something about the experience?", "I’ll keep notes and figure it out."])
	story(T.S).rosa = 1
	T.toast("Added to your Bag: Garden notes")
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Mr. Osei about the garden", "osei")
	await T.say("osei", ["Volunteers quitting after one day? Something about that first day, maybe.",
		"Now do Step 1 of your project: list your own experiences.",
		"Next time: where and how people work. Inside, outside, alone, with a team."])


# ── Chapter 2 ──
func types(T) -> void:
	await quest(T, "Mr. Osei wants to show you the words for types of work", "osei")
	await T.say("osei", ["A town lifeguard: the town pays them, so they’re an employee. About 20 hours a week: part-time.",
		"Shifts change each week: casual. Summer only: temporary, or seasonal.",
		"Now you try. Describe Noah’s snow-shovelling."])
	await Kit.fix(T, {"title": "Describe Noah’s snow business", "kind": "noahtype", "keyPrefix": "q-type-", "labelPrefix": "Noah’s work: ",
		"intro": "Noah shovels snow for three neighbours, who pay him $10 a driveway.", "docTitle": "Type of work", "docSub": "Noah, 13",
		"settings": [{"k": "emp", "name": "Employee or self-employed?", "opts": ["Employee", "Self-employed"], "right": 1, "hint": "Who pays Noah? His neighbours pay him directly. He runs his own business."},
			{"k": "perm", "name": "All year or seasonal?", "opts": ["All year", "Seasonal"], "right": 1, "hint": "When does it snow?"},
			{"k": "io", "name": "Indoor or outdoor?", "opts": ["Indoor", "Outdoor"], "right": 1, "hint": "Where is the snow?"},
			{"k": "ft", "name": "Full-time or part-time?", "opts": ["Full-time", "Part-time"], "right": 1, "hint": "A few driveways after school is not 40 hours a week."}]})


func prefs(T) -> void:
	await quest(T, "Go home and fill in your work preferences", "table")
	var groups := []
	for x in PREFS:
		groups.append({"k": x[0], "label": "%s or %s?" % [x[1], str(x[2]).to_lower()], "min": 1, "max": 1,
			"opts": [{"k": "a", "label": x[1]}, {"k": "e", "label": "Either"}, {"k": "b", "label": x[2]}]})
	groups.append({"k": "self", "label": "Someday I’d rather be…", "min": 1, "max": 1,
		"opts": [{"k": "emp", "label": "An employee"}, {"k": "self", "label": "Self-employed"}, {"k": "ns", "label": "Not sure yet"}]})
	var res: Dictionary = await Kit.chips(T, {"id": "prefs", "title": "My work preferences", "kind": "prefs",
		"intro": "Where and how would you like to work? There are no wrong answers.", "groups": groups, "save": "Save my preferences"})
	ms(T.S).prefs = res
	T.save()
	T.toast("Added to your Bag: Preferences card")
	T.refresh()


func sweep(T, key: String, n: int) -> void:
	var m := ms(T.S)
	if not (m.sweeps as Dictionary).has(key):
		await GameKit.spot_rush(T, sweep_cfg(int(T.S.seed) * 43 + n, false))
		m.sweeps[key] = {"tier": GameKit.last.game, "score": GameKit.last.score}
		T.save()
		T.refresh()
	var t := str(m.sweeps[key].tier)
	await T.say("pruitt", "You have sharp eyes! I walked past that rake all week." if t == "great" else
		("Thanks. Fewer things to trip on." if t == "ok" else ("No problem. I’ll have a look." if t == "skip" else "Hazards hide in plain sight. You’ll get faster.")))


func sweep2(T) -> void:
	story(T.S).pruittOut = 1
	T.refresh()
	await quest(T, "Mr. Pruitt runs the Community Garden. He needs a hand.", "pruitt")
	if not (ms(T.S).sweeps as Dictionary).has("ch2"):
		await T.say("pruitt", ["Hello! I’m Mr. Pruitt. I took over the garden this spring.",
			"New volunteers come Saturday. Can you sweep for hazards first? Quick, before they arrive."])
	await sweep(T, "ch2", 2)


func kai(T) -> void:
	story(T.S).kaiOut = 1
	T.refresh()
	await quest(T, "Kai used to volunteer at the garden. Ask him what happened.", "kai")
	await T.say("kai", ["Yeah, I quit after one day.",
		"I like working with people. I signed up to be part of a crew.",
		"They put me alone in the far corner pulling weeds for five hours. When I came in for water, two volunteers made jokes about my accent."])
	await T.ask("kai", {"text": "So why do you think I quit?", "opts": [
		["You like working on a team, but they put you alone. And people left you out, so you didn’t feel you belonged.", 1, "Yeah. That’s exactly it."],
		["You must not like gardening.", 0, "I love gardening! That wasn’t it."],
		["Volunteering doesn’t count, so why stay?", 0, "It does count. That wasn’t it either."]]}, "story-kai", "Why Kai quit (preferences and belonging)")
	await T.say("you", "The work didn’t fit how you like to work, and nobody made you feel welcome. That’s two problems.")
	story(T.S).kai = 1
	T.toast("Added to your Garden notes: Kai")
	T.save()


func end2(T) -> void:
	await quest(T, "Tell Mr. Osei what Kai said", "osei")
	await T.say("osei", ["A volunteer who loves teams, working alone and left out. No wonder.",
		"Now do Step 2 of your project: your work preferences.",
		"Next time: planning an experience that fits your week. And the rules for your age."])


# ── Chapter 3 ──
func noahweek(T) -> void:
	await quest(T, "Mr. Osei has a question about Noah’s week", "osei")
	await T.say("osei", ["Noah’s mom asked: with school, band, snow and the food bank, does he still have time to sleep, do homework and have fun?",
		"That’s work-life balance. Let’s check his week."])
	var g: String = await Kit.calc2(T, {"title": "Noah’s week", "key": "q-noahweek", "label": "Hours left in Noah’s week (balance)",
		"intro": "Noah sleeps [b]9 hours[/b] a night. School is [b]6.5 hours[/b] a day, 5 days a week. Band is [b]3 hours[/b] a week. Snow and the food bank: about [b]4 hours[/b].\n\nType hours as numbers, like 102.5.",
		"fields": [{"name": "Hours in a week", "sub": "7 × 24", "ans": 16800, "hint": "7 × 24.", "fmt": func(v): return h_fmt(v)},
			{"name": "Hours that are busy", "sub": "sleep + school + band + snow and food bank", "ans": roundi((float(NOAH_WEEK.total) - hours_left(NOAH_WEEK)) * 100.0), "hint": "9 × 7 + 6.5 × 5 + 3 + 4.", "fmt": func(v): return h_fmt(v)},
			{"name": "Hours left", "sub": "for meals, homework, family, friends and fun", "ans": roundi(hours_left(NOAH_WEEK) * 100.0), "hint": "168 − 102.5.", "fmt": func(v): return h_fmt(v)}]})
	T.record("q-noahweek", "Hours left in Noah’s week (balance)", g)
	await T.say("osei", "65.5 hours left. His week looks balanced. Now, the rules.")


func rules(T) -> void:
	await T.say("osei", ["If a 13-year-old takes a job as an employee, Alberta has rules.",
		"A parent’s OK. Up to 2 hours on a school day, up to 8 on a non-school day. Never between 9 pm and 6 am."])
	await Kit.sort(T, {"title": "Is this shift allowed?", "kind": "rules", "key": "q-rules", "label": "Youth employment rules: allowed or not (age 13)",
		"intro": "A 13-year-old employee, with a parent’s OK. Is each shift allowed?", "ref": RULES_HTML, "refLabel": "Show the rules",
		"bins": [{"id": "yes", "label": "Allowed"}, {"id": "no", "label": "Not allowed"}], "items": _shift_items(SHIFTS.slice(0, 6))})
	await T.ask("osei", {"text": "One more. Do these job rules cover a 13-year-old who volunteers at the garden?", "opts": [
		["No. The rules cover employees, not volunteers. But balance still matters.", 1, "Right. And a good volunteer place still keeps it reasonable."],
		["Yes. Volunteers follow exactly the same rules.", 0, "The rules are for employees."],
		["No, so volunteers can work any hours at all.", 0, "Not covered by the rules, but balance still matters!"]]}, "q-volrules", "Do job rules cover volunteers?")


func plan(T) -> void:
	await quest(T, "Go home and plan one new experience", "table")
	var options := []
	for k in PLANS:
		var p: Dictionary = PLANS[k]
		options.append({"k": k, "title": str(p.name), "lines": [["Where", str(p.where)], ["When", str(p.when)], ["Kind", str(p.kind)], ["Who says OK", str(p.ok)]]})
	var r: Dictionary = await Kit.pick(T, {"id": "plan", "title": "Plan one experience", "kind": "pickplan",
		"intro": "Pick one experience to try. Look at the hours: will it fit a balanced week?", "options": options,
		"reason": "What do you hope to learn from it?", "tradeoff": "What might be hard about it? How will you handle that?"})
	ms(T.S).plan = r
	T.save()
	var p: Dictionary = PLANS[str(r.pick)]
	await T.say("you", ["I picked: " + str(p.name).to_lower() + ". About " + hrs(float(p.hours)) + " a week.",
		"Noah had 65.5 hours left. " + hrs(float(p.hours)) + " fits easily into a week like that."])
	T.toast("Added to your Bag: Experience plan")
	T.refresh()


func sheet(T) -> void:
	await quest(T, "Mr. Pruitt wants you to look at the garden’s sign-up sheet", "pruitt")
	await T.say("pruitt", ["Here’s my sign-up sheet. I wrote it myself. Why won’t anyone sign it?"])
	await Kit.inspect(T, {"title": "The garden sign-up sheet", "kind": "sheet", "key": "story-sheet", "label": "The sign-up sheet: what asks too much of a week",
		"find": "Find the 3 things that don’t fit a balanced week", "cols": 3, "intro": "Tap every line that asks too much of a young volunteer’s week.",
		"spots": [{"id": "six", "label": "New volunteers: 6 hours every school night", "bad": true, "why": "Six hours after school, every night, leaves no time for homework, family or sleep.", "hint": "How many hours, and how often?"},
			{"id": "late", "label": "Shifts end at 10:30 pm", "bad": true, "why": "Too late on a school night. Sleep matters."},
			{"id": "skip", "label": "Miss school events if the garden needs you", "bad": true, "why": "Balance means school and life come first."},
			{"id": "sat", "label": "Saturday mornings, 9 to 11", "fine": "Two hours on a Saturday fits a balanced week."},
			{"id": "water", "label": "Water and sunscreen provided", "fine": "That’s thoughtful."},
			{"id": "friend", "label": "Bring a friend!", "fine": "That makes it more welcoming."}]})
	await T.say("pruitt", ["Six hours every school night... I was thinking of myself at 40, not a 13-year-old.", "I’ll fix the sheet. Saturdays only."])
	story(T.S).sheet = 1
	T.toast("Added to your Garden notes: the sign-up sheet")
	T.save()


func sweep3(T) -> void:
	await T.say("pruitt", "While you’re here, could you sweep the garden again? Things keep popping up.")
	await sweep(T, "ch3", 3)


func end3(T) -> void:
	await quest(T, "Check in with Mr. Osei", "osei")
	await T.say("osei", ["Fixing the sheet helps. But something still happens on day one.",
		"Now do Step 3 of your project: plan your experience and check your week.",
		"Next time: belonging and safety at work. Your three rights."])


# ── Chapter 4 ──
func rights(T) -> void:
	await quest(T, "Mr. Osei wants to teach you the three rights", "osei")
	await T.say("osei", ["Every worker in Alberta has three rights. The right to know: about dangers, and to be trained.",
		"The right to participate: in keeping work safe. The right to refuse: dangerous work."])
	await Kit.sort(T, {"title": "Which right is it?", "kind": "rights", "key": "q-rights", "label": "The three rights: know, participate, refuse",
		"intro": "Sort each one.", "ref": RIGHTS_HTML, "refLabel": "Show the three rights", "bins": RIGHTS, "items": _items3(RIGHT_ITEMS.slice(0, 6))})
	await T.say("osei", ["Ava is 15. On day two at a café, her supervisor says, “We’re busy. Can you use the meat slicer? It’s easy.” She’s never been trained."])
	await T.ask("osei", UNSAFE_QS[0], "q-ava", "What Ava should say about the meat slicer")


func shed(T) -> void:
	await quest(T, "Inspect the garden with Mr. Pruitt", "pruitt")
	await T.say("pruitt", ["Be honest. Look at the shed and at what new volunteers get on day one."])
	await Kit.inspect(T, {"title": "Inspect the garden shed", "kind": "shed", "key": "story-shed", "label": "Garden shed inspection: hazards and day one",
		"find": "Find the 5 problems", "cols": 3, "intro": "Tap every hazard, and anything that leaves a new volunteer unsafe or unwelcome on day one.",
		"spots": [{"id": "rake", "label": "Rake lying teeth-up on the path", "bad": true, "why": "Someone could step on it.", "hint": "Look at the floor."},
			{"id": "cord", "label": "Extension cord across the doorway", "bad": true, "why": "A tripping hazard."},
			{"id": "ladder", "label": "Broken ladder with no warning sign", "bad": true, "why": "Someone could use it and fall."},
			{"id": "kit", "label": "No first-aid kit anywhere", "bad": true, "why": "Accidents happen. A kit must be easy to find."},
			{"id": "dayone", "label": "Sign: “First day? Grab a shovel and go.”", "bad": true, "why": "No tour, no training, no introductions. That breaks the right to know, and nobody feels welcome."},
			{"id": "gloves", "label": "Gloves in a bin by the door", "fine": "Gloves keep hands safe. Good."},
			{"id": "hooks", "label": "Tools hung on wall hooks", "fine": "Put away is safe."},
			{"id": "ext", "label": "Fire extinguisher by the door", "fine": "Right where it should be."},
			{"id": "buddy", "label": "A buddy board with names on it", "fine": "A buddy helps new people belong."}]})
	await T.say("pruitt", ["“Grab a shovel and go.” That was my whole plan for day one.",
		"Nobody showed me around when I started either. I didn’t think it mattered.",
		"Will you help me make a real first-day plan?"])
	story(T.S).shed = 1
	T.toast("Added to your Garden notes: the shed")
	T.save()


func checklist(T) -> void:
	await quest(T, "Go home and build the Welcome and Safety checklist", "table")
	var raw := [
		["Show new people the fire exits and first-aid kit", "on", "The right to know."], ["Train people before they use tools or machines", "on", "The right to know."],
		["Introduce new people to the crew", "on", "Belonging starts with names."], ["Pair each new person with a buddy", "on", "A buddy helps people belong and ask questions."],
		["Tell them they can say no to unsafe work", "on", "The right to refuse."], ["Invite them to the safety meeting", "on", "The right to participate."],
		["Make new people work alone so they learn faster", "off", "Alone, with no one to ask, is how people get hurt or feel left out."],
		["Tell them not to ask questions on day one", "off", "Questions keep people safe."]]
	var items := []
	for i in raw.size():
		items.append({"id": "i%d" % i, "text": raw[i][0], "bin": raw[i][1], "why": raw[i][2]})
	await Kit.sort(T, {"title": "Welcome and Safety checklist", "kind": "checklist", "key": "q-checklist", "label": "Build a Welcome and Safety checklist",
		"intro": "Which items belong on a checklist for any young worker or volunteer’s [b]first day[/b]?",
		"bins": [{"id": "on", "label": "On the checklist"}, {"id": "off", "label": "Leave it off"}], "items": items})
	await T.typed({"id": "say", "title": "In your own words", "prompt": "What should a young worker say if asked to do something unsafe?"})
	T.toast("Added to your Bag: Welcome and Safety checklist")
	T.refresh()


func share(T) -> void:
	var m := ms(T.S)
	m.scene = "share"
	T.refresh()
	await quest(T, "The Grade 6 class is visiting the Community Garden!", "patel")
	await T.say("patel", ["Hello! I’m Ms. Patel, and this is my Grade 6 class.",
		"We heard you know about volunteering and staying safe. The kids have questions!"])
	if (m.share as Dictionary).is_empty():
		m.share = {"got": 0, "asked": {}}
	var qs := [
		["q-share-count", "kid1", {"text": "Does volunteering count as experience, even with no pay?", "opts": [
			["Yes. It’s work-related experience. It builds skills and shows what you like.", 1, "Cool! I want to try it."],
			["No. Only paid jobs count.", 0, "Volunteering counts!"],
			["Only if you do it for a whole year.", 0, "Even a short experience counts."]]}],
		["q-share-unsafe", "kid2", {"text": "What if a boss tells me to use a machine I haven’t learned yet?", "opts": [
			["Say you haven’t been trained, and you won’t use it until someone shows you. That’s your right.", 1, "Okay. I can say that."],
			["Just try it, so you don’t get in trouble.", 0, "You can’t be punished for refusing dangerous work."],
			["Use it, but slowly.", 0, "Slowly isn’t safe if you don’t know how."]]}],
		["q-share-week", "kid3", {"text": "How do I know if volunteering fits my week?", "opts": [
			["Add up sleep, school and activities, and see how many hours are left.", 1, "Like math, but for my week!"],
			["Just say yes to everything.", 0, "Then you might run out of time for sleep and homework."],
			["Ask your friends how busy they are.", 0, "It’s about your own week."]]}],
		["q-share-welcome", "patel", {"text": "What makes a place welcoming for a new volunteer?", "opts": [
			["Introduce them, give them a buddy, and include everyone.", 1, "That’s what I want for my students."],
			["Let them figure it out alone.", 0, "That’s how volunteers ended up quitting here."],
			["Only talk to them if they talk first.", 0, "New people are often shy. Reach out first."]]}]]
	for q in qs:
		if (m.share.asked as Dictionary).has(q[0]):
			continue
		var r: Dictionary = await T.ask(str(q[1]), q[2], str(q[0]), "Share with Grade 6: " + str(q[2].text))
		m.share.asked[q[0]] = 1
		if bool(r.first):
			m.share.got = int(m.share.got) + 1
			T.toast("+1")
		T.save()
		T.refresh()
	var won: bool = int(m.share.got) >= POINTS_TO_WIN
	m.win = won
	T.save()
	await T.say("patel", ["The whole class wants to sign up for Saturday mornings!", "Thank you. You made it sound safe AND fun."] if won else
		["Thank you! A few kids are still unsure.", "You can replay this chapter from the Menu and try again."])
	await T.say("kai", ["I’m back too. Mr. Pruitt asked me to be a buddy for new volunteers.", "I’ll be the one who says hi first. Every time."])
	story(T.S).share = 1
	T.save()
	await Kit.hero(T, {"who": "pruitt", "lines": ["Everyone, listen up! From now on, every new volunteer here gets a tour, a buddy, training, and their three rights on day one.",
		"It’s {name}’s checklist. So we’re calling it the {name} Welcome."],
		"medal": "Garden Crew medal", "kicker": "Community Garden", "title": "The {name} Welcome",
		"reply": ["Welcome, everyone! Ask questions. Always."]})
	story(T.S).hero = 1
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your plan to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	await finish(T, bool(m.win))
	await T.say("osei", ["A whole class of new volunteers, and a garden full of people again. Wonderful!" if m.win else "A full garden again! And next time, win over the Grade 6 class too.",
		"Your closet has a new Volunteer vest, and your My Plan wall has a new page.",
		"Now do Step 4 of your project: your team’s Welcome and Safety checklist.",
		"Show your teacher your report: Menu, then Report for my teacher."])


func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	if (m.get("plan", {}) as Dictionary).is_empty():
		return ["Experience Plan", "My next experience: (to be decided)."]
	var p: Dictionary = PLANS[str(m.plan.pick)]
	return ["Experience Plan", "My next experience: %s (%s). A safety right I’ll remember: the right to refuse dangerous work." % [str(p.name).to_lower(), str(p.when).to_lower()]]


# ── Between lessons (v1's HELPS, GOSSIP and mail) ──
func helps() -> Array:
	return [
		{"id": "ex-kinds", "who": "avery", "after": 0, "pay": 600, "label": "Kinds of experiences", "ask": "I’m filling in an experience list for a volunteer form. Can you help me sort it?"},
		{"id": "ex-paid", "who": "grandpa", "after": 0, "pay": 500, "label": "What counts as experience", "ask": "Can I ask you about experience?"},
		{"id": "ex-type", "who": "dev", "after": 1, "pay": 800, "label": "Describe a job", "ask": "My cousin got a job and I’m filling in a form for her. Can you describe it?"},
		{"id": "ex-pref", "who": "jas", "after": 1, "pay": 500, "label": "Work that fits", "ask": "Can you help me think about what work fits me?"},
		{"id": "ex-rules", "who": "worker", "after": 2, "pay": 800, "label": "The rules for a 13-year-old", "ask": "My niece is 13 and got shift offers. Which ones are allowed?"},
		{"id": "ex-balance", "who": "sam", "after": 2, "pay": 800, "label": "Hours left in a week", "ask": "My kid wants to join another club. Is there time left in her week?"},
		{"id": "ex-rights", "who": "nurse", "after": 3, "pay": 800, "label": "The three rights", "ask": "I’m teaching new nurses about their rights. Can you sort these for me?"},
		{"id": "ex-unsafe", "who": "rosa", "after": 3, "pay": 500, "label": "Safety and belonging", "ask": "Can I ask you something about work?"},
		{"id": "ex-sweep", "who": "pruitt", "after": 1, "pay": 800, "label": "An extra Safety sweep", "ask": "Volunteers are coming. Can you sweep the garden for hazards?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"ex-kinds":
			var g: String = await Kit.sort(T, {"title": "Help Avery: what kind of experience?", "kind": "help-sort", "leave": true,
				"intro": "[b]Curricular[/b]: part of your classes. [b]Extracurricular[/b]: outside class, by choice. [b]Work-related[/b]: volunteering, a job, or a small business.",
				"bins": KINDS, "items": _items3(kinds_task(seed))})
			if g != "":
				await T.say("avery", "My form looks way more impressive now. Thanks!")
			return g
		"ex-paid":
			return Kit.askGrade(await T.ask("grandpa", PAID_QS[seed % PAID_QS.size()], "help-paid", "Help: what counts as experience"))
		"ex-type":
			var j: Dictionary = job_task(seed)
			var g: String = await Kit.fix(T, {"title": "Help Dev: describe the job", "kind": "help-type",
				"intro": "Describe this job: [b]%s[/b]." % str(j.who), "docTitle": "Type of work",
				"settings": [{"k": "emp", "name": "Employee or self-employed?", "opts": ["Employee", "Self-employed"], "right": int(j.a.emp), "hint": "Who pays them? A boss, or their own customers?"},
					{"k": "ft", "name": "Full-time or part-time?", "opts": ["Full-time", "Part-time"], "right": int(j.a.ft), "hint": "About 40 hours a week is full-time. Less is part-time."},
					{"k": "perm", "name": "Permanent or temporary?", "opts": ["Permanent (all year)", "Temporary (seasonal)"], "right": int(j.a.perm), "hint": "Does it last all year, or only part of it?"}],
				"doneHtml": "Every job can be described with these words."})
			if g != "":
				await T.say("dev", "Done! The form is filled in. My cousin owes you a cookie.")
			return g
		"ex-pref":
			return Kit.askGrade(await T.ask("jas", PREF_QS[seed % PREF_QS.size()], "help-pref", "Help: work that fits"))
		"ex-rules":
			var g: String = await Kit.sort(T, {"title": "Help Mo: which shifts are allowed?", "kind": "help-sort", "leave": true,
				"intro": "Mo’s niece is 13 and has a parent’s OK for a job.", "ref": RULES_HTML, "refLabel": "Show the rules",
				"bins": [{"id": "yes", "label": "Allowed"}, {"id": "no", "label": "Not allowed"}], "items": _shift_items(shifts_task(seed))})
			if g != "":
				await T.say("worker", "I’ll tell her which ones to say no to. Thanks.")
			return g
		"ex-balance":
			var t: Dictionary = balance_task(seed)
			var w: Dictionary = t.w
			var g: String = await Kit.calc2(T, {"title": "Help Sam: hours left in a week", "key": "help-balance", "label": "Help: hours left in a week",
				"intro": "Sam’s kid sleeps [b]%s hours[/b] a night, spends [b]32.5 hours[/b] a week at school, [b]%s hours[/b] at band, and [b]%s hours[/b] on other activities.\n\nType hours as numbers, like 65.5." % [_num(float(w.sleep) / 7.0), _num(float(w.band)), _num(float(w.other))],
				"fields": [{"name": "Hours that are busy", "sub": "sleep + school + band + other", "ans": roundi(float(t.busy) * 100.0), "hint": "%s × 7 + 32.5 + %s + %s." % [_num(float(w.sleep) / 7.0), _num(float(w.band)), _num(float(w.other))], "fmt": func(v): return h_fmt(v)},
					{"name": "Hours left", "sub": "168 − busy hours", "ans": roundi(float(t.left) * 100.0), "hint": "168 − %s." % _num(float(t.busy)), "fmt": func(v): return h_fmt(v)}]})
			if g != "":
				await T.say("sam", "Plenty of time. She can join!" if float(t.left) >= 50.0 else "Hmm. Tight. We’ll talk.")
			return g
		"ex-rights":
			var g: String = await Kit.sort(T, {"title": "Help Nurse Kaur: which right?", "kind": "help-sort", "leave": true,
				"intro": "Which right is each one?", "ref": RIGHTS_HTML, "refLabel": "Show the three rights", "bins": RIGHTS, "items": _items3(rights_task(seed))})
			if g != "":
				await T.say("nurse", "Perfect. Know, participate, refuse. I’ll put it on the break room wall.")
			return g
		"ex-unsafe":
			return Kit.askGrade(await T.ask("rosa", UNSAFE_QS[seed % UNSAFE_QS.size()], "help-unsafe", "Help: safety and belonging"))
		"ex-sweep":
			await GameKit.spot_rush(T, sweep_cfg(seed, true))
			return GameKit.last.tier
	return "later"


func gossip() -> Array:
	return [
		{"id": "g-pat-0", "who": "vendor", "after": -1, "lines": ["The Community Garden used to supply half my stall.", "Now the tomatoes are lonely. Nobody stays to pick them."]},
		{"id": "g-lin-0", "who": "librarian", "after": -1, "lines": ["Our reading buddies are volunteers too. Grade 7s, mostly.", "Best readers in town. Best listeners, too."]},
		{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["I volunteered at the garden for years.", "The old coordinator knew everyone’s name. That made all the difference."]},
		{"id": "g-avery-1", "who": "avery", "after": 0, "lines": ["I tried one day at the garden. Nobody told me where anything was.", "I stood there holding a shovel for an hour."]},
		{"id": "g-dev-1", "who": "dev", "after": 0, "lines": ["I run a tiny business: I fix bike chains for $5.", "Turns out I love being my own boss. Except doing the math."]},
		{"id": "g-kai-2", "who": "kai", "after": 1, "lines": ["I like working with people. That’s why I volunteered.", "But they put me alone in the far corner. All day."]},
		{"id": "g-mo-2", "who": "worker", "after": 1, "lines": ["My niece is 13 and wants a job.", "She asked me the rules. I said, “Ask the kid who knows everything.” That’s you."]},
		{"id": "g-osei-3", "who": "osei", "after": 2, "lines": ["The garden’s sign-up sheet asks for 6 hours on school nights?", "For volunteers who are 12 and 13? That’s a lot of a week."]},
		{"id": "g-nurse-3", "who": "nurse", "after": 2, "lines": ["Young workers get hurt more often in their first months on a job.", "Usually because nobody showed them how. Training is a right."]},
		{"id": "g-pruitt-4", "who": "pruitt", "after": 3, "lines": ["Every new volunteer gets the {name} Welcome now. A tour, a buddy, and the three rights.", "Nobody has quit in three weeks."]},
		{"id": "g-kai-4", "who": "kai", "after": 3, "lines": ["I came back! I’m a buddy for new volunteers now.", "I tell them where the gloves are. And that they can always ask."]},
		{"id": "g-pat-4", "who": "vendor", "after": 3, "lines": ["Garden tomatoes are back at my stall!", "Fresh, local, and picked by a crew that stays."]}]


func mail(T, ch: int, seed: int) -> String:
	var k := mail_kind(seed, ch)
	await T.say("", "A letter from Mr. Osei.")
	match k:
		"kinds":
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Mr. Osei", "intro": "A letter from Mr. Osei: “What kind of experience is each one?”",
				"bins": KINDS, "items": _items3(kinds_task(seed))})
		"job":
			var j: Dictionary = job_task(seed)
			return await Kit.fix(T, {"title": "Town Mail", "kind": "mail", "kicker": "Mr. Osei", "intro": "A letter from Mr. Osei: “Describe this job: [b]%s[/b].”" % str(j.who),
				"docTitle": "Type of work", "settings": [{"k": "emp", "name": "Employee or self-employed?", "opts": ["Employee", "Self-employed"], "right": int(j.a.emp)},
					{"k": "ft", "name": "Full-time or part-time?", "opts": ["Full-time", "Part-time"], "right": int(j.a.ft)},
					{"k": "perm", "name": "Permanent or temporary?", "opts": ["Permanent (all year)", "Temporary (seasonal)"], "right": int(j.a.perm)}]})
		"shifts":
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Mr. Osei", "intro": "A letter from Mr. Osei: “A 13-year-old with a parent’s OK. Which shifts are allowed?”",
				"ref": RULES_HTML, "refLabel": "Show the rules", "bins": [{"id": "yes", "label": "Allowed"}, {"id": "no", "label": "Not allowed"}], "items": _shift_items(shifts_task(seed))})
	return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Mr. Osei", "intro": "A letter from Mr. Osei: “Which right is each one?”",
		"bins": RIGHTS, "items": _items3(rights_task(seed))})


# ── Idle talk (v1's lines) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var m := ms(S)
	var s := story(S)
	var done: bool = m.get("finished", false)
	match pid:
		"osei":
			return "Need a volunteer job? I have a list a mile long." if done else "Your next goal is on the gold line at the top."
		"pruitt":
			return "Tour, buddy, training, rights. The %s Welcome. Works every time." % T.player_name() if s.has("hero") else ("A real first-day plan. I should have had one from the start." if s.has("shed") else ("Saturdays only now. Two hours. Much better." if s.has("sheet") else "Hello! Watch out for the rake. I keep meaning to move it."))
		"kai":
			return "Hi! I’m a buddy now. Need gloves? They’re in the bin by the door." if s.has("hero") else ("Thanks for listening. Most people just said “toughen up.”" if s.has("kai") else "I don’t really want to talk about the garden.")
		"rosa":
			return "Fourteen volunteers this Saturday! FOURTEEN!" if s.has("hero") else ("Every new volunteer quits after one day. I keep thinking about it." if s.has("rosa") else "A budget isn’t about no fun. It’s about choosing your fun.")
		"grandpa":
			return "The old garden coordinator knew everyone’s name. Little things matter."
		"librarian":
			return "Reading buddies wanted! Tuesdays after school."
		"nurse":
			return "Young workers: ask to be trained. Every time."
		"sam":
			return "Volunteering builds skills. Skills build careers. Careers build... savings. I’ll stop."
		"avery":
			return "I’m trying the reading buddy program. I get to read picture books out loud!"
		"dev":
			return "My bike chain business made $15 this week. Empire."
		"patel":
			return "My class can’t stop talking about the garden."
		"kid1":
			return "I’m going to be a garden buddy someday!"
		"kid2":
			return "Right to refuse. I’ll remember."
		"kid3":
			return "Is it Saturday yet?"
	return null


func use(thing: String, T) -> void:
	match thing:
		"table":
			await T.say("", "The kitchen table. Good for planning your week.")
		_:
			await super.use(thing, T)


# ── The Bag and the report ──
func _exp_names(a: Dictionary) -> Array:
	var out := []
	for k in (a.get("x", []) as Array):
		for e in MY_EXP:
			if str(e[0]) == str(k):
				out.append(str(e[1]))
	return out


func _pref_rows(p: Dictionary) -> Array:
	var rows := []
	for x in PREFS:
		var v: Array = p.get(x[0], [])
		var pick := "Either"
		if not v.is_empty():
			pick = x[1] if str(v[0]) == "a" else (x[2] if str(v[0]) == "b" else "Either")
		rows.append(["%s or %s" % [x[1], str(x[2]).to_lower()], pick])
	var sv: Array = p.get("self", [])
	rows.append(["Someday I’d rather be", {"emp": "An employee", "self": "Self-employed", "ns": "Not sure yet"}.get(str(sv[0]) if not sv.is_empty() else "", "—")])
	return rows


func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var li := []
	if s.has("rosa"):
		li.append("Rosa: every new volunteer at the Community Garden quits after one day. “The work is fun!”")
	if s.has("kai"):
		li.append("Kai: likes working on a team, but was put alone for five hours, and two volunteers joked about his accent. The work didn’t fit him, and he didn’t belong.")
	if s.has("sheet"):
		li.append("The sign-up sheet: 6 hours every school night, shifts to 10:30 pm, and “miss school events.” Too much for a balanced week.")
	if s.has("shed"):
		li.append("The shed: a rake teeth-up, a cord across the door, a broken ladder, no first-aid kit, and “First day? Grab a shovel and go.” No training, no welcome.")
	if s.has("share"):
		li.append("The Grade 6 visit: Kai is back, as a buddy for new volunteers.")
	if s.has("hero"):
		li.append("The %s Welcome: a tour, a buddy, training, and the three rights for every new volunteer." % nm)
	return li


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var m := ms(S)
	var s := story(S)
	var it := []
	if not (m.get("audit", {}) as Dictionary).is_empty():
		var a: Dictionary = m.audit
		it.append({"name": "Experience list", "about": "%d experiences" % (a.get("x", []) as Array).size(), "view": func(body):
			Kit.notes(T, body, _exp_names(a) + ["What one taught me: " + str(a.get("taught", ""))] + (["A pattern: " + str(S.typed.get("pattern", {}).get("text", ""))] if S.typed.has("pattern") else []))})
	if not (m.get("prefs", {}) as Dictionary).is_empty():
		it.append({"name": "Preferences card", "about": "Where and how I’d like to work", "view": func(body): Kit.table(T, body, _pref_rows(m.prefs), ["Preference", "My pick"])})
	if not (m.get("plan", {}) as Dictionary).is_empty():
		var p: Dictionary = PLANS[str(m.plan.pick)]
		it.append({"name": "Experience plan", "about": str(p.name), "view": func(body):
			Kit.doc(T, body, str(p.name), [["Where", "", str(p.where)], ["When", "", str(p.when)], ["Kind", "", str(p.kind)], ["Who says OK", "", str(p.ok)],
				["What I hope to learn", "", str(m.plan.get("reason", ""))], ["What might be hard", "", str(m.plan.get("tradeoff", ""))]])})
	it.append({"name": "Rules and rights card", "about": "Ages 13–14, and the three rights", "view": func(body):
		body.add_child(T.ui.rich(RULES_HTML))
		body.add_child(T.ui.rich(RIGHTS_HTML))})
	if S.answers.has("q-checklist"):
		it.append({"name": "Welcome and Safety checklist", "about": "For any first day", "view": func(body):
			Kit.notes(T, body, ["Show new people the fire exits and first-aid kit.", "Train people before they use tools or machines.", "Introduce new people to the crew.",
				"Pair each new person with a buddy.", "Tell them they can say no to unsafe work.", "Invite them to the safety meeting."] + (["If asked to do something unsafe, I’d say: " + str(S.typed.get("say", {}).get("text", ""))] if S.typed.has("say") else []))})
	if s.has("rosa"):
		it.append({"name": "Garden notes", "about": "The empty garden", "view": func(body): Kit.notes(T, body, _notes(S, T.player_name()))})
	if s.has("hero"):
		it.append({"name": "Garden Crew medal", "about": "The %s Welcome" % T.player_name(), "view": func(body): body.add_child(T.ui.label("Garden Crew: for a first day where everyone is safe and everyone belongs."))})
	return it


func summary(S: Dictionary) -> Dictionary:
	var o: Dictionary = super.summary(S)
	var m := ms(S)
	o["sweeps"] = m.get("sweeps", {})
	o["share"] = m.get("share", {})
	o["plan"] = str((m.get("plan", {}) as Dictionary).get("pick", ""))
	return o


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	var out := []
	var planned := str(PLANS[str(m.plan.pick)].name) if not (m.get("plan", {}) as Dictionary).is_empty() else "not picked yet"
	var head := [["Planned experience", planned]]
	if m.get("finished", false):
		head.append(["Grade 6 share", "%d of 4 (%s)" % [int(m.share.get("got", 0)), "the class signed up" if m.win else "goal not reached"]])
	head.append(["Warm-up, experiences I’d love", str(S.typed.get("loved", {}).get("text", "—"))])
	out.append({"title": "The Garden Crew", "rows": head})
	if not (m.get("prefs", {}) as Dictionary).is_empty():
		out.append({"title": "Work preferences", "rows": _pref_rows(m.prefs)})
	if not (m.get("sweeps", {}) as Dictionary).is_empty():
		var sw := []
		for k in m.sweeps:
			var x: Dictionary = m.sweeps[k]
			sw.append(["Chapter 2" if k == "ch2" else "Chapter 3", str(x.score), str(Kit.TIER_WORD.get(x.tier, x.tier))])
		out.append({"title": "Safety sweeps", "rows": sw})
	var wrote := []
	if S.typed.has("pattern"):
		wrote.append(["A pattern in my experiences", str(S.typed["pattern"].get("text", ""))])
	if not (m.get("plan", {}) as Dictionary).is_empty():
		wrote.append(["My planned experience", str(PLANS[str(m.plan.pick)].name)])
	if S.typed.has("say"):
		wrote.append(["What I’d say about unsafe work", str(S.typed["say"].get("text", ""))])
	if not wrote.is_empty():
		out.append({"title": "What I wrote", "rows": wrote})
	var story_text := "Solved: the checklist became the garden’s first-day plan, named after them." if s.has("hero") else ("Inspected the shed and found the day-one problem." if s.has("shed") else ("Collecting clues." if s.has("rosa") else "Not started."))
	out.append({"title": "The empty garden", "text": story_text})
	return out
