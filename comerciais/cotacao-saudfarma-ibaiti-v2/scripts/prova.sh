#!/bin/sh
# folha de provas: prova.sh PLANO pct spp quadros
cd "$(dirname "$0")/.."; rm -rf out/p/$1; /home/user/blend/bin/python blender/cenas.py $1 --q $4 --pct $2 --spp $3 --saida out/p/$1 2>&1 | grep -v "^Fra\|^Saved\|^Time\|^$\|Import\|INFO"
N=$(ls out/p/$1 | wc -l); ffmpeg -v error -y -pattern_type glob -i "out/p/$1/*.png" -vf "scale=432:-1,tile=${N}x1" -frames:v 1 /tmp/$1.jpg
