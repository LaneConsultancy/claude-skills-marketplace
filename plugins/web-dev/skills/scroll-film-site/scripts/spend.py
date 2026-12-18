# Shared helpers for the OpenRouter scripts: API key, requests, and the per-film spend ledger.
# The ledger is <film_dir>/spend.log, one line per paid call: "ISO-time<TAB>model<TAB>usd<TAB>note".
# ponytail: a flat text ledger, not a DB; one film per folder.
import datetime, json, os, sys, urllib.error, urllib.request

API = "https://openrouter.ai/api/v1"
DEFAULT_BUDGET = float(os.environ.get("SCROLL_FILM_BUDGET", "5"))


def key():
    k = os.environ.get("OPENROUTER_API_KEY")
    if not k:
        sys.exit("OPENROUTER_API_KEY is not set. Add `export OPENROUTER_API_KEY=...` to ~/.zshrc, then run via `zsh -ic`.")
    return k


def call(url, body=None, timeout=300):
    assert url.startswith(API + "/"), url  # the key only ever goes to OpenRouter
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": "Bearer " + key(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"OpenRouter HTTP {e.code}: {e.read().decode()[:600]}")


def public(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.loads(r.read())


def spent(film_dir):
    p = os.path.join(film_dir, "spend.log")
    if not os.path.exists(p):
        return 0.0
    return sum(float(l.split("\t")[2]) for l in open(p) if l.count("\t") >= 2)


def guard(film_dir, estimate, budget, over):
    total = spent(film_dir)
    print(f"spent so far ${total:.2f}, this call ~${estimate:.2f}, budget ${budget:.2f}")
    if total + estimate > budget and not over:
        sys.exit(f"STOP: this would take the film to ~${total + estimate:.2f}, over the ${budget:.2f} budget. "
                 "Ask the user; rerun with --allow-over only after they say yes.")


def record(film_dir, model, usd, note=""):
    os.makedirs(film_dir, exist_ok=True)
    with open(os.path.join(film_dir, "spend.log"), "a") as f:
        f.write(f"{datetime.datetime.now().isoformat(timespec='seconds')}\t{model}\t{usd:.4f}\t{note}\n")
    print(f"recorded ${usd:.4f}; film total ${spent(film_dir):.2f}")


if __name__ == "__main__":
    # self-check: python3 spend.py
    import tempfile
    d = tempfile.mkdtemp()
    record(d, "m", 1.25, "a"); record(d, "m", 0.5, "b")
    assert abs(spent(d) - 1.75) < 1e-9
    try:
        guard(d, 4.0, 5.0, False); raise AssertionError("guard should stop")
    except SystemExit as e:
        assert "STOP" in str(e)
    guard(d, 3.0, 5.0, False)
    print("ok")
