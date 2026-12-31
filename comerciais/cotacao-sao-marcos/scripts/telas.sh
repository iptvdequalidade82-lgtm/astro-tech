#!/bin/sh
# telas do celular que viram textura no Blender (do plano s4 ao s5f)
cd "$(dirname "$0")/.."; A=$(python3 -c "
import re;c=open('src/config.ts').read();n=float(re.search(r'N0 = ([\d.]+)',c)[1]);v=lambda k:n+float(re.search(r'\b'+k+r': ([\d.]+)',c)[1]);print(f\"{round((v('envie')-.1)*30)}-{round((v('peca')-.05)*30)}\")")
npx remotion render src/index.tsx Tela out/tela --sequence --image-format=jpeg --jpeg-quality=94 --scale=2 --frames=$A --concurrency=4 --log=error >/dev/null; ls out/tela | wc -l
