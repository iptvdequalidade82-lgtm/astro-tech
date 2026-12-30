import sys,numpy as np,onnxruntime as ort
from PIL import Image
S={}
def mask(im,mod='port'):
    if mod not in S: S[mod]=ort.InferenceSession(f'/tmp/m/{mod}.onnx',providers=['CPUExecutionProvider'])
    s=S[mod];i=s.get_inputs()[0]
    a=np.asarray(im.convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255
    a=((a-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float16 if '16' in i.type else np.float32)
    o=s.run(None,{i.name:a})[-1].astype(np.float32).squeeze()
    if o.min()<0 or o.max()>1.01:o=1/(1+np.exp(-o))
    return Image.fromarray((o*255).clip(0,255).astype(np.uint8)).resize(im.size,Image.BICUBIC)
if __name__=='__main__':
    for x in sys.argv[1:]:
        n,mod,*box=x.split(':');im=Image.open(f'/tmp/f/{n}.jpg').convert('RGB')
        b=tuple(map(int,box[0].split(','))) if box else (0,0,*im.size)
        m=Image.new('L',im.size);m.paste(mask(im.crop(b),mod),b[:2]);m.save(f'/tmp/f/{n}_m.png');print(n,flush=True)
