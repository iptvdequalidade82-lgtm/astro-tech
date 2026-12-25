#!/bin/sh
# folha de quadros para revisão: scripts/folha.sh out/pasta 30 60 90 ...
d=$1; shift; rm -rf "$d"; mkdir -p "$d"
SCALE=${SCALE:-0.3} node scripts/stills.mjs "$d" "$@" > /dev/null && ffmpeg -v error -y -pattern_type glob -i "$d/f*.png" -vf "tile=${COL:-8}x${LIN:-3}" -frames:v 1 "$d/folha.jpg"
