# CEFL Town v2 mission: Grade 8 Experiences and Employment — "Open Doors" (v1 8-experiences.js).
# LO 8-EX. Guide: Mr. Osei. Four chapters; side story "The Career Corner posters".
# The Mindset Flip is a live floor (games/opendoors/flip.gd); it never changes the goal.
extends "res://games/cefl_town/mission.gd"

const GameKit = preload("res://games/cefl_town/panelgames/g8lab.gd")

# ── MODEL START — no DOM. Percentages as numbers; money in cents. ──
const DATA := [
	{"k": "elec", "career": "Electrical apprentices", "group": "women", "pct": 4.8, "src": "Statistics Canada 2018 data, reported by CLAC", "icon": "⚡"},
	{"k": "eng", "career": "Newly licensed engineers", "group": "women", "pct": 17.4, "src": "Engineers Canada, 2018", "icon": "🏗️"},
	{"k": "nurse", "career": "Regulated nurses", "group": "men", "pct": 9, "src": "Canadian Nurses Association, 2019", "icon": "🩺"},
	{"k": "appr", "career": "All apprentice registrations", "group": "women", "pct": 13.6, "src": "Statistics Canada 2018 data, reported by CLAC", "icon": "🔧"}]
const POP := 50
const ENG_GOAL := 30
const ENG_2018 := 17.4
const SURVEY := {"n": 10, "elecMan": 9, "nurseWoman": 8, "engMan": 9}
const KAI := {"blank": 800, "print": 400, "price": 2000}
const MINDSETS := [
	["I’m bad at time management.", "I’m not good at time management yet.", ["Time management isn’t for people like me.", "I’ll never be organized."]],
	["I’m not a team player.", "I can learn to work well on a team.", ["Teams are just not my thing.", "Other people should do the teamwork."]],
	["I can’t solve hard problems.", "Hard problems take practice. I’m getting better.", ["Some people are just smart.", "I’ll avoid hard problems."]],
	["I’m terrible with technology.", "I can learn new tech one step at a time.", ["Tech is for younger kids.", "I was born bad at computers."]],
	["I’m too shy to communicate.", "Speaking up gets easier every time I try.", ["Shy people can’t talk to others.", "I’ll let others talk for me."]],
	["Critical thinking is for geniuses.", "I can practise asking good questions.", ["I just believe what I’m told.", "Thinking hard is too tiring."]],
	["I always mess up group projects.", "I can try a new role next time.", ["Group work hates me.", "I’ll do it all myself."]],
	["I’ll never be good at math.", "Math gets better with practice.", ["Math is a talent you’re born with.", "Math isn’t important anyway."]]]
const SKILLS := [["comm", "Communication", "💬"], ["collab", "Collaboration", "🤝"], ["solve", "Problem solving", "🧩"], ["think", "Critical thinking", "🔍"], ["tech", "Technology use", "💻"], ["time", "Time management", "⏰"]]
const POINTS_TO_WIN := 3
const FLIP_PAY := 800

const FOCUS := {
	"elec": {"career": "Electrician", "group": "girls and women", "model": "priya", "icon": "⚡"},
	"eng": {"career": "Engineer", "group": "girls and women", "model": "cardinal", "icon": "🏗️"},
	"nurse": {"career": "Nurse", "group": "boys and men", "model": "malik", "icon": "🩺"}}

const STORIES := {
	"priya": {"name": "Priya", "lines": [["How did you get into this?", "I fixed every toaster in my house. A woman electrician visited my school, and I thought: wait, I could do that."], ["What made it hard?", "Being the only girl in my CTS class. Some people said I’d quit."], ["What helped?", "My instructor, and Joe. He treats every apprentice the same. And a group of women in the trades I met online."]], "card": "Priya, apprentice electrician: saw a woman electrician at school; it was hard being the only girl; a mentor and a network helped."},
	"malik": {"name": "Nurse Malik", "lines": [["How did you get into this?", "My grandma was sick, and a male nurse took care of her. I’d never seen one before."], ["What made it hard?", "People called me “doctor” all the time. Or asked when I’d become one."], ["What helped?", "Other men in nursing. There are more of us every year. And patients who were glad I was there."]], "card": "Nurse Malik: met a male nurse who cared for his grandma; people assumed he was a doctor; other men in nursing helped."},
	"cardinal": {"name": "Ms. Cardinal", "lines": [["How did you get into this?", "I loved building bridges out of sticks by the creek near my home. My aunt showed me engineering was a job."], ["What made it hard?", "There were very few Indigenous women in my program. I felt like I had to prove I belonged."], ["What helped?", "A mentor program for Indigenous students, and knowing my community was proud of me."]], "card": "Ms. Cardinal, engineer: built stick bridges as a kid; felt she had to prove she belonged; a mentor program helped."}}

const REP_QS := [
	{"id": "just", "label": "Jobs “for boys” or “for girls”", "text": "My little cousin says some jobs are just for boys and some are just for girls. What should I tell her?", "opts": [
		["Anyone can do them. Big gaps come from things like role models and welcome, not from who can do the job.", 1, "I’ll tell her about the woman electrician who visited the school."], ["She’s right. Some jobs just fit boys or girls.", 0, "The data shows gaps, not who CAN do the job."], ["It doesn’t matter what she thinks.", 0, "It matters a lot. Pictures in our heads shape what we try."]]},
	{"id": "community", "label": "Why open careers matter to everyone", "text": "Why does it matter to a whole town that careers are open to everyone?", "opts": [
		["More people can fill shortages, and teams with different people often solve problems better.", 1, "Good point. Everyone benefits."], ["It only matters to the workers.", 0, "Patients, customers and whole towns are affected."], ["It doesn’t matter.", 0, "When people are kept out, the community loses their skills."]]},
	{"id": "rolemodel", "label": "What a role model does", "text": "Why do role models matter for career choices?", "opts": [
		["Seeing someone like you in a career shows it’s possible, so you’re more likely to try it.", 1, "Like Lena and the woman electrician."], ["They don’t. Everyone already knows what they can do.", 0, "Many people never picture themselves in a career until they see someone like them."], ["Role models tell you which career to pick.", 0, "They show what’s possible. You still choose."]]}]

const BOSS_QS := [
	{"id": "norisk", "label": "Being your own boss", "text": "Being your own boss means no risk and no rules, right?", "opts": [
		["No. You take the risk of losing money, and you still follow rules and keep customers happy.", 1, "True. Kai learned that with his shirts."], ["Right. That’s the best part.", 0, "If shirts don’t sell, the owner loses the money."], ["Only the rules part is true.", 0, "There’s risk AND rules."]]},
	{"id": "start", "label": "Testing demand", "text": "Why might a new business start small, like 15 shirts instead of 50?", "opts": [
		["To test if people want it, with less money at risk.", 1, "Smart risk management."], ["Because big orders are illegal.", 0, "They’re not. They’re just riskier."], ["It doesn’t matter how many.", 0, "Unsold stock is lost money."]]},
	{"id": "skills", "label": "Skills entrepreneurs need", "text": "Which skills does a teen running a small business need?", "opts": [
		["Risk management, time management, and decision making.", 1, "Yes. All three."], ["Only good drawing skills.", 0, "Design helps, but running a business takes more."], ["None. Businesses run themselves.", 0, "They definitely don’t."]]}]
# ── MODEL END ──


static func pct(part: int, whole: int) -> float:
	return roundf(float(part) / float(whole) * 1000.0) / 10.0


static func kai_cost() -> int:
	return int(KAI.blank) + int(KAI.print)


static func kai_profit_each() -> int:
	return int(KAI.price) - kai_cost()


static func kai_result(bought: int, sold: int) -> int:
	return sold * int(KAI.price) - bought * kai_cost()


static func _pct(c: int) -> String:
	var v := float(c) / 100.0
	return (str(int(v)) if is_equal_approx(v, round(v)) else str(v)) + "%"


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


static func survey_task(seed: int) -> Dictionary:
	var r := _rng(seed * 13 + 1)
	_r(r)
	var n: int = [10, 20, 25, 40][int(_r(r) * 4)]
	var part := 1 + int(_r(r) * (n - 1))
	return {"n": n, "part": part, "pct": pct(part, n)}


static func gap_task(seed: int) -> Dictionary:
	var r := _rng(seed * 17 + 3)
	_r(r)
	var d: Dictionary = DATA[int(_r(r) * 3)]
	return {"d": d, "gap": roundf((POP - float(d.pct)) * 10.0) / 10.0}


static func shirt_task(seed: int) -> Dictionary:
	var r := _rng(seed * 19 + 5)
	_r(r)
	var blank := (5 + int(_r(r) * 6)) * 100
	var print := (2 + int(_r(r) * 4)) * 100
	var price := blank + print + (4 + int(_r(r) * 9)) * 100
	var bought: int = [20, 30, 40, 50][int(_r(r) * 4)]
	var sold := int(bought * (0.4 + _r(r) * 0.6))
	return {"blank": blank, "print": print, "price": price, "bought": bought, "sold": sold, "each": price - blank - print, "result": sold * price - bought * (blank + print)}


static func mindset_task(seed: int) -> Array:
	var r := _rng(seed * 23 + 7)
	_r(r)
	var fx := _pickN(r, MINDSETS, 2)
	var gr := _pickN(r, MINDSETS.filter(func(m): return not fx.has(m)), 2)
	var out := []
	for m in fx:
		out.append([str(m[0]), "fixed"])
	for m in gr:
		out.append([str(m[1]), "growth"])
	return _pickN(r, out, 4)


static func _mail_kind(seed: int, last: int) -> String:
	var k := ["gap"]
	if last >= 1:
		k.append("survey")
		k.append("rep")
	if last >= 2:
		k.append("mindset")
	if last >= 3:
		k.append("shirt")
	var r := _rng(seed * 7 + 3)
	return str(k[int(_r(r) * k.size())])


# ── Mindset Flip (quickPick model, ported 1:1) ──
static func _flip_make(r: Callable, _real: bool) -> Dictionary:
	var m: Array = MINDSETS[int(r.call() * MINDSETS.size())]
	var opts := [str(m[1]), str(m[2][0]), str(m[2][1])]
	for i in range(opts.size() - 1, 0, -1):
		var j := int(r.call() * (i + 1))
		var t = opts[i]
		opts[i] = opts[j]
		opts[j] = t
	return {"q": "“" + str(m[0]) + "”", "icon": "🔁", "opts": opts, "ans": opts.find(str(m[1])), "why": "A growth thought says the skill can grow with practice."}


# ── The mission ──
func _init() -> void:
	id = "8-experiences"
	title = "Open Doors: Who Gets to Picture It?"
	unit_label = "CEFL Grade 8 · Experiences and Employment · Project: Open Doors"
	i_can = "I can use data to describe representation in careers, explain how role models shape choices, and build a skill with a growth mindset."
	blurb = "The Community Centre wants kids to see careers they never pictured for themselves. Pick a career where a group is under-represented, gather real stories, build a skill with a growth mindset, and launch a campaign for the Grade 6 class. This is a model. Data: Statistics Canada 2018 (via CLAC), Engineers Canada 2018, Canadian Nurses Association 2019. Newer data may differ. The people are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "osei"
	guide_place = "the Community Centre"


func chapters() -> Array:
	return [
		{"name": "Who is in the job?", "step": "Step 1", "moment": "Moment 1: representation"},
		{"name": "Seeing yourself", "step": "Step 2", "moment": "Moment 2: seeing yourself in a career"},
		{"name": "Growth mindset", "step": "Step 3", "moment": "Moment 3: growth mindset and skills"},
		{"name": "Plan the campaign", "step": "Step 4", "moment": "Moment 4: skills for entrepreneurs"}]


func init_state(m: Dictionary) -> void:
	m.merge({"focus": "", "flips": {}, "cards": {}, "launch": null, "scene": "", "skill": {}, "message": {}, "storyPhase": false})


var _patched := false

func maps() -> Dictionary:
	var m: Dictionary = super.maps()
	if not _patched:
		_patched = true
		for p in m.home.props:
			if p.k == "desk":
				p.id = "table"
				p.label = "Kitchen table"
		m.community.props.append({"k": "board", "x": 1, "y": 5, "id": "corner", "label": "The Career Corner", "solid": false})
	return m


const OSEI_LOOK := {"skin": 4, "hair": "#231a14", "hair_style": 0, "shirt": "#4caf7a", "pants": "#2f3a5c"}
const PATEL_LOOK := {"skin": 2, "hair": "#5a3a22", "hair_style": 1, "shirt": "#8a63c8", "pants": "#3b3f5c"}
const MIA_LOOK := {"skin": 2, "hair": "#231a14", "hair_style": 1, "shirt": "#e8c23a", "pants": "#3d4a6b"}
const PRIYA_LOOK := {"skin": 3, "hair": "#231a14", "hair_style": 2, "shirt": "#e8892a", "pants": "#2f2f38"}
const MALIK_LOOK := {"skin": 3, "hair": "#231a14", "hair_style": 0, "shirt": "#2e9a9a", "pants": "#2e7d7d"}
const CARDINAL_LOOK := {"skin": 3, "hair": "#231a14", "hair_style": 3, "shirt": "#3f8fd2", "pants": "#2f3a5c"}
const KID1_LOOK := {"skin": 3, "hair": "#231a14", "hair_style": 0, "shirt": "#e2574c", "pants": "#3d4a6b"}
const KID2_LOOK := {"skin": 1, "hair": "#c0622c", "hair_style": 1, "shirt": "#2e9a9a", "pants": "#3d4a6b"}

func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.osei = {"name": "Mr. Osei", "role": "Community Centre", "map": "community", "x": 4, "y": 3, "dir": "down", "look": OSEI_LOOK}
	out.patel = {"name": "Ms. Patel", "role": "Grade 6 teacher", "map": "school", "x": 4, "y": 3, "dir": "down", "look": PATEL_LOOK}
	out.mia = {"name": "Mia", "role": "Grade 6", "map": "schoolgrounds", "x": 53, "y": 19, "dir": "down", "look": MIA_LOOK}
	out.priya = {"name": "Priya", "role": "Apprentice electrician", "map": "electric", "x": 4, "y": 3, "dir": "down", "look": PRIYA_LOOK}
	out.malik = {"name": "Nurse Malik", "role": "Nurse", "map": "hospital", "x": 2, "y": 4, "dir": "right", "look": MALIK_LOOK}
	out.cardinal = {"name": "Ms. Cardinal", "role": "Engineer", "map": "townhall", "x": 6, "y": 4, "dir": "left", "look": CARDINAL_LOOK}
	out.kid1 = {"name": "Omar", "role": "Grade 6", "map": "community", "x": 1, "y": 3, "dir": "down", "look": KID1_LOOK}
	out.kid2 = {"name": "Zoe", "role": "Grade 6", "map": "community", "x": 3, "y": 3, "dir": "down", "look": KID2_LOOK}
	return out


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "launch":
		match pid:
			"kid1": return {"map": "community", "x": 1, "y": 3, "dir": "down"}
			"mia": return {"map": "community", "x": 2, "y": 3, "dir": "down"}
			"kid2": return {"map": "community", "x": 3, "y": 3, "dir": "down"}
			"osei": return {"map": "community", "x": 4, "y": 3, "dir": "down"}
			"patel": return {"map": "community", "x": 5, "y": 3, "dir": "down"}
			"priya": return {"map": "community", "x": 7, "y": 3, "dir": "down"}
	match pid:
		"osei":
			return {"map": "community", "x": 4, "y": 3, "dir": "down"}
		"patel":
			return {"map": "school", "x": 4, "y": 3, "dir": "down"}
		"mia":
			if not s.has("miaOut"):
				return null
			return {"map": "schoolgrounds", "x": 53, "y": 19, "dir": "down"}
		"priya":
			return {"map": "electric", "x": 4, "y": 3, "dir": "down"}
		"malik":
			return {"map": "hospital", "x": 2, "y": 4, "dir": "right"}
		"cardinal":
			return {"map": "townhall", "x": 6, "y": 4, "dir": "left"}
		"kid1":
			return null
		"kid2":
			return null
	return super.where(pid, S)


func nav_states() -> Array:
	return [
		{"ms": {"scene": "", "story": {}}},
		{"ms": {"scene": "", "story": {"miaOut": 1}}},
		{"ms": {"scene": "launch", "story": {"miaOut": 1}, "focus": "elec"}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "Campaign", "value": str(FOCUS[m.focus].career) if str(m.get("focus", "")) != "" else "—"},
		{"label": "Stories", "value": "%d / 3" % (m.cards as Dictionary).size()}]
	if m.get("launch") is Dictionary:
		out.append({"label": "Grade 6", "value": "%d / 4" % int(m.launch.got)})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "focus", "hunch", "end1", "gate:1",
		"chapter:1", "lena", "survey", "stories", "end2", "gate:2",
		"chapter:2", "ben", "flip1", "plan", "posters", "end3", "gate:3",
		"chapter:3", "kai", "campaign", "launch", "finale"]


func _data_table(T, body: Control) -> void:
	body.add_child(T.ui.label("The data (dated)", "Strong"))
	for d in DATA:
		body.add_child(T.ui.label("%s %s: %s%% %s. %s." % [str(d.icon), str(d.career), str(d.pct), str(d.group), str(d.src)], "Muted"))
	body.add_child(T.ui.label("Women and men are each about half of Canada’s population. These figures are several years old; newer data may differ.", "Muted"))


func _flip_cfg(help: bool, seed: int, out: Dictionary) -> Dictionary:
	var tt: Dictionary
	if help:
		tt = Kit.payTiers(FLIP_PAY)
	else:
		tt = {"great": "Every thought flipped. A growth mindset is a skill too.", "ok": "Nice flipping.", "poor": "Fixed thoughts are sneaky. They sound true."}
	return {"id": "flip", "name": "Mindset Flip", "title": "Mindset Flip" + (": an extra round" if help else ""),
		"score_word": "Flipped", "think": 2600, "th": [[12, 5], [12, 5]],
		"how": "[b]Mindset Flip.[/b] A fixed thought pops up. Tap the [b]growth[/b] thought that flips it.\n\nA wrong pick costs a point.",
		"make": func(rr, re): return _flip_make(rr, re), "seed": seed, "seconds": 60, "leave": help,
		"skip_note": "Skipping is okay.", "tier_text": tt, "out": out}


func _flip_round(T, key: String, n: int) -> void:
	var m := ms(T.S)
	if not m.flips.has(key):
		var model = load("res://games/opendoors/flip.gd").new()
		var t: String = await play_floor(T, model, 1, "osei", {"title": "Mindset Flip: the Career Corner",
			"stakes": "It never changes your campaign. Skipping is okay."})
		var sc := int(last_floor.get("good", 0)) if t != "skip" else 0
		m.flips[key] = {"tier": t, "score": sc, "grade": GAME_TIER.get(t, "")}
		T.log_line("Mindset Flip (Chapter 3): %s, %d flipped." % [Kit.TIER_WORD.get(t, t), sc])
		T.save()
	var t: String = m.flips[key].tier
	await T.say("osei", "Yet. The most powerful word in a career." if t == "great" else
		("Good flipping!" if t == "ok" else ("Another time!" if t == "skip" else "Fixed thoughts sound true. That’s why we practise flipping them.")))


func _interview(T, who: String) -> void:
	var st: Dictionary = STORIES[who]
	for l in st.lines:
		await T.say("you", str(l[0]))
		await T.say(who, str(l[1]))
	var m := ms(T.S)
	m.cards[who] = str(st.card)
	T.toast("Story card added (%d of 3)" % (m.cards as Dictionary).size())
	T.save()


# ── Chapter 1: Who is in the job? ──
func meet(T) -> void:
	await quest(T, "Go to the Community Centre and see Mr. Osei", "osei")
	await T.say("osei", ["Welcome back! This term, the Community Centre wants to open doors: help kids see careers they never pictured for themselves.",
		"Look at this data. It’s called representation: who is in a career, compared with the whole population."])
	await T.ask("osei", {"text": "Women are about 50% of the population, and 4.8% of electrical apprentices (2018). What does that tell us?", "opts": [
		["Women are under-represented. A gap that big suggests something is keeping people out.", 1, "Yes. Not that they couldn’t do the job."],
		["Women don’t like electricity.", 0, "The gap says something about the career’s welcome, not what people like."],
		["It’s equitable. Close enough.", 0, "4.8% is far below 50%."]]},
		"q-under", "Reading representation data")
	var g: String = await Kit.calc2(T, {"title": "Engineers Canada’s goal", "kicker": "Mr. Osei", "show": func(body): _data_table(T, body),
		"intro": "Engineers Canada set a goal: [b]30%[/b] of new engineers should be women by 2030. In 2018 it was [b]17.4%[/b].",
		"fields": [{"name": "How far from the goal (percentage points)", "ans": roundi((ENG_GOAL - ENG_2018) * 100.0), "fmt": func(c): return _pct(int(c)), "hint": "30 − 17.4."}]})
	T.record("q-enggoal", "How far from the 30 by 30 goal", "first" if g == "first" else "later")


func focus(T) -> void:
	await T.say("osei", "Your team picks one career where a group is under-represented. Which one?")
	var i: int = await T.choose("osei", "Which career will your campaign open up?", ["Electrician: for girls and women", "Engineer: for girls and women", "Nurse: for boys and men"])
	var keys := ["elec", "eng", "nurse"]
	var m := ms(T.S)
	m.focus = keys[i]
	T.toast("Added to your Bag: Campaign card")
	await T.ask("osei", REP_QS[1], "q-community", "Why open careers matter to a whole town")


func hunch(T) -> void:
	story(T.S).miaOut = 1
	T.refresh()
	await quest(T, "A Grade 6 student named Mia is outside the Community Centre", "mia")
	await T.say("mia", ["I saw the Career Corner posters inside. Electrician, engineer, nurse.",
		"I love fixing stuff. But electricians are boys. It’s on the poster.",
		"So that’s not for me, I guess."])
	await T.say("you", ["Hmm. I don’t think a poster decides that. But I want to find out why it looks that way.", "I’ll keep notes."])
	story(T.S).mia1 = 1
	T.toast("Added to your Bag: Campaign notes")
	T.save()
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Mr. Osei what Mia said", "osei")
	await T.say("osei", ["“That’s not for me.” I hear that a lot. Let’s find out where it comes from.",
		"Now do Step 1 of your project: find the gap, with data.",
		"Next time: how seeing someone like you changes what you try."])


# ── Chapter 2: Seeing yourself ──
func lena(T) -> void:
	await quest(T, "Mr. Osei has a story for you", "osei")
	await T.say("osei", ["Lena loved fixing things, but she’d never met a woman electrician. She assumed it “wasn’t for girls.”",
		"Then a woman electrician visited her school. Lena said, “I never knew I could do that.” She signed up for a CTS electrical course the next year."])
	await T.ask("osei", REP_QS[2], "q-rolemodel", "Why role models matter")
	await T.ask("osei", REP_QS[0], "q-just", "Jobs “for boys” or “for girls”")


func survey(T) -> void:
	await quest(T, "Run a quick survey with the Grade 6 class at the School", "patel")
	await T.say("patel", ["Hi! I’m Ms. Patel. My class is ready. Ask away!"])
	await T.say("you", ["Everyone: close your eyes and picture an electrician. Now a nurse.",
		"Hands up if you pictured a man as the electrician..."])
	await T.say("patel", ["Nine out of ten pictured a man as the electrician. Eight out of ten pictured a woman as the nurse."])
	var g: String = await Kit.calc2(T, {"title": "Survey results", "kicker": "Ms. Patel",
		"intro": "10 Grade 6 students. [b]9[/b] pictured a man as the electrician. [b]8[/b] pictured a woman as the nurse.",
		"fields": [
			{"name": "Percent who pictured a man as the electrician", "ans": roundi(pct(SURVEY.elecMan, SURVEY.n) * 100.0), "fmt": func(c): return _pct(int(c)), "hint": "9 ÷ 10 × 100."},
			{"name": "Percent who pictured a woman as the nurse", "ans": roundi(pct(SURVEY.nurseWoman, SURVEY.n) * 100.0), "fmt": func(c): return _pct(int(c)), "hint": "8 ÷ 10 × 100."}]})
	T.record("story-survey", "The picture-a-worker survey (percent)", "first" if g == "first" else "later")
	await T.say("mia", "See? Everybody pictures the same thing as the posters.")
	story(T.S).survey = 1
	T.toast("Added to your Campaign notes: the survey")
	T.save()


func stories(T) -> void:
	await T.say("patel", ["Want real stories? Three people in town don’t look like the old posters. Go ask them how they got there."])
	var m := ms(T.S)
	var order := [["priya", "Priya at Bright Spark Electric"], ["malik", "Nurse Malik at the hospital"], ["cardinal", "Ms. Cardinal at Town Hall"]]
	while true:
		var left := []
		var labels := []
		for o in order:
			if not (m.cards as Dictionary).has(str(o[0])):
				left.append(str(o[0]))
				labels.append(str(o[1]))
		if left.is_empty():
			break
		await quest(T, "Ask for real stories: " + ", ".join(PackedStringArray(labels)) + " (%d of 3)" % (3 - left.size()), left[0])
		await _interview(T, left[0])
	await T.typed({"id": "reasons", "title": "Why is there a gap?", "prompt": "From the stories, name one reason for the gap in your career, and how it could be changed."})


func end2(T) -> void:
	await quest(T, "Tell Mr. Osei about the stories", "osei")
	await T.say("osei", ["Role models, mentors, a welcome. That’s what opened the door for each of them.",
		"Now do Step 2 of your project: find one real story, and the reasons for the gap.",
		"Next time: growth mindset. And maybe a look at those posters."])


# ── Chapter 3: Growth mindset ──
func ben(T) -> void:
	await quest(T, "Mr. Osei wants to talk about employability skills", "osei")
	await T.say("osei", ["Employability skills help you in any job: communication, collaboration, problem solving, critical thinking, technology use and time management.",
		"Nobody is born with them. They grow with practice. Ben says “I’m bad at time management.” A growth mindset changes that to “not good at it YET.”"])
	var pairs := [[MINDSETS[0][0], "fixed"], [MINDSETS[0][1], "growth"], [MINDSETS[1][0], "fixed"], [MINDSETS[2][1], "growth"], [MINDSETS[7][0], "fixed"], [MINDSETS[4][1], "growth"]]
	var items := []
	for i in pairs.size():
		items.append({"id": "i%d" % i, "text": str(pairs[i][0]), "bin": str(pairs[i][1])})
	await Kit.sort(T, {"title": "Fixed or growth?", "kind": "mindset", "key": "q-mindset",
		"label": "Fixed or growth thoughts",
		"intro": "A [b]fixed[/b] thought says a skill can’t change. A [b]growth[/b] thought says it can grow with practice.",
		"bins": [{"id": "fixed", "label": "Fixed", "icon": "🧱"}, {"id": "growth", "label": "Growth", "icon": "🌱"}], "items": items})


func flip1(T) -> void:
	await _flip_round(T, "ch3", 3)


func plan(T) -> void:
	await quest(T, "Go home and make your employability skill plan", "table")
	var opts := []
	for x in SKILLS:
		opts.append({"k": x[0], "label": x[1], "icon": x[2]})
	var m := ms(T.S)
	m.skill = await Kit.chips(T, {"id": "skill", "title": "My skill plan", "kind": "skillplan",
		"intro": "Pick [b]one[/b] employability skill to build this month.",
		"groups": [{"k": "s", "label": "My skill", "min": 1, "max": 1, "opts": opts}],
		"texts": [{"k": "fixed", "label": "A fixed thought I sometimes have about it", "min": 4},
			{"k": "growth", "label": "My growth thought instead", "min": 4},
			{"k": "exp", "label": "An experience that builds it (and when)", "min": 4}],
		"save": "Save my skill plan"})
	T.toast("Added to your Bag: Skill plan")
	T.save()


func posters(T) -> void:
	await quest(T, "Look at the Career Corner posters with Mr. Osei", "osei")
	await T.say("osei", ["Here they are. The Career Corner. Let’s look closely."])
	await Kit.inspect(T, {"title": "The Career Corner posters", "kind": "posters", "key": "story-posters",
		"label": "The Career Corner posters: what keeps doors closed", "find": "Find the 4 things that tell kids a career “isn’t for them”", "cols": 3,
		"intro": "Tap everything that could make a kid think a career isn’t for them.",
		"spots": [
			{"id": "elec", "icon": "⚡", "label": "Electrician poster: only men, all smiling the same", "bad": true, "why": "Only one kind of person is shown.", "hint": "Who is in each picture?"},
			{"id": "nurse", "icon": "🩺", "label": "“Nursing: a caring career for girls”", "bad": true, "why": "It tells boys this isn’t for them."},
			{"id": "eng", "icon": "🏗️", "label": "“Engineering: for brilliant young men”", "bad": true, "why": "It tells girls and many others this isn’t for them."},
			{"id": "date", "icon": "📅", "label": "Printed in 1985, never updated", "bad": true, "why": "Careers, and who works in them, have changed."},
			{"id": "wage", "icon": "💵", "label": "What each career does, and where to learn more", "fine": "Information is great. It’s the pictures and words that close doors."},
			{"id": "ask", "icon": "🧑‍🏫", "label": "“Ask your counsellor about this career”", "fine": "Good advice for everyone."}]})
	await T.say("osei", ["1985. Every kid who walks in here sees these. Mia did.", "Your campaign could replace them. With real people from our town."])
	story(T.S).posters = 1
	T.toast("Added to your Bag: Campaign notes")
	T.save()


func end3(T) -> void:
	await T.say("osei", ["Now do Step 3 of your project: your skill plan.", "Next time: plan the campaign. And the launch, for the Grade 6 class."])


# ── Chapter 4: Plan the campaign ──
func kai(T) -> void:
	await quest(T, "Mr. Osei wants you to meet Kai, a young entrepreneur", "osei")
	await T.say("osei", ["Running a campaign is a bit like running a business. Kai, 14, sells custom T-shirts.",
		"A blank shirt costs $8. Printing costs $4. He sells them for $20. He’s thinking of buying 50."])
	var g: String = await Kit.calc2(T, {"title": "Kai’s T-shirts", "kicker": "Mr. Osei",
		"intro": "Blank shirt [b]$8[/b], printing [b]$4[/b], price [b]$20[/b]. (Sample prices.)",
		"fields": [
			{"name": "Cost per shirt", "ans": kai_cost(), "hint": "$8 + $4."},
			{"name": "Profit per shirt", "ans": kai_profit_each(), "hint": "$20 − $12."},
			{"name": "Profit if he buys 15 and sells all 15", "ans": kai_result(15, 15), "hint": "15 × $8."},
			{"name": "Profit or loss if he buys 50 and sells only 20 (a loss gets a minus)", "ans": kai_result(50, 20), "hint": "20 × $20 − 50 × $12."}]})
	T.record("q-kai", "Kai’s T-shirts: cost, profit and risk", "first" if g == "first" else "later")
	await T.ask("osei", BOSS_QS[0], "q-norisk", "Being your own boss: no risk?")


func campaign(T) -> void:
	await quest(T, "Go home and plan the campaign", "table")
	var m := ms(T.S)
	var f: Dictionary = FOCUS[m.focus]
	m.message = await Kit.pick(T, {"id": "message", "title": "Our campaign message", "kind": "pickmsg",
		"intro": "Campaign: [b]%s[/b] for [b]%s[/b]. Pick a main message." % [str(f.career), str(f.group)],
		"options": [
			{"k": "you", "title": "“You can do this.”", "icon": "💪", "lines": [["Shows", "a role model like them"], ["Feeling", "possible"]]},
			{"k": "try", "title": "“Try it first.”", "icon": "🧪", "lines": [["Shows", "a CTS course or a job shadow"], ["Feeling", "low risk"]]},
			{"k": "need", "title": "“We need you.”", "icon": "🤝", "lines": [["Shows", "the shortage and the gap"], ["Feeling", "wanted"]]}],
		"reasonPrompt": "Why will this message work for your audience?",
		"tradeoff": "Risk check: what could go wrong with the campaign, and how will you manage it?"})
	await T.say("you", ["Our role model: " + str(STORIES[str(f.model)].name) + ". One fact: the data, with its year. One action: sign up for the job shadow day."])
	T.toast("Added to your Bag: Campaign plan")
	T.save()


func launch(T) -> void:
	var m := ms(T.S)
	m.scene = "launch"
	T.refresh()
	await quest(T, "The campaign launch is starting at the Community Centre!", "osei")
	await T.say("osei", ["Welcome, Grade 6! Today, new Career Corner posters, made by our students, with real people from our town.",
		T.player_name() + ", take it away."])
	if not (m.get("launch") is Dictionary):
		m.launch = {"got": 0, "asked": {}}
	var f: Dictionary = FOCUS[m.focus]
	var first_word := str(f.group).split(" ")[0]
	var qs := [
		["q-launch-gap", "kid1", {"text": "Why are there so few " + first_word + " in this career?", "opts": [
			["Things like few role models, and not feeling welcome. Not because they can’t do it.", 1, "Oh. That makes sense."],
			["Because they aren’t good at it.", 0, "The stories show they are."],
			["Because it’s the rule.", 0, "There’s no such rule."]]}],
		["q-launch-try", "mia", {"text": "What if I try it and I’m not good at it?", "opts": [
			["Skills grow with practice. You’re not good at it yet, and that’s how everyone starts.", 1, "Yet. Okay. I like yet."],
			["Then it’s not for you. Quit.", 0, "That’s a fixed thought. Flip it!"],
			["Only try things you’re already good at.", 0, "Then you’d never try anything new."]]}],
		["q-launch-data", "kid2", {"text": "Is that data from this year?", "opts": [
			["No, it’s from 2018 and 2019. Newer data may be different, so we’d look for it.", 1, "Cool. You checked."],
			["Yes, from today.", 0, "Check the year on the poster."],
			["Data never changes.", 0, "Data changes every year."]]}],
		["q-launch-do", "patel", {"text": "What can my students actually do next?", "opts": [
			["Sign up for the job shadow day, or try a CTS course, to see if they like it.", 1, "Wonderful. Low risk, real experience."],
			["Decide their career today.", 0, "Too soon! Try it first."],
			["Nothing until Grade 12.", 0, "Experiences now build skills and motivation."]]}]]
	for q in qs:
		var key := str(q[0])
		if (m.launch.asked as Dictionary).has(key):
			continue
		var r: Dictionary = await T.ask(str(q[1]), q[2], key, "Campaign launch: " + str(q[2].text))
		m.launch.asked[key] = 1
		if bool(r.first):
			m.launch.got = int(m.launch.got) + 1
		T.save()
	m.win = int(m.launch.got) >= POINTS_TO_WIN
	T.save()
	await T.say("patel", "My whole class wants to sign up for a job shadow!" if bool(m.win) else "Thank you! A few kids are still unsure. You can replay this chapter from the Menu.")
	await T.say("mia", ["Priya is on the new poster. She fixes things, like me.", "I’m signing up to shadow her. Electrician is for me after all."])
	story(T.S).launch = 1
	T.save()
	await Kit.hero(T, {"who": "osei", "lines": ["From now on, every spring, kids can shadow someone in a career they never pictured for themselves.",
		"It started with " + T.player_name() + "’s campaign. So it’s the " + T.player_name() + " Open Doors Day."],
		"medal": "Open Doors medal", "icon": "🚪", "kicker": "Campaign launch", "title": "The " + T.player_name() + " Open Doors Day",
		"reply": ["Thanks! If you’ve never seen someone like you in a career, maybe you’ll be the first."]})
	story(T.S).hero = 1
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your skill plan to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	await finish(T, bool(m.get("win", false)))
	await T.say("osei", [("A convinced class, and a day named after you!" if bool(m.get("win", false)) else "A day named after you! Next time, convince the whole class."),
		"Your My Plan wall has a new page.",
		"Now do Step 4 of your project: plan your team’s campaign.",
		"Show your teacher your report: Menu, then Report for my teacher."])


static func _skill_label(k: String) -> String:
	for x in SKILLS:
		if x[0] == k:
			return str(x[1])
	return "—"


func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	var f: Dictionary = FOCUS.get(str(m.get("focus", "")), {})
	var sk: Array = (m.get("skill", {}) as Dictionary).get("s", [])
	return ["Open Doors", "Campaign: %s for %s. My skill to build: %s (not yet, but growing)." % [
		str(f.get("career", "—")), str(f.get("group", "—")), _skill_label(str(sk[0])) if sk.size() else "—"]]


# ── Idle talk (v1's lines) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var m := ms(S)
	var s := story(S)
	var done: bool = m.get("finished", false)
	match pid:
		"osei": return "Open doors. Every spring." if done else "Your next goal is on the gold line at the top."
		"mia": return "I’m shadowing Priya! I have my own safety glasses!" if s.has("hero") else ("The posters are from 1985? That’s ancient." if s.has("posters") else ("Electricians are boys. It’s on the poster." if s.has("mia1") else "I like fixing things."))
		"priya": return "Mentors and a network. That’s what kept me going." if (m.cards as Dictionary).has("priya") else "Apprentice electrician. Paid to learn!"
		"malik": return "I’m the nurse. Not the boy nurse. The nurse." if (m.cards as Dictionary).has("malik") else "Wash your hands. I mean it."
		"cardinal": return "Stick bridges by the creek. That’s where it started." if (m.cards as Dictionary).has("cardinal") else "Town engineer. I keep the bridges up."
		"patel": return "My class is full of future everything."
		"avery": return "My cousin Mia fixed her bike chain! By herself!"
		"grandpa": return "A woman electrician fixed my wiring. Better than I ever did."
		"librarian": return "The Career Corner posters at the Community Centre are older than me."
		"mayor": return "Those posters were bought in 1985. I approved the purchase."
	return null


func use(thing: String, T) -> void:
	var s := story(T.S)
	match thing:
		"table":
			await T.say("", "The kitchen table. Good for planning a campaign.")
		"corner":
			await T.say("", "The new Career Corner: Priya, Nurse Malik, Ms. Cardinal, and more townspeople." if s.has("hero") else "The Career Corner. The posters are very... 1985.")
		_:
			await super.use(thing, T)


# ── Between lessons (v1's HELPS, GOSSIP and mail) ──
func helps() -> Array:
	return [
		{"id": "ex8-gap", "who": "librarian", "after": 0, "pay": 800, "label": "How big is the gap?", "ask": "I’m making a chart about careers. Can you work out a gap for me?"},
		{"id": "ex8-rep", "who": "grandpa", "after": 0, "pay": 500, "label": "Representation", "ask": "Can I ask you about who does what job?"},
		{"id": "ex8-survey", "who": "avery", "after": 1, "pay": 800, "label": "Survey math", "ask": "I ran a survey at school. Can you turn it into a percent?"},
		{"id": "ex8-mind", "who": "jas", "after": 2, "pay": 800, "label": "Fixed or growth?", "ask": "I keep saying things like “I’m bad at this.” Can you sort my thoughts?"},
		{"id": "ex8-shirt", "who": "dev", "after": 3, "pay": 1000, "label": "A small business", "ask": "I want to sell T-shirts like Kai. Can you check my numbers?"},
		{"id": "ex8-boss", "who": "rosa", "after": 3, "pay": 500, "label": "Being your own boss", "ask": "Can I ask you about running a business?"},
		{"id": "ex8-flip", "who": "worker", "after": 2, "pay": FLIP_PAY, "label": "An extra Mindset Flip", "game": true, "ask": "I keep telling myself I’m “too old to learn.” Help me flip some thoughts?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"ex8-gap":
			var t := gap_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Mx. Lin: the gap", "kicker": "Mx. Lin", "leave": true, "show": func(body): _data_table(T, body),
				"intro": "%s: [b]%s%%[/b] are %s. %s are about [b]50%%[/b] of the population." % [str(t.d.career), str(t.d.pct), str(t.d.group), str(t.d.group).capitalize()],
				"fields": [{"name": "How far below 50% (percentage points)", "ans": roundi(float(t.gap) * 100.0), "fmt": func(c): return _pct(int(c)), "hint": "50 − %s." % str(t.d.pct)}]})
			if g != "":
				await T.say("librarian", "A gap that big says something is keeping people out. Not that they can’t do it.")
			return g
		"ex8-rep":
			return str((await T.ask("grandpa", REP_QS[seed % REP_QS.size()], "help-rep", "Help: representation")).tier)
		"ex8-survey":
			var t := survey_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Avery: survey math", "kicker": "Avery", "leave": true,
				"intro": "Avery asked [b]%d[/b] students to picture a pilot. [b]%d[/b] pictured a man." % [int(t.n), int(t.part)],
				"fields": [{"name": "Percent who pictured a man", "ans": roundi(float(t.pct) * 100.0), "fmt": func(c): return _pct(int(c)), "hint": "%d ÷ %d × 100." % [int(t.part), int(t.n)]}]})
			if g != "":
				await T.say("avery", "I’m putting that on my poster. With a woman pilot next to it.")
			return g
		"ex8-mind":
			var t := mindset_task(seed)
			var items := []
			for i in t.size():
				items.append({"id": "i%d" % i, "text": str(t[i][0]), "bin": str(t[i][1])})
			var g: String = await Kit.sort(T, {"title": "Help Jas: fixed or growth?", "kind": "help-sort", "leave": true,
				"intro": "A [b]fixed[/b] thought says a skill can’t change. A [b]growth[/b] thought says it can grow with practice.",
				"bins": [{"id": "fixed", "label": "Fixed", "icon": "🧱"}, {"id": "growth", "label": "Growth", "icon": "🌱"}], "items": items})
			if g != "":
				await T.say("jas", "I’m not good at interviews... yet. That feels better.")
			return g
		"ex8-shirt":
			var t := shirt_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Dev: T-shirt math", "kicker": "Dev", "leave": true,
				"intro": "Blank shirt: [b]%s[/b]. Printing: [b]%s[/b]. Price: [b]%s[/b]. Dev buys [b]%d[/b] and sells [b]%d[/b]. (Sample prices.)" % [Kit.fmtW(int(t.blank)), Kit.fmtW(int(t.print)), Kit.fmtW(int(t.price)), int(t.bought), int(t.sold)],
				"fields": [
					{"name": "Profit on one shirt", "ans": int(t.each), "hint": "Price − (blank + printing)."},
					{"name": "Profit (or loss, with a minus) for the whole order", "ans": int(t.result), "hint": "%d × %s − %d × %s." % [int(t.sold), Kit.fmtW(int(t.price)), int(t.bought), Kit.fmtW(int(t.blank) + int(t.print))]}]})
			if g != "":
				await T.say("dev", "A profit! Small, but mine." if int(t.result) >= 0 else "A loss. Maybe I’ll start with fewer shirts.")
			return g
		"ex8-boss":
			return str((await T.ask("rosa", BOSS_QS[seed % BOSS_QS.size()], "help-boss", "Help: being your own boss")).tier)
		"ex8-flip":
			var model = load("res://games/opendoors/flip.gd").new()
			var t: String = await play_floor(T, model, 3, "worker", {"title": "Mindset Flip: an extra round",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


func gossip() -> Array:
	return [
		{"id": "g-lin-0", "who": "librarian", "after": -1, "lines": ["The Career Corner posters at the Community Centre are older than me.", "The electrician has a mullet. A big one."]},
		{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["When I was young, nobody had seen a woman electrician.", "Now there’s one working on my wiring. She’s better than I ever was."]},
		{"id": "g-avery-0", "who": "avery", "after": -1, "lines": ["My cousin Mia thinks only boys can be electricians.", "She also thinks only grown-ups can like dinosaurs. She’s wrong about that too."]},
		{"id": "g-priya-1", "who": "priya", "after": 0, "lines": ["I was the only girl in my CTS electrical class.", "Now Joe’s shop has three of us. Things change when people see it’s possible."]},
		{"id": "g-malik-1", "who": "malik", "after": 0, "lines": ["A kid asked me today if I was “the boy nurse.”", "I said, “I’m the nurse.” He thought about it, and nodded."]},
		{"id": "g-osei-2", "who": "osei", "after": 1, "lines": ["The survey results are posted. Nine out of ten pictured a man as an electrician.", "Pictures in our heads come from somewhere. Maybe from our walls."]},
		{"id": "g-cardinal-2", "who": "cardinal", "after": 1, "lines": ["I visit schools every spring. Every year, a few kids stay to ask questions.", "One of them is an engineering student now."]},
		{"id": "g-mia-3", "who": "mia", "after": 2, "lines": ["I fixed my bike chain today. By myself.", "Is that what electricians do? Fix things? Because I like that."]},
		{"id": "g-mayor-3", "who": "mayor", "after": 2, "lines": ["Those Career Corner posters were bought in 1985.", "I approved the purchase. I was very young. And I had a mullet."]},
		{"id": "g-mia-4", "who": "mia", "after": 3, "lines": ["I signed up for the job shadow day! With Priya!", "I’m going to be an electrician. Or a dinosaur scientist. Or both."]},
		{"id": "g-osei-4", "who": "osei", "after": 3, "lines": ["The {name} Open Doors Day is on the calendar for every spring.", "Twenty-two kids signed up to shadow someone who doesn’t look like the old posters."]},
		{"id": "g-malik-4", "who": "malik", "after": 3, "lines": ["Two Grade 7 boys asked to shadow me at the hospital.", "One of them wants to be a nurse “like Malik.” I might cry."]}]


func mail(T, ch: int, seed: int) -> String:
	var k := _mail_kind(seed, ch)
	match k:
		"gap":
			var t := gap_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Mr. Osei", "leave": true, "show": func(body): _data_table(T, body),
				"intro": "A letter from Mr. Osei: “%s: %s%% %s. How far below 50%% is that?”" % [str(t.d.career), str(t.d.pct), str(t.d.group)],
				"fields": [{"name": "Percentage points below 50%", "ans": roundi(float(t.gap) * 100.0), "fmt": func(c): return _pct(int(c)), "hint": "50 − %s." % str(t.d.pct)}]})
		"survey":
			var s := survey_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Mr. Osei", "leave": true,
				"intro": "A letter from Mr. Osei: “%d out of %d students pictured a man as a pilot. What percent is that?”" % [int(s.part), int(s.n)],
				"fields": [{"name": "Percent", "ans": roundi(float(s.pct) * 100.0), "fmt": func(c): return _pct(int(c)), "hint": "%d ÷ %d × 100." % [int(s.part), int(s.n)]}]})
		"rep":
			var q: Dictionary = REP_QS[seed % REP_QS.size()]
			await T.say("", "A letter from Mr. Osei. He has a question.")
			return str((await T.ask("osei", q, "mail-rep", "Town Mail: " + str(q.label))).tier)
		"mindset":
			var m := mindset_task(seed)
			var items := []
			for i in m.size():
				items.append({"id": "i%d" % i, "text": str(m[i][0]), "bin": str(m[i][1])})
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Mr. Osei", "leave": true,
				"intro": "A letter from Mr. Osei: “Fixed or growth?”",
				"bins": [{"id": "fixed", "label": "Fixed", "icon": "🧱"}, {"id": "growth", "label": "Growth", "icon": "🌱"}], "items": items})
	var sh := shirt_task(seed)
	return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Mr. Osei", "leave": true,
		"intro": "A letter from Mr. Osei: “A shirt costs %s plus %s to print, and sells for %s. What’s the profit on one?”" % [Kit.fmtW(int(sh.blank)), Kit.fmtW(int(sh.print)), Kit.fmtW(int(sh.price))],
		"fields": [{"name": "Profit on one shirt", "ans": int(sh.each), "hint": "Price − costs."}]})


# ── The Bag and the report ──
func _notes(S: Dictionary, nm: String) -> Array:
	var m := ms(S)
	var s := story(S)
	var li := []
	if s.has("mia1"):
		li.append("Mia, Grade 6: loves fixing things, but “electricians are boys. It’s on the poster.”")
	if s.has("survey"):
		li.append("The survey: 9 of 10 Grade 6 students pictured a man as the electrician (90%); 8 of 10 pictured a woman as the nurse (80%).")
	if (m.cards as Dictionary).size() == 3:
		li.append("Real stories: Priya, Nurse Malik and Ms. Cardinal each saw someone like them, or had a mentor, and it opened the door.")
	if s.has("posters"):
		li.append("The Career Corner: posters from 1985 show one kind of person per career, with words like “for girls” and “for young men.”")
	if s.has("launch"):
		li.append("The launch: Mia signed up to shadow Priya.")
	if s.has("hero"):
		li.append("The %s Open Doors Day: every spring, kids shadow someone in a career they never pictured for themselves." % nm)
	return li


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var m := ms(S)
	var s := story(S)
	var it := []
	var rich := func(text: String) -> Callable: return func(body): body.add_child(T.ui.label(text))
	it.append({"name": "Data card", "about": "Representation (dated)", "view": rich.call(_data_text()), "wide": true})
	if str(m.get("focus", "")) != "":
		var f: Dictionary = FOCUS[m.focus]
		var msg: Dictionary = m.get("message", {}) if m.get("message") is Dictionary else {}
		var body := "%s for %s." % [str(f.career), str(f.group)]
		if not msg.is_empty():
			body += "\nMessage: %s\nWhy: %s\nRisk check: %s" % [str(msg.get("pick", "")), str(msg.get("reason", "")), str(msg.get("tradeoff", ""))]
		it.append({"name": "Campaign card", "about": str(f.career) + " for " + str(f.group), "view": rich.call(body)})
	if not (m.cards as Dictionary).is_empty():
		it.append({"name": "Story cards", "about": "%d of 3" % (m.cards as Dictionary).size(), "view": rich.call("\n\n".join(PackedStringArray((m.cards as Dictionary).values()))), "wide": true})
	if not (m.get("skill", {}) as Dictionary).is_empty():
		var k: Dictionary = m.skill
		var sk: Array = k.get("s", [])
		it.append({"name": "Skill plan", "about": "Not yet, but growing", "view": rich.call("Skill: %s\nFixed thought: %s\nGrowth thought: %s\nExperience that builds it: %s" % [
			_skill_label(str(sk[0])) if sk.size() else "—", str(k.get("fixed", "")), str(k.get("growth", "")), str(k.get("exp", ""))])})
	if s.has("mia1"):
		it.append({"name": "Campaign notes", "about": "The Career Corner posters", "view": rich.call("\n\n".join(PackedStringArray(_notes(S, T.player_name())))), "wide": true})
	if s.has("hero"):
		it.append({"name": "Open Doors medal", "about": "The " + T.player_name() + " Open Doors Day", "view": rich.call("🚪\n\nOpen Doors\nFor changing the pictures kids see.")})
	return it


static func _data_text() -> String:
	var lines := []
	for d in DATA:
		lines.append("%s %s: %s%% %s. %s." % [str(d.icon), str(d.career), str(d.pct), str(d.group), str(d.src)])
	lines.append("Women and men are each about half of Canada’s population. These figures are several years old; newer data may differ.")
	return "\n".join(PackedStringArray(lines))


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	var head := [["Campaign", "%s for %s" % [str(FOCUS[m.focus].career), str(FOCUS[m.focus].group)] if str(m.get("focus", "")) != "" else "not picked yet"]]
	if bool(m.get("finished", false)) and m.get("launch") is Dictionary:
		head.append(["Launch", "%d of 4 (%s)" % [int(m.launch.got), "the class was convinced" if bool(m.get("win", false)) else "goal not reached"]])
	var out := [{"title": "Open Doors", "rows": head}]
	var fl := []
	for k in m.flips:
		var x: Dictionary = m.flips[k]
		fl.append(["Chapter 3", str(int(x.score)), str(Kit.TIER_WORD.get(str(x.tier), str(x.tier)))])
	if fl.size():
		out.append({"title": "Mindset Flip", "rows": fl})
	var wrote := []
	var v = S.typed.get("reasons", null)
	if v is Dictionary and str(v.get("text", "")) != "":
		wrote.append([str(v.get("prompt", "A reason for the gap")), str(v.text)])
	if wrote.size():
		out.append({"title": "In your own words", "rows": wrote})
	if not (m.get("skill", {}) as Dictionary).is_empty():
		var k: Dictionary = m.skill
		out.append({"title": "Skill plan", "text": "Fixed: %s → Growth: %s" % [str(k.get("fixed", "")), str(k.get("growth", ""))]})
	out.append({"title": "The Career Corner posters", "text": (
		"Solved: the 1985 posters were replaced with townspeople, and the job-shadow day was named after them." if s.has("hero") else
		("Found what was wrong with the posters." if s.has("posters") else ("Collecting clues." if s.has("mia1") else "Not started.")))})
	return out


func summary(S: Dictionary) -> Dictionary:
	var m := ms(S)
	var out: Dictionary = super.summary(S)
	out.merge({"focus": str(m.get("focus", "")), "stories": (m.cards as Dictionary).size(), "launch": int((m.get("launch", {}) as Dictionary).get("got", 0)) if m.get("launch") is Dictionary else 0, "win": bool(m.get("win", false))}, true)
	return out
