#!/bin/bash
# folha.sh pasta saida colunas : junta os quadros de stills.mjs numa folha
n=$(ls $1/*.png | wc -l); ffmpeg -v error -y -pattern_type glob -i "$1/*.png" -vf "tile=${3:-4}x$(( (n + ${3:-4} - 1) / ${3:-4} ))" -frames:v 1 -q:v 3 $2
