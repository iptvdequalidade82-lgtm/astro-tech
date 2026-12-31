#!/bin/bash
# bash scripts/fechar.sh <quadros> <saida.mp4> [inicio da trilha] : junta quadros, voz, trilha e efeitos
set -e; cd "$(dirname "$0")/.."; P=${PACOTE_SOM:-/mnt/project-files/biblioteca-de-som/pacote-sonorizacao-brandify}; mkdir -p out
ffmpeg -v error -y -framerate 30 -i "$1/%04d.jpg" -i public/voz.wav -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 20 -maxrate 14M -bufsize 20M -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a pcm_s16le -shortest out/bruto.mov
python3 $P/sonorizar.py out/bruto.mov som/mapa-efeitos.csv "$2" --trilha $P/trilhas-originais/afrohouse-kalimba-120bpm.mp3 --inicio ${3:-0} --stems out/stems
