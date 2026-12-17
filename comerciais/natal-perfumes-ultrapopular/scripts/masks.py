import sys, os
from rembg import remove, new_session
from PIL import Image
s = new_session('isnet-general-use')
for n in sys.argv[1:]:
    o = f'out/mask/{n}.png'
    if os.path.exists(o): continue
    im = Image.open(f'assets/cliente/bruto/{n}.jpg').convert('RGB')
    remove(im, session=s, only_mask=True).save(o)
    print(n, flush=True)
