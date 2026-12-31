#!/bin/sh
# prova.sh PLANO pct spp q1,q2,...  -> out/p/PLANO/*.png
cd "$(dirname "$0")/.."; rm -rf out/p/$1; ${V:-/tmp/bv}/bin/python blender/cenas.py $1 --q $4 --pct $2 --spp $3 --saida out/p/$1 2>&1 | grep "^s[0-9]\|Error\|File.*cenas\|File.*base"
