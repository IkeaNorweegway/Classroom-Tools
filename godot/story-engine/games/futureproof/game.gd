# CEFL Town v2 mission: Grade 8 Careers and the Labour Market — "Future-Proof" (v1 8-labour-market.js).
# LO 8-LM. Guide: Ms. Okafor. Four chapters; the side story is "Robots at the warehouse".
# The Robot or human? floor is a live floor (games/futureproof/sorter.gd); it never changes the goal.
extends "res://games/cefl_town/mission.gd"

const GameKit = preload("res://games/cefl_town/panelgames/g8lab.gd")

# ── MODEL START — no DOM. ──
const FORCES := [
	{"id": "econ", "label": "Economic cycle", "icon": "📉"},
	{"id": "tech", "label": "Technology", "icon": "🤖"},
	{"id": "social", "label": "Social change", "icon": "👥"}]

const CAREERS := {
	"trucker": {"name": "Truck driver", "icon": "🚚",
		"forces": [["A recession means fewer goods get shipped", "econ"], ["Self-driving trucks are being tested", "tech"], ["More people shop online, so there are more deliveries", "social"]],
		"shrink": ["Planning routes by hand", "Filling in paper logbooks"], "grow": ["Checking the truck’s safety computer", "Last-mile delivery to homes"]},
	"teller": {"name": "Bank teller", "icon": "🏦",
		"forces": [["When the economy slows, fewer people take out loans", "econ"], ["Most people bank on their phones now", "tech"], ["More newcomers need help opening their first account", "social"]],
		"shrink": ["Counting cash deposits", "Printing passbooks"], "grow": ["Helping people use the banking app", "Explaining savings and loans"]},
	"nurse": {"name": "Nurse", "icon": "🩺",
		"forces": [["Hospital budgets are cut in a downturn", "econ"], ["Monitors send patient data straight to a tablet", "tech"], ["More seniors means more need for care", "social"]],
		"shrink": ["Writing charts by hand", "Checking every monitor in person"], "grow": ["Reading data from home-care devices", "Video visits with patients"]},
	"electric": {"name": "Electrician", "icon": "⚡",
		"forces": [["Fewer houses are built in a recession", "econ"], ["Smart homes need new kinds of wiring", "tech"], ["More people want solar panels and electric cars", "social"]],
		"shrink": ["Wiring old-style switches only", "Drawing plans on paper"], "grow": ["Installing solar panels", "Installing electric car chargers"]},
	"farmer": {"name": "Farmer", "icon": "🚜",
		"forces": [["Crop prices drop when the economy slows", "econ"], ["GPS tractors and drones do some of the field work", "tech"], ["More people want to buy local food", "social"]],
		"shrink": ["Driving the tractor all day", "Walking fields to spot problems"], "grow": ["Programming GPS routes", "Flying drones to check crops"]},
	"appdev": {"name": "App developer", "icon": "📱",
		"forces": [["Fewer new businesses start in a downturn", "econ"], ["AI tools can write some code", "tech"], ["More people want apps in their own language", "social"]],
		"shrink": ["Typing out simple, repeated code", "Testing every screen by hand"], "grow": ["Checking and fixing AI-written code", "Designing apps people with disabilities can use"]}}

const CAREER_KEYS := ["trucker", "teller", "nurse", "electric", "farmer", "appdev"]

const ENTRY := [
	["Social media manager", "new"], ["Video rental clerk", "shrink"], ["Electrician", "strong"], ["Drone pilot", "new"], ["Travel agent", "shrink"], ["Nurse", "strong"], ["App developer", "new"], ["Bank teller", "shrink"],
	["Wind turbine technician", "new"], ["Switchboard operator", "shrink"], ["Plumber", "strong"], ["Teacher", "strong"], ["EV charger installer", "new"], ["Film photo developer", "shrink"]]

const AGES := [
	{"id": "new", "label": "New", "icon": "🆕"},
	{"id": "shrink", "label": "Shrinking", "icon": "📉"},
	{"id": "strong", "label": "Still going strong", "icon": "💪"}]

const FORCE_ITEMS := [
	["More seniors means more need for home-care workers", "social"], ["Self-checkout machines mean stores need fewer cashiers", "tech"], ["A recession means fewer houses are built", "econ"],
	["Oil prices fall, and oil companies cut jobs", "econ"], ["Online shopping means more delivery drivers", "social"], ["Drones check crops instead of people walking the fields", "tech"],
	["More people want electric cars", "social"], ["A boom means builders can’t hire fast enough", "econ"], ["Banking apps mean fewer tellers", "tech"]]

const SECURITY := [
	["“I’ve worked at the same plant for 20 years.”", "job"], ["“If I lost this job, I could find another in a few weeks.”", "career"], ["“I don’t need new skills. I’ve always done it this way.”", "job"],
	["“I took two courses this year and keep in touch with old coworkers.”", "career"], ["“My boss promised me this job for life.”", "job"], ["“My skills work in lots of different companies.”", "career"]]

const CAPITAL := [
	{"id": "edu", "label": "Education", "icon": "🎓"},
	{"id": "know", "label": "Knowledge", "icon": "🧠"},
	{"id": "skill", "label": "Skills", "icon": "🛠️"},
	{"id": "exp", "label": "Experience", "icon": "⏳"}]

const CAPITAL_ITEMS := [
	["A first-aid certificate", "edu", "A course you finished is education."], ["Knowing how the store’s stock system works", "know", "What you know about something is knowledge."], ["Being good at explaining things", "skill", "Something you can do well is a skill."],
	["Two summers as a camp counsellor", "exp", "Time spent doing something is experience."], ["A high school diploma", "edu", "A diploma is education."], ["Knowing the rules of food safety", "know", "What you know is knowledge."],
	["Being able to fix a bike", "skill", "Something you can do is a skill."], ["A year working at the warehouse", "exp", "Time on the job is experience."]]

const TERMS := [["Finish a first-aid course this spring", "short"], ["Become a licensed electrician", "long"], ["Take Math 10C next year", "short"], ["Work as a nurse in a hospital", "long"], ["Join the coding club this fall", "short"], ["Run your own farm someday", "long"], ["Volunteer at the animal shelter this summer", "short"], ["Become a software developer", "long"]]

const POINTS_TO_WIN := 3

const SKILL_LIST := [["comm", "Communication"], ["team", "Teamwork"], ["solve", "Problem solving"], ["tech", "Technology use"], ["time", "Time management"], ["think", "Critical thinking"]]

const ROBOT_QS := [
	{"id": "all", "label": "Will robots take all the jobs?", "text": "Robots will take all the jobs, so why plan a career at all?", "opts": [
		["Robots take some tasks, but new tasks appear. People who learn new skills move into them.", 1, "Right. Like farms: fewer tractor drivers, more drone pilots and mechanics."], ["True. There’s no point planning.", 0, "Technology changes jobs. It doesn’t end work."], ["Only if you work on a farm.", 0, "Technology changes every field, and creates tasks in every field too."]]},
	{"id": "both", "label": "Is technology good or bad for workers?", "text": "Is new technology good or bad for workers?", "opts": [
		["Both. Some tasks disappear, new ones appear, and work can get safer.", 1, "Yes. What matters is whether workers can adapt."], ["Always bad. It takes jobs.", 0, "It creates jobs too, and makes some work safer."], ["Always good. Nobody loses work.", 0, "Some people do lose tasks or hours."]]},
	{"id": "cashier", "label": "Getting ready for change", "text": "Self-checkouts are coming to my store. What could I do now?", "opts": [
		["Learn a new skill, like fixing the machines or helping customers use them.", 1, "Good idea. I’ll ask my manager about training."], ["Nothing. Hope it never happens.", 0, "Getting ready early is how people stay resilient."], ["Quit now before it happens.", 0, "Adapting usually beats quitting."]]}]

const PLAN_QS := [
	{"id": "rigid", "label": "Why not one job forever?", "text": "Isn’t the safest plan to pick one job and stay in it forever?", "opts": [
		["No. Jobs change. Skills, learning and a network keep you ready.", 1, "Right. Career security beats job security."], ["Yes. Changing is always risky.", 0, "Not changing can be riskier when the job changes."], ["Yes, if the boss is nice.", 0, "Even nice bosses can’t stop a recession."]]},
	{"id": "backup", "label": "Why a backup career?", "text": "Why add a backup career to a plan?", "opts": [
		["If plans change, many of the same milestones still help.", 1, "Yes. A backup keeps you flexible."], ["Because the first goal will fail.", 0, "A backup isn’t expecting failure. It’s staying flexible."], ["You don’t need one.", 0, "A rigid plan adds stress when things change."]]},
	{"id": "late", "label": "A milestone reached late", "text": "I reached a milestone late. Did my plan fail?", "opts": [
		["No. Adjust the plan and keep going.", 1, "Plans bend. That’s fine."], ["Yes. Start over from zero.", 0, "One late milestone doesn’t erase the others."], ["Yes. Give up the goal.", 0, "Late isn’t never."]]}]

const FLOOR_ITEMS := [
	["Move boxes along the same route all day", "robot"], ["Scan barcodes on every parcel", "robot"], ["Count the boxes on a shelf", "robot"], ["Lift heavy pallets to the top rack", "robot"], ["Sort parcels by postal code", "robot"], ["Wrap pallets in plastic", "robot"], ["Print shipping labels", "robot"], ["Carry boxes to the loading dock", "robot"],
	["Calm a customer whose parcel is lost", "human"], ["Fix a robot that stopped working", "human"], ["Decide what to do when an order is wrong", "human"], ["Train a new worker", "human"], ["Plan a better layout for the warehouse", "human"], ["Check that a damaged parcel is safe to open", "human"], ["Program the robots’ new route", "human"], ["Talk to a driver about a late truck", "human"]]

const SECURITY_BINS := [{"id": "job", "label": "Job security", "icon": "🔒"}, {"id": "career", "label": "Career security", "icon": "🧳"}]
const TERM_BINS := [{"id": "short", "label": "Short-term", "icon": "⏱️"}, {"id": "long", "label": "Long-term", "icon": "🗓️"}]
const FLOOR_PAY := 800
# ── MODEL END ──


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


static func _spread(seed: int, list: Array, keys: Array, each: int, total: int) -> Array:
	var r := _rng(seed)
	_r(r)
	var out := []
	for k in keys:
		var sub := list.filter(func(x): return str(x[1]) == str(k))
		out = out + _pickN(r, sub, each)
	var rest := list.filter(func(x): return not out.has(x))
	var combined := out + _pickN(r, rest, total - out.size())
	return _pickN(r, combined, total)


static func force_task(seed: int) -> Array:
	return _spread(seed * 13 + 1, FORCE_ITEMS, ["econ", "tech", "social"], 1, 4)


static func entry_task(seed: int) -> Array:
	return _spread(seed * 17 + 3, ENTRY, ["new", "shrink", "strong"], 1, 4)


static func security_task(seed: int) -> Array:
	return _spread(seed * 19 + 5, SECURITY, ["job", "career"], 2, 4)


static func capital_task(seed: int) -> Array:
	return _spread(seed * 23 + 7, CAPITAL_ITEMS, ["edu", "know", "skill", "exp"], 1, 4)


static func term_task(seed: int) -> Array:
	return _spread(seed * 29 + 11, TERMS, ["short", "long"], 2, 4)


static func tasks_task(seed: int) -> Array:
	var r := _rng(seed * 31 + 13)
	_r(r)
	var robots := _pickN(r, FLOOR_ITEMS.filter(func(x): return str(x[1]) == "robot"), 2)
	var humans := _pickN(r, FLOOR_ITEMS.filter(func(x): return str(x[1]) == "human"), 2)
	return _pickN(r, robots + humans, 4)


static func items_of(list: Array) -> Array:
	var out := []
	for i in list.size():
		var it := {"id": "i%d" % i, "text": str(list[i][0]), "bin": str(list[i][1])}
		if list[i].size() > 2:
			it["why"] = str(list[i][2])
		out.append(it)
	return out


static func floor_items() -> Array:
	var out := []
	for i in FLOOR_ITEMS.size():
		var x: Array = FLOOR_ITEMS[i]
		out.append({"id": "i%d" % i, "text": str(x[0]), "bin": str(x[1]),
			"icon": "📦" if x[1] == "robot" else "💬",
			"why": "The same steps every time: robots are good at that." if x[1] == "robot" else "It needs judgment, care, or fixing something new."})
	return out


static func _pct(c: int) -> String:
	var v := float(c) / 100.0
	return (str(int(v)) if is_equal_approx(v, round(v)) else str(v)) + "%"


# ── The mission ──
func _init() -> void:
	id = "8-labour-market"
	title = "Future-Proof: Robots at the Warehouse"
	unit_label = "CEFL Grade 8 · Careers and the Labour Market · Project: Future-Proof Me"
	i_can = "I can explain how economic cycles, technology and social change move the labour market, and build career resilience with a plan and a backup."
	blurb = "Prairie Parcel is getting robots, and a News headline says “ROBOTS TAKE ALL JOBS BY FRIDAY.” Pick a career to future-proof, check how change could affect it, and present at Future Day. This is a model. Unemployment figures are from Statistics Canada (2014, 2016). The people and businesses are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "okafor"
	guide_place = "the Job Centre"


func chapters() -> Array:
	return [
		{"name": "The market keeps moving", "step": "Step 1", "moment": "Moment 1: the labour market keeps moving"},
		{"name": "Tech check", "step": "Step 2", "moment": "Moment 2: technology, jobs lost and gained"},
		{"name": "Career resilience", "step": "Step 3", "moment": "Moment 3: resilience and human capital"},
		{"name": "Goals with milestones", "step": "Step 4", "moment": "Moment 4: goals with milestones"}]


func init_state(m: Dictionary) -> void:
	m.merge({"career": "", "floors": {}, "day": null, "scene": "", "plan": {}, "network": {}, "rank": [], "pick": {}})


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


const GRETA_LOOK := {"skin": 2, "hair": "#8a3a24", "hair_style": 1, "shirt": "#e8892a", "pants": "#3b3f5c"}
const BO_LOOK := {"skin": 4, "hair": "#231a14", "hair_style": 0, "shirt": "#4caf7a", "pants": "#2f3a5c"}
const CHIP_LOOK := {"skin": 1, "hair": "#c0622c", "hair_style": 1, "shirt": "#8a9096", "pants": "#2f2f38"}
const KID1_LOOK := {"skin": 4, "hair": "#231a14", "hair_style": 1, "shirt": "#e8c23a", "pants": "#3d4a6b"}
const KID2_LOOK := {"skin": 3, "hair": "#231a14", "hair_style": 0, "shirt": "#e2574c", "pants": "#3d4a6b"}
const KID3_LOOK := {"skin": 1, "hair": "#c0622c", "hair_style": 1, "shirt": "#2e9a9a", "pants": "#3d4a6b"}

func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.greta = {"name": "Greta", "role": "Warehouse worker", "map": "warehouse", "x": 4, "y": 3, "dir": "down", "look": GRETA_LOOK}
	out.bo = {"name": "Bo", "role": "Warehouse lead", "map": "warehouse", "x": 6, "y": 4, "dir": "left", "look": BO_LOOK}
	out.chip = {"name": "Chip Tanner", "role": "Reporter, the News", "map": "news", "x": 4, "y": 3, "dir": "down", "look": CHIP_LOOK}
	out.kid1 = {"name": "Lily", "role": "Grade 7", "map": "community", "x": 1, "y": 3, "dir": "down", "look": KID1_LOOK}
	out.kid2 = {"name": "Omar", "role": "Grade 7", "map": "community", "x": 2, "y": 3, "dir": "down", "look": KID2_LOOK}
	out.kid3 = {"name": "Zoe", "role": "Grade 7", "map": "community", "x": 3, "y": 3, "dir": "down", "look": KID3_LOOK}
	return out


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "day":
		match pid:
			"kid1": return {"map": "community", "x": 1, "y": 3, "dir": "down"}
			"kid2": return {"map": "community", "x": 2, "y": 3, "dir": "down"}
			"kid3": return {"map": "community", "x": 3, "y": 3, "dir": "down"}
			"okafor": return {"map": "community", "x": 4, "y": 3, "dir": "down"}
			"greta": return {"map": "community", "x": 5, "y": 3, "dir": "down"}
			"bo": return {"map": "community", "x": 6, "y": 3, "dir": "down"}
			"chip": return {"map": "community", "x": 7, "y": 3, "dir": "down"}
	match pid:
		"greta":
			if not s.has("gretaOut"):
				return null
			if s.has("greta1") and not s.has("floor"):
				return {"map": "downtown", "x": 43, "y": 19, "dir": "down"}
			return {"map": "warehouse", "x": 4, "y": 3, "dir": "down"}
		"bo":
			if not s.has("boOut"):
				return null
			return {"map": "warehouse", "x": 6, "y": 4, "dir": "left"}
		"chip":
			return {"map": "news", "x": 4, "y": 3, "dir": "down"}
	return super.where(pid, S)


func nav_states() -> Array:
	return [
		{"ms": {"scene": "", "story": {}}},
		{"ms": {"scene": "", "story": {"gretaOut": 1, "greta1": 1}}},
		{"ms": {"scene": "", "story": {"gretaOut": 1, "boOut": 1, "floor": 1}}},
		{"ms": {"scene": "day", "story": {"gretaOut": 1, "boOut": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "Career", "value": CAREERS[m.career].name if str(m.get("career", "")) != "" else "—"}]
	var n := 0
	for k in m.floors:
		var x: Dictionary = m.floors[k]
		if str(x.tier) != "skip":
			n += maxi(0, int(x.score))
	out.append({"label": "Tasks sorted", "value": str(n)})
	if m.get("day") is Dictionary:
		out.append({"label": "Future Day", "value": "%d / 4" % int(m.day.got)})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "alberta", "pick", "hunch", "end1", "gate:1",
		"chapter:1", "farm", "floor2", "end2", "gate:2",
		"chapter:2", "rosadev", "bo", "floor3", "rank", "end3", "gate:3",
		"chapter:3", "amira", "myplan", "day", "finale"]


func _floor_cfg(help: bool, seed: int, out: Dictionary) -> Dictionary:
	var tt: Dictionary
	if help:
		tt = Kit.payTiers(FLOOR_PAY)
	else:
		tt = {"great": "The robots do the repeat work, and the people do what only people can.",
			"ok": "Most tasks ended up in the right place.",
			"poor": "A few tasks went to the wrong side. It’s harder than it looks."}
	return {"id": "floor", "name": "Robot or human?",
		"title": "Robot or human?" + (" An extra shift" if help else " The warehouse floor"),
		"score_word": "Tasks sorted", "win": [7000, 5200], "think": 1400, "th": [[15, 6], [15, 6]],
		"how": "[b]Robot or human?[/b] New robots arrive at Prairie Parcel. For each task, decide: can a [b]robot[/b] do it (the same steps every time), or does it need a [b]person[/b] (judgment, care, or fixing something new)?\n\nA wrong choice costs 2 points. So does a task that waits too long.",
		"bins": [{"id": "robot", "label": "Robot", "icon": "🤖"}, {"id": "human", "label": "Person", "icon": "🧑"}],
		"items": floor_items(), "seed": seed, "seconds": 60, "leave": help,
		"skip_note": "Skipping is okay. Greta will sort the list.", "tier_text": tt, "out": out}


func _floor_shift(T, key: String, n: int) -> String:
	var m := ms(T.S)
	if not m.floors.has(key):
		var model = load("res://games/futureproof/sorter.gd").new()
		var t: String = await play_floor(T, model, 1 if key == "ch2" else 2, "greta", {"title": "Robot or human? The warehouse floor",
			"stakes": "Skipping is okay. Greta will sort the list. It never changes your plan."})
		var sc := int(last_floor.get("good", 0)) if t != "skip" else 0
		m.floors[key] = {"tier": t, "score": sc, "grade": GAME_TIER.get(t, "")}
		T.log_line("Robot or human? (%s): %s, %d tasks sorted." % ["Chapter 2" if key == "ch2" else "Chapter 3", Kit.TIER_WORD.get(t, t), sc])
		T.save()
	var t: String = m.floors[key].tier
	await T.say("greta", "Huh. Look at all the tasks still on the people side." if t == "great" else
		("Thanks. That helps me see it." if t == "ok" else
		("No problem. I’ll sort it." if t == "skip" else "It’s confusing, right? Some tasks look simple but need a person.")))
	return t


# ── Chapter 1: The market keeps moving ──
func meet(T) -> void:
	await quest(T, "Go to the Job Centre and see Ms. Okafor", "okafor")
	await T.say("okafor", ["Hey, hey! Have you seen the News? Everyone’s scared about robots.",
		"Here’s the truth: the labour market is always moving. Some jobs are new, some shrink, some stay strong.",
		"Try sorting these."])
	await Kit.sort(T, {"title": "New, shrinking, or still going strong?", "kind": "entry", "key": "q-entry",
		"label": "New, shrinking, or still going strong", "wide": true,
		"intro": "[b]New[/b]: didn’t really exist 25 years ago. [b]Shrinking[/b]: fewer of these jobs each year. [b]Still going strong[/b]: needed then and now.",
		"bins": AGES, "items": items_of(ENTRY.slice(0, 8))})


func alberta(T) -> void:
	await T.say("okafor", ["In November 2014, oil prices were high, and Alberta’s unemployment rate was 4.4%.",
		"Then oil prices fell. By November 2016, it was 9.0%. Thousands of people had to find new work."])
	await T.ask("okafor", {"text": "About how many times bigger is 9.0% than 4.4%?", "opts": [
		["About 2 times. Twice as many people were looking for work.", 1, "Yes. 9.0 ÷ 4.4 is about 2."],
		["About 4.6 times.", 0, "9.0 − 4.4 = 4.6. That’s a difference, not how many times bigger. Try 9.0 ÷ 4.4."],
		["About half.", 0, "9.0 is bigger than 4.4, so it can’t be half."]]},
		"q-times", "Unemployment 4.4% → 9.0%: how many times bigger")
	await Kit.sort(T, {"title": "Which force is it?", "kind": "forces", "key": "q-forces",
		"label": "Which force: economic cycle, technology, or social change", "wide": true,
		"intro": "Three forces move the labour market: [b]economic cycles[/b] (booms and busts), [b]technology[/b], and [b]social change[/b] (how people live).",
		"bins": FORCES, "items": items_of(FORCE_ITEMS.slice(0, 6))})


func pick(T) -> void:
	await quest(T, "Go home and pick a career to future-proof", "table")
	var opts := []
	for k in CAREER_KEYS:
		opts.append({"k": k, "title": CAREERS[k].name, "icon": CAREERS[k].icon})
	var r: Dictionary = await Kit.pick(T, {"id": "career", "title": "Pick a career to future-proof", "kind": "pickcareer",
		"intro": "Pick a career you’re curious about. You’ll check how change could affect it, and make it future-proof.",
		"noReason": true, "options": opts, "footNote": "Your real project can use any career on alis.alberta.ca."})
	var m := ms(T.S)
	m.career = str(r.pick)
	var c: Dictionary = CAREERS[m.career]
	await Kit.sort(T, {"title": "Three forces and your career", "kind": "myforces", "key": "q-myforces",
		"label": "Forces that could change my career", "wide": true,
		"intro": "How could each force change being a [b]%s[/b]?" % c.name.to_lower(),
		"bins": FORCES, "items": _forces_items(c)})
	T.toast("Added to your Bag: Career card: " + c.name)
	T.save()


static func _forces_items(c: Dictionary) -> Array:
	var out := []
	var f: Array = c.forces
	for i in f.size():
		out.append({"id": "i%d" % i, "text": str(f[i][0]), "bin": str(f[i][1])})
	return out


func hunch(T) -> void:
	story(T.S).gretaOut = 1
	T.refresh()
	await quest(T, "Greta from Prairie Parcel is outside the News stand, reading the paper", "greta")
	await T.say("greta", ["“ROBOTS TAKE ALL JOBS BY FRIDAY.” That’s my warehouse they’re talking about.",
		"I’ve packed boxes there for fifteen years. Robots arrive next month.",
		"Is that it? Am I done?"])
	await T.say("you", ["I don’t know yet. Ms. Okafor says the labour market always moves. But “all jobs”?",
		"Let me find out. I’ll keep notes."])
	story(T.S).greta1 = 1
	T.toast("Added to your Bag: Future notes")
	T.save()
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Ms. Okafor about Greta", "okafor")
	await T.typed({"id": "adapt", "title": "In your own words", "prompt": "Why might being able to adapt be a better career plan than counting on one job forever?"})
	await T.say("okafor", ["Exactly. Now do Step 1 of your project: pick a career and how the forces could change it.",
		"Next time: technology. Does it take jobs, or change them?"])


# ── Chapter 2: Tech check ──
func farm(T) -> void:
	await quest(T, "Ms. Okafor wants to talk about technology", "okafor")
	await T.say("okafor", ["Farms use GPS tractors and drones now. Fewer people drive tractors all day.",
		"But farms need people who can fix, program and fly the machines. Technology takes away some tasks and creates new ones."])
	await T.ask("okafor", ROBOT_QS[0], "q-allrobots", "Will robots take all the jobs?")
	var c: Dictionary = CAREERS[ms(T.S).career]
	var items := []
	var sh: Array = c.shrink
	var gw: Array = c.grow
	for i in sh.size():
		items.append({"id": "s%d" % i, "text": str(sh[i]), "bin": "shrink"})
	for i in gw.size():
		items.append({"id": "g%d" % i, "text": str(gw[i]), "bin": "grow"})
	await Kit.sort(T, {"title": "Tech check: " + c.name, "kind": "techcheck", "key": "q-techcheck",
		"label": "Tech check: tasks that shrink and grow",
		"intro": "For a [b]%s[/b]: which tasks might technology [b]shrink[/b], and which might it [b]grow[/b]?" % c.name.to_lower(),
		"bins": [{"id": "shrink", "label": "Might shrink", "icon": "📉"}, {"id": "grow", "label": "Might grow", "icon": "📈"}], "items": items})


func floor2(T) -> void:
	await quest(T, "The robots arrived at Prairie Parcel. Greta wants you to see.", "greta")
	var m := ms(T.S)
	if not m.floors.has("ch2"):
		await T.say("greta", ["They’re here. Four robots. My boss gave me a list of tasks and said “sort them: robot or person.”",
			"Help me? Quick, before the trucks come."])
	await _floor_shift(T, "ch2", 2)
	await T.say("you", ["Look at the list. The robots got the repeat tasks: moving boxes, scanning, wrapping.",
		"But fixing the robots, training people, fixing wrong orders? Those still need a person."])
	await T.say("greta", "And someone has to program them. That’s... new.")
	story(T.S).floor = 1
	T.toast("Added to your Bag: Future notes")
	T.save()


func end2(T) -> void:
	await quest(T, "Tell Ms. Okafor what you saw", "okafor")
	var c: Dictionary = CAREERS[ms(T.S).career]
	await T.typed({"id": "newskill", "title": "In your own words", "prompt": "What new skill would help a " + c.name.to_lower() + " keep up with technology?"})
	await T.say("okafor", ["Now do Step 2 of your project: the tech check.",
		"Next time: resilience. Why do some people find new work fast, and others don’t?"])


# ── Chapter 3: Career resilience ──
func rosadev(T) -> void:
	await quest(T, "Ms. Okafor has a story about two oil workers", "okafor")
	await T.say("okafor", ["Two oil workers lost their jobs in 2016. Dev had done one job for 15 years and never took training.",
		"Rosa took safety and project courses, kept in touch with coworkers, and learned new software. She found work in 2 months. Dev took over a year."])
	await T.ask("okafor", {"text": "Why did Rosa find work so much faster?", "opts": [
		["She kept building her human capital and her network, so she had career security.", 1, "Yes. She built resilience before she needed it."],
		["She was luckier than Dev.", 0, "It wasn’t luck. She prepared."],
		["She had more job security.", 0, "Dev had job security: one role for years. Rosa had career security."]]},
		"q-rosa", "Why Rosa found work faster (career security)")
	await Kit.sort(T, {"title": "Job security or career security?", "kind": "security", "key": "q-security",
		"label": "Job security or career security",
		"intro": "[b]Job security[/b]: staying in one role. [b]Career security[/b]: being able to find new work quickly.",
		"bins": SECURITY_BINS, "items": items_of(SECURITY)})
	await Kit.sort(T, {"title": "Human capital", "kind": "capital", "key": "q-capital",
		"label": "The parts of human capital", "wide": true,
		"intro": "Human capital is the value of your [b]education[/b], [b]knowledge[/b], [b]skills[/b] and [b]experience[/b] together.",
		"bins": CAPITAL, "items": items_of(CAPITAL_ITEMS.slice(0, 4))})


func bo(T) -> void:
	story(T.S).boOut = 1
	T.refresh()
	await quest(T, "Greta’s coworker Bo wants to talk to you", "bo")
	await T.say("bo", ["Greta and I started at the warehouse the same year.",
		"She packed boxes. Me too. But I took a forklift course, then a computer course. I kept in touch with drivers and managers.",
		"Now they want me to help run the robots."])
	await T.ask("bo", {"text": "So why am I okay, and Greta is scared?", "opts": [
		["You built career security: courses, skills and a network. Greta has job security, but only for one job.", 1, "That’s it. And she can still start now."],
		["You’re just better at your job.", 0, "Greta is great at packing. That’s not the difference."],
		["The robots like you more.", 0, "Ha. No. It’s about what I added along the way."]]},
		"story-bo", "Greta and Bo: job security vs. career security")
	story(T.S).bo = 1
	T.toast("Added to your Bag: Future notes")
	T.save()


func floor3(T) -> void:
	await quest(T, "Help Greta at the warehouse again", "greta")
	await _floor_shift(T, "ch3", 3)


func rank(T) -> void:
	await quest(T, "Go home and rank the skills that would make you most resilient", "table")
	var c: Dictionary = CAREERS[ms(T.S).career]
	var m := ms(T.S)
	var items := []
	for x in SKILL_LIST:
		items.append({"id": x[0], "text": x[1]})
	m.rank = await Kit.order(T, {"id": "skills", "title": "Rank six transferable skills", "kind": "rankskills",
		"intro": "For a [b]%s[/b]: most important at the top. There’s no single right order." % c.name.to_lower(),
		"items": items, "top": "Most important for my career", "bottom": "Least important", "save": "Save my ranking"})
	m.network = await Kit.chips(T, {"id": "network", "title": "My network", "kind": "network",
		"intro": "Your network is the people who could help you learn about careers. Who is in yours already?",
		"groups": [{"k": "who", "label": "People I could ask (by role)", "min": 2, "max": 4, "opts": [
			{"k": "family", "label": "A family member"}, {"k": "coach", "label": "A coach"}, {"k": "teacher", "label": "A teacher"},
			{"k": "neighbour", "label": "A neighbour"}, {"k": "counsellor", "label": "A counsellor"}, {"k": "friendparent", "label": "A friend’s parent"},
			{"k": "boss", "label": "A boss or volunteer leader"}]}],
		"save": "Save my network"})
	T.toast("Added to your Bag: Resilience card")
	T.save()


func end3(T) -> void:
	await quest(T, "Show Ms. Okafor your resilience card", "okafor")
	await T.say("okafor", ["Now do Step 3 of your project: your human capital, your skills ranking, and your network.",
		"Next time: a plan with milestones and a backup. And Future Day is coming!"])


# ── Chapter 4: Goals with milestones ──
func amira(T) -> void:
	await quest(T, "Ms. Okafor has one more example: Amira’s plan", "okafor")
	await T.say("okafor", ["Amira wants to be a software developer. She wrote one big goal and smaller steps to get there: milestones.",
		"And a backup, in case her goal changes."])
	await Kit.sort(T, {"title": "Short-term or long-term?", "kind": "terms", "key": "q-terms",
		"label": "Short-term or long-term milestones",
		"intro": "[b]Short-term[/b]: soon, often this year. [b]Long-term[/b]: a big goal years away.",
		"bins": TERM_BINS, "items": items_of(TERMS.slice(0, 6))})
	await T.ask("okafor", PLAN_QS[0], "q-rigid", "Why not one job forever?")


func myplan(T) -> void:
	await quest(T, "Go home and build your plan", "table")
	var m := ms(T.S)
	var c: Dictionary = CAREERS[m.career]
	var backup_opts := []
	for k in CAREER_KEYS:
		if k != m.career:
			backup_opts.append({"k": k, "label": CAREERS[k].name, "icon": CAREERS[k].icon})
	m.plan = await Kit.chips(T, {"id": "plan", "title": "My plan: " + c.name, "kind": "planchips",
		"intro": "Long-term goal: [b]%s[/b]. Pick your short-term milestones, and a backup career." % c.name,
		"groups": [
			{"k": "m", "label": "Milestones (short-term steps)", "min": 2, "max": 4, "opts": [
				{"k": "course", "label": "A course this year"}, {"k": "club", "label": "Join a club or team"},
				{"k": "volunteer", "label": "Volunteer somewhere related"}, {"k": "talk", "label": "Talk to someone in this career"},
				{"k": "hs", "label": "Choose the right high school courses"}, {"k": "skill", "label": "Build my top skill"}]},
			{"k": "b", "label": "My backup career", "min": 1, "max": 1, "opts": backup_opts}],
		"save": "Save my plan"})
	m.change = await T.typed({"id": "change", "title": "If things change", "prompt": "What could make you change your plan? What would you do then?"})
	T.toast("Added to your Bag: My plan")
	T.save()


func day(T) -> void:
	var m := ms(T.S)
	m.scene = "day"
	T.refresh()
	await quest(T, "Future Day is starting at the Community Centre!", "okafor")
	await T.say("okafor", ["Welcome to Future Day! Grade 8s, share your advice. Grade 7s, ask anything.",
		"And Prairie Parcel’s workers came too."])
	if not (m.get("day") is Dictionary):
		m.day = {"got": 0, "asked": {}}
	var c: Dictionary = CAREERS[m.career]
	var qs := [
		["q-day-change", "kid1", {"text": "How could your career change in the future?", "opts": [
			["Economic cycles, technology and social change could all change it. Like: " + str(c.forces[1][0]).to_lower() + ".", 1, "Whoa. Okay."],
			["It won’t change. Careers stay the same.", 0, "The labour market keeps moving."],
			["Only the pay changes.", 0, "Tasks, tools and demand change too."]]}],
		["q-day-robots", "kid2", {"text": "Will robots take all the jobs?", "opts": [
			["No. They take some tasks and create new ones, so learning new skills matters.", 1, "Phew."],
			["Yes, by Friday.", 0, "That’s the headline. Is it true?"],
			["Only the hard jobs.", 0, "Robots take repeat tasks, not “hard” ones."]]}],
		["q-day-ready", "kid3", {"text": "How are you getting ready?", "opts": [
			["I’m building my human capital and my network, and I have milestones and a backup.", 1, "That’s a real plan."],
			["I picked one job, and I’ll stay there forever.", 0, "That’s job security. What about career security?"],
			["I’m waiting to see what happens.", 0, "Resilience is built before you need it."]]}],
		["q-day-greta", "greta", {"text": "I’ve done one job for fifteen years. Is it too late for me?", "opts": [
			["No. Your experience counts. Add one course and reach out to people, and you build career security now.", 1, "Okay. Okay! I can do that."],
			["Yes. It’s too late.", 0, "It’s never too late to add to human capital."],
			["Just hope the robots break.", 0, "Hope isn’t a plan."]]}]]
	for q in qs:
		var key := str(q[0])
		if (m.day.asked as Dictionary).has(key):
			continue
		var r: Dictionary = await T.ask(str(q[1]), q[2], key, "Future Day: " + str(q[2].text))
		m.day.asked[key] = 1
		if bool(r.first):
			m.day.got = int(m.day.got) + 1
		T.save()
	m.win = int(m.day.got) >= POINTS_TO_WIN
	T.save()
	await T.say("okafor", "The Grade 7s are convinced. Great advice!" if bool(m.win) else "Good try! A few Grade 7s are still unsure. You can replay this chapter from the Menu.")
	await T.say("chip", ["Hi. Chip Tanner, the News. I wrote the robot headline.",
		"Scary sells papers. But I listened today. I’m running a correction: “ROBOTS CHANGE SOME TASKS. WORKERS ADAPT.”"])
	await T.say("greta", ["And I signed up for robot-tech training. Bo is helping me.",
		"Fifteen years of knowing that warehouse? Turns out that’s worth a lot."])
	story(T.S).day = 1
	T.save()
	await Kit.hero(T, {"who": "bo", "lines": ["Prairie Parcel made a training path: a computer course, then robot tech. For anyone on the floor.",
		"Our boss wanted to name it. We picked the " + T.player_name() + " Path."],
		"medal": "Future-Proof medal", "icon": "🛡️", "kicker": "Future Day", "title": "The " + T.player_name() + " Path",
		"reply": ["Thanks! Keep learning, everyone. That’s the whole secret."]})
	story(T.S).hero = 1
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your plan to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	await finish(T, bool(m.get("win", false)))
	await T.say("okafor", [("Future-proof AND convincing. Big play!" if bool(m.get("win", false)) else "A path named after you! And next time, convince every Grade 7."),
		"Your My Plan wall has a new page.",
		"Now do Step 4 of your project: your plan with milestones and a backup.",
		"Show your teacher your report: Menu, then Report for my teacher."])


func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	var c: Dictionary = CAREERS.get(str(m.get("career", "")), {})
	var p: Dictionary = m.get("plan", {}) if m.get("plan") is Dictionary else {}
	var backup: String = "to be decided"
	var b = p.get("b", [])
	if b is Array and b.size() > 0 and CAREERS.has(str(b[0])):
		backup = CAREERS[str(b[0])].name
	return ["Future-Proof Me", "Goal: %s. Backup: %s. I’m building career security." % [str(c.get("name", "to be decided")), backup]]


# ── Idle talk (v1's lines) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var s := story(S)
	var done: bool = ms(S).get("finished", false)
	match pid:
		"okafor": return "Keep learning. That’s the whole secret." if done else "Your next goal is on the gold line at the top."
		"greta": return "Robot tech training starts Monday. I bought a new notebook!" if s.has("hero") else ("Career security. I’m going to look into a course." if s.has("bo") else ("So the robots get the boxes. And I get... we’ll see." if s.has("floor") else "Fifteen years. Same job. I don’t know anything else."))
		"bo": return "Six people signed up for the training path. Six!" if s.has("hero") else "Forklift course, computer course, and lots of coffee with the drivers. That’s my secret."
		"chip": return "Corrections sell papers too. Who knew?" if s.has("hero") else "ROBOTS! Read all about it! Facts sold separately."
		"grandpa": return "In my day, we said “learn a trade.” Now it’s “keep learning.” Both are right."
		"librarian": return "Courses, books and free computers. Career security starts here."
		"worker": return "The bricklaying robot can’t read a plan. Still me."
		"dev": return "Robot technician! Pays more than packing."
		"avery": return "Drone pilot sounds cool. Is that a career?"
		"kid1": return "I want to be an app developer. With a backup!"
		"kid2": return "Robots take tasks, not jobs. I’ll remember."
		"kid3": return "Milestones are like levels in a game!"
	return null


func use(thing: String, T) -> void:
	match thing:
		"table":
			await T.say("", "The kitchen table. Good for planning a future.")
		_:
			await super.use(thing, T)


# ── Between lessons (v1's HELPS, GOSSIP and mail) ──
func helps() -> Array:
	return [
		{"id": "lm8-force", "who": "avery", "after": 0, "pay": 600, "label": "Which force?", "ask": "I’m studying for a test. Which force is each one?"},
		{"id": "lm8-entry", "who": "grandpa", "after": 0, "pay": 600, "label": "New, shrinking or strong?", "ask": "Which jobs are new these days? I can’t keep up."},
		{"id": "lm8-tasks", "who": "worker", "after": 1, "pay": 800, "label": "Robot or person?", "ask": "They’re testing robots on my building site. Which tasks could they do?"},
		{"id": "lm8-robots", "who": "jas", "after": 1, "pay": 500, "label": "Technology and jobs", "ask": "I keep reading scary things about robots. Can I ask you something?"},
		{"id": "lm8-security", "who": "rosa", "after": 2, "pay": 800, "label": "Job or career security?", "ask": "My friends are arguing about security at work. Can you sort what they said?"},
		{"id": "lm8-capital", "who": "librarian", "after": 2, "pay": 800, "label": "Human capital", "ask": "I’m making a poster about human capital. Can you sort these?"},
		{"id": "lm8-terms", "who": "dev", "after": 3, "pay": 600, "label": "Short- or long-term milestones", "ask": "I’m making a plan. Which of these are short-term?"},
		{"id": "lm8-plan", "who": "sam", "after": 3, "pay": 500, "label": "Plans that bend", "ask": "Can I ask you about career plans?"},
		{"id": "lm8-floor", "who": "greta", "after": 1, "pay": FLOOR_PAY, "label": "An extra warehouse shift", "game": true, "ask": "New tasks came in. Can you help me sort them, robot or person?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"lm8-force":
			var g: String = await Kit.sort(T, {"title": "Help Avery: which force?", "kind": "help-sort", "leave": true, "wide": true,
				"intro": "Economic cycles, technology, or social change?", "bins": FORCES, "items": items_of(force_task(seed))})
			if g != "":
				await T.say("avery", "Booms and busts, gadgets, and people. Got it!")
			return g
		"lm8-entry":
			var g: String = await Kit.sort(T, {"title": "Help Grandpa: new, shrinking, or strong?", "kind": "help-sort", "leave": true, "wide": true,
				"intro": "[b]New[/b]: didn’t really exist 25 years ago. [b]Shrinking[/b]: fewer of these jobs each year. [b]Still going strong[/b]: needed then and now.",
				"bins": AGES, "items": items_of(entry_task(seed))})
			if g != "":
				await T.say("grandpa", "Drone pilot! In my day, the only drone was my uncle at dinner.")
			return g
		"lm8-tasks":
			var g: String = await Kit.sort(T, {"title": "Help Mo: robot or person?", "kind": "help-sort", "leave": true,
				"intro": "Which tasks follow the same steps every time (a robot could do them), and which need a person?",
				"bins": [{"id": "robot", "label": "Robot", "icon": "🤖"}, {"id": "human", "label": "Person", "icon": "🧑"}],
				"items": _tasks_items(tasks_task(seed))})
			if g != "":
				await T.say("worker", "So the robot lifts, and I fix and decide. I can live with that.")
			return g
		"lm8-robots":
			return str((await T.ask("jas", ROBOT_QS[seed % ROBOT_QS.size()], "help-robots", "Help: technology and jobs")).tier)
		"lm8-security":
			var g: String = await Kit.sort(T, {"title": "Help Rosa: job or career security?", "kind": "help-sort", "leave": true,
				"intro": "[b]Job security[/b]: staying in one role. [b]Career security[/b]: being able to find new work quickly.",
				"bins": SECURITY_BINS, "items": items_of(security_task(seed))})
			if g != "":
				await T.say("rosa", "I’m sending this to the group chat.")
			return g
		"lm8-capital":
			var g: String = await Kit.sort(T, {"title": "Help Mx. Lin: which part of human capital?", "kind": "help-sort", "leave": true, "wide": true,
				"intro": "Human capital is the value of your education, knowledge, skills and experience together.",
				"bins": CAPITAL, "items": items_of(capital_task(seed))})
			if g != "":
				await T.say("librarian", "Perfect. Four parts, one poster.")
			return g
		"lm8-terms":
			var g: String = await Kit.sort(T, {"title": "Help Dev: short-term or long-term?", "kind": "help-sort", "leave": true,
				"intro": "Short-term: soon, often this year. Long-term: a big goal years away.",
				"bins": TERM_BINS, "items": items_of(term_task(seed))})
			if g != "":
				await T.say("dev", "Short steps to a long goal. Like stairs. Nice.")
			return g
		"lm8-plan":
			return str((await T.ask("sam", PLAN_QS[seed % PLAN_QS.size()], "help-plan", "Help: plans that bend")).tier)
		"lm8-floor":
			var model = load("res://games/futureproof/sorter.gd").new()
			var t: String = await play_floor(T, model, 3, "greta", {"title": "Robot or human? An extra shift",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


static func _tasks_items(t: Array) -> Array:
	var out := []
	for i in t.size():
		var x = t[i]
		var txt := str(x[0]) if x is Array else str(x.get("t", ""))
		var bin := str(x[1]) if x is Array else str(x.get("bin", ""))
		out.append({"id": "i%d" % i, "text": txt, "bin": bin,
			"why": "The same steps every time: robots are good at that." if bin == "robot" else "It needs judgment, care, or fixing something new."})
	return out


func gossip() -> Array:
	return [
		{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["In 2015, half my street lost work when oil prices fell.", "The ones who found new work fast had learned new things along the way."]},
		{"id": "g-lin-0", "who": "librarian", "after": -1, "lines": ["Have you seen today’s News? “ROBOTS TAKE ALL JOBS BY FRIDAY.”", "I checked. It’s Wednesday. We’ll see."]},
		{"id": "g-mo-0", "who": "worker", "after": -1, "lines": ["There’s a robot on our site that lays bricks.", "It can’t read a plan or fix a mistake. That’s still me."]},
		{"id": "g-greta-1", "who": "greta", "after": 0, "lines": ["Fifteen years I’ve worked here. Same job, every day.", "If the robots take it, I don’t know what else I can do."]},
		{"id": "g-chip-1", "who": "chip", "after": 0, "lines": ["Big story, kid! ROBOTS! Everyone is reading it!", "Facts? Facts are... a later story."]},
		{"id": "g-dev-2", "who": "dev", "after": 1, "lines": ["The warehouse is hiring a robot technician.", "They fix and program the robots. It pays more than packing!"]},
		{"id": "g-bo-2", "who": "bo", "after": 1, "lines": ["I took a forklift course and a computer course last year.", "Now they want me to help run the robots. Funny, right?"]},
		{"id": "g-okafor-3", "who": "okafor", "after": 2, "lines": ["Three warehouse workers came in this week.", "The ones with a network found leads in a day. Who you know matters."]},
		{"id": "g-mayor-3", "who": "mayor", "after": 2, "lines": ["People are scared about the robots. I get letters every day.", "Fear is easy to print. A plan is harder."]},
		{"id": "g-greta-4", "who": "greta", "after": 3, "lines": ["I start robot-tech training next month. Me! Programming robots!", "Fifteen years of knowing this warehouse counts for a lot."]},
		{"id": "g-chip-4", "who": "chip", "after": 3, "lines": ["The correction ran on page one: “ROBOTS CHANGE SOME TASKS. WORKERS ADAPT.”", "It got more readers than the scary one. Who knew?"]},
		{"id": "g-dev-4", "who": "dev", "after": 3, "lines": ["The {name} Path is on the warehouse wall now. Course, then robot tech.", "Six people signed up the first day."]}]


static func _mail_kind(seed: int, last: int) -> String:
	var k := ["force"]
	if last >= 1:
		k.append("tasks")
	if last >= 2:
		k.append("capital")
	if last >= 3:
		k.append("terms")
	var r := _rng(seed * 7 + 3)
	return str(k[int(_r(r) * k.size())])


func mail(T, ch: int, seed: int) -> String:
	var k := _mail_kind(seed, ch)
	match k:
		"force":
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor", "leave": true, "wide": true,
				"intro": "A letter from Ms. Okafor: “Which force is it?”", "bins": FORCES, "items": items_of(force_task(seed))})
		"tasks":
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor", "leave": true,
				"intro": "A letter from Ms. Okafor: “Robot or person?”",
				"bins": [{"id": "robot", "label": "Robot", "icon": "🤖"}, {"id": "human", "label": "Person", "icon": "🧑"}],
				"items": _tasks_items(tasks_task(seed))})
		"capital":
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor", "leave": true, "wide": true,
				"intro": "A letter from Ms. Okafor: “Which part of human capital?”", "bins": CAPITAL, "items": items_of(capital_task(seed))})
	return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor", "leave": true,
		"intro": "A letter from Ms. Okafor: “Short-term or long-term?”", "bins": TERM_BINS, "items": items_of(term_task(seed))})


# ── The Bag and the report ──
func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var li := []
	if s.has("greta1"):
		li.append("Greta, at the News stand: “ROBOTS TAKE ALL JOBS BY FRIDAY.” She has packed boxes at Prairie Parcel for 15 years.")
	if s.has("floor"):
		li.append("The warehouse floor: robots took the repeat tasks (moving, scanning, wrapping). Fixing robots, training people and solving problems still need a person. Someone has to program them.")
	if s.has("bo"):
		li.append("Greta and Bo: same start. Bo took courses and kept in touch with people: career security. Greta has job security, for one job.")
	if s.has("day"):
		li.append("Future Day: the reporter is running a correction. Greta signed up for robot-tech training.")
	if s.has("hero"):
		li.append("The %s Path: a course, then robot tech, for anyone on the warehouse floor." % nm)
	return li


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var m := ms(S)
	var s := story(S)
	var it := []
	var rich := func(text: String) -> Callable: return func(body): body.add_child(T.ui.label(text))
	if str(m.get("career", "")) != "":
		var c: Dictionary = CAREERS[m.career]
		it.append({"name": "Career card: " + c.name, "about": "Forces and tech check", "view": rich.call(_career_text(c))})
	if not (m.get("rank", []) as Array).is_empty() or not (m.get("network", {}) as Dictionary).is_empty():
		it.append({"name": "Resilience card", "about": "Skills and network", "view": rich.call(_resilience_text(m))})
	if not (m.get("plan", {}) as Dictionary).is_empty():
		it.append({"name": "My plan", "about": "Milestones and a backup", "view": rich.call(_plan_text(m, S))})
	if s.has("greta1"):
		it.append({"name": "Future notes", "about": "Robots at the warehouse", "view": rich.call("\n\n".join(_notes(S, T.player_name()))), "wide": true})
	if s.has("hero"):
		it.append({"name": "Future-Proof medal", "about": "The " + T.player_name() + " Path", "view": rich.call("Future-Proof: for trading a scary headline for a real plan.")})
	return it


static func _career_text(c: Dictionary) -> String:
	var lines := [c.icon + " " + c.name, "", "How three forces could change it"]
	for f in c.forces:
		var ff: Dictionary = {}
		for x in FORCES:
			if x.id == f[1]:
				ff = x
		lines.append("%s %s: %s" % [str(ff.get("icon", "")), str(ff.get("label", "")), str(f[0])])
	lines.append("")
	lines.append("Tech check · Tasks that might shrink: " + "; ".join(PackedStringArray(c.shrink)))
	lines.append("Tech check · Tasks that might grow: " + "; ".join(PackedStringArray(c.grow)))
	return "\n".join(lines)


static func _skill_word(k: String) -> String:
	for x in SKILL_LIST:
		if x[0] == k:
			return str(x[1])
	return k


func _resilience_text(m: Dictionary) -> String:
	var sk: Array = m.get("rank", [])
	var nw: Array = (m.get("network", {}) as Dictionary).get("who", [])
	var top := []
	for k in sk:
		top.append(_skill_word(str(k)))
	return "My top skills: %s\nMy network: %s" % [" → ".join(PackedStringArray(top)), ", ".join(PackedStringArray(nw.map(func(x): return str(x))))]


func _plan_text(m: Dictionary, S: Dictionary) -> String:
	var c: Dictionary = CAREERS.get(str(m.get("career", "")), {})
	var p: Dictionary = m.get("plan", {}) if m.get("plan") is Dictionary else {}
	var b: Array = p.get("b", [])
	var backup: String = CAREERS[str(b[0])].name if b.size() > 0 and CAREERS.has(str(b[0])) else "—"
	var lines := ["Long-term goal: " + str(c.get("name", "—")), "Milestones: " + ", ".join(PackedStringArray((p.get("m", []) as Array).map(func(x): return str(x)))), "Backup: " + backup]
	var ch = S.typed.get("change", null)
	if ch is Dictionary and str(ch.get("text", "")) != "":
		lines.append("If things change: " + str(ch.text))
	return "\n".join(lines)


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	var head := [["Career", CAREERS[m.career].name if str(m.get("career", "")) != "" else "not picked yet"]]
	if bool(m.get("finished", false)) and m.get("day") is Dictionary:
		head.append(["Future Day", "%d of 4 (%s)" % [int(m.day.got), "the Grade 7s were convinced" if bool(m.get("win", false)) else "goal not reached"]])
	var out := [{"title": "Future-Proof", "rows": head}]
	var fl := []
	for k in m.floors:
		var x: Dictionary = m.floors[k]
		fl.append([{"ch2": "Chapter 2", "ch3": "Chapter 3"}.get(k, k), str(int(x.score)), str(Kit.TIER_WORD.get(str(x.tier), str(x.tier)))])
	if fl.size():
		out.append({"title": "Warehouse shifts", "rows": fl})
	var wrote := []
	for k in ["adapt", "newskill", "change"]:
		var v = S.typed.get(k, null)
		if v is Dictionary and str(v.get("text", "")) != "":
			wrote.append([str(v.get("prompt", k)), str(v.text)])
	if not (m.get("rank", []) as Array).is_empty():
		var top := []
		for k in m.get("rank", []):
			top.append(_skill_word(str(k)))
		wrote.append(["My skills ranking", " → ".join(PackedStringArray(top))])
	if wrote.size():
		out.append({"title": "In your own words", "rows": wrote})
	out.append({"title": "Robots at the warehouse", "text": (
		"Solved: the headline was corrected, Greta started training, and the warehouse’s training path was named after them." if s.has("hero") else
		("Found the difference between Greta and Bo." if s.has("bo") else ("Collecting clues." if s.has("greta1") else "Not started.")))})
	return out


func summary(S: Dictionary) -> Dictionary:
	var m := ms(S)
	var out: Dictionary = super.summary(S)
	out.merge({"career": str(m.get("career", "")), "future_day": int((m.get("day", {}) as Dictionary).get("got", 0)) if m.get("day") is Dictionary else 0, "win": bool(m.get("win", false))}, true)
	return out
