"""Make one still with OpenRouter's Images API, inside the film budget.

usage: zsh -ic 'python3 -I or_image.py --film-dir FILM --out FILM/start-1.png --prompt-file p.txt [--ref start-2.png] [--model M] [--resolution 2K] [--dry-run]'

Default model: Nano Banana 3 (best technical accuracy in testing; judge stills on whether a subject expert
would say "that's about right", not on price). Each call makes one image; run it N times for N options.
Records the actual cost from the response in FILM/spend.log.
"""
import argparse, base64, json, mimetypes, os, sys, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spend

p = argparse.ArgumentParser()
p.add_argument("--film-dir", required=True)
p.add_argument("--out", required=True)
p.add_argument("--prompt-file", required=True)
p.add_argument("--ref", action="append", default=[], help="reference image (repeatable); for an end frame, pass the chosen start frame")
p.add_argument("--model", default="google/gemini-nano-banana-3")
p.add_argument("--resolution", default="2K")
p.add_argument("--aspect", default="16:9")
p.add_argument("--estimate", type=float, default=0.08, help="USD guess per image for the budget check (token-priced models vary)")
p.add_argument("--budget", type=float, default=spend.DEFAULT_BUDGET)
p.add_argument("--allow-over", action="store_true")
p.add_argument("--dry-run", action="store_true")
a = p.parse_args()

def data_url(path):
    mime = mimetypes.guess_type(path)[0] or "image/png"
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()

body = {"model": a.model, "prompt": open(a.prompt_file).read().strip(), "aspect_ratio": a.aspect, "n": 1}
if a.resolution:
    body["resolution"] = a.resolution
if a.ref:
    body["input_references"] = [{"type": "image_url", "image_url": {"url": data_url(r)}} for r in a.ref]

spend.guard(a.film_dir, a.estimate, a.budget, a.allow_over)
if a.dry_run:
    print("dry run: request ok to send", {k: v for k, v in body.items() if k not in ("prompt", "input_references")}); sys.exit()

res = json.loads(spend.call(spend.API + "/images", body))
img = res["data"][0]
data = base64.b64decode(img["b64_json"]) if img.get("b64_json") else urllib.request.urlopen(img["url"], timeout=120).read()
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
open(a.out, "wb").write(data)
cost = float((res.get("usage") or {}).get("cost") or a.estimate)
spend.record(a.film_dir, a.model, cost, os.path.basename(a.out))
print("saved", a.out, len(data), "bytes")
