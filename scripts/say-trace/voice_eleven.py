#!/usr/bin/env python3
"""Say It, Trace It: record every line the trainer says with an ElevenLabs voice (user request 2026-12-14:
"something more human" than the device voice).

  python3 scripts/say-trace/voice_eleven.py --dry          # count what is missing and what it would cost; no calls
  python3 scripts/say-trace/voice_eleven.py --sample       # record one description only (about 60 characters)
  python3 scripts/say-trace/voice_eleven.py                # record everything still missing (asks above the cap)
  python3 scripts/say-trace/voice_eleven.py --yes          # ... without the cap

What it writes (public/materials/sci7-say-trace/):
  voice/<name>/<hash>.mp3      one clip per line or single word; the hash covers text + voice + model + settings,
                               so changing a setting records again and an unchanged line is never paid for twice
  voice-<unit>.js              window.ST.voice: { name, lines: {text: [file, ms, [word start ms…]]}, words: {word: [file, ms]} }
The trainer plays a clip when one exists and falls back to the device voice when not. Word highlighting uses the
start times ElevenLabs returns (the /with-timestamps endpoint). Speed: the trainer sets playbackRate (pitch kept).

API key: $ELEVENLABS_API_KEY, else .env.local in the main project or this worktree (gitignored), never in the repo.
Licence: River is an ElevenLabs premade voice; paid plans include commercial use of the output.
"""
import argparse, base64, hashlib, json, os, pathlib, subprocess, sys, time, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parents[2]
DIR = ROOT / "public/materials/sci7-say-trace"
VOICE = {"name": "river", "id": "SAz9YHcvj6GT2YYXdXww", "label": "River"}   # ElevenLabs premade, labelled calm (user request 2026-12-16; was the "ejan" clone)
MODEL = "eleven_multilingual_v2"
FORMAT = "mp3_44100_64"
# calm and clear for very low readers: a touch slower than natural, steady, no added style
SETTINGS = {"stability": 0.6, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True, "speed": 0.8}
CAP = 12000   # characters in one run before it asks for --yes
UNITS = {"interactions-ecosystems": "words-interactions-ecosystems.js"}


def load_key():
    k = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if k:
        return k
    for env in (ROOT / ".env.local", pathlib.Path.home() / "Documents/classroom-tools-site/.env.local"):
        if env.exists():
            for line in env.read_text().splitlines():
                if line.startswith("ELEVENLABS_API_KEY="):
                    return line.split("=", 1)[1].strip().strip('"\'')
    sys.exit("No ELEVENLABS_API_KEY (environment or .env.local).")


def clip_hash(text):
    h = hashlib.sha1(json.dumps([text, VOICE["id"], MODEL, FORMAT, SETTINGS], sort_keys=True).encode()).hexdigest()
    return h[:12]


def tts(key, text):
    """One clip with character timings. Returns (mp3 bytes, word start ms list, length ms)."""
    body = {"text": text, "model_id": MODEL, "voice_settings": SETTINGS}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE['id']}/with-timestamps?output_format={FORMAT}",
        data=json.dumps(body).encode(), method="POST",
        headers={"xi-api-key": key, "content-type": "application/json", "accept": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                d = json.load(r)
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(2 ** attempt * 2); continue
            sys.exit(f"ElevenLabs said {e.code} for {text!r}: {msg}")
        except urllib.error.URLError as e:
            if attempt < 3:
                time.sleep(2 ** attempt * 2); continue
            sys.exit(f"Network error for {text!r}: {e}")
    audio = base64.b64decode(d["audio_base64"])
    al = d.get("alignment") or d.get("normalized_alignment") or {}
    chars, starts, ends = al.get("characters", []), al.get("character_start_times_seconds", []), al.get("character_end_times_seconds", [])
    word_ms, prev_space = [], True
    for c, s in zip(chars, starts):
        if c.isspace():
            prev_space = True
        elif prev_space:
            word_ms.append(round(s * 1000)); prev_space = False
    total = round((ends[-1] if ends else 0) * 1000)
    return audio, word_ms, total


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--unit", default="interactions-ecosystems")
    ap.add_argument("--dry", action="store_true")
    ap.add_argument("--sample", action="store_true")
    ap.add_argument("--yes", action="store_true")
    a = ap.parse_args()

    want = json.loads(subprocess.check_output(["node", str(ROOT / "scripts/say-trace/voice_lines.cjs"), UNITS[a.unit]]))
    out_js = DIR / f"voice-{a.unit}.js"
    clips = DIR / "voice" / VOICE["name"]
    clips.mkdir(parents=True, exist_ok=True)
    old = {"lines": {}, "words": {}}
    if out_js.exists():
        txt = out_js.read_text()
        body = txt[txt.index("root.ST.voice = ") + len("root.ST.voice = "):]
        old = json.loads(body[:body.rindex("; })")])

    jobs = [("lines", t) for t in want["lines"]] + [("words", w) for w in want["words"]]
    if a.sample:
        jobs = [("lines", next(t for t in want["lines"] if len(t.split()) >= 6))]
    todo = [(k, t) for k, t in jobs if not (clips / f"{clip_hash(t)}.mp3").exists() or t not in old.get(k, {})]
    chars = sum(len(t) for _, t in todo)
    print(f"{len(jobs)} clips wanted, {len(todo)} to record, {chars} characters (about {chars} credits on {MODEL}).")
    if a.dry:
        return
    if chars > CAP and not a.yes:
        sys.exit(f"Over the {CAP}-character cap for one run; run again with --yes.")
    key = load_key()

    res = {"lines": dict(old.get("lines", {})), "words": dict(old.get("words", {}))}
    for i, (kind, text) in enumerate(todo, 1):
        h = clip_hash(text)
        audio, word_ms, total = tts(key, text)
        (clips / f"{h}.mp3").write_bytes(audio)
        res[kind][text] = [f"{h}.mp3", total, word_ms] if kind == "lines" else [f"{h}.mp3", total]
        print(f"  {i}/{len(todo)} {kind[:-1]}: {text[:60]!r} {total} ms")

    if not a.sample:   # drop clips for lines that are no longer in the trainer
        keep = {"lines": set(want["lines"]), "words": set(want["words"])}
        res = {k: {t: v for t, v in res[k].items() if t in keep[k]} for k in res}
        used = {v[0] for k in res for v in res[k].values()}
        for f in clips.glob("*.mp3"):
            if f.name not in used:
                f.unlink()
    manifest = {"name": VOICE["label"], "dir": f"sci7-say-trace/voice/{VOICE['name']}/", "model": MODEL,
                "lines": dict(sorted(res["lines"].items())), "words": dict(sorted(res["words"].items()))}
    out_js.write_text("/* Made by scripts/say-trace/voice_eleven.py. Do not edit by hand.\n"
                      " * Recorded voice for Say It, Trace It: text -> [clip, length ms, word start ms]. */\n"
                      "(function (root) { root.ST = root.ST || {}; root.ST.voice = "
                      + json.dumps(manifest, ensure_ascii=False, separators=(",", ":"))
                      + "; })(typeof window !== 'undefined' ? window : globalThis);\n")
    size = sum(f.stat().st_size for f in clips.glob("*.mp3"))
    print(f"Wrote {out_js.relative_to(ROOT)}: {len(res['lines'])} lines, {len(res['words'])} words, {size / 1e6:.1f} MB of clips.")


if __name__ == "__main__":
    main()
