# Building the page

Native first: CSS sticky + one small script, no GSAP, no framework. All words are real DOM text; the canvas
or video is `aria-hidden` with a one-sentence `sr-only` description of the film.

## The three formats (same film, different build)

| Format | What the visitor sees | Ships | Start from |
|---|---|---|---|
| Full scroll story | 3-5 stops, each with one claim; the film scrubs between them; ~8-10 screens of scroll | 135 WebP frames (~2.2 MB) | `assets/scroll-film.js` + `assets/example-full/` |
| Plays on load | Hero with the film playing once beside the headline, resting on the end frame, Replay button | one muted MP4 (~0.6 MB) | `assets/hero-play.html` |
| Scroll-through hero | First screen pins; one extra screen of scroll opens the subject; then a normal page | same frames (~2.2 MB) | `assets/hero-scroll.html` |

The assets are working examples from the Dec 2026 test (a fictional boiler installer). Reuse their
mechanics; restyle everything else for the project.

## Full story: player contract
Read the comment at the top of `assets/scroll-film.js`. Key points:
- `data-holds` = the frame number of each stop; `data-subject` = the subject's bounding box at keyframes
  (measure it from the frames) so the camera can never crop it.
- Pacing from CSS: `--film-dwell` / `--film-scrub` (viewport heights). Tested: desktop 0.9/1.8, phone 0.7/1.5.
  The AirPods reference uses ~3.3 viewports per beat on desktop; more scroll per beat feels calmer.
- Camera from CSS: `--film-zoom`, `--film-shift`, `--film-shift-y`, per hold (or per hold and mid-scrub).
- Overlays (part labels) in frame pixels using `--film-x/y/w/h`; `data-film-at="k"` says hold k has settled.
- Reduced motion: shows the last frame as a still and the page CSS stacks the hold texts.

## Rules learned in testing
- Write each stop's words AFTER the take is chosen, against its actual frames (a claim with nothing on screen
  to match it reads as a non sequitur).
- Text is absent while the film scrubs; it fades in only at holds.
- Mobile: the subject fills most of the width, the film gets most of the screen, the text sits under it; check
  framing at 10+ scroll positions, not just the holds (the scrub between holds is where cropping happens).
- One accent button per screen. A pinned header CTA must be quieter than the hero's own CTA.
- Labels (if any) only at the stop whose claim they support; one anchoring rule for all labels.
- Remove gradient banding on dark backdrops with a very faint dither layer; fade film edges into the page.
- Poster-first: the start still is the LCP image; load every 4th frame first, then fill the gaps; always draw
  the nearest loaded frame.
- Budgets: frames ≤ 3 MB on a phone; poster ≤ ~40 KB.

## Starting point A: new site
1. Teardown of the reference site into `review/bar.md` (5-8 mechanisms with numbers: words per stop,
   headline/body ratio, type sizes per screen, scroll per beat, background, mobile layout, plus "not to copy").
2. `ui-expert` (impeccable) builds the page and writes `design-system.md`. Copy comes from the `copywriter`
   agent with `copywriting:copywriting` then `copywriting:no-ai-slop` loaded.
3. Run the reviewers (critics.md).

## Starting point B: add to an existing site
1. Read the site first: framework (plain HTML, Astro, Next.js, WordPress, Wix/Squarespace), its fonts,
   colours, spacing, header, buttons and the current hero. Write a short `review/site-styles.md` summary; it
   replaces `design-system.md` for the system reviewer. Do NOT invent a new design system.
2. Pick the format the platform allows:
   - Coded sites (HTML, Astro, Next.js): any format. Add one section/component, one script, one frames folder.
     In Astro/Next, put frames in `public/`, load the script client-side only.
   - WordPress: possible via the theme or a custom HTML block, with frames uploaded to the media library or
     theme folder. Tell the user it needs care (caching/optimisation plugins can break the frames).
   - Wix / Squarespace: custom code is restricted; offer "plays on load" (a video) and say the scroll
     formats may not work there.
3. Keep the site's existing headline and buttons unless the user wants new ones; the film replaces or sits
   above the current hero. Match the film's backdrop to the site's background (generate the stills on that
   colour) so the edges blend.
4. Before/after checks: the header and nav still work, nothing else on the page moved, mobile layout intact,
   Lighthouse performance not worse by more than a few points, LCP is the poster.
5. Work on a branch if the site is in git; never push or deploy without the user's OK.
