#!/bin/sh
# Prepara uma máquina para renderizar: Blender (bpy), modelos do Poly Haven (CC0) e as telas do WhatsApp.
set -e; cd "$(dirname "$0")/.."; export PH=${PH:-/home/user/ph} V=${V:-/home/user/blend}
[ -x "$V/bin/python" ] || { uv venv -q "$V" --python 3.13; uv pip install -q --python "$V/bin/python" bpy==5.3.1 numpy pillow; }
[ -d "$PH/hdri" ] || python3 -I scripts/baixa_ph.py tea_set_01,potted_plant_04,round_spectacles,sofa_02 lythwood_room,studio_small_09,studio_small_03 brown_leather,oak_veneer_01
[ -e ../mult-farma/node_modules/remotion ] || (cd ../mult-farma && npm ci --silent)
sh scripts/telas.sh; echo pronto
