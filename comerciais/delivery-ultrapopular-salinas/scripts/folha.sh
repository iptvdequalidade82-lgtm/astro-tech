#!/bin/bash
# Folha de contato: scripts/folha.sh pasta saida.jpg [colunas]
ffmpeg -v error -y -pattern_type glob -i "$1/*.png" -vf "scale=400:-1,tile=${3:-5}x${4:-2}:padding=6" -frames:v 1 -q:v 3 "$2"
