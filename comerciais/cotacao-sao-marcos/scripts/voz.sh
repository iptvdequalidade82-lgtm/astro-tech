#!/bin/sh
# Respiros entre as frases, dentro dos silêncios medidos. Iguais aos somados em src/config.ts.
cd "$(dirname "$0")/.."; F="[0]asplit=6[a][b][c][d][e][f]"; n=0; J=""
for x in "a 0 9.18 .20" "b 9.18 16.70 .20" "c 16.70 19.38 .15" "d 19.38 25.68 .25" "e 25.68 31.88 .20" "f 31.88 99 0"; do set -- $x; F="$F;[$1]atrim=$2:$3,asetpts=PTS-STARTPTS,apad=pad_dur=0$4[$1$1]"; J="$J[$1$1]"; done
ffmpeg -v error -y -i assets/voz-original.mp3 -filter_complex "$F;${J}concat=n=6:v=0:a=1,aresample=48000" public/audio/voz.wav
