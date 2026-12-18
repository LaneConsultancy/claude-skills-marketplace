#!/bin/sh
# Show when a take moves, to pick the one that scrubs best, and save a contact strip to look at.
# usage: motion.sh take.mp4 [strip.png]
# Prints the summed scene-change score per 0.5 s. Good scroll takes spread their motion over most of the clip;
# takes that do everything in 1-2 s and then sit still scrub badly (trim the still tail, or reject).
set -e
in=$1; strip=${2:-${1%.*}-strip.png}
ffmpeg -i "$in" -vf "select='gte(scene,0)',metadata=print:key=lavfi.scene_score" -an -f null - 2>&1 \
  | grep -o "pts_time:[0-9.]*\|scene_score=[0-9.]*" | paste - - \
  | awk -F'[: =\t]' '{b=int($2/0.5); s[b]+=$4; if (b>m) m=b} END{for(i=0;i<=m;i++) printf "%.1fs %.3f\n", i*0.5, s[i]}'
ffmpeg -loglevel error -y -i "$in" -vf "fps=2,scale=480:-2,tile=6x2" -frames:v 1 "$strip"
echo "strip: $strip"
