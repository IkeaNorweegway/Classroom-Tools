# Career Day: Find Your Path (CEFL Grade 7 Careers and the Labour Market, companion to the project Career Pathway Map). LO 7-LM.
# The v1 mission (public/materials/cefl/town/missions/7-labour-market.js) on the five-area 3D town. Four chapters, one after each
# project step: Me, now (job or career) · Skills that travel · Pick a career (interests and values) · Research and talk (pay,
# training, fit; a real conversation). The town holds a Career Café, and you build a path map to bring to it.
# Model: five real Alberta careers (ALIS 2023 wages, from the workbook), how well a career fits a person (one point for each
# interest and value it shares), the path steps for each career. Goal: at least 4 of 5 stickers at the Career Café (visitors'
# questions about your map, first try). The job shadow is a live floor (games/careerday/shadow.gd: the ward with Nurse Kaur,
# the job site with Joe); a great shadow earns a skill star for your growth plan and never changes the stickers.
# Side story, "The One True Career quiz": Coach Max's $5 quiz in Town Square tells people their one career, forever. Jas's hunch
# (Ch 1) → Jas's skills travel (Ch 2) → Dev's result ignores his interests; the quiz card itself (Ch 3) → Avery's "pay is all that
# matters"; the Career Café, where Coach Max tells his own winding path and the Path Wall is named after you (Ch 4).
# Simplifications (v1's): wages are averages for all experience levels (ALIS 2023); paths are typical routes; fit counts shared
# interests and values, which real career tools weigh in more ways. Not in v2 yet: the Pathfinder vest for the closet.
extends "res://games/cefl_town/mission.gd"

const Shadow = preload("res://games/careerday/shadow.gd")

# ── Model (no nodes). Wages in cents an hour. ──
const INTERESTS := [["helping", "Helping people"], ["build", "Building and fixing"], ["animals", "Animals"], ["tech", "Computers and tech"], ["science", "Science"],
	["kids", "Kids"], ["outside", "Being outside"], ["art", "Art and making things"], ["puzzles", "Puzzles"], ["sports", "Sports"]]
const VALUES := [["help", "Helping people"], ["outdoors", "Working outside"], ["make", "Making things"], ["team", "Working with a team"], ["money", "Earning a lot"]]
const CAREERS := {   # ALIS 2023 Alberta Wage and Salary Survey averages (workbook Moment 4)
	"nurse": {"name": "Registered nurse", "wage": 4738, "train": "A 4-year university degree in nursing", "years": 4, "where": "Hospitals, clinics and care homes",
		"I": ["helping", "science"], "V": ["help", "team", "money"],
		"path": [["Biology and chemistry in high school", "learning", "15–17"], ["Volunteer at a care home", "experience", "16"], ["4-year nursing degree", "learning", "18–22"], ["Registered nurse at a hospital", "job", "22+"]]},
	"software": {"name": "Software developer", "wage": 4455, "train": "A university degree or a 2-year college diploma in computing", "years": 2, "where": "Offices, or from home",
		"I": ["tech", "puzzles"], "V": ["make", "money"],
		"path": [["Coding club at school", "experience", "13"], ["Math and computing in high school", "learning", "15–17"], ["Computing degree or 2-year diploma", "learning", "18–21"], ["Junior developer at a tech company", "job", "21+"]]},
	"electrician": {"name": "Electrician", "wage": 3841, "train": "A 4-year apprenticeship: paid work on job sites, plus short classes", "years": 4, "where": "Homes, stores and job sites",
		"I": ["build", "outside", "puzzles"], "V": ["outdoors", "make", "money"],
		"path": [["Shop class and math in high school", "learning", "15–17"], ["Summer job helping a contractor", "job", "17"], ["Apprentice on job sites (paid)", "job", "18–22"], ["Trades classes at the Polytechnic", "learning", "18–22"]]},
	"vettech": {"name": "Veterinary technician", "wage": 2557, "train": "A 2-year college diploma", "years": 2, "where": "Animal clinics, shelters and farms",
		"I": ["animals", "science", "helping"], "V": ["help", "team"],
		"path": [["Help out at a pet shelter", "experience", "14"], ["Biology in high school", "learning", "15–17"], ["2-year vet tech diploma", "learning", "18–20"], ["Vet tech at an animal clinic", "job", "20+"]]},
	"ece": {"name": "Early childhood educator", "wage": 1905, "train": "A 1-year certificate or a 2-year college diploma", "years": 1, "where": "Daycares, preschools and day homes",
		"I": ["kids", "helping", "art"], "V": ["help", "team"],
		"path": [["Babysitting course", "learning", "13"], ["Volunteer helper at a day camp", "experience", "16"], ["Early learning certificate or diploma", "learning", "18–19"], ["Educator at a daycare", "job", "19+"]]}}
const CAREER_KEYS := ["nurse", "software", "electrician", "vettech", "ece"]
const JAYDEN := {"I": ["build", "outside"], "V": ["outdoors", "help"]}   # workbook Moment 3
const DEV := {"I": ["animals", "helping"], "V": ["help", "team"]}         # the story: the quiz told Dev "astronaut"
const STICKERS_TO_WIN := 4
const JOB_OR_CAREER := [
	["Working at a grocery store checkout this summer", "job", "One role, for one summer."], ["Thirty years with animals: farm helper, vet tech, then clinic manager", "career", "A path of many roles over many years."],
	["Coaching a kids’ soccer team", "job", "One role you do now."], ["Babysitter, then college, then daycare director", "career", "Learning and jobs, one step after another."],
	["One shift at a store", "job", "One role, even shorter than a summer."], ["Lifeguard this summer", "job", "One role, for now."],
	["Dishwasher, then cook, then chef, then restaurant owner", "career", "Each job led to the next one."], ["Paper route at age 12", "job", "One role, often a first one."],
	["Camp counsellor, then teacher, then principal", "career", "A path that grew over many years."], ["Selling shoes on Saturdays", "job", "One role. It could be a step in a career."]]
const SKILLS := [["comm", "Communication"], ["team", "Teamwork"], ["time", "Time management"], ["solve", "Problem solving"]]
const SKILL_WHY := {"comm": "It is about talking, explaining or writing clearly.", "team": "You do it together with someone.", "time": "It is about getting things done on schedule.", "solve": "You have to find out what is wrong and fix it."}
const TASKS := [   # v1's job-shadow cards: a task from one of the five careers, and the transferable skill it uses most
	["Explain a cast to a nervous kid", "comm"], ["Write clear notes for the next nurse", "comm"], ["Tell a pet owner how to give the medicine", "comm"], ["Answer a customer’s question about their wiring", "comm"], ["Read the daily plan out loud to the class", "comm"], ["Explain a bug to your team in plain words", "comm"], ["Call a family to tell them pickup is early", "comm"],
	["Lift a patient with another nurse", "team"], ["Hold the ladder while your partner wires the light", "team"], ["Split lunch duty with the other educators", "team"], ["Help the vet hold a wiggly dog still", "team"], ["Check a teammate’s code before it ships", "team"], ["Pass tools to the crew on the job site", "team"],
	["Give 6 patients their medicine on time", "time"], ["Finish the wiring before the drywall crew comes", "time"], ["Fit snack, nap and pickup into the afternoon", "time"], ["Get the app update done by Friday", "time"], ["Clean every kennel before the clinic opens", "time"], ["Plan your shifts around your classes", "time"],
	["Find out why the breaker keeps tripping", "solve"], ["Figure out why the app crashes", "solve"], ["Find out why a dog won’t eat", "solve"], ["A patient’s alarm beeps: find the cause", "solve"], ["The playground gate won’t latch: work out why", "solve"], ["The printer jams every time: find what is stuck", "solve"]]
const FIRST_JOBS := [   # where a first job led (the entry event, and Grandpa's guessing game)
	["Babysitter", "Daycare director", "Babysitting showed her she loved working with kids."], ["Dishwasher", "Chef", "He watched the cooks every night, then trained as one."], ["Farm helper", "Vet clinic manager", "Caring for farm animals led to animal care."],
	["Paper carrier", "Bus driver", "Knowing every street in town helped."], ["Pool lifeguard", "Paramedic", "First aid training was the first step."], ["Library page", "Librarian", "Shelving books led to running the library."],
	["Grocery stocker", "Store manager", "She learned every part of the store."], ["Bike repair helper", "Mechanic", "Fixing bikes led to fixing cars."]]
const TRAVEL := [   # a skill that travels to other jobs, or one that is mostly for this job
	["Helping a customer who is upset", "yes"], ["Knowing every shoe size of every brand", "no"], ["Showing up on time for every shift", "yes"], ["Working with the team on a busy Saturday", "yes"],
	["Lacing up display shoes the store’s way", "no"], ["Counting the till at closing", "yes"], ["Knowing where the mop is kept at this store", "no"], ["Explaining a return policy clearly", "yes"],
	["Using this restaurant’s ordering screen", "no"], ["Solving a problem when a delivery is late", "yes"], ["Remembering this clinic’s door code", "no"], ["Keeping calm when it gets busy", "yes"]]
const CHANGE_QS := [
	{"id": "wasted", "label": "Changing your mind: wasted time?", "text": "I studied to be a cook, and now I want to be a teacher. Did I waste my time?", "opts": [
		["No. My skills, like time management and teamwork, come with me.", 1, "Right. Skills travel to the next step."], ["Yes. You have to start over from zero.", 0, "You keep your skills and experience. They travel."], ["Yes. You can only pick a career once.", 0, "Most people change direction more than once."]]},
	{"id": "eight", "label": "Interests change over time", "text": "At 8 I wanted to be a hockey player. Now I love fixing bikes. Is something wrong with me?", "opts": [
		["No. Interests change as you try new things. That’s normal.", 1, "Yes. Checking again each year is part of a good plan."], ["Yes. You should pick one dream and stick to it.", 0, "Interests change, and that’s okay."], ["Yes. Changing means you are not serious.", 0, "Changing often means you are learning about yourself."]]},
	{"id": "once", "label": "When you choose a career", "text": "My cousin says you choose your career once, at the end of high school. True?", "opts": [
		["No. A career grows one step at a time, and it can change.", 1, "Yes. Most careers are paths with turns."], ["Yes. You pick at 17 and that’s it.", 0, "A career is a path, not one pick."], ["Yes, unless you fail school.", 0, "People change careers for lots of reasons. It’s normal."]]}]
const BESIDES_QS := [
	{"id": "pay", "label": "Besides pay", "text": "The best career is just the one that pays the most, right?", "opts": [
		["Not always. Training, your interests and values, and getting there matter too.", 1, "Right. Pay is one thing to weigh, not the only one."], ["Yes. Pay is all that matters.", 0, "A high-paying career you hate is a long, hard road."], ["Yes, as long as the training is short.", 0, "Fit and access matter too."]]},
	{"id": "train", "label": "Training and access", "text": "Both careers interest me. One needs 4 years of school far away. What should I think about?", "opts": [
		["How long the training is, what it costs, and whether I can get there.", 1, "Yes. That’s called access."], ["Nothing. Training doesn’t matter.", 0, "Training takes time and money. It matters."], ["Only the pay at the end.", 0, "Pay matters, but so do time, cost and access."]]},
	{"id": "paid", "label": "Paid while you learn", "text": "Which of these lets you earn money while you train?", "opts": [
		["An apprenticeship, like an electrician’s.", 1, "Yes. Apprentices are paid on the job site."], ["A 4-year university degree.", 0, "You can work part-time, but the degree itself doesn’t pay you."], ["A college diploma.", 0, "Most diplomas don’t pay you to learn."]]}]
const TYPES := [{"id": "job", "label": "Job"}, {"id": "learning", "label": "Learning"}, {"id": "experience", "label": "Experience"}]
const TYPE_WHY := {"job": "A paid role.", "learning": "School, a course or training.", "experience": "A club, volunteering or an activity you try."}
const SHADOW_PAY := 800


static func lab(list: Array, k: String) -> String:
	for x in list:
		if x[0] == k:
			return x[1]
	return k


static func fit_of(ck: String, me: Dictionary) -> int:
	var c: Dictionary = CAREERS[ck]
	var n := 0
	for k in me.get("I", []):
		if (c.I as Array).has(k):
			n += 1
	for k in me.get("V", []):
		if (c.V as Array).has(k):
			n += 1
	return n


static func fit_line(ck: String, me: Dictionary) -> String:
	var c: Dictionary = CAREERS[ck]
	var hits := []
	for k in me.get("I", []):
		if (c.I as Array).has(k) and not hits.has(lab(INTERESTS, k)):
			hits.append(lab(INTERESTS, k))
	for k in me.get("V", []):
		if (c.V as Array).has(k) and not hits.has(lab(VALUES, k)):
			hits.append(lab(VALUES, k))
	return ("✓ " + ", ".join(hits)) if hits.size() else "none of your picks"


static func wage_diff(a: String, b: String) -> int:
	return int(CAREERS[a].wage) - int(CAREERS[b].wage)


static func week_pay(k: String, h: int) -> int:
	return int(CAREERS[k].wage) * h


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


static func job_career_task(seed: int) -> Array:
	var r := rng(seed * 13 + 1)
	rnd(r)
	var j := pick_n(r, JOB_OR_CAREER.filter(func(x): return x[1] == "job"), 2)
	var c := pick_n(r, JOB_OR_CAREER.filter(func(x): return x[1] == "career"), 2)
	return pick_n(r, j + c, 4)


static func first_job_task(seed: int) -> Array:
	var r := rng(seed * 17 + 3)
	rnd(r)
	return pick_n(r, FIRST_JOBS, 3)


static func skill_ad_task(seed: int) -> Array:
	var r := rng(seed * 19 + 5)
	rnd(r)
	var out := []
	for s in SKILLS:
		var pool := TASKS.filter(func(t): return t[1] == s[0])
		out.append(pool[int(rnd(r) * pool.size())])
	return pick_n(r, out, 4)


static func travel_task(seed: int) -> Array:
	var r := rng(seed * 23 + 7)
	rnd(r)
	var y := pick_n(r, TRAVEL.filter(func(t): return t[1] == "yes"), 2)
	var n := pick_n(r, TRAVEL.filter(func(t): return t[1] == "no"), 2)
	return pick_n(r, y + n, 4)


## A fit check with one clear best career of the three offered: it shares 3 or more interests and values, and each other choice
## shares at least 2 fewer (so a nearly-as-good career is never marked wrong).
static func fit_task(seed: int) -> Dictionary:
	var r := rng(seed * 29 + 11)
	rnd(r)
	for _t in 300:
		var ck: String = CAREER_KEYS[int(rnd(r) * CAREER_KEYS.size())]
		var c: Dictionary = CAREERS[ck]
		var other := INTERESTS.map(func(x): return x[0]).filter(func(k): return not (c.I as Array).has(k))
		var me := {"I": pick_n(r, c.I, 2) + (pick_n(r, other, 1) if rnd(r) < 0.5 else []), "V": pick_n(r, c.V, 1 if rnd(r) < 0.5 else 2)}
		var n := fit_of(ck, me)
		var low := CAREER_KEYS.filter(func(k): return k != ck and fit_of(k, me) <= n - 2)
		if n >= 3 and low.size() >= 2:
			return {"me": me, "ans": ck, "opts": pick_n(r, [ck] + pick_n(r, low, 2), 3)}
	return {"me": JAYDEN, "ans": "electrician", "opts": ["electrician", "nurse", "ece"]}


static func wage_task(seed: int) -> Dictionary:
	var r := rng(seed * 31 + 13)
	rnd(r)
	var two := pick_n(r, CAREER_KEYS, 2)
	two.sort_custom(func(a, b): return int(CAREERS[a].wage) > int(CAREERS[b].wage))
	var hrs: int = [20, 30, 35, 37, 40][int(rnd(r) * 5)]
	var wk: String = two[int(rnd(r) * 2)]
	return {"a": two[0], "b": two[1], "diff": wage_diff(two[0], two[1]), "wk": wk, "hours": hrs, "pay": week_pay(wk, hrs)}


static func mail_kind(seed: int, last: int) -> String:
	var k := ["jobcareer"]
	if last >= 1:
		k.append("skills")
	if last >= 2:
		k.append("fit")
	if last >= 3:
		k.append("wage")
	return k[int(rnd(rng(seed * 7 + 3)) * k.size())]


# ── The mission ──
func _init() -> void:
	id = "7-labour-market"
	title = "Career Day: Find Your Path"
	unit_label = "CEFL Grade 7 · Careers and the Labour Market · Project: Career Pathway Map"
	i_can = "I can explain how a career is a path, name transferable skills, and check a career against my interests, values, pay and training."
	blurb = "The town is holding a Career Café, and you're bringing a map: a path from you, now, to a career you'd want. This is a model. Wages are Alberta averages from ALIS (2023 survey). The people and businesses are made up."
	done_goal = "Mission complete. Add your path to the Path Wall anytime. Open Menu → Report to show your teacher."
	guide = "okafor"
	guide_place = "the Job Centre"


func chapters() -> Array:
	return [
		{"name": "Me, now", "step": "Step 1", "moment": "Moment 1: a job or a career?"},
		{"name": "Skills that travel", "step": "Step 2", "moment": "Moment 2: transferable skills"},
		{"name": "Pick a career", "step": "Step 3", "moment": "Moment 3: interests and values"},
		{"name": "Research and talk", "step": "Step 4", "moment": "Moment 4: pay, training and fit"}]


func init_state(m: Dictionary) -> void:
	m.merge({"career": "", "stars": 0, "shadows": {}, "cards": {}, "stickers": {}, "scene": "", "talk_phase": false, "me": {}, "skills": {}, "rank": [], "pick": {}})


var _patched := false

func maps() -> Dictionary:
	var m: Dictionary = super.maps()
	if not _patched:
		_patched = true
		for p in m.home.props:
			if p.k == "desk":
				p.id = "table"
				p.label = "Kitchen table"
		m.library.props.append({"k": "board", "x": 5, "y": 1, "w": 1, "id": "pathwall", "label": "The Path Wall", "solid": true})
		m.downtown.props.append({"k": "stall", "x": 53, "y": 28, "w": 2, "color": "#e8892a", "id": "quizbooth", "label": "Coach Max’s quiz booth", "solid": true})
	return m


const MAX_LOOK := {"skin": 0, "hair": "#d9b46a", "hair_style": 0, "shirt": "#e8892a", "pants": "#2f2f38", "outfit": "cap", "cap": "#e8892a"}
const JOE_LOOK := {"skin": 4, "hair": "#231a14", "hair_style": 4, "shirt": "#f2a93b", "pants": "#3b3f5c", "outfit": "hardhat"}
const RIVERA_LOOK := {"skin": 4, "hair": "#231a14", "hair_style": 1, "shirt": "#e8c23a", "pants": "#3b3f5c"}

func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.coachmax = {"name": "Coach Max", "role": "Life coach", "map": "downtown", "x": 53, "y": 29, "dir": "down", "look": MAX_LOOK}
	out.joe = {"name": "Joe", "role": "Electrician", "map": "electric", "x": 4, "y": 3, "dir": "down", "look": JOE_LOOK}
	out.rivera = {"name": "Ms. Rivera", "role": "Early childhood educator", "map": "community", "x": 4, "y": 3, "dir": "down", "look": RIVERA_LOOK}
	return out


const CAFE := {"avery": 1, "grandpa": 2, "librarian": 3, "coachmax": 5, "dev": 6, "jas": 7}

func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "cafe" and CAFE.has(pid):   # the visitors stand along row 3; row 4 stays open
		return {"map": "community", "x": CAFE[pid], "y": 3, "dir": "down"}
	match pid:
		"coachmax":
			return {"map": "downtown", "x": 53, "y": 29, "dir": "down"}
		"joe":
			return {"map": "electric", "x": 4, "y": 3, "dir": "down"}
		"rivera":
			return {"map": "community", "x": 4, "y": 3, "dir": "down"}
		"jas":
			if s.has("booth") and not s.has("hero"):
				return {"map": "downtown", "x": 55, "y": 30, "dir": "left"}
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"scene": "", "story": {}}}, {"ms": {"scene": "", "story": {"booth": 1}}}, {"ms": {"scene": "cafe", "story": {"booth": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "Career", "value": CAREERS[m.career].name if str(m.get("career", "")) != "" else "—"}]
	var stars := ""
	for i in 3:
		stars += "★" if i < int(m.get("stars", 0)) else "☆"
	out.append({"label": "Skill stars", "value": stars})
	if not (m.get("stickers", {}) as Dictionary).is_empty():
		out.append({"label": "Stickers", "value": "%d / 5" % int(m.stickers.got)})
	return out


func steps() -> Array:
	if Town.debug and Town.args.has("shadow_only"):   # test option shadow_only=1|2|3: straight into one job shadow (ward, site, extra hour)
		return ["solo_shadow"]
	return ["chapter:0", "meet", "me", "jobcareer", "hunch", "end1", "gate:1",
		"chapter:1", "ad", "shadow2", "jas2", "myskills", "end2", "gate:2",
		"chapter:2", "jayden", "dev3", "quiz", "shadow3", "rank", "end3", "gate:3",
		"chapter:3", "cards", "avery4", "paths", "mypath", "cafe", "finale"]


func _sort_items(list: Array) -> Array:
	var out := []
	for i in list.size():
		out.append({"id": "i%d" % i, "text": list[i][0], "bin": list[i][1], "why": list[i][2] if list[i].size() > 2 else ""})
	return out


func _first_jobs_sort(T, t: Array, o: Dictionary) -> String:
	var bins := []
	var items := []
	for i in t.size():
		bins.append({"id": "c%d" % i, "label": t[i][1]})
		items.append({"id": "j%d" % i, "text": "First job: " + t[i][0], "bin": "c%d" % i, "why": t[i][2]})
	o.bins = bins
	o.items = items
	return await Kit.sort(T, o)


func _fit_q(nm: String, p: Dictionary, opts: Array, ans: String) -> Dictionary:
	var likes := ", ".join(p.I.map(func(k): return lab(INTERESTS, k).to_lower()))
	var vals := ", ".join(p.V.map(func(k): return lab(VALUES, k).to_lower()))
	var o := []
	for k in opts:
		var n := fit_of(k, p)
		o.append([CAREERS[k].name, k == ans, ("Yes. It shares %d of %s’s interests and values: %s." % [n, nm, fit_line(k, p).replace("✓ ", "")]) if k == ans else ("It shares %s of %s’s interests and values." % ["only %d" % n if n else "none", nm])])
	return {"text": "%s’s lists: likes %s; values %s. Which career fits best right now?" % [nm, likes, vals], "opts": o}


# ── The job shadow on its own floor ──
var _shadow_model = null

func _shadow(T, p: int, who: String, help: bool) -> String:
	if _shadow_model == null:
		_shadow_model = Shadow.new()
	var J = _shadow_model
	var tw: Dictionary = J.twists()[p - 1]
	J._floor(str(tw.floor))   # the place, the boss's spot and the floor before the intro card reads them
	var nm: String = T.people_def[who].name
	var hold := {}
	var go = await T.box("shift_intro", "Job shadow: " + ("an extra hour with " if help else "a busy hour with ") + nm, func(bx, done):
		hold.done = done
		var body: VBoxContainer = bx.body
		body.add_child(T.ui.label(str(tw.name), "Kicker"))
		body.add_child(T.ui.label(str(tw.line), "Strong"))
		for l in J.controls:
			body.add_child(T.ui.label("• " + str(l)))
		body.add_child(T.ui.label("About a minute and a half. %s" % ("In Gentle mode the clock slows while a work card is open, and a gold arrow shows the most urgent task." if T.mode() == "gentle" else "Real mode: full speed, no arrow."), "Muted"))
		body.add_child(T.ui.label(("Great: full pay   Steady: half pay   Rough: thanks only" if help else "Great: a skill star for your growth plan. Skipping is okay: you just won’t earn a star."), "Muted"))
		bx.foot.add_child(T.ui.button("Skip", false, func(): done.call("skip")))
		var sb: Button = T.ui.button("Start", true, func(): done.call("start"))
		bx.foot.add_child(sb)
		sb.call_deferred("grab_focus"),
		func(_how): hold.done.call("start"), J.place)
	if go != "start":
		return "skip"
	var back: Dictionary = {"map": T.world.map.id, "x": T.world.me.tile.x, "y": T.world.me.tile.y}
	var st: Dictionary = await T.live_shift(J, {"seed": int(T.S.seed) * 10 + p + (100 * int(ms(T.S).help_done.size()) if help else 0), "real": T.mode() == "real", "p": p,
		"boss": {"id": who, "look": T.people_def[who].look}, "boss_at": J.boss_at, "hour": J.hour})
	var t: String = J.tier(st)
	T.go(back.map, int(back.x), int(back.y), "up")
	await T.box("shift_end", "Job shadow: %s" % {"great": "Great", "ok": "Steady", "poor": "Rough"}[t], func(bx, done):
		hold.done = done
		var body: VBoxContainer = bx.body
		body.add_child(T.ui.label("Skills named right: %d   ·   Wrong skill: %d   ·   Tasks missed: %d" % [int(st.good), int(st.bad), int(st.lost)], "Strong"))
		body.add_child(T.ui.label(J.earn_line(st)))
		var tip: String = J.tip_line(st)
		if tip != "" and t != "great":
			body.add_child(T.ui.label("Next time: " + tip, "Muted"))
		var ok: Button = T.ui.button("Continue", true, func(): done.call(true))
		bx.foot.add_child(ok)
		ok.call_deferred("grab_focus"),
		func(_how): hold.done.call(true), J.place)
	return t


func solo_shadow(T) -> void:
	var p := int(T.args.shadow_only)
	await _shadow(T, p, "joe" if p == 2 else "nurse", p == 3)


func _story_shadow(T, key: String, who: String, p: int) -> void:
	var m := ms(T.S)
	if not m.shadows.has(key):
		var t := await _shadow(T, p, who, false)
		m.shadows[key] = t
		if t == "great":
			m.stars = int(m.stars) + 1
		T.log_line("Job shadow with %s: %s." % [T.people_def[who].name, {"great": "great (a skill star)", "ok": "steady", "poor": "rough", "skip": "skipped"}[t]])
		T.save()
		T.refresh()
	var t2: String = m.shadows[key]
	await T.say(who, ["You spotted the skills fast. That’s how a pro thinks.", "Here’s a skill star for your growth plan."] if t2 == "great" else
		("Nice work. Every job uses those four skills, you know." if t2 == "ok" else ("No problem. Come shadow me another time." if t2 == "skip" else "It’s a lot to watch at once. You’ll get faster.")))


# ── Chapter 1: Me, now ──
func meet(T) -> void:
	await quest(T, "Go to the Job Centre and say hi to Ms. Okafor", "okafor")
	await T.say("okafor", ["Hey, hey! You must be {name}. I’m Ms. Okafor!", "Big news: the town is having a Career Café at the Community Centre. Families come, ask questions, leave sticky notes.", "And you’re going to bring a map. A map of a path, from you now to a career you’d want."])
	await T.say("okafor", ["First, a warm-up. Three people in town. Three first jobs. Three careers today.", "Can you match them?"])
	await _first_jobs_sort(T, FIRST_JOBS.slice(0, 3), {"title": "Three first jobs, three careers", "kind": "entry", "key": "q-entry", "label": "Match first jobs to careers",
		"intro": "Match each [b]first job[/b] to the [b]career today[/b] it led to. Think: what might each first job have taught them?"})
	await T.say("okafor", ["None of them planned it all at 13. One step led to the next.", "That’s the difference between a job and a career. Let’s start your map with you."])


func me(T) -> void:
	await quest(T, "Go home and fill in your Me card at the kitchen table", "table")
	var r: Dictionary = await Kit.chips(T, {"id": "me", "title": "Me, now", "kind": "me", "intro": "Your map starts with you. Pick what is true for you [b]right now[/b]. It can change later. That’s normal.",
		"groups": [{"k": "I", "label": "Things I like doing", "min": 2, "max": 3, "opts": INTERESTS.map(func(x): return {"k": x[0], "label": x[1]})},
			{"k": "V", "label": "What matters to me in work", "min": 1, "max": 2, "opts": VALUES.map(func(x): return {"k": x[0], "label": x[1]})}],
		"texts": [{"k": "act", "label": "A club, sport, activity or chore I do", "min": 3}], "save": "Save my Me card"})
	ms(T.S).me = r
	T.toast("Added to your Bag: Me card")
	T.refresh()
	await T.say("you", ["There. That’s me, right now.", "Ms. Okafor said it can change. I guess that’s the point."])


func jobcareer(T) -> void:
	await quest(T, "Ms. Okafor has a sorting job for you at the Job Centre", "okafor")
	await T.say("okafor", "A job is one role. A career is your whole path: learning, work and experiences, over many years. Try these.")
	await Kit.sort(T, {"title": "Job or career?", "kind": "jobcareer", "key": "q-jobcareer", "label": "Job or career?",
		"intro": "Sort each one. A [b]job[/b] is one role or position. A [b]career[/b] is the whole path of learning, work and experiences.",
		"bins": [{"id": "job", "label": "Job"}, {"id": "career", "label": "Career"}], "items": _sort_items(JOB_OR_CAREER.slice(0, 7))})
	await T.say("okafor", "Nice. Now go check out Town Square. Something there has the whole town talking.")


func hunch(T) -> void:   # the side story starts: a hunch you cannot answer yet
	story(T.S).booth = 1
	T.refresh()
	await quest(T, "Something is going on in Town Square. Jas looks upset.", "jas")
	await T.say("jas", ["Oh, hi. I just took Coach Max’s quiz. The “One True Career” quiz.", "It says I’ll sell shoes for the rest of my life. Forever.", "I like the shoe store. But forever? Is that how careers work?"])
	await T.say("coachmax", ["The quiz is never wrong! Pick once, stay forever. That’s the secret.", "Only five dollars. Next!"])
	await T.say("you", ["Selling shoes is a job, Jas. A career is more than one job...", "But I don’t know enough yet to say what comes next for you."])
	await T.say("jas", "Will you tell me if you figure it out?")
	await T.say("you", "I’ll keep notes. Promise.")
	story(T.S).jas1 = 1
	T.toast("Added to your Bag: Path notes")
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Ms. Okafor about Coach Max’s quiz", "okafor")
	await T.say("okafor", ["A quiz that picks your career forever? Hmm.", "Here’s something to think about. Write it in your own words."])
	await T.typed({"id": "whyPath", "title": "In your own words", "prompt": "Why is a career more than one job? Use an example, like Mia the daycare director or someone you know.", "min": 30})
	await T.say("okafor", ["Love it. Now do Step 1 of your project: Me, now.", "Next time: skills. Some skills travel with you from job to job. That might help Jas."])


# ── Chapter 2: Skills that travel ──
func ad(T) -> void:
	await quest(T, "Ms. Okafor has a job ad to show you", "okafor")
	await T.say("okafor", ["A camp counsellor and a nurse have very different jobs.", "But both stay calm, talk clearly and work with a team. Those are transferable skills: skills you carry from job to job.", "Here’s a lifeguard ad. Which skill is each line asking for?"])
	await Kit.sort(T, {"title": "Pool lifeguard wanted", "kind": "adskills", "key": "q-adskills", "label": "Name the skills in a job ad",
		"intro": "[i]“Pool lifeguard wanted. Must talk clearly with swimmers and parents, show up on time, work well with other guards, and figure out what to do when something goes wrong.”[/i]",
		"bins": SKILLS.map(func(s): return {"id": s[0], "label": s[1]}),
		"items": [{"id": "a", "text": "Talk clearly with swimmers and parents", "bin": "comm", "why": "Talking clearly is communication."}, {"id": "b", "text": "Show up on time", "bin": "time", "why": "Being on time is time management."},
			{"id": "c", "text": "Work well with other guards", "bin": "team", "why": "Working with others is teamwork."}, {"id": "d", "text": "Figure out what to do when something goes wrong", "bin": "solve", "why": "Working out what to do is problem solving."}]})
	await T.say("okafor", ["Four skills. And here’s the thing: every job in town uses all four.", "Want to see? Nurse Kaur said you can shadow her at the hospital."])


func shadow2(T) -> void:
	await quest(T, "Shadow Nurse Kaur at the hospital", "nurse")
	if not ms(T.S).shadows.has("ch2"):
		await T.say("nurse", ["Welcome! Stay close. It gets busy.", "Every task I do uses a skill. Watch for which one."])
	await _story_shadow(T, "ch2", "nurse", 1)


func jas2(T) -> void:   # clue 1, checked with this chapter's skill: Jas's skills travel
	await quest(T, "Go find Jas in Town Square. You know something about skills now.", "jas")
	await T.say("jas", ["You’re back! Coach Max says skills only count in the job where you learned them.", "So my shoe store skills are... shoe store skills. Right?"])
	await T.say("you", "Let’s check. Tell me what you do at the store.")
	await Kit.sort(T, {"title": "Jas’s skills: which ones travel?", "kind": "jasskills", "key": "story-jas", "label": "Jas’s skills: which travel to other jobs",
		"intro": "Here is what Jas does at the shoe store. Which skills would [b]travel[/b] to another job, and which are [b]mostly for this store[/b]?",
		"bins": [{"id": "yes", "label": "Travels to other jobs"}, {"id": "no", "label": "Mostly for this job"}],
		"items": [{"id": "a", "text": "Helping a customer who is upset", "bin": "yes", "why": "Communication. Every job with people needs it."}, {"id": "b", "text": "Knowing every shoe size of every brand", "bin": "no", "why": "That’s handy at a shoe store, and not many other places."},
			{"id": "c", "text": "Showing up on time for every shift", "bin": "yes", "why": "Time management. Every job needs it."}, {"id": "d", "text": "Working with the team on a busy Saturday", "bin": "yes", "why": "Teamwork travels everywhere."},
			{"id": "e", "text": "Lacing up display shoes the store’s way", "bin": "no", "why": "That’s this store’s way of doing things."}]})
	await T.say("you", ["Look. Three of your skills travel to almost any job. Talking with upset customers. Being on time. Teamwork.", "Coach Max is wrong about that part. Skills come with you."])
	await T.say("jas", ["So I’m not stuck. I’m... carrying stuff.", "That’s the best news I’ve had all week."])
	story(T.S).jas2 = 1
	T.toast("Added to your Path notes: Jas’s skills travel")
	T.save()


func myskills(T) -> void:
	await quest(T, "Go home and make your skill plan at the kitchen table", "table")
	var opts := SKILLS.map(func(s): return {"k": s[0], "label": s[1]})
	ms(T.S).skills = await Kit.chips(T, {"id": "skills", "title": "My skills", "kind": "skills", "intro": "Pick [b]two[/b] transferable skills you already have, and [b]one or two[/b] you want to build.",
		"groups": [{"k": "have", "label": "Skills I already have", "min": 2, "max": 2, "opts": opts}, {"k": "build", "label": "Skills I want to build", "min": 1, "max": 2, "opts": opts}],
		"texts": [{"k": "where", "label": "Where I showed one of my skills (a sport, a club, a chore…)", "min": 3}, {"k": "how", "label": "One thing I could do this month to practise a skill I want to build", "min": 3}], "save": "Save my skill plan"})
	T.toast("Added to your Bag: Skill plan")
	T.refresh()


func end2(T) -> void:
	await quest(T, "Show Ms. Okafor your skill plan", "okafor")
	await T.say("okafor", ["Great plan. Now do Step 2 of your project: My skills.", "Next time, you pick a career for your map. It has to fit you: your interests and your values.", "Oh, and I heard Dev took Coach Max’s quiz too. He didn’t look happy."])


# ── Chapter 3: Pick a career ──
func jayden(T) -> void:
	await quest(T, "Ms. Okafor wants you to meet Jayden", "okafor")
	await T.say("okafor", ["Jayden is 13. At 8, he wanted to play hockey. Now he loves building things in shop class and fixing bikes.", "He cares about working outside and helping his town. Which career fits him right now?"])
	await T.ask("okafor", _fit_q("Jayden", JAYDEN, ["nurse", "electrician", "software"], "electrician"), "q-jayden", "Check a career against interests and values (Jayden)")
	await T.say("okafor", "Right now, yes. And if he changes, he checks again. Checking is part of a good plan.")


func dev3(T) -> void:   # clue 2: the quiz ignores interests
	await quest(T, "Dev wants to tell you about his quiz result", "dev")
	await T.say("dev", ["Coach Max’s quiz says I should be an astronaut.", "I love animals. I like helping. I want to stay near my family. And I’m scared of heights."])
	await T.ask("dev", _fit_q("Dev", DEV, ["vettech", "software", "electrician"], "vettech"), "story-dev", "Dev’s quiz result: check the fit")
	await T.say("you", ["A vet tech fits your lists. Astronaut doesn’t match one thing you said.", "That quiz didn’t even look at what you like."])
	await T.say("dev", "Then what DID it look at?")
	story(T.S).dev = 1
	T.toast("Added to your Path notes: Dev’s result")
	T.save()


func quiz(T) -> void:   # the source: the quiz card itself
	await quest(T, "Ask Coach Max to see the quiz card", "coachmax")
	await T.say("coachmax", "Want to see the questions? Sure! Nothing to hide. Mostly.")
	await Kit.inspect(T, {"title": "The One True Career quiz", "kind": "quiz", "key": "story-quiz", "label": "Find what is wrong with the quiz", "find": "Find the 4 things that are wrong with this quiz.",
		"intro": "Coach Max’s quiz card. Tap every part that is [b]wrong about how careers work[/b]. Leave the fair parts alone.",
		"spots": [{"id": "colour", "label": "Q1: What is your favourite colour?", "bad": true, "why": "A colour tells you nothing about a career.", "hint": "Which question has nothing to do with work?"},
			{"id": "forever", "label": "“Your result is your career. Forever.”", "bad": true, "why": "Careers change. Most people change direction more than once."},
			{"id": "skills", "label": "“Skills only count in the job where you learned them.”", "bad": true, "why": "Transferable skills travel to other jobs."},
			{"id": "pay", "label": "“Always pick the career that pays the most.”", "bad": true, "why": "Pay is one thing. Training, fit and access matter too."},
			{"id": "like", "label": "Q2: What do you like doing?", "fine": "Asking what you like is fair. Interests matter."},
			{"id": "value", "label": "Q3: What matters to you in work?", "fine": "Asking about values is fair too."}]})
	await T.say("coachmax", ["Okay. Okay! The colour question decides most of it. It’s a FUN quiz.", "People seemed so happy to just... know."])
	await T.say("you", "Knowing feels good. But it has to be true.")
	story(T.S).quiz = 1
	T.toast("Added to your Path notes: the quiz card")
	T.save()


func shadow3(T) -> void:
	await quest(T, "Joe the electrician said you can shadow him. He’s at Bright Spark Electric.", "joe")
	if not ms(T.S).shadows.has("ch3"):
		await T.say("joe", ["Hard hat on! Just kidding, you’re only watching. Stay behind the tape.", "Electricians use every one of those four skills. Watch."])
	await _story_shadow(T, "ch3", "joe", 2)


func rank(T) -> void:
	await quest(T, "Go home and pick a career for your map", "table")
	var m := ms(T.S)
	m.rank = await Kit.order(T, {"id": "rank", "title": "Rank five careers", "kind": "rank", "intro": "Put them in order: most like you at the top. There is no right answer. It’s about you, right now.",
		"items": CAREER_KEYS.map(func(k): return {"id": k, "text": CAREERS[k].name}), "top": "Most like me", "bottom": "Least like me", "save": "Save my ranking"})
	var r: Dictionary = await Kit.pick(T, {"id": "pick", "title": "The career for my map", "kind": "pickcareer", "intro": "Pick the career for your map. Each card shows which of [b]your[/b] interests and values it shares.",
		"options": CAREER_KEYS.map(func(k): return {"k": k, "title": CAREERS[k].name, "lines": [["Fits me", fit_line(k, m.me)], ["Wage", Money.fmt(CAREERS[k].wage) + " an hour"], ["Training", "%d year%s" % [CAREERS[k].years, "" if CAREERS[k].years == 1 else "s"]]]}),
		"reason": "Why does it fit you right now? Use your interests and values.", "foot": "Don’t see your dream career here? Pick the closest one. Your real project can use any career.", "bot": m.rank[0]})
	m.pick = r
	m.career = r.pick
	T.log_line("Picked a career for the map: %s." % CAREERS[m.career].name)
	T.toast("Added to your Bag: Career card: " + CAREERS[m.career].name)
	T.refresh()


func end3(T) -> void:
	await quest(T, "Tell Ms. Okafor which career you picked", "okafor")
	await T.say("okafor", CAREERS[ms(T.S).career].name + "! Good choice, for now.")
	await T.ask("okafor", CHANGE_QS[0], "q-wasted", "Changing your mind: wasted time?")
	await T.say("okafor", ["Now do Step 3 of your project: Pick a career.", "Next time: research and a real conversation. And the Career Café is coming up.", "Coach Max asked to set up his quiz at the Café. Hmm. Bring your Path notes."])


# ── Chapter 4: Research and talk ──
func _career_table(T, body: Control) -> void:
	var g := GridContainer.new()
	g.columns = 3
	g.add_theme_constant_override("h_separation", 18)
	for h in ["Career", "Average wage (Alberta, 2023)", "Training"]:
		g.add_child(T.ui.label(h, "Strong", false))
	for k in CAREER_KEYS:
		g.add_child(T.ui.label(CAREERS[k].name, "", false))
		g.add_child(T.ui.label(Money.fmt(CAREERS[k].wage) + " an hour", "", false))
		var l: Label = T.ui.label(CAREERS[k].train)
		l.custom_minimum_size = Vector2(300, 0)
		g.add_child(l)
	body.add_child(g)
	body.add_child(T.ui.label("ALIS 2023 Alberta Wage and Salary Survey, average for all experience levels.", "Muted"))


func cards(T) -> void:
	await quest(T, "Mx. Lin has career cards at the library", "librarian")
	await T.say("librarian", ["Career cards! Real Alberta wages, real training. Careers need different training, and they pay differently.", "Let’s compare two, the way you’d compare any two."])
	story(T.S).cards = 1
	await Kit.calc2(T, {"title": "Compare two careers", "key": "q-wages", "label": "Compare wages", "show": func(body): _career_table(T, body), "intro": "Use the career cards.",
		"fields": [{"name": "How much more an hour a nurse earns than an early childhood educator", "sub": "$47.38 − $19.05", "ans": wage_diff("nurse", "ece"), "hint": "Subtract: 47.38 − 19.05."},
			{"name": "A software developer’s pay for a 40-hour week", "sub": "40 × $44.55", "ans": week_pay("software", 40), "hint": "Multiply: 40 × 44.55."}]})
	await T.say("librarian", ["Pay is one thing. But a nurse needs a 4-year degree. An electrician is paid while learning. A vet tech needs 2 years.", "A good choice weighs all of it: pay, training, your interests, and whether you can get there."])
	T.toast("Added to your Bag: Career cards")


func avery4(T) -> void:   # clue 3: pay is all that matters
	await quest(T, "Avery looks stressed. Go find her.", "avery")
	await T.say("avery", ["Coach Max says: always pick the career that pays the most. Done.", "So I should be a nurse, because $47.38 is the biggest number. But I faint when I see blood."])
	await T.ask("avery", BESIDES_QS[0], "story-avery", "Avery: what is missing besides pay")
	await T.say("you", ["Pay is one thing to weigh. Training, what you like, what matters to you, and getting there count too.", "A career you hate is a long road, even if it pays well."])
	await T.say("avery", "So no blood for me. Phew.")
	story(T.S).avery = 1
	T.toast("Added to your Path notes: Avery and pay")
	T.save()


const PATHS := {
	"grandpa": {"name": "Grandpa", "lines": [["First job?", "Pumping gas at 15. I loved the cars more than the gas."], ["How did you get into this work?", "I fixed cars for twenty years. Then the school needed someone to teach auto shop. I said, why not?"], ["Skills every day?", "Problem solving, and a lot of patience. Teenagers and engines both make strange noises."]], "card": "Gas station → mechanic → auto shop teacher"},
	"nurse": {"name": "Nurse Kaur", "lines": [["First job?", "Cashier at Valley Market. Six years!"], ["How did you get into this work?", "I liked helping people at the till. I took biology, then a 4-year nursing degree. Here I am."], ["Skills every day?", "Communication, all day long. And teamwork. Nobody nurses alone."]], "card": "Cashier → nursing degree → registered nurse"},
	"joe": {"name": "Joe", "lines": [["First job?", "Delivering flyers on my bike."], ["How did you get into this work?", "A summer job helping a contractor. Then a 4-year apprenticeship. Paid while I learned!"], ["Skills every day?", "Problem solving and time management. And safety. Always safety."]], "card": "Flyer delivery → contractor’s helper → apprentice → electrician"}}

func _interview(T, who: String) -> void:
	var P: Dictionary = PATHS[who]
	for l in P.lines:
		await T.say("you", l[0])
		await T.say(who, l[1])
	ms(T.S).cards[who] = P.card
	T.toast("Path card added (%d of 3)" % ms(T.S).cards.size())
	T.save()


func talk(pid: String, T) -> void:   # an interview out of order still counts
	var m := ms(T.S)
	if bool(m.get("talk_phase", false)) and PATHS.has(pid) and not m.cards.has(pid):
		await _interview(T, pid)
		T.set_goal_text("Ask about their paths: %d of 3 path cards. Keep going." % m.cards.size())
		return
	await super.talk(pid, T)


func paths(T) -> void:   # the interview verb: three people, three real paths
	var m := ms(T.S)
	await quest(T, "Ms. Okafor has one more job: talk to people about their paths", "okafor")
	await T.say("okafor", ["Your project asks you to talk with a real adult about their career. Practise here first.", "Ask Grandpa, Nurse Kaur and Joe three questions: their first job, how they got into this work, and the skills they use every day."])
	m.talk_phase = true
	T.save()
	while true:
		var left: Array = ["grandpa", "nurse", "joe"].filter(func(k): return not m.cards.has(k))
		if left.is_empty():
			break
		await quest(T, "Ask about their paths: %s (%d of 3 path cards)" % [", ".join(left.map(func(k): return PATHS[k].name)), 3 - left.size()], left[0])
		if not m.cards.has(left[0]):
			await _interview(T, left[0])
	m.talk_phase = false
	T.save()


func mypath(T) -> void:
	await quest(T, "Go home and lay out your path map at the kitchen table", "table")
	var c: Dictionary = CAREERS[ms(T.S).career]
	await T.say("you", ["Here’s a typical path to %s. Some steps are jobs, some are learning, some are experiences." % c.name.to_lower(), "My map has to say which is which."])
	var items := []
	for i in c.path.size():
		items.append({"id": "s%d" % i, "text": "%s (age %s)" % [c.path[i][0], c.path[i][2]], "bin": c.path[i][1], "why": TYPE_WHY[c.path[i][1]]})
	await Kit.sort(T, {"title": "My path to " + c.name.to_lower(), "kind": "pathtypes", "key": "q-pathtypes", "label": "Label each path step: job, learning or experience",
		"intro": "Label each step on your path. A [b]job[/b] is a paid role. [b]Learning[/b] is school, a course or training. An [b]experience[/b] is something you try, like a club or volunteering.",
		"bins": TYPES, "items": items})
	await T.typed({"id": "first", "title": "My first step", "prompt": "What is one first step you could take this year toward %s?" % c.name.to_lower(), "min": 15})
	T.toast("Added to your Bag: My path map")
	T.refresh()


func cafe(T) -> void:   # the hero beat: the Career Café, in public
	var m := ms(T.S)
	m.scene = "cafe"
	T.refresh()
	await quest(T, "The Career Café is open at the Community Centre!", "rivera")
	await T.say("rivera", ["Welcome to the Career Café! Stand by your map. Visitors will ask you questions.", "Answer well, and they leave you a sticker. Four stickers earns a gold ribbon."])
	if (m.stickers as Dictionary).is_empty():
		m.stickers = {"got": 0, "asked": {}}
	var c: Dictionary = CAREERS[m.career]
	var others := CAREER_KEYS.filter(func(k): return k != m.career)
	var cn: String = str(c.name).to_lower()
	var Qs := [
		["avery", "q-cafe-path", {"text": "Is being a %s a job or a career?" % cn, "opts": [["It can be a whole career: a path of learning, jobs and experiences over many years.", 1, "Sticker! That’s a career, all right."], ["It’s one job you pick once.", 0, "A career is a path, not one pick."], ["It’s just a fancy word for a job that pays a lot.", 0, "A career is about the path, not the pay."]]}],
		["grandpa", "q-cafe-wage", {"text": "What does a %s earn in Alberta, on average?" % cn, "opts": [[Money.fmt(c.wage) + " an hour", 1, "Sticker! Right off the career card."], [Money.fmt(CAREERS[others[0]].wage) + " an hour", 0, "That’s a %s’s wage." % CAREERS[others[0]].name.to_lower()], [Money.fmt(CAREERS[others[2]].wage) + " an hour", 0, "That’s a %s’s wage." % CAREERS[others[2]].name.to_lower()]]}],
		["dev", "q-cafe-train", {"text": "What training do you need to become a %s?" % cn, "opts": [[c.train, 1, "Sticker! Good research."], [CAREERS[others[1]].train, 0, "That’s the training for a %s." % CAREERS[others[1]].name.to_lower()], [CAREERS[others[3]].train, 0, "That’s the training for a %s." % CAREERS[others[3]].name.to_lower()]]}],
		["jas", "q-cafe-skill", {"text": "What’s a transferable skill? I keep hearing that.", "opts": [["A skill you can use in many jobs, like communication or teamwork.", 1, "Sticker! That’s exactly what helped me."], ["A skill that only works in one job.", 0, "That’s the opposite. Transferable skills travel."], ["A skill you get when you switch schools.", 0, "Transferable means it moves with you to other jobs."]]}],
		["coachmax", "q-cafe-change", {"text": "So what if you change your mind later? Wasn’t all that time wasted?", "opts": [["No. My skills and experiences come with me to the next step.", 1, "Huh. Sticker. You might be right."], ["Yes. So you should pick once and never change.", 0, "That’s what the quiz says. Is it true?"], ["Yes. You start from zero every time.", 0, "You keep your skills. They travel."]]}]]
	for q in Qs:
		if m.stickers.asked.has(q[1]):
			continue
		var r: Dictionary = await T.ask(q[0], q[2], q[1], "Career Café: " + q[2].text)
		m.stickers.asked[q[1]] = true
		if r.first:
			m.stickers.got = int(m.stickers.got) + 1
			T.toast("+1 sticker from " + T.people_def[q[0]].name)
		T.save()
		T.refresh()
	var won: bool = int(m.stickers.got) >= STICKERS_TO_WIN
	await T.say("rivera", ("You earned %d stickers. That’s a gold ribbon! People loved your map." % int(m.stickers.got)) if won else ("You earned %d stickers. Four makes a gold ribbon. You can replay this chapter from the Menu and try again." % int(m.stickers.got)))
	if won:
		T.toast("Added to your Bag: Gold ribbon")
		T.confetti()
	await T.say("coachmax", ["Can I say something? I had a $5 quiz that said “forever.”", "Truth is, my first job was washing dishes. Then I cooked. Then I trained people at a gym. Now I coach.", "My own path was never one thing. I’m sorry, everybody."])
	await T.say("jas", "It’s okay. Somebody here checked.")
	story(T.S).cafe = 1
	m.win = won
	T.log_line("Career Café: %d of 5 stickers (%s)." % [int(m.stickers.got), "gold ribbon" if won else "goal not reached"])
	T.save()
	await Kit.hero(T, {"who": "librarian", "lines": ["May I add one more thing? The library is putting up a wall of real career paths. Winding ones. Like Coach Max’s.", "It started with {name}’s Path notes. So we’re calling it the {name} Path Wall."],
		"medal": "Pathfinder medal", "kicker": "Career Café", "title": "The {name} Path Wall", "reply": ["Thank you! Now everybody add your path. The wiggly parts too."]})
	story(T.S).hero = 1
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your map to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	var c: Dictionary = CAREERS[m.career]
	await finish(T, bool(m.win))
	await T.say("you", ["My map is on the wall. Me, now, all the way to %s." % c.name.to_lower(), "And if it changes, I’ll draw a new one. That’s allowed."])
	await T.say("okafor", ["A gold ribbon AND a wall named after you? Big play, {name}!" if m.win else "A wall named after you! And next time, go for the gold ribbon.", "Your My Plan wall has a new page.", "Now do Step 4 of your project: research your career and talk to a real adult.", "Show your teacher your report: Menu, then Report."])


func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	var first: String = str(S.typed.get("first", {}).get("text", "to be decided"))
	return ["Career Pathway Map", "A career I’m curious about: %s. My first step: %s." % [CAREERS[m.career].name if m.career != "" else "?", first]]


# ── Idle talk (v1's lines) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var m := ms(S)
	var s := story(S)
	var done: bool = m.get("finished", false)
	var nm: String = T.player_name()
	match pid:
		"okafor": return "Come back anytime. Paths keep going!" if done else "You’re doing great. Your next goal is in the top bar."
		"coachmax": return "Path Finder: questions, not answers. Want to try? It’s free now." if s.has("hero") else ("Fine. Maybe the colour question was a bit much." if s.has("quiz") else "One True Career quiz! Only five dollars! Forever is a long time, so get it right!")
		"jas": return "I start at the bank next week. My skills came with me!" if s.has("hero") else ("I keep reading my skills list. It makes me smile." if s.has("jas2") else ("Forever is a long time to sell shoes." if s.has("jas1") else null))
		"dev": return "Vet tech, for now. And I’ll check again next year." if s.has("dev") else "Have you taken Coach Max’s quiz? Don’t."
		"avery": return "No blood for me. I’m looking at careers with kids. Or computers. For now!" if s.has("avery") else "Everyone is talking about the Career Café."
		"nurse": return "Six years at a cash register taught me more than you’d think." if m.cards.has("nurse") else "Wear a helmet. I mean it."
		"joe": return "Paid while I learned. Best deal in town." if m.cards.has("joe") else "Measure twice, cut once."
		"rivera": return "Your map is still up at the Café. Kids keep asking about it." if s.has("hero") else "The Career Café is coming. Bring a map and a smile!"
		"grandpa": return "Gas, cars, then classrooms. Who knew?" if m.cards.has("grandpa") else "Come visit more often! I have stories. So many stories."
		"librarian": return ("The %s Path Wall has 41 paths on it now. Forty-one!" % nm) if s.has("hero") else "Free computers! Free books! Career cards on the second shelf!"
		"mayor": return "Town Hall: where the town decides things. Slowly."
		"sam": return "Welcome to the bank! I’d tell you a joke about careers, but I’m still working on it."
	return null


func use(thing: String, T) -> void:
	match thing:
		"table":
			await T.say("", "The kitchen table. Good for planning a future.")
		"pathwall":
			await T.say("", ("The %s Path Wall. Your map is pinned in the middle." % T.player_name()) if story(T.S).has("hero") else "A corkboard. Empty, for now.")
		"quizbooth":
			await T.say("", "PATH FINDER: questions, not answers. (Free.)" if story(T.S).has("hero") else "THE ONE TRUE CAREER QUIZ. $5. Results guaranteed forever.")
		_:
			await super.use(thing, T)


# ── Between lessons (v1's HELPS, GOSSIP and mail) ──
func helps() -> Array:
	return [
		{"id": "lm-jobcareer", "who": "avery", "after": 0, "pay": 600, "label": "Job or career?", "ask": "My little brother’s homework asks “job or career?” Can you help him?"},
		{"id": "lm-firstjob", "who": "grandpa", "after": 0, "pay": 600, "label": "Where a first job led", "ask": "I have a guessing game about first jobs. Want to play?"},
		{"id": "lm-ad", "who": "worker", "after": 1, "pay": 800, "label": "Find the skills in a job", "ask": "My nephew has a job ad and doesn’t know what skills it wants. Can you look?"},
		{"id": "lm-travel", "who": "rosa", "after": 1, "pay": 800, "label": "Skills that travel", "ask": "I’m changing jobs. Which of my skills come with me?"},
		{"id": "lm-shadow", "who": "nurse", "after": 1, "pay": SHADOW_PAY, "label": "An extra job shadow", "ask": "The hospital is busy today. Want to shadow me for a bit?"},
		{"id": "lm-fit", "who": "dev", "after": 2, "pay": 800, "label": "Check a career’s fit", "ask": "My cousin wants to know which career fits her. Can you check?"},
		{"id": "lm-change", "who": "jas", "after": 2, "pay": 500, "label": "Interests that change", "ask": "Can I ask you something about changing your mind?"},
		{"id": "lm-wage", "who": "sam", "after": 3, "pay": 1000, "label": "Compare two wages", "ask": "Two customers asked me about wages. Can you work them out?"},
		{"id": "lm-besides", "who": "avery", "after": 3, "pay": 500, "label": "More than pay", "ask": "Quick question about picking a career?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"lm-jobcareer":
			var g: String = await Kit.sort(T, {"title": "Help Avery’s brother: job or career?", "kind": "help-sort", "intro": "Sort each one. A [b]job[/b] is one role. A [b]career[/b] is a whole path of learning, work and experiences.",
				"bins": [{"id": "job", "label": "Job"}, {"id": "career", "label": "Career"}], "items": _sort_items(job_career_task(seed))})
			await T.say("avery", "He says thanks. He also says you’re “basically a teacher”.")
			return g
		"lm-firstjob":
			var g: String = await _first_jobs_sort(T, first_job_task(seed), {"title": "Grandpa’s game: where did the first job lead?", "kind": "help-sort", "intro": "Three townspeople, three first jobs. Match each first job to the career it led to."})
			await T.say("grandpa", "See? Every first job is a little door. Some open onto big rooms.")
			return g
		"lm-ad":
			var t := skill_ad_task(seed)
			var g: String = await Kit.sort(T, {"title": "Help Mo: which skill is it?", "kind": "help-sort", "intro": "Each line is a task from a job ad. Which [b]transferable skill[/b] does it use most?",
				"bins": SKILLS.map(func(s): return {"id": s[0], "label": s[1]}), "items": t.map(func(x): return {"id": x[0], "text": x[0], "bin": x[1], "why": SKILL_WHY[x[1]]})})
			await T.say("worker", "Four skills. Every job. Huh. I use all four on the building site too.")
			return g
		"lm-travel":
			var g: String = await Kit.sort(T, {"title": "Help Rosa: which skills travel?", "kind": "help-sort", "intro": "Rosa is leaving her job. Which skills will travel to her next job, and which are mostly for this one?",
				"bins": [{"id": "yes", "label": "Travels to other jobs"}, {"id": "no", "label": "Mostly for this job"}],
				"items": travel_task(seed).map(func(x): return {"id": x[0], "text": x[0], "bin": x[1], "why": "Every job needs this." if x[1] == "yes" else "Only this workplace does it this way."})})
			await T.say("rosa", "Most of my skills come with me. That makes this a lot less scary.")
			return g
		"lm-shadow":
			var t := await _shadow(T, 3, "nurse", true)
			return {"great": "first", "ok": "second", "poor": "later"}.get(t, "")
		"lm-fit":
			var f := fit_task(seed)
			return str((await T.ask("dev", _fit_q("Dev’s cousin", f.me, f.opts, f.ans), "help-fit", "Help: check a career’s fit")).tier)
		"lm-change":
			var q: Dictionary = CHANGE_QS[seed % CHANGE_QS.size()]
			return str((await T.ask("jas", q, "help-change", "Help: " + q.label)).tier)
		"lm-wage":
			var w := wage_task(seed)
			var A: Dictionary = CAREERS[w.a]
			var B: Dictionary = CAREERS[w.b]
			var W: Dictionary = CAREERS[w.wk]
			var g: String = await Kit.calc2(T, {"title": "Help Sam: compare two wages", "key": "help-wage", "label": "Help: compare wages", "show": func(body): _career_table(T, body),
				"intro": "Sam: “How much more an hour does a %s earn than a %s? And what is %d hours of pay for a %s?”" % [A.name.to_lower(), B.name.to_lower(), int(w.hours), W.name.to_lower()],
				"fields": [{"name": "Difference per hour", "sub": A.name + " − " + B.name, "ans": int(w.diff), "hint": "%s − %s." % [Money.fmt(A.wage), Money.fmt(B.wage)]},
					{"name": "%d hours of pay" % int(w.hours), "sub": "%s at %s" % [W.name, Money.fmt(W.wage)], "ans": int(w.pay), "hint": "%d × %s." % [int(w.hours), Money.fmt(W.wage)]}]})
			await T.say("sam", "Thanks! I’d tell you a joke about wages, but it’s not worth it. Ha.")
			return g
		"lm-besides":
			var q: Dictionary = BESIDES_QS[seed % BESIDES_QS.size()]
			return str((await T.ask("avery", q, "help-besides", "Help: " + q.label)).tier)
	return "later"


func gossip() -> Array:
	return [
		{"id": "g-pat-0", "who": "vendor", "after": -1, "lines": ["That new booth next to my stall? Coach Max. He sells a $5 quiz.", "He says it tells you your one true career. Forever. Sounds like a lot for $5."]},
		{"id": "g-lin-0", "who": "librarian", "after": -1, "lines": ["Before I was a librarian, I shelved books here as a teenager.", "Then I drove a book bus. Then I went back to school. Paths wiggle."]},
		{"id": "g-avery-0", "who": "avery", "after": -1, "lines": ["Everybody is taking Coach Max’s quiz.", "My result said “dentist, forever.” I don’t even like teeth."]},
		{"id": "g-mo-1", "who": "worker", "after": 0, "lines": ["I was a cook before I was a builder.", "Turns out timing a kitchen and timing a crew are the same skill."]},
		{"id": "g-dev-1", "who": "dev", "after": 0, "lines": ["Coach Max’s quiz asked my favourite colour.", "Then it said I should be an astronaut. I’m scared of heights."]},
		{"id": "g-gp-1", "who": "grandpa", "after": 0, "lines": ["I fixed cars for twenty years. Then I taught auto shop.", "Same skills. Different room. More teenagers."]},
		{"id": "g-jas-2", "who": "jas", "after": 1, "lines": ["I made a list of my skills from the shoe store.", "It’s longer than I thought. Talking to people counts!"]},
		{"id": "g-pat-2", "who": "vendor", "after": 1, "lines": ["Coach Max is selling “Forever Career” T-shirts now.", "I sell clothes too. People grow out of them. Careers too, I think."]},
		{"id": "g-nurse-3", "who": "nurse", "after": 2, "lines": ["Before nursing, I was a cashier for six years.", "Talking with upset customers? Great practice for talking with upset patients."]},
		{"id": "g-mayor-3", "who": "mayor", "after": 2, "lines": ["Coach Max asked council if his quiz can be at the Career Café.", "I said only if it tells the truth. He went very quiet."]},
		{"id": "g-dev-3", "who": "dev", "after": 2, "lines": ["I’m volunteering at the animal shelter on Saturdays now.", "Astronaut? Nah. Vet tech, maybe. For now."]},
		{"id": "g-max-4", "who": "coachmax", "after": 3, "lines": ["I renamed my booth. “Path Finder: questions, not answers.”", "Your questions, {name}. I gave you credit on the sign."]},
		{"id": "g-lin-4", "who": "librarian", "after": 3, "lines": ["The {name} Path Wall is the busiest wall in the library.", "People keep adding their own winding paths. Even the mayor!"]},
		{"id": "g-jas-4", "who": "jas", "after": 3, "lines": ["I start a new job next week. Customer service at the bank!", "Same skills as the shoe store. New shoes, though."]}]


func mail(T, ch: int, seed: int) -> String:
	var k := mail_kind(seed, ch)
	await T.say("", "A letter from Ms. Okafor.")
	match k:
		"jobcareer":
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor", "intro": "“Sort these for my Career Day poster. Job or career?”",
				"bins": [{"id": "job", "label": "Job"}, {"id": "career", "label": "Career"}], "items": _sort_items(job_career_task(seed))})
		"skills":
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor", "intro": "“Which transferable skill does each task use most?”",
				"bins": SKILLS.map(func(s): return {"id": s[0], "label": s[1]}), "items": skill_ad_task(seed).map(func(x): return {"id": x[0], "text": x[0], "bin": x[1], "why": SKILL_WHY[x[1]]})})
		"fit":
			var f := fit_task(seed)
			return str((await T.ask("okafor", _fit_q("A Grade 7 student", f.me, f.opts, f.ans), "mail-fit-%d" % ch, "Town Mail: a fit check")).tier)
	var w := wage_task(seed)
	return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Okafor", "key": "mail-wage-%d" % ch, "label": "Town Mail: compare wages", "show": func(body): _career_table(T, body),
		"intro": "“How much more an hour does a %s earn than a %s?”" % [CAREERS[w.a].name.to_lower(), CAREERS[w.b].name.to_lower()],
		"fields": [{"name": "Difference per hour", "ans": int(w.diff), "hint": "%s − %s." % [Money.fmt(CAREERS[w.a].wage), Money.fmt(CAREERS[w.b].wage)]}]})


# ── The Bag and the report ──
func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var li := []
	if s.has("jas1"): li.append("Jas, at Town Square: Coach Max’s $5 “One True Career” quiz says Jas will sell shoes forever. Is that how careers work?")
	if s.has("jas2"): li.append("Jas’s skills: talking with upset customers, being on time and teamwork all travel to other jobs. The quiz says skills only count where you learned them. Not true.")
	if s.has("dev"): li.append("Dev’s result: “astronaut.” Dev likes animals and helping, and values helping and a team. A vet tech fits. The quiz ignored his interests.")
	if s.has("quiz"): li.append("The quiz card: it asks your favourite colour, says your result is forever, says skills don’t travel, and says always pick the highest pay.")
	if s.has("avery"): li.append("Avery: was told to pick the highest-paying career. Pay is one thing; training, interests, values and access matter too.")
	if s.has("cafe"): li.append("Career Café: Coach Max told his own path: dishwasher → cook → gym trainer → coach. Never one thing.")
	if s.has("hero"): li.append("The %s Path Wall: real, winding career paths at the library." % nm)
	return li


func _me_text(m: Dictionary) -> String:
	var me: Dictionary = m.get("me", {})
	if me.is_empty():
		return "Not filled in yet."
	return "Things I like doing: %s\nWhat matters to me in work: %s%s" % [", ".join(me.I.map(func(k): return lab(INTERESTS, k))), ", ".join(me.V.map(func(k): return lab(VALUES, k))), ("\nAn activity: " + str(me.act)) if str(me.get("act", "")) != "" else ""]


func _skills_text(m: Dictionary) -> String:
	var k: Dictionary = m.skills
	return "Skills I have: %s\nSkills I’m building: %s\nWhere I showed one: %s\nHow I’ll practise: %s\nSkill stars from job shadows: %d" % [", ".join(k.have.map(func(x): return lab(SKILLS, x))), ", ".join(k.build.map(func(x): return lab(SKILLS, x))), k.get("where", ""), k.get("how", ""), int(m.stars)]


func _path_text(m: Dictionary, S: Dictionary) -> String:
	var c: Dictionary = CAREERS[m.career]
	var lines := ["Me, now (12)"]
	for s in c.path:
		lines.append("%s · %s · age %s" % [s[0], s[1], s[2]])
	return " →\n".join(lines) + "\n\nMy first step: " + str(S.typed.get("first", {}).get("text", ""))


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var m := ms(S)
	var s := story(S)
	var it := []
	var rich := func(text: String) -> Callable: return func(body): body.add_child(T.ui.label(text))
	if not (m.me as Dictionary).is_empty():
		it.append({"name": "Me card", "about": "My interests and values, now", "view": rich.call(_me_text(m))})
	if not (m.skills as Dictionary).is_empty():
		it.append({"name": "Skill plan", "about": "%d skill star%s" % [int(m.stars), "" if int(m.stars) == 1 else "s"], "view": rich.call(_skills_text(m))})
	if s.has("cards"):
		it.append({"name": "Career cards", "about": "Five Alberta careers", "view": func(body): _career_table(T, body), "wide": true})
	if str(m.career) != "":
		var c: Dictionary = CAREERS[m.career]
		var why: String = str(m.pick.get("reason", ""))
		it.append({"name": "Career card: " + c.name, "about": Money.fmt(c.wage) + " an hour", "view": rich.call("%s\nWhere they work: %s.\nTraining: %s.\nAverage wage in Alberta: %s an hour (2023).%s" % [c.name, c.where.to_lower(), c.train, Money.fmt(c.wage), ("\nWhy it fits me: " + why) if why != "" else ""])})
	if (m.cards as Dictionary).size():
		var lines := []
		for k in m.cards:
			lines.append("%s: %s" % [PATHS[k].name, m.cards[k]])
		it.append({"name": "Path cards", "about": "%d of 3 people" % m.cards.size(), "view": rich.call("\n".join(lines))})
	if S.typed.has("first") and str(m.career) != "":
		it.append({"name": "My path map", "about": "Me, now → " + CAREERS[m.career].name, "view": rich.call(_path_text(m, S))})
	if s.has("jas1"):
		it.append({"name": "Path notes", "about": "The One True Career quiz", "view": rich.call("\n\n".join(_notes(S, T.player_name()))), "wide": true})
	if m.get("win", false):
		it.append({"name": "Gold ribbon", "about": "Career Café: %d stickers" % int(m.stickers.got), "view": rich.call("Career Café gold ribbon: %d of 5 stickers from visitors." % int(m.stickers.got))})
	if s.has("hero"):
		it.append({"name": "Pathfinder medal", "about": "The %s Path Wall" % T.player_name(), "view": rich.call("Pathfinder: for showing the town that careers are paths, skills travel, and fit matters.")})
	return it


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	var head := [["Career for my map", CAREERS[m.career].name if str(m.career) != "" else "not picked yet"]]
	if m.get("finished", false):
		head.append(["Career Café", "%d of 5 stickers (%s)" % [int(m.stickers.got), "gold ribbon" if m.win else "goal not reached"]])
	head.append(["Me card", _me_text(m).replace("\n", " · ")])
	if not (m.skills as Dictionary).is_empty():
		head.append(["Skill plan", "Have: %s. Building: %s. Skill stars: %d." % [", ".join(m.skills.have.map(func(x): return lab(SKILLS, x))), ", ".join(m.skills.build.map(func(x): return lab(SKILLS, x))), int(m.stars)]])
	var out := [{"title": "Career Day", "rows": head}]
	var sh := []
	for k in m.shadows:
		sh.append([{"ch2": "Nurse Kaur (the ward)", "ch3": "Joe (a job site)"}.get(k, k), {"great": "great ✓ (a skill star)", "ok": "steady", "poor": "rough", "skip": "skipped"}[m.shadows[k]]])
	if sh.size():
		out.append({"title": "Job shadows", "rows": sh})
	out.append({"title": "The One True Career quiz", "text": ("Solved: showed the town that careers are paths, and the Path Wall was named after them." if s.has("hero") else ("Found what was wrong with the quiz." if s.has("quiz") else ("Collecting clues." if s.has("jas1") else "Not started."))) + " Story answers are in the Checked answers table."})
	return out
