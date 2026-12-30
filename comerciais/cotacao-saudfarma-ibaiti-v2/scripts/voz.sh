#!/bin/sh
# respiros entre as frases (cortes dentro dos silencios medidos): +0,30 / +0,20 / +0,35 s
ffmpeg -v error -y -i assets/voz-original.mp3 -filter_complex "[0]asplit=4[a][b][c][d];[a]atrim=0:5.44,apad=pad_dur=0.30[a1];[b]atrim=5.44:11.62,asetpts=PTS-STARTPTS,apad=pad_dur=0.20[b1];[c]atrim=11.62:17.94,asetpts=PTS-STARTPTS,apad=pad_dur=0.35[c1];[d]atrim=17.94,asetpts=PTS-STARTPTS[d1];[a1][b1][c1][d1]concat=n=4:v=0:a=1,aresample=48000" public/audio/voz.wav
