"""Make one start-to-end video take with OpenRouter's Video API, inside the film budget.

usage: zsh -ic 'python3 -I or_video.py --film-dir FILM --first start.png --last end.png --prompt-file p.txt --out FILM/take-1.mp4 [--model M] [--resolution R] [--duration S] [--dry-run]'

Default: MiniMax H3 (minimax/hailuo-3), 2K, 6 s, no audio. Cheap motion draft: --model alibaba/happywan --resolution 720p.
Prices come from the live catalogue (pricing_skus); the "from" price on the website is the lowest resolution.
Submits, polls every 20 s (a take takes 2-8 min), downloads, records the real cost in FILM/spend.log.
Run several takes in parallel as background commands; each checks the budget before it submits.
"""
import argparse, base64, json, mimetypes, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spend

p = argparse.ArgumentParser()
p.add_argument("--film-dir", required=True)
p.add_argument("--first", required=True)
p.add_argument("--last", required=True)
p.add_argument("--prompt-file", required=True)
p.add_argument("--out", required=True)
p.add_argument("--model", default="minimax/hailuo-3")
p.add_argument("--resolution", default=None, help="default: the model's highest listed resolution")
p.add_argument("--duration", type=int, default=6)
p.add_argument("--aspect", default="16:9")
p.add_argument("--budget", type=float, default=spend.DEFAULT_BUDGET)
p.add_argument("--allow-over", action="store_true")
p.add_argument("--dry-run", action="store_true")
a = p.parse_args()

cat = {m["id"]: m for m in spend.public(spend.API + "/videos/models")["data"]}
m = cat.get(a.model) or sys.exit(f"{a.model} is not in the OpenRouter video catalogue")
res = a.resolution or m["supported_resolutions"][-1]
if res not in m["supported_resolutions"] or a.duration not in m["supported_durations"]:
    sys.exit(f"{a.model} supports resolutions {m['supported_resolutions']} and durations {m['supported_durations']}")
if not {"first_frame", "last_frame"} <= set(m.get("supported_frame_images") or []):
    sys.exit(f"{a.model} does not take both a first and a last frame")
skus = m.get("pricing_skus") or {}
rate = float(skus.get(f"duration_seconds_{res.lower()}") or skus.get("duration_seconds_without_audio") or skus.get("duration_seconds") or 0)
if not rate:
    sys.exit(f"no per-second price found for {a.model} at {res}: {skus}")
estimate = rate * a.duration
print(f"{a.model} {res} {a.duration}s at ${rate}/s")
spend.guard(a.film_dir, estimate, a.budget, a.allow_over)
if a.dry_run:
    sys.exit("dry run: not submitted")

def frame(path, kind):
    mime = mimetypes.guess_type(path)[0] or "image/png"
    return {"type": "image_url", "image_url": {"url": f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()}, "frame_type": kind}

body = {"model": a.model, "prompt": open(a.prompt_file).read().strip(), "resolution": res, "aspect_ratio": a.aspect,
        "duration": a.duration, "generate_audio": False, "frame_images": [frame(a.first, "first_frame"), frame(a.last, "last_frame")]}
job = json.loads(spend.call(spend.API + "/videos", body))
print("submitted", job.get("id"), flush=True)
t0 = time.time()
while True:
    time.sleep(20)
    s = json.loads(spend.call(job["polling_url"]))
    print(f"{int(time.time() - t0)}s {s['status']}", flush=True)
    if s["status"] == "completed":
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        open(a.out, "wb").write(spend.call(s["unsigned_urls"][0]))
        cost = float((s.get("usage") or {}).get("cost") or estimate)
        spend.record(a.film_dir, a.model, cost, os.path.basename(a.out))
        print("saved", a.out); break
    if s["status"] in ("failed", "cancelled", "expired"):
        sys.exit(f"take {s['status']}: {json.dumps(s.get('error'))[:400]}")
