---
name: scroll-film-site
description: "Make an AI-generated product film (start still → end still → video) and build it into a website as a scroll-driven story, a hero that plays on load, or a hero that opens as you scroll. Works for a new site or bolted onto an existing one. Uses OpenRouter (Nano Banana stills, MiniMax H3 video) with a per-film spending limit, and a capped three-reviewer design loop. Triggers: 'scroll film', 'scroll animation site', 'Apple-style scroll', 'animated hero', 'scrolling product video', 'exploded view animation', 'add a scroll video to my site', 'stunning animated website'."
---

# Scroll Film Site

You are the coordinator. This skill owns two things only: **the film** (stills + video + frames) and **the
scroll player**. Design comes from `impeccable` (via the `ui-expert` agent), words from the copywriting skills
(via the `copywriter` agent), checks from `frontend-quality-gates`. Do not add design rules of your own.

Read as you go: `references/film.md`, `references/openrouter.md`, `references/build.md`, `references/critics.md`.

## Rules that always apply
- **Budget: $5 per film** (stills + video takes), tracked in `<project>/film/spend.log` by the scripts.
  The scripts stop before going over; ask the user, and only then rerun with `--allow-over`. Tell the user the
  running total at each approval point.
- **Expert check:** a still or take is only usable if someone who knows the subject would say "yes, that's
  about right". Wrong insides, impossible parts and nonsense markings fail, however polished.
- Machine limits: at most 2 heavy agents at once; one preview tab at a time and close it; one local server at a
  time, killed when done. Check `memory_pressure -Q` before spawning builders.
- Key: `OPENROUTER_API_KEY` from `~/.zshrc`; run scripts with `zsh -ic 'python3 -I …'`. If it's missing, ask
  the user to add it. Never search for keys.

## Phase 0: Brief (ask, then confirm in one message)
1. **Starting point:** A) new site/page, or B) add to an existing site (get the path or URL; read it before
   asking anything else about design).
2. **Business and audience**, the one thing the visitor should believe, and the main action (call, quote, buy).
3. **Format** (explain the trade-offs from `references/build.md` in plain words):
   - Full scroll story: the most impressive and the most work; ~2 MB of images.
   - Plays on load: simplest and lightest; the visitor doesn't control it.
   - Scroll-through hero: the visitor opens it by scrolling one screen; then a normal page.
   For an existing Wix/Squarespace site, only offer "plays on load".
4. **Reference site** to measure against (offer three if they have none).
5. Round limit: 2 review rounds unless the user says otherwise.

Set up `<project>/film/`, `<project>/review/`, and the site folder (A) or a branch in the existing repo (B).

## Phase 1: Reference and story
- Teardown of the reference into `review/bar.md` (see build.md). For B, also write `review/site-styles.md`.
- Pitch **three** film stories (film.md). **User picks one.**

## Phase 2: Stills
- 4 start stills with `scripts/or_image.py` (Nano Banana 3 by default), run in parallel. **User picks.**
- 4 end stills with the chosen start as `--ref`. Apply the expert check yourself first. **User picks.**
- For B, generate on a backdrop matching the site's background colour.

## Phase 3: Film
- One cheap motion draft is optional (HappyWan 720p, ~$0.60) if the motion is risky.
- 2-4 takes with `scripts/or_video.py` (MiniMax H3, 2K, 6 s, ~$0.78 each) as parallel background commands.
- `scripts/motion.sh` on each: prefer motion spread across the clip; look at each strip for artefacts.
  Recommend one, show the strips. **User picks.** Trim the still tail.
- `scripts/extract-frames.sh` for the scroll formats; for "plays on load" encode one muted H.264 MP4
  (1600 px, crf ~22, `+faststart`). Make the poster from the start still (film.md).

## Phase 4: Words
- `copywriter` agent writes the stop texts (scroll story) or hero text, AFTER the take is chosen, looking at
  the actual hold frames. Brief it to load `copywriting:copywriting` then `copywriting:no-ai-slop`; its report
  must start with "Skills loaded:". For B, keep the site's existing headline/buttons unless asked.

## Phase 5: Build
- `ui-expert` agent (impeccable) builds from the matching asset in `assets/` (build.md has the player contract,
  the rules learned in testing and the existing-site steps). For A it writes `design-system.md`; for B it
  follows `review/site-styles.md`.
- It saves hold screenshots taken at FULL text opacity, plus mid-scrub and mobile shots (critics.md lists them).

## Phase 6: Review loop (max 2 rounds)
- Three fresh reviewers in parallel (critics.md). All PASS, or 2 rounds done: stop and **show the user** the
  page (local link + key screenshots), the verdicts, and the spend. More rounds only if the user asks.

## Phase 7: Gates and hand-over
- Run `frontend-quality-gates`: reduced motion (emulate it), keyboard, contrast, LCP = poster, phone frame
  download ≤ 3 MB, no horizontal scroll at 360 px. For B also the before/after checks in build.md.
- Hand over: where the files are, how to view them, total spend, and what's still placeholder. Kill servers,
  close tabs. Never deploy or push without the user's OK.
