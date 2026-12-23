# igual ao scripts/recorte.py, com miolo fechado e cor original no miolo
import sys,numpy as np,onnxruntime as ort
from PIL import Image
from scipy import ndimage as nd
ent,sai=sys.argv[1:3]
im=Image.open(ent).convert('RGB'); im.thumbnail((3000,3000))
s=ort.InferenceSession('/tmp/td/rembg/isnet-general-use.onnx',providers=['CPUExecutionProvider'])
x=(np.asarray(im.resize((1024,1024),Image.LANCZOS),np.float32)/255-.5).transpose(2,0,1)[None]
m=s.run(None,{s.get_inputs()[0].name:x})[0][0,0]; m=(m-m.min())/(m.max()-m.min())
a=np.asarray(Image.fromarray((m*255).astype(np.uint8)).resize(im.size,Image.LANCZOS),np.float32)/255
a=np.clip((a-.3)/.55,0,1)
f=nd.binary_fill_holes(a>.5); f=nd.binary_opening(f,iterations=3); l,n=nd.label(f); f=l==1+np.argmax(nd.sum(f,l,range(1,n+1)))
dentro=nd.binary_erosion(f,iterations=7)
a=np.where(dentro,1,np.where(nd.binary_dilation(f,iterations=4),a,0))
rgb=np.asarray(im); solido=dentro|((a>.97)&nd.binary_erosion(f,iterations=3))
ij=nd.distance_transform_edt(~solido,return_distances=False,return_indices=True)
rgb=np.where(solido[...,None],rgb,rgb[ij[0],ij[1]])
o=Image.fromarray(np.dstack([rgb,(a*255).astype(np.uint8)]),'RGBA'); o=o.crop(o.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()); o.thumbnail((1400,1400)); o.save(sai); print(o.size)
