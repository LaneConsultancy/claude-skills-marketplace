#!/bin/sh
# Split a scroll film into WebP frame sets for the canvas player.
# usage: extract-frames.sh film.mp4 out_dir [fps]
# Needs ffmpeg + cwebp (this Mac's ffmpeg has no libwebp encoder).
# ponytail: one quality setting per size; tune if a site's frame budget is blown.
set -e
in=$1; out=$2; fps=${3:-24}
tmp=$(mktemp -d)
for s in desktop:1600:72 mobile:960:68; do
  name=${s%%:*}; rest=${s#*:}; w=${rest%%:*}; q=${rest#*:}
  mkdir -p "$out/$name" "$tmp/$name"
  ffmpeg -loglevel error -y -i "$in" -vf "fps=$fps,scale=$w:-2" "$tmp/$name/%03d.png"
  for f in "$tmp/$name"/*.png; do
    cwebp -quiet -q "$q" "$f" -o "$out/$name/$(basename "${f%.png}").webp"
  done
  echo "$name: $(ls "$out/$name" | wc -l | tr -d ' ') frames, $(du -sk "$out/$name" | cut -f1)KB"
done
rm -rf "$tmp"
