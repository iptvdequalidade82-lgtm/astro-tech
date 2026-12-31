#!/bin/sh
# Renderiza os planos em out/r (pula os prontos). Resolução por plano: mais alta onde há texto para ler.
cd "$(dirname "$0")/.."; for x in ${1:-s3:80 s7:72 s4:75 s5b:90 s5c:90 s5d:85 s8:72 s5e:90 s9:72 s10:75 s2:75 s1:70 s6:75 s5f:90}; do ${V:-/tmp/bv}/bin/python blender/cenas.py ${x%:*} --saida out/r --pct ${x#*:} --spp 7 2>&1 | grep "^s[0-9]\|Error"; done; echo FIM
