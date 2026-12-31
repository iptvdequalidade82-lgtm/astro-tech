#!/bin/bash
# Junta os quadros, mixa o som e monta a pasta de entrega.
set -e; cd "$(dirname "$0")/.."; N=delivery-compre-certo; mkdir -p entrega
ffmpeg -v error -y -framerate 30 -i out/q/%04d.jpg -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 15 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv out/bruto.mp4
python3 som/sonorizar.py out/bruto.mp4 som/mapa-efeitos.csv entrega/$N-v2.mp4 --voz public/audio/narracao.wav --sob-voz -10 --pausas -5 --stems out/stems
cp out/q/${CAPA:-0910}.jpg out/capa.jpg; ffmpeg -v error -y -i out/capa.jpg entrega/capa.png
rm -rf out/pac entrega/efeitos-e-mapa.zip; mkdir -p out/pac/efeitos; cp som/mapa-efeitos.csv out/stems/*.wav out/pac/
for e in $(tail -n +2 som/mapa-efeitos.csv | cut -d';' -f2 | sort -u); do cp "${PACOTE_SOM:-/mnt/project-files/biblioteca-de-som/pacote-sonorizacao-brandify}/efeitos/$e.wav" out/pac/efeitos/; done
(cd out/pac && python3 -m zipfile -c ../../entrega/efeitos-e-mapa.zip *)
ls -la entrega
