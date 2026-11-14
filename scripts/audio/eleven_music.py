#!/usr/bin/env python3
"""Realm v2 music from ElevenLabs (Eleven Music API, POST /v1/music).

The list of tracks is art/realm2/music.json. For each track this script:
  1. calls ElevenLabs once and keeps the raw MP3 in art/realm2/music-src/<name>.mp3 with a record
     (<name>.json: prompt, model, length, date), so a track is paid for once;
  2. makes the game file godot/story-engine/assets/realm2/music/<name>.ogg (OGG Vorbis). With "loop": true the
     end is cross-faded into the start, so the track loops with no seam in Godot (set AudioStreamOggVorbis.loop).
A track is generated again only when its prompt, model, length or instrumental flag changes, or with --force.

  python3 scripts/audio/eleven_music.py --dry            # what would be generated and the rough cost; no calls
  python3 scripts/audio/eleven_music.py                  # generate new/changed tracks, then rebuild the .ogg files
  python3 scripts/audio/eleven_music.py emberdale_day    # only tracks whose name contains this
  python3 scripts/audio/eleven_music.py --force NAME     # pay for NAME again
  python3 scripts/audio/eleven_music.py --ogg-only       # rebuild the .ogg files from the kept MP3s; no calls

API key (ElevenLabs Python SDK, `pip install --user elevenlabs`): $ELEVENLABS_API_KEY, else .env.local in the
project (gitignored; made by `npx -y @elevenlabs/cli@latest onboard init`), else ~/.config/elevenlabs/api_key. Never put the key in this repo (it is public).
The game never calls ElevenLabs; only this script does.
Licence: check https://elevenlabs.io/music-terms covers the use before publishing tracks on the site.
"""
import argparse, datetime, hashlib, json, os, pathlib, subprocess, sys, tempfile

from dotenv import load_dotenv
from elevenlabs import ElevenLabs

ROOT = pathlib.Path(__file__).resolve().parents[2]
LIST = ROOT / "art/realm2/music.json"
SRC = ROOT / "art/realm2/music-src"
OUT = ROOT / "godot/story-engine/assets/realm2/music"
PRICE_PER_MIN = 0.15   # USD, rough (reported price on paid plans); only used for the --dry estimate
MAX_SPEND_MIN = 6.0    # more minutes than this in one run needs --yes


def load_key():
    """Puts ELEVENLABS_API_KEY in the environment (the SDK reads it there): from the environment, else the project's
    .env.local (gitignored; written by `npx @elevenlabs/cli onboard`), else ~/.config/elevenlabs/api_key."""
    if os.environ.get("ELEVENLABS_API_KEY", "").strip():
        return
    load_dotenv(ROOT / ".env.local")
    if os.environ.get("ELEVENLABS_API_KEY", "").strip():
        return
    f = pathlib.Path.home() / ".config/elevenlabs/api_key"
    if f.exists() and f.read_text().strip():
        os.environ["ELEVENLABS_API_KEY"] = f.read_text().strip()
        return
    sys.exit("No ElevenLabs key: run `npx -y @elevenlabs/cli@latest onboard init` in the project folder")


def spec_hash(t, model):
    s = json.dumps([t["prompt"], model, t.get("seconds"), t.get("instrumental", True)], sort_keys=True)
    return hashlib.sha1(s.encode()).hexdigest()[:12]


def generate(name, t, model, client):
    ms = int(t["seconds"] * 1000) + (int(t.get("fade", 4) * 1000) if t.get("loop") else 0)
    inst = t.get("instrumental", True)
    try:
        audio = client.music.compose(prompt=t["prompt"], music_length_ms=ms, model_id=model,
                                     force_instrumental=inst, output_format="mp3_48000_192")
        data = b"".join(audio)
    except Exception as e:   # bad_prompt errors carry a suggested rewording; show it
        sys.exit(f"{name}: ElevenLabs error: {e}")
    SRC.mkdir(parents=True, exist_ok=True)
    (SRC / f"{name}.mp3").write_bytes(data)
    rec = {"name": name, "prompt": t["prompt"], "model": model, "length_ms": ms,
           "instrumental": inst, "hash": spec_hash(t, model),
           "date": datetime.date.today().isoformat(), "source": "ElevenLabs Eleven Music API"}
    (SRC / f"{name}.json").write_text(json.dumps(rec, indent=2) + "\n")
    print(f"generated {name} ({ms / 1000:.0f} s)")


def duration(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def make_ogg(name, t):
    mp3 = SRC / f"{name}.mp3"
    OUT.mkdir(parents=True, exist_ok=True)
    ogg = OUT / f"{name}.ogg"
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(mp3)]
    if t.get("loop"):
        L, f = duration(mp3), float(t.get("fade", 4))
        # body = [f, L-f]; then the tail [L-f, L] fading out mixed with the head [0, f] fading in.
        # Played in a loop, the mix runs straight on into body's first sample (= head's continuation): no seam.
        flt = (f"[0]atrim={f}:{L - f},asetpts=N/SR/TB[b];"
               f"[0]atrim={L - f}:{L},asetpts=N/SR/TB,afade=t=out:d={f}:curve=qsin[t];"
               f"[0]atrim=0:{f},asetpts=N/SR/TB,afade=t=in:d={f}:curve=qsin[h];"
               f"[t][h]amix=inputs=2:normalize=0[x];[b][x]concat=n=2:v=0:a=1[o]")
        cmd += ["-filter_complex", flt, "-map", "[o]"]
    cmd += ["-c:a", "libvorbis", "-q:a", str(t.get("quality", 5)), str(ogg)]
    subprocess.run(cmd, check=True)
    print(f"made {ogg.relative_to(ROOT)} ({duration(ogg):.1f} s{', loops' if t.get('loop') else ''})")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("only", nargs="?", default="")
    ap.add_argument("--dry", action="store_true")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--ogg-only", action="store_true")
    ap.add_argument("--yes", action="store_true", help=f"allow more than {MAX_SPEND_MIN} minutes in one run")
    a = ap.parse_args()
    spec = json.loads(LIST.read_text())
    model = spec.get("model", "music_v1")
    tracks = {n: t for n, t in spec["tracks"].items() if a.only in n}
    todo = []
    for n, t in tracks.items():
        rec = SRC / f"{n}.json"
        old = json.loads(rec.read_text()).get("hash") if rec.exists() else None
        if a.force or old != spec_hash(t, model):
            todo.append(n)
    mins = sum(tracks[n]["seconds"] + (tracks[n].get("fade", 4) if tracks[n].get("loop") else 0) for n in todo) / 60
    if a.dry or a.ogg_only:
        if a.dry:
            for n in todo:
                print(f"would generate {n}: {tracks[n]['seconds']} s, {model}")
            print(f"{len(todo)} track(s), about {mins:.1f} min, roughly ${mins * PRICE_PER_MIN:.2f}")
            return
    else:
        if mins > MAX_SPEND_MIN and not a.yes:
            sys.exit(f"{mins:.1f} minutes of music in one run: run with --yes to go ahead (or --dry to see the list)")
        if todo:
            load_key()
            # The SDK reads the variable when it is imported, before load_key runs, so pass it in.
            client = ElevenLabs(api_key=os.environ["ELEVENLABS_API_KEY"])
        for n in todo:
            generate(n, tracks[n], model, client)
    for n, t in tracks.items():
        if (SRC / f"{n}.mp3").exists():
            make_ogg(n, t)
        else:
            print(f"skip {n}: not generated yet")


if __name__ == "__main__":
    main()
