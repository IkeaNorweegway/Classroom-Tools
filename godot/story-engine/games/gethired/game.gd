# Get Hired: The Copy-Paste Résumés — CEFL Grade 9 Careers and the Labour Market, companion to the project Get Hired. LO 9-LM.
# The v1 mission (public/materials/cefl/town/missions/9-labour-market.js) on the v2 town. Four chapters, one after each project
# step: automation and globalization (pick a posting) · where the market is moving · your résumé and brand · interviews and
# self-advocacy (STAR). The Job Fair is coming; you apply for a posting.
# Model (no nodes, v1's MODEL block): four town postings with requirements, assets and skills; facts to sort into automation or
# globalization; the workbook's dated data (Alberta health care up about 15% from 2022 to 2025, Canada 9%; construction −3.1% and
# wholesale/retail +1.5% from May 2025 to May 2026; Government of Canada Job Bank, May 2026). Goal: the employer offers you the job
# at the mock interview (at least 3 of 4 first-try answers). The Résumé Rush game is a live floor (games/gethired/resume.gd); it
# never changes the goal.
# Side story, "The copy-paste résumés": Jas has sent 30 applications and heard nothing (Ch 1) → employers' stacks are all the same
# words (Ch 2) → Jas's résumé came from the ResumeRocket kiosk (Ch 3) → at the Job Fair you run a résumé clinic (Ch 4).
# Between lessons (v1's HELP, GOSSIP and mail): townspeople's own job-search questions, an extra Résumé Rush, and Town Mail.
extends "res://games/cefl_town/mission.gd"

# ── Model (v1's MODEL block). Money in cents; game time in seconds. ──
const POSTINGS := {
	"camp": {"title": "Junior day-camp leader", "biz": "Community Centre", "boss": "osei", "icon": "⛺",
		"must": ["Age 15 or older", "Available weekdays in July and August"], "assets": ["First Aid certificate", "Experience with children"],
		"skills": ["Works well with children", "Energetic", "Reliable"]},
	"grocer": {"title": "Grocery clerk", "biz": "Valley Market", "boss": "huang", "icon": "🛒",
		"must": ["Age 15 or older", "Available weekends"], "assets": ["Customer service experience"],
		"skills": ["Friendly", "Counts change accurately", "Team player"]},
	"library": {"title": "Library page", "biz": "Riverbend Library", "boss": "librarian", "icon": "📚",
		"must": ["Age 14 or older", "Two evenings a week"], "assets": ["A love of reading"],
		"skills": ["Organized", "Detail-oriented", "Works quietly"]},
	"bike": {"title": "Bike shop helper", "biz": "Spoke & Chain Bikes", "boss": "bea", "icon": "🚲",
		"must": ["Age 15 or older", "Available Saturdays"], "assets": ["Basic bike repair"],
		"skills": ["Problem solving", "Customer service"]}}
const POSTING_KEYS := ["camp", "grocer", "library", "bike"]
const FORCES := [{"id": "auto", "label": "Automation", "icon": "🤖"}, {"id": "glob", "label": "Globalization", "icon": "🌍"}]
const FORCE_ITEMS := [
	["A store uses self-checkout machines", "auto"], ["An Alberta company hires a programmer who lives in another country", "glob"],
	["A factory uses robots to weld car parts", "auto"], ["Haul trucks at a mine drive themselves", "auto"],
	["An Alberta farm sells its grain around the world", "glob"], ["A call centre in another country answers a bank’s calls", "glob"],
	["Software sorts job applications", "auto"], ["A Calgary designer works for a client in Japan", "glob"]]
const TRENDS := [{"id": "grow", "label": "Growing", "icon": "📈"}, {"id": "stable", "label": "Stable", "icon": "➖"},
	{"id": "decl", "label": "Declining", "icon": "📉"}, {"id": "more", "label": "Need more years of data", "icon": "❓"}]
const TREND_ITEMS := [   # workbook Moment 2, and generic patterns (made-up industries, no real numbers)
	["Alberta health care: jobs up about 15% from 2022 to 2025", "grow", "Three years of growth is a trend."],
	["Alberta construction: jobs down 3.1% in one year (2025–2026)", "more", "One year isn’t enough to call it declining. Check more years and the forecast."],
	["Industry X: openings rose every year for 5 years", "grow", "Rising year after year is a trend."],
	["Industry Y: openings fell every year for 6 years", "decl", "Falling year after year is a trend."],
	["Industry Z: openings went up and down a little for 5 years", "stable", "Small ups and downs, no trend."],
	["Industry W: openings dropped one month", "more", "One month is a blip, not a trend."]]
const REQ_ITEMS := [["Must be 15 or older", "must"], ["Available weekends", "must"], ["Customer service experience an asset", "asset"],
	["First Aid an asset", "asset"], ["Must be able to lift 10 kg", "must"], ["Bilingual (English and French) an asset", "asset"]]
const STAR := [["S", "Situation: “At soccer practice, two kids kept arguing over who got to be goalie.”"],
	["T", "Task: “As assistant coach, I needed to keep practice fun and fair.”"],
	["A", "Action: “I made a rotation chart so everyone got a turn, and explained it to the team.”"],
	["R", "Result: “The arguing stopped, and more kids tried new positions.”"]]
const POINTS_TO_WIN := 3
const RUSH_CARDS := [   # v1's GAME_CFGS.rush.cards: [text, bad?, why, fine]
	["I did stuff at the food bank", true, "Vague. What did you do?", ""], ["Responsable and hard worker", true, "A spelling mistake.", ""],
	["Favourite food: pizza", true, "Not about the job.", ""], ["Email: partyanimal99@mail.com", true, "Unprofessional email.", ""],
	["Skills: Microsoft Word, probably", true, "Not confident or specific.", ""], ["Hobbies: sleeping", true, "Doesn’t help your case.", ""],
	["Team player, hard worker, detail-oriented (no examples)", true, "Buzzwords with no evidence.", ""], ["References: my mom", true, "Family isn’t a reference.", ""],
	["Led warm-ups for 12 players each week", false, "", "Specific and active."], ["First Aid certificate (2026)", false, "", "A real credential."],
	["Volunteer, Riverbend Library, 2025–2026", false, "", "Clear experience."], ["Sorted and shelved 200 donated cans each Saturday", false, "", "Specific evidence."],
	["Never missed a practice in two seasons", false, "", "Shows reliability."], ["Bilingual: English and French", false, "", "A useful skill."],
	["Email: firstname.lastname@mail.com", false, "", "Professional."], ["Trained 3 new volunteers at the garden", false, "", "Shows leadership."]]

# ── Between lessons (v1's HELP block, on fresh seeds). ──
const REWRITES := [
	{"weak": "I did stuff at the food bank.", "best": "Sorted and shelved donated food every Saturday for a year.", "w": ["Did lots of stuff at the food bank.", "Food bank: yes."]},
	{"weak": "I helped at camp.", "best": "Led crafts for 15 campers, ages 6 to 8, for two summers.", "w": ["Camp helper (helped).", "I was at camp a lot."]},
	{"weak": "Good with computers.", "best": "Built a website for my school’s chess club.", "w": ["Very very good with computers.", "I use computers."]},
	{"weak": "I babysat sometimes.", "best": "Babysat two kids, ages 4 and 7, every Friday for a year.", "w": ["Babysitting (sometimes).", "I like kids I guess."]}]
const JOBQS := [
	{"id": "noexp", "label": "“No experience, no point applying”", "text": "I have no job experience. Is there any point applying?", "opts": [
		["Yes. Volunteering, coaching, clubs and certificates all count as human capital.", true, "Huh. I do have some of those."],
		["No. Only paid jobs count.", false, "Unpaid experience counts too."],
		["Only if you lie a little.", false, "Never. Show what you really did."]]},
	{"id": "tailor", "label": "Why tailor a résumé", "text": "Why should I change my résumé for each job?", "opts": [
		["Each posting asks for different things. Match your evidence to what they want.", true, "More work, but it makes sense."],
		["You shouldn’t. One résumé fits all.", false, "That’s why stacks of résumés look the same."],
		["To make it longer.", false, "Keep it to one page."]]},
	{"id": "advocate", "label": "Self-advocacy", "text": "What does self-advocacy look like in an interview?", "opts": [
		["Saying clearly and politely what you need, like “I have hockey Thursdays. Could I work other days?”", true, "Polite and clear. Got it."],
		["Saying nothing and hoping they figure it out.", false, "They can’t read your mind."],
		["Demanding the best shifts.", false, "Clear and polite works better than demanding."]]},
	{"id": "lmi", "label": "Where to find labour market info", "text": "Where can I find out if an industry is growing?", "opts": [
		["Government databases like Job Bank and ALIS, industry reports, and professional associations.", true, "Bookmarked."],
		["Ask one friend.", false, "One opinion isn’t data."],
		["Count the help-wanted signs on one street.", false, "Interesting, but use real data too."]]}]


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


static func spread(seed: int, list: Array, keys: Array, each: int, total: int) -> Array:
	var r := rng(seed)
	rnd(r)
	var out := []
	for k in keys:
		out += pick_n(r, list.filter(func(x): return str(x[1]) == str(k)), each)
	var rest: Array = list.filter(func(x): return not out.has(x))
	return pick_n(r, out + pick_n(r, rest, total - out.size()), total)


static func force_task(seed: int) -> Array: return spread(seed * 13 + 1, FORCE_ITEMS, ["auto", "glob"], 2, 4)
static func req_task(seed: int) -> Array: return spread(seed * 17 + 3, REQ_ITEMS, ["must", "asset"], 2, 4)
static func trend_task(seed: int) -> Array: return spread(seed * 19 + 5, TREND_ITEMS, ["grow", "more"], 1, 4)


static func rewrite_q(seed: int) -> Dictionary:
	var x: Dictionary = REWRITES[seed % REWRITES.size()]
	var o: Array = [x.best] + x.w
	var r := rng(seed * 23 + 7)
	rnd(r)
	for i in range(o.size() - 1, 0, -1):
		var j := int(rnd(r) * (i + 1))
		var t = o[i]
		o[i] = o[j]
		o[j] = t
	return {"id": "rw%d" % (seed % REWRITES.size()), "label": "Rewrite a weak résumé line",
		"text": "Weak line: “%s” Which rewrite is strongest?" % str(x.weak),
		"opts": o.map(func(t): return [t, t == x.best, "Yes: an action verb and a specific detail." if t == x.best else "Still vague. Add what you did, and a number or detail."])}


static func mail_kind(seed: int, last: int) -> String:
	var k := ["force"]
	if last >= 1: k.append("trend")
	if last >= 2: k.append("rewrite")
	if last >= 3: k.append("req")
	return str(k[int(rnd(rng(seed * 7 + 3)) * k.size())])


static func rush_cfg(seed: int, help: bool) -> Dictionary:
	var cards := []
	for c in RUSH_CARDS:
		cards.append({"t": c[0], "icon": "📄", "bad": bool(c[1]), "why": c[2], "fine": c[3]})
	return {"id": "rush", "name": "Résumé Rush" + (": an extra stack" if help else " at the Job Fair"), "seed": seed,
		"cards": cards, "every": [1500, 1200], "life": [5200, 4000], "think": 1300, "th": [[10, 4], [10, 4]], "seconds": 60,
		"leave": help, "level": "gentle", "scoreWord": "Weak lines caught",
		"how": "[b]Résumé Rush.[/b] Lines pop up from the stack. Tap the [b]weak[/b] ones: vague, unprofessional, or not about the job. Leave the strong ones.\nTapping a strong line costs 2 points. A weak line you miss costs 1."}


# ── The mission ──
func _init() -> void:
	id = "9-labour-market"
	title = "Get Hired: The Copy-Paste Résumés"
	unit_label = "CEFL Grade 9 · Careers and the Labour Market · Project: Get Hired"
	i_can = "I can explain how automation and globalization change jobs, read labour market trends, and show an employer my human capital with a tailored résumé and STAR answers."
	blurb = "The Job Fair is coming, and you’re applying for a real posting, for practice. This is a model. Labour market figures are from the Government of Canada Job Bank (May 2026). The people, postings and businesses are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "okafor"
	guide_place = "the Job Centre"


func chapters() -> Array:
	return [
		{"name": "Automation and globalization", "step": "Step 1", "moment": "Moment 1: automation and globalization"},
		{"name": "Where is the market moving?", "step": "Step 2", "moment": "Moment 2: where the labour market is moving"},
		{"name": "Résumé and brand", "step": "Step 3", "moment": "Moment 3: your résumé and personal brand"},
		{"name": "The interview", "step": "Step 4", "moment": "Moment 4: interviews and self-advocacy"}]


func init_state(m: Dictionary) -> void:
	m.merge({"post": "", "rushes": {}, "mock": {}, "scene": "", "story": {}})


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
	out.osei = {"name": "Mr. Osei", "role": "Community Centre", "map": "community", "x": 4, "y": 3, "dir": "down",
		"look": {"skin": 4, "hair": "#231a14", "hair_style": 0, "shirt": "#4caf7a", "pants": "#2f3a5c"}}
	out.huang = {"name": "Mr. Huang", "role": "Valley Market", "map": "grocer", "x": 4, "y": 3, "dir": "down",
		"look": {"skin": 2, "hair": "#231a14", "hair_style": 0, "shirt": "#4caf7a", "pants": "#3b3f5c"}}
	out.bea = {"name": "Bea", "role": "Spoke & Chain Bikes", "map": "bikeshop", "x": 4, "y": 3, "dir": "down",
		"look": {"skin": 0, "hair": "#d9b46a", "hair_style": 1, "shirt": "#3f8fd2", "pants": "#3b3f5c"}}
	out.rocketguy = {"name": "Rocket Rick", "role": "ResumeRocket kiosk", "map": "library", "x": 6, "y": 4, "dir": "left",
		"look": {"skin": 3, "hair": "#231a14", "hair_style": 0, "shirt": "#e2574c", "pants": "#2f2f38"}}
	return out


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "fair" and str(m.get("post", "")) != "":
		var f = _fair_pos(pid, str(m.post))
		if f != null:
			return f
	match pid:
		"osei":
			return {"map": "community", "x": 4, "y": 3, "dir": "down"}
		"huang":
			return {"map": "grocer", "x": 4, "y": 3, "dir": "down"}
		"bea":
			return {"map": "bikeshop", "x": 4, "y": 3, "dir": "down"}
		"rocketguy":
			if s.has("rocketOut") and not s.has("hero"):
				return {"map": "library", "x": 6, "y": 4, "dir": "left"}
			return null
		"jas":
			if (s.has("jasOut") or s.has("jas1")) and not s.has("hero"):
				return {"map": "jobcentre", "x": 2, "y": 4, "dir": "right"}
	return super.where(pid, S)


func _fair_pos(pid: String, post: String) -> Variant:
	var boss := str(POSTINGS[post].boss)
	if pid == "okafor":
		return {"map": "community", "x": 1, "y": 3, "dir": "down"}
	if pid == "jas":
		return {"map": "community", "x": 2, "y": 3, "dir": "down"}
	if pid == "huang":
		return {"map": "community", "x": 4 if boss == "huang" else 6, "y": 3, "dir": "down"}
	if pid == "osei":
		return {"map": "community", "x": 4 if boss == "osei" else 7, "y": 3, "dir": "down"}
	if pid == "bea" and boss == "bea":
		return {"map": "community", "x": 4, "y": 3, "dir": "down"}
	if pid == "librarian" and boss == "librarian":
		return {"map": "community", "x": 4, "y": 3, "dir": "down"}
	return null


func nav_states() -> Array:
	return [{"ms": {"scene": "", "story": {}}}, {"ms": {"scene": "", "story": {"jas1": 1, "rocketOut": 1}}},
		{"ms": {"scene": "fair", "post": "camp", "story": {"jas1": 1}}}, {"ms": {"scene": "fair", "post": "bike", "story": {"jas1": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "Posting", "value": str(POSTINGS[m.post].title) if str(m.get("post", "")) != "" else "—"}]
	if not (m.get("mock", {}) as Dictionary).is_empty():
		out.append({"label": "Interview", "value": "%d / 4" % int(m.mock.got), "title": "3 strong answers and you get the job"})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "posting", "hunch", "end1", "gate:1",
		"chapter:1", "trends", "stack", "end2", "gate:2",
		"chapter:2", "leo", "jasres", "brand", "end3", "gate:3",
		"chapter:3", "star", "interview", "clinic", "finale"]


func P(S: Dictionary) -> Dictionary:
	return POSTINGS.get(str(ms(S).get("post", "")), {})


func _force_items(slice: Array) -> Array:
	var out := []
	for i in slice.size():
		out.append({"id": "i%d" % i, "text": slice[i][0], "bin": slice[i][1]})
	return out


func _trend_items(slice: Array) -> Array:
	var out := []
	for i in slice.size():
		out.append({"id": "i%d" % i, "text": slice[i][0], "bin": slice[i][1], "why": slice[i][2]})
	return out


func _req_items(slice: Array) -> Array:
	var out := []
	for i in slice.size():
		out.append({"id": "i%d" % i, "text": slice[i][0], "bin": slice[i][1]})
	return out


# ── The Résumé Rush game (v1's rush), never changes the goal ──
func _rushing(T, key: String, n: int, help := false) -> String:
	var m := ms(T.S)
	var got := ""
	if help or not (m.rushes as Dictionary).has(key):
		var model = load("res://games/gethired/resume.gd").new()
		var t: String = await play_floor(T, model, 3 if help else 1, "okafor", {"title": "Résumé Rush: an extra stack" if help else "Résumé Rush at the Job Fair",
			"stakes": "Great: full pay   Steady: half pay   Rough: thanks only" if help else "It never changes your résumé. Skipping is okay.",
			"n": ms(T.S).help_done.size() if help else 0})
		if t == "skip" and help:
			return ""
		var sc := int(last_floor.get("good", 0)) if t != "skip" else 0
		m.rushes[key] = {"tier": t, "score": sc, "grade": GAME_TIER.get(t, "")}
		T.log_line("Résumé Rush (Chapter 2): %s, %d weak lines caught." % [Kit.TIER_WORD.get(t, t), sc])
		T.save()
		T.refresh()
	return str((m.rushes[key] as Dictionary).get("grade", got))


func _rush_line(T, key: String, help := false) -> void:
	var m := ms(T.S)
	var x: Dictionary = m.rushes[key]
	var g := str(x.get("grade", ""))
	if help:
		return
	await T.say("okafor", "Now you know what a manager sees in 10 minutes. Big play!" if g == "first" else
		("Good eye." if g == "second" else ("Another time!" if str(x.get("tier", "")) == "skip" else "Specific beats vague. Every time.")))


# ── Chapter 1: automation and globalization ──
func meet(T) -> void:
	await quest(T, "Go to the Job Centre and see Ms. Okafor", "okafor")
	await T.say("okafor", ["Hey, hey! The Job Fair is in a few weeks. Real employers, real summer jobs.",
		"Picture this: a manager has 50 applications and 10 minutes. What makes them call you?",
		"First, the big picture. Automation is technology doing tasks people did. Globalization is work and trade crossing borders."])
	await Kit.sort(T, {"title": "Automation or globalization?", "kind": "forces", "key": "q-forces", "label": "Automation or globalization",
		"intro": "Sort each one.", "bins": FORCES, "items": _force_items(FORCE_ITEMS.slice(0, 6))})
	await T.ask("okafor", {"text": "At some oil sands mines, haul trucks drive themselves. What happened to the jobs?", "opts": [
		["Fewer people drive trucks, but more people monitor, program and repair them.", true, "Yes. Automation disrupts and creates."],
		["All the jobs disappeared.", false, "New tasks appeared: monitoring, programming, repair."],
		["Nothing changed.", false, "The driving jobs changed a lot."]]}, "q-trucks", "Automation: disrupts and creates")


func posting(T) -> void:
	await T.say("okafor", "Pick a posting from the Job Fair board. You’ll apply for it, for practice.")
	var opts := []
	for k in POSTING_KEYS:
		var p: Dictionary = POSTINGS[k]
		opts.append({"k": k, "title": p.title, "icon": p.icon, "lines": [["Where", p.biz], ["Must have", "; ".join(p.must)], ["Assets", "; ".join(p.assets)]]})
	var r: Dictionary = await Kit.pick(T, {"id": "posting", "title": "Job Fair postings", "kind": "pickposting", "noReason": true,
		"intro": "Pick one. Read what each one must have, and what is only an asset.", "options": opts})
	ms(T.S).post = str(r.pick)
	T.give("posting")
	T.refresh()
	await T.typed({"id": "future", "min": 8, "title": "In 10 years", "prompt": "How could automation or globalization change the %s job in 10 years?" % str(P(T.S).title).to_lower()})


func hunch(T) -> void:
	story(T.S).jasOut = 1
	T.refresh()
	await quest(T, "Jas is at the Job Centre, looking down", "jas")
	await T.say("jas", ["Thirty applications. Not one call back.",
		"I don’t get it. My résumé looks so professional. I made it at the library in 30 seconds.",
		"Am I just... not hireable?"])
	await T.say("you", ["I don’t know what managers look for yet. But I’m about to find out.",
		"I’ll keep notes. Don’t give up."])
	story(T.S).jas1 = 1
	T.give("job_notes")
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Ms. Okafor about Jas", "okafor")
	await T.say("okafor", ["Thirty applications, no calls. That usually means the résumé isn’t telling them anything.",
		"Now do Step 1 of your project: a real posting, and how it could change.",
		"Next time: where the labour market is moving."])


# ── Chapter 2: where the market is moving ──
func trends(T) -> void:
	await quest(T, "Ms. Okafor has some labour market data", "okafor")
	await T.say("okafor", ["Smart job seekers ask: where are the jobs GOING? Industries can be growing, stable or declining.",
		"In Alberta, health care jobs grew about 15% from 2022 to 2025. Across Canada, 9%.",
		"Construction dropped 3.1% in one year. But is one year enough to call it declining?"])
	await Kit.sort(T, {"title": "Which way is it moving?", "kind": "trends", "key": "q-trends", "label": "Growing, stable, declining, or not enough data",
		"intro": "Look at how long the data covers before you decide.", "bins": TRENDS, "items": _trend_items(TREND_ITEMS)})
	await T.ask("okafor", JOBQS[3], "q-lmi", "Where to find labour market information")


func stack(T) -> void:
	await quest(T, "Mr. Huang at Valley Market wants to show you something", "huang")
	await T.say("huang", ["Look at this stack. Fifty résumés for one clerk job.",
		"Forty say the same thing: “Hard worker. Team player. Detail-oriented.” No examples. Same font, even.",
		"Want to see what my 10 minutes feel like?"])
	await _rushing(T, "ch2", 2, false)
	await _rush_line(T, "ch2")
	await T.say("huang", ["The ones I call tell me what they DID. “Counted the till for the school store.” Now that’s a clerk."])
	story(T.S).stack = 1
	T.toast("Added to your Job notes: the stack")
	T.save()


func end2(T) -> void:
	await quest(T, "Tell Ms. Okafor about the stack", "okafor")
	await T.typed({"id": "industry", "min": 8, "title": "Your posting’s industry",
		"prompt": "Is your posting’s industry growing, stable or declining? What evidence would you look for, and where?"})
	await T.say("okafor", ["Now do Step 2 of your project: your industry, with evidence: a number, a source and the years.",
		"Next time: your résumé and your personal brand."])


# ── Chapter 3: résumé and brand ──
func leo(T) -> void:
	await quest(T, "Ms. Okafor wants you to meet Leo’s résumé", "okafor")
	await T.say("okafor", ["Leo is 15. No “real” job yet. But he coached his brother’s soccer team, volunteered at the library and has his First Aid.",
		"That’s human capital. A résumé shows it on one page, tailored to the posting."])
	await T.ask("okafor", rewrite_q(0), "q-rewrite", "Rewrite a weak résumé line")
	await T.ask("okafor", JOBQS[1], "q-tailor", "Why tailor a résumé")


func jasres(T) -> void:
	await quest(T, "Look at Jas’s résumé with Jas", "jas")
	await T.say("jas", ["Here it is. The ResumeRocket kiosk made it. Be honest."])
	await Kit.inspect(T, {"title": "Jas’s résumé (ResumeRocket)", "kind": "jasres", "key": "story-jasres",
		"label": "Jas’s résumé: find what keeps it from getting calls", "find": "Find the 4 problems", "cols": 3,
		"intro": "Tap everything that would make a manager skip this résumé.",
		"spots": [
			{"id": "buzz", "label": "“Hard worker, team player, detail-oriented.”", "bad": true, "why": "The same buzzwords as 40 other résumés, with no examples.", "hint": "What did 40 other résumés say?"},
			{"id": "obj", "label": "Objective: “To get a job.”", "bad": true, "why": "Not tailored to any posting."},
			{"id": "duties", "label": "Shoe store: “Did duties as needed.”", "bad": true, "why": "Vague. What did Jas actually do?"},
			{"id": "email", "label": "Email: shoeking2000@mail.com", "bad": true, "why": "Unprofessional email."},
			{"id": "name", "label": "Name and phone number at the top", "fine": "That’s exactly where they go."},
			{"id": "onepage", "label": "Fits on one page", "fine": "One page is right."}]})
	await T.say("jas", ["So it says nothing about me. Every job, the same nothing.",
		"Where did the kiosk get “To get a job”?!"])
	story(T.S).rocketOut = 1
	T.refresh()
	await quest(T, "Visit the ResumeRocket kiosk at the library", "rocketguy")
	await T.say("rocketguy", ["ResumeRocket! One résumé for every job! Thirty seconds! No thinking required!",
		"Tailoring? What’s that, like pants?"])
	story(T.S).rocket = 1
	T.toast("Added to your Job notes: ResumeRocket")
	T.save()


func brand(T) -> void:
	await quest(T, "Go home and work on your own résumé and brand", "table")
	await T.typed({"id": "brand", "min": 15, "title": "My personal brand statement",
		"prompt": "Write one or two sentences that tell an employer who you are and what you bring, for the %s posting." % str(P(T.S).title).to_lower()})
	await Kit.chips(T, {"id": "evidence", "title": "Match my evidence to the posting", "kind": "evidence",
		"intro": "The posting wants: [b]%s[/b]. Which of your experiences show it?" % ", ".join(P(T.S).skills),
		"groups": [{"k": "x", "label": "My evidence", "min": 2, "max": 4, "opts": [
			{"k": "vol", "label": "Volunteering"}, {"k": "coach", "label": "Coaching or helping younger kids"},
			{"k": "club", "label": "A club or team"}, {"k": "cert", "label": "A certificate (like First Aid)"},
			{"k": "job", "label": "A small job (babysitting, yard work)"}, {"k": "school", "label": "A school project or role"}]}],
		"texts": [{"k": "line", "label": "One strong résumé line (an action verb and a detail)", "min": 10}], "save": "Save"})
	T.give("resume_draft")


func end3(T) -> void:
	await quest(T, "Tell Ms. Okafor about ResumeRocket", "okafor")
	await T.say("okafor", ["One résumé for every job? That explains the stacks.",
		"Now do Step 3 of your project: your résumé and brand, tailored to your posting.",
		"Next time: interviews. And the Job Fair!"])


# ── Chapter 4: the interview ──
func star(T) -> void:
	await quest(T, "Ms. Okafor wants to teach you STAR", "okafor")
	await T.say("okafor", ["Leo got an interview. “Tell me about a time you solved a problem.” He froze. Then he remembered STAR: Situation, Task, Action, Result."])
	var items := []
	for x in STAR:
		items.append({"id": x[0], "text": x[1]})
	await Kit.order(T, {"title": "Put Leo’s STAR answer in order", "kind": "star", "key": "q-star", "label": "STAR: put the answer in order",
		"intro": "Use the arrows to put the four parts in STAR order.", "items": items, "start": ["A", "S", "R", "T"],
		"answer": ["S", "T", "A", "R"], "hint": "Situation, Task, Action, Result."})
	await Kit.sort(T, {"title": "Requirement or asset?", "kind": "req", "key": "q-req", "label": "Requirements and assets in a posting",
		"intro": "A [b]requirement[/b] is a must. An [b]asset[/b] is nice to have.",
		"bins": [{"id": "must", "label": "Requirement", "icon": "✅"}, {"id": "asset", "label": "Asset", "icon": "⭐"}], "items": _req_items(REQ_ITEMS)})
	await T.ask("okafor", JOBQS[2], "q-adv", "What self-advocacy looks like")


func interview(T) -> void:
	var m := ms(T.S)
	m.scene = "fair"
	T.refresh()
	var p: Dictionary = P(T.S)
	var boss := str(p.boss)
	await quest(T, "The Job Fair is open at the Community Centre! Find %s’s table." % str(p.biz), boss)
	await T.say(boss, ["Hello! You’re here for the %s job? Have a seat. Let’s talk." % str(p.title).to_lower()])
	if (m.mock as Dictionary).is_empty():
		m.mock = {"got": 0, "asked": {}}
	var Qs := [
		["q-mock-you", {"text": "Tell me about yourself.", "opts": [
			["My brand statement: who I am, what I bring, and why it fits this job, in a few sentences.", true, "Clear and confident. Good start."],
			["Um, I’m 15. I like pizza.", false, "Tell them what you bring to the job."],
			["Everything, from when I was born.", false, "Keep it short and about the job."]]}],
		["q-mock-star", {"text": "Tell me about a time you solved a problem.", "opts": [
			["A STAR answer: the situation, my task, what I did, and how it turned out.", true, "I can picture it. That’s what I need."],
			["“I’m a good problem solver.”", false, "That’s a claim. Show me with a story."],
			["“I don’t really have problems.”", false, "Everyone has. Pick a real one."]]}],
		["q-mock-why", {"text": "Why do you want this job?", "opts": [
			["Something specific about this job and this place, and how my skills fit what the posting asks for.", true, "You read the posting. I like that."],
			["“I need money.”", false, "True, but tell them why THIS job."],
			["“My mom made me apply.”", false, "Tell them what draws you to it."]]}],
		["q-mock-adv", {"text": "Anything we should know about your availability?", "opts": [
			["“I have hockey on Thursday evenings. Could I be scheduled on other days?”", true, "Thanks for telling me. Easy to plan around."],
			["“No.” Then miss Thursdays without saying.", false, "Speak up early. That’s self-advocacy."],
			["“I only work when I feel like it.”", false, "Be clear and polite about real needs."]]}]]
	for q in Qs:
		if (m.mock.asked as Dictionary).has(q[0]):
			continue
		var r: Dictionary = await T.ask(boss, q[1], q[0], "Mock interview: " + str(q[1].text))
		m.mock.asked[q[0]] = 1
		if bool(r.first):
			m.mock.got = int(m.mock.got) + 1
		T.save()
		T.refresh()
	m.win = int(m.mock.got) >= POINTS_TO_WIN
	T.save()
	await T.say(boss, ["I’d hire you. That was one of the best interviews today.", "Do you have a question for me?"] if m.win else
		["Thank you. You’re not quite ready yet. Practise your STAR answers.", "You can replay this chapter from the Menu and try again."])
	if m.win:
		await T.say("you", "Yes: what does a great first week look like here?")
		await T.say(boss, "Now THAT is a good question.")
		T.give("job_offer")
		T.confetti()


func clinic(T) -> void:
	await quest(T, "Ms. Okafor wants you at the résumé clinic table", "okafor")
	await T.say("okafor", ["People keep showing up with ResumeRocket résumés. Want to help them tailor? Start with Jas."])
	await T.ask("jas", rewrite_q(1), "q-clinic", "Résumé clinic: help Jas rewrite a line")
	await T.say("jas", ["“Helped 40 customers a day find the right shoe size.” That’s me! That’s what I did!",
		"I’m sending it to the bank’s customer service posting. Right now."])
	await T.say("huang", "Three people from your clinic just handed me real résumés. I’m calling all three.")
	story(T.S).clinic = 1
	T.save()
	await Kit.hero(T, {"who": "okafor", "lines": ["Employers want this table at every Job Fair from now on.",
		"A table where people learn to show what they can really do. We’re calling it the {name} Résumé Clinic."],
		"medal": "Get Hired medal", "kicker": "Job Fair", "title": "The {name} Résumé Clinic",
		"thanks": [["jas", "The bank called me back! Interview Monday!"]], "reply": ["Thanks! Show, don’t just tell. Every line."]})
	story(T.S).hero = 1
	ms(T.S).scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your brand statement to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	await finish(T, bool(m.win))
	await T.say("okafor", ["A job offer AND a clinic named after you. Big play!" if m.win else "A clinic named after you! Next time, ace the interview too.",
		"Your My Plan wall has a new page.",
		"Now do Step 4 of your project: STAR notes for your mock interview.",
		"Show your teacher your report: Menu, then Report for my teacher."])


# ── The My Plan page and the report ──
func plan_page(S: Dictionary) -> Array:
	var brand := str(S.typed.get("brand", {}).get("text", "—"))
	return ["Get Hired", "Posting: %s. My brand: %s" % [str(P(S).get("title", "?")), brand]]


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var head := [["Posting", "%s at %s" % [str(P(S).title), str(P(S).biz)] if str(m.get("post", "")) != "" else "not picked yet"]]
	if not (m.get("mock", {}) as Dictionary).is_empty():
		head.append(["Mock interview", "%d of 4 (%s)" % [int(m.mock.got), "job offered" if m.win else "goal not reached"]])
	var out := [{"title": "Get Hired", "rows": head}]
	var rs := []
	for k in (m.get("rushes", {}) as Dictionary):
		var x: Dictionary = m.rushes[k]
		rs.append(["Résumé Rush", str(Kit.TIER_WORD.get(str(x.get("tier", "")), ""))])
	if rs.size():
		out.append({"title": "Résumé Rush", "rows": rs})
	out.append({"title": "The copy-paste résumés", "text": ("Solved: ran the résumé clinic at the Job Fair; Jas got a call back, and the clinic was named after them." if story(S).has("hero") else ("Found ResumeRocket." if story(S).has("rocket") else ("Collecting clues." if story(S).has("jas1") else "Not started.")))})
	return out


func items() -> Dictionary:
	var it: Dictionary = super.items()
	it.posting = {"name": "Posting", "about": "Your Job Fair posting"}
	it.job_notes = {"name": "Job notes", "about": "The copy-paste résumés"}
	it.resume_draft = {"name": "My résumé draft", "about": "Brand and evidence"}
	it.job_offer = {"name": "Job offer", "about": "Your practice job offer"}
	it.get_hired_medal = {"name": "Get Hired medal", "about": "The Résumé Clinic"}
	return it


func bag(S: Dictionary) -> Array:
	var m := ms(S)
	var T = Engine.get_main_loop().root.get_node("Town")
	var rich := func(text: String) -> Callable: return func(body): body.add_child(T.ui.label(text))
	var out := []
	if str(m.get("post", "")) != "":
		var p: Dictionary = P(S)
		out.append({"name": "Posting: " + str(p.title), "about": str(p.biz),
			"view": rich.call("%s at %s\nMust have: %s\nAssets: %s\nSkills: %s" % [str(p.title), str(p.biz), "; ".join(p.must), "; ".join(p.assets), ", ".join(p.skills)])})
	if S.typed.has("brand"):
		var e: Dictionary = S.typed.get("evidence", {}) if S.typed.get("evidence") is Dictionary else {}
		out.append({"name": "My résumé draft", "about": "Brand and evidence",
			"view": rich.call("Brand statement: %s\nEvidence: %s\nA strong line: %s" % [str(S.typed.brand.get("text", "")), ", ".join(e.get("x", [])), str(e.get("line", ""))])})
	if story(S).has("jas1"):
		out.append({"name": "Job notes", "about": "The copy-paste résumés", "view": rich.call("\n\n".join(_notes(S)))})
	if m.get("win", false):
		out.append({"name": "Job offer", "about": str(P(S).get("biz", "")), "view": rich.call("Job offer: %s (practice)." % str(P(S).get("title", "")))})
	if story(S).has("hero"):
		out.append({"name": "Get Hired medal", "about": "The %s Résumé Clinic" % T.player_name(), "view": rich.call("Get Hired: show, don’t just tell. Every line.")})
	return out


func _notes(S: Dictionary) -> Array:
	var s := story(S)
	var li := []
	if s.has("jas1"): li.append("Jas: 30 applications, no calls. The résumé “looks so professional.” Made at the library in 30 seconds.")
	if s.has("stack"): li.append("Mr. Huang’s stack: 50 résumés, 40 with the same words: “hard worker, team player, detail-oriented.” No examples.")
	if s.has("rocket"): li.append("Jas’s résumé: buzzwords, “To get a job,” “did duties as needed,” and an unprofessional email. It came from the ResumeRocket kiosk: one résumé for every job.")
	if s.has("clinic"): li.append("The clinic: Jas rewrote a line to show what they really did, and applied to the bank.")
	if s.has("hero"): li.append("The Résumé Clinic: at every Job Fair. Show, don’t just tell.")
	return li


# ── Idle talk (v1's lines) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var m := ms(S)
	var s := story(S)
	var done: bool = m.get("finished", false)
	match pid:
		"okafor": return "Show, don’t just tell. Every line." if done else "Your next goal is on the gold line at the top."
		"jas": return "Interview at the bank on Monday! My résumé finally sounds like me." if s.has("hero") else ("One résumé for every job. That was my problem." if s.has("rocket") else ("Thirty applications. Not one call." if s.has("jas1") else "Hi!"))
		"huang": return "Fifty résumés. Forty the same. Tell me what you DID." if s.has("stack") else "Fresh bananas! Green, but fresh."
		"bea": return "A clean chain is a happy chain. A tailored résumé is a hired helper."
		"rocketguy": return "ResumeRocket! One résumé for every job! Thirty seconds!"
		"osei": return "Day camp leaders wanted! Tell me what you did with kids."
		"librarian": return "The kiosk is gone. The “Tailor It” worksheet is a hit." if s.has("hero") else "Free computers! Résumé templates on the second shelf. The kiosk is... popular."
		"grandpa": return "I got my first job by walking in and asking."
		"sam": return "Welcome to the bank! I’d tell you a joke about jobs, but I’m still working on it."
		"nurse": return "Wear a helmet. I mean it."
		"mayor": return "Town Hall: where the town decides things. Slowly."
		"avery": return "Everyone is talking about the Job Fair."
		"dev": return "Job Bank, ALIS, job forecasts. That’s where I look."
		"rosa": return "A résumé that shows what you did? That’s the one that gets calls."
		"worker": return "Hard hat on, boots on, every day. Safety first, then the work."
		"agent": return "SIN numbers, EI and pensions: that’s what we’re here for."
	return null


func use(thing: String, T) -> void:
	match thing:
		"table":
			await T.say("", "The kitchen table. Good for writing résumés.")
		_:
			await super.use(thing, T)


# ── Between lessons (v1's HELPS, GOSSIP and mail) ──
func helps() -> Array:
	return [
		{"id": "lm9-force", "who": "avery", "after": 0, "pay": 600, "label": "Automation or globalization", "ask": "I’m writing a report. Is each one automation or globalization?"},
		{"id": "lm9-noexp", "who": "grandpa", "after": 0, "pay": 500, "label": "Job search questions", "ask": "My grandson is looking for his first job. Can I ask you something?"},
		{"id": "lm9-trend", "who": "dev", "after": 1, "pay": 800, "label": "Growing, stable or declining?", "ask": "Which of these industries are really growing? I’m job hunting."},
		{"id": "lm9-lmi", "who": "librarian", "after": 1, "pay": 500, "label": "Labour market information", "ask": "A patron asked me something. Can you answer it?"},
		{"id": "lm9-rewrite", "who": "rosa", "after": 2, "pay": 800, "label": "Rewrite a weak line", "ask": "My résumé sounds so blah. Can you help me fix a line?"},
		{"id": "lm9-req", "who": "worker", "after": 3, "pay": 800, "label": "Requirements or assets", "ask": "This posting confuses me. What do they need, and what’s just nice to have?"},
		{"id": "lm9-adv", "who": "sam", "after": 3, "pay": 500, "label": "Self-advocacy", "ask": "I have an interview tomorrow. Can I ask you something?"},
		{"id": "lm9-rush", "who": "nurse", "after": 1, "pay": 800, "label": "An extra Résumé Rush", "ask": "We’re hiring nurse aides. Want to help me sort the résumés?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"lm9-force":
			var t := force_task(seed)
			var g: String = await Kit.sort(T, {"title": "Help Avery: automation or globalization?", "kind": "help-sort",
				"intro": "[b]Automation[/b]: technology doing tasks people did. [b]Globalization[/b]: work and trade crossing borders.",
				"bins": FORCES, "items": _force_items(t)})
			await T.say("avery", "Both change jobs, and both create new ones. Report done!")
			return g
		"lm9-noexp":
			var r: Dictionary = await T.ask("grandpa", JOBQS[seed % JOBQS.size()], "help-noexp", "Help: job search")
			return str(r.tier)
		"lm9-trend":
			var t := trend_task(seed)
			var g: String = await Kit.sort(T, {"title": "Help Dev: which way is it moving?", "kind": "help-sort",
				"intro": "Look at how long the data covers before you decide.", "bins": TRENDS, "items": _trend_items(t)})
			await T.say("dev", "One month isn’t a trend. I’ll remember that.")
			return g
		"lm9-lmi":
			var r: Dictionary = await T.ask("librarian", JOBQS[3 - (seed % 2) * 2], "help-lmi", "Help: labour market information")
			return str(r.tier)
		"lm9-rewrite":
			var r: Dictionary = await T.ask("rosa", rewrite_q(seed), "help-rewrite", "Help: rewrite a weak line")
			return str(r.tier)
		"lm9-req":
			var t := req_task(seed)
			var g: String = await Kit.sort(T, {"title": "Help Mo: requirement or asset?", "kind": "help-sort",
				"intro": "A [b]requirement[/b] is a must. An [b]asset[/b] is nice to have.",
				"bins": [{"id": "must", "label": "Requirement", "icon": "✅"}, {"id": "asset", "label": "Asset", "icon": "⭐"}], "items": _req_items(t)})
			await T.say("worker", "So I can still apply without the assets. Good.")
			return g
		"lm9-adv":
			var r: Dictionary = await T.ask("sam", JOBQS[2 if (seed % 2) != 0 else 1], "help-adv", "Help: self-advocacy")
			return str(r.tier)
		"lm9-rush":
			var model = load("res://games/gethired/resume.gd").new()
			var t: String = await play_floor(T, model, 3, "okafor", {"title": "Résumé Rush: an extra stack",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


func gossip() -> Array:
	return [
		{"id": "g-huang-0", "who": "huang", "after": -1, "lines": ["I posted one job. I got fifty résumés.", "Forty of them say “hard worker, team player, detail-oriented.” Exactly that."]},
		{"id": "g-lin-0", "who": "librarian", "after": -1, "lines": ["We have a new kiosk by the door. ResumeRocket.", "It prints a résumé in 30 seconds. The line is very long."]},
		{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["I got my first job by walking in and asking.", "Then I worked so hard they never let me leave. For 20 years."]},
		{"id": "g-jas-1", "who": "jas", "after": 0, "lines": ["Thirty applications. Thirty! Not one call back.", "My résumé looks so professional, too."]},
		{"id": "g-bea-1", "who": "bea", "after": 0, "lines": ["I need a helper who can fix a flat. One applicant said “problem solver.”", "I asked how. They said, “It’s on my résumé.”"]},
		{"id": "g-osei-2", "who": "osei", "after": 1, "lines": ["The day camp got twenty résumés. Eighteen were the same words.", "The two I called? They told me what they actually did with kids."]},
		{"id": "g-dev-2", "who": "dev", "after": 1, "lines": ["Health care jobs grew about 15% in three years in Alberta.", "My cousin’s applying to be a nurse aide. Smart move."]},
		{"id": "g-rocket-3", "who": "rocketguy", "after": 2, "lines": ["ResumeRocket: one résumé for every job! Why write more?", "What’s a “posting”? Never mind. Next!"]},
		{"id": "g-jas-3", "who": "jas", "after": 2, "lines": ["I rewrote one line: “Helped 40 customers a day find the right shoe size.”", "It feels like ME now."]},
		{"id": "g-jas-4", "who": "jas", "after": 3, "lines": ["I got hired! Customer service at the bank!", "They said my résumé was the only one that told them something real."]},
		{"id": "g-okafor-4", "who": "okafor", "after": 3, "lines": ["The {name} Résumé Clinic table was the busiest spot at the fair.", "Employers are asking if we can do it every month."]},
		{"id": "g-lin-4", "who": "librarian", "after": 3, "lines": ["The ResumeRocket kiosk is gone. A “Tailor It” worksheet is there now.", "People line up for that instead."]}]


func mail(T, ch: int, seed: int) -> String:
	var k := mail_kind(seed, ch)
	await T.say("", "A letter from Ms. Okafor.")
	match k:
		"force":
			var t := force_task(seed)
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor",
				"intro": "“Automation or globalization?”", "bins": FORCES, "items": _force_items(t)})
		"trend":
			var t := trend_task(seed)
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor",
				"intro": "“Growing, stable, declining, or not enough data?”", "bins": TRENDS, "items": _trend_items(t)})
		"rewrite":
			var r: Dictionary = await T.ask("okafor", rewrite_q(seed), "mail-rewrite-%d" % ch, "Town Mail: a weak résumé line")
			return str(r.tier)
	var t := req_task(seed)
	return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor", "intro": "“Requirement or asset?”",
		"bins": [{"id": "must", "label": "Requirement", "icon": "✅"}, {"id": "asset", "label": "Asset", "icon": "⭐"}], "items": _req_items(t)})
