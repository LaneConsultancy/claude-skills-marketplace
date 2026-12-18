# Making the film

## Story
- One subject, one continuous motion, one flat backdrop. Good shapes: a product opening into its parts, a
  product assembling, a room being built, a dish being plated, a before turning into an after.
- Write three one-line pitches, each naming the start still, the end still and what the motion proves.
- The motion is the argument: decide what the visitor should believe by the last frame.

## Stills (start, then end)
- Start still: 4 options (4 calls). Describe camera, lens, light and backdrop exactly; leave generous empty
  backdrop around the subject (the page crops and zooms; mobile needs room).
- End still: pass the chosen start still as `--ref` and begin the prompt "The exact same [subject], camera
  angle, lens, lighting and backdrop as the reference image, but now…". 4 options.
- Describe the end state you will ACCEPT, not only the ideal: models move things sideways when you asked for
  forwards. Keep the subject about 60% of the frame width and off the edges.
- Expert check before any video: would someone who knows this product or field say "yes, that's about
  right"? Wrong insides, impossible parts or nonsense markings fail, however good it looks. Show the user
  the options and let them choose.

## Video prompt (worked example that produced the chosen take)
"Locked-off static camera, absolutely no camera movement, no zoom, no pan. A [subject] on a seamless
[colour] backdrop calmly [does the motion]: [first thing] glides smoothly to the left, then [parts] float out
one after another and settle into [end state] — [name the parts] — while [what stays put] stays [where]. One
continuous, slow, precise, mechanical motion with gentle ease-in and ease-out, like an engineering product
launch film. Lighting and background stay constant. No flicker, no morphing, no parts appearing from
nowhere, no extra objects, no text."

## Choosing a take
- Make 2-4 takes (MiniMax H3 2K 6 s ≈ $0.78 each). For a motion test first, one HappyWan 720p take ($0.60).
- Run `scripts/motion.sh take.mp4` on each: pick the take whose motion is spread over most of the clip. In
  testing 3 of 4 takes did everything in 1.5-3 s then sat still; those scrub badly. Then look at its strip
  for artefacts. Show the user the strips and your pick.
- Trim the still tail: `ffmpeg -i take.mp4 -t 5.6 -c:v libx264 -crf 14 -an take-trim.mp4`.
- The video's first frame is softer than the start still. Use the start still (resized to the frame size) as
  the poster, first hold and closing image, and cross-fade it into the film over the first ~14 frames while
  the subject is still at rest (the player does this when the poster has the same framing).

## Frames
- `scripts/extract-frames.sh take-trim.mp4 site/frames 24` → WebP sets at 1600 px (desktop) and 960 px.
  Phones looked best on the 1600 px set in testing (the camera zooms in); keep total phone download ≤ 3 MB.
- Sample the backdrop colour at the frame edge for the page background, and still fade every canvas edge:
  AI backdrops have uneven vignettes.
