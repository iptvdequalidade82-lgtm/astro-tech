"""Recorta o objeto de uma foto (IS-Net, modelo aberto): python3 scripts/recorte.py ENTRADA SAIDA.png [lado_max]
O modelo fica fora do repositório: MODELO=/tmp/td/rembg/isnet-general-use.onnx"""
import os, sys
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps
from scipy import ndimage as nd
ent, sai = sys.argv[1:3]
lado = int(sys.argv[3]) if len(sys.argv) > 3 else 1400
im = ImageOps.exif_transpose(Image.open(ent)).convert('RGB')
im.thumbnail((3000, 3000))
s = ort.InferenceSession(os.environ.get('MODELO', '/tmp/td/rembg/isnet-general-use.onnx'), providers=['CPUExecutionProvider'])
x = (np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255 - .5).transpose(2, 0, 1)[None]
m = s.run(None, {s.get_inputs()[0].name: x})[0][0, 0]
m = (m - m.min()) / (m.max() - m.min() + 1e-6)
a = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS), np.float32) / 255
a = np.clip((a - .25) / .6, 0, 1)
rgb = np.asarray(im)
dentro = a > .97  # cor de dentro puxada até a borda: tira a franja do fundo
if dentro.any():
    ij = nd.distance_transform_edt(~dentro, return_distances=False, return_indices=True)
    rgb = np.where(dentro[..., None], rgb, rgb[ij[0], ij[1]])
out = Image.fromarray(np.dstack([rgb, (a * 255).astype(np.uint8)]), 'RGBA')
out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
out.thumbnail((lado, lado))
out.save(sai)
print(sai, out.size)
