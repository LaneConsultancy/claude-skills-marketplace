# The three reviewers

Fresh agents, run in parallel, each given ONLY screenshots and its own yardstick. They never read code and
never see earlier rounds. Each returns exactly:

```
VERDICT: PASS or FAIL
BIGGEST GAP: one sentence (even on PASS)
OTHER ISSUES: up to 4 bullets, each naming a screenshot
```

Screenshots they need (desktop 1440×900 and mobile 390×844, both at 2x), in `review/round-N/`:
`desktop-hold-1..K.png`, `mobile-hold-1..K.png` taken where each hold's text is at FULL opacity (scan scroll
positions to find them; 25/50/75% positions land mid-scrub and show no text), `desktop-25/50/75.png` and
`mobile-25/50/75.png` (mid-scrub), `after-film-*.png`, `close-*.png`. For the two hero formats: the hero at
start, middle and end of its animation, plus the page below.

## Brief reviewer (lightweight model)
Judges: does it do the job for the audience? Within 5 seconds would a visitor know what this business does
and what to do next; is the main action reachable at every point (mid-scrub and on mobile); does each
hold's text match what the film shows at that moment; does the sequence land its point or is it just a nice
animation; anything that would make a visitor leave. Tell it placeholders in [brackets] are intentional.

## System reviewer (lightweight model)
Reads `design-system.md` (or, for an existing site, the site's own styles summary) and checks every rule
against every screenshot: colours and where the accent may appear, type families/sizes/weights, spacing,
the text block sitting in the same place at every hold, button heights and styles everywhere, any element
using a style the system doesn't define. Any visible inconsistency is a FAIL.

## Craft reviewer (high-capability model)
Reads `review/bar.md` and compares shot-for-shot with the reference site, capturing reference shots itself
in one preview tab (saves them to `review/reference/` for later rounds) and closing it. Checks each bar line
PASS/FAIL with a number, then image quality (AI artefacts at normal viewing size, softness, seams between
film and page), labels, mobile use of the screen. Tell it which departures from the reference are deliberate.

## Loop
- Up to 2 rounds. After a failing round, give the builder every gap, in priority order, with the screenshot
  names, and list what is out of scope.
- After round 2 (or earlier if all pass), stop and show the user. Only run more if they ask.
