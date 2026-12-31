#!/bin/sh
# Renderiza todos os planos em out/r (pula os prontos). Resolução por plano: mais alta onde há texto para ler.
cd "$(dirname "$0")/.."; for x in ${1:-s7:72 s1:70 s2:75 s3:80 s5b:90 s5c:90 s5a:90 s5d:90 s4:75 s6:75}; do ${V:-/home/user/blend}/bin/python blender/cenas.py ${x%:*} --saida out/r --pct ${x#*:} --spp 12 2>&1 | grep "^s[0-9]\|Error"; done; echo FIM
