#!/bin/sh
# folha de contato: sh scripts/folha.sh saida.jpg colunas frame...
o=$1; c=$2; shift 2; rm -rf out/f; mkdir -p out/f; node scripts/stills.mjs out/f "$@" >/dev/null 2>out/erro.txt || cat out/erro.txt
n=$#; ffmpeg -v error -y -pattern_type glob -i 'out/f/*.png' -vf "scale=360:-1,tile=${c}x$(( (n+c-1)/c ))" -frames:v 1 -q:v 3 $o
