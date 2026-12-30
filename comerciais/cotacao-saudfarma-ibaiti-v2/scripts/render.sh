#!/bin/sh
# render.sh DE ATE PASTA [pct] [spp]  -> renderiza os quadros globais DE..ATE (pula os prontos)
cd "$(dirname "$0")/.."; for p in s1 s2 s3 s4 s5a s5b s5c s5d s6 s7; do ${V:-/home/user/blend}/bin/python blender/cenas.py $p --de $1 --ate $2 --saida $3 --pct ${4:-75} --spp ${5:-24} 2>&1 | grep "^s[0-9]\|Error"; done
