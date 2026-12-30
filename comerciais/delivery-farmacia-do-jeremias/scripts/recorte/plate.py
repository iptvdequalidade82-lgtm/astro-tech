import sys,numpy as np,onnxruntime as ort
from PIL import Image,ImageFilter
from scipy import ndimage as nd
sys.path.insert(0,'/tmp/m')
from mask import mask
s=ort.InferenceSession('/tmp/m/lama.onnx',providers=['CPUExecutionProvider'])
names=[i.name for i in s.get_inputs()]
def lama(im,m):
    a=np.asarray(im.resize((512,512),Image.LANCZOS)).astype(np.float32).transpose(2,0,1)[None]/255
    b=(np.asarray(m.resize((512,512),Image.BILINEAR))>8).astype(np.float32)[None,None]
    o=s.run(None,{names[0]:a,names[1]:b})[0][0].transpose(1,2,0)
    if o.max()<2:o=o*255
    return Image.fromarray(o.clip(0,255).astype(np.uint8)).resize(im.size,Image.BICUBIC)
def tapa(im,m,cresce=25):
    m=Image.fromarray(((nd.maximum_filter(np.asarray(m.resize((m.width//4,m.height//4))),size=cresce//2)>12)*255).astype(np.uint8)).resize(im.size)
    o=lama(im,m);return Image.composite(o,im,m.filter(ImageFilter.GaussianBlur(5)))
if __name__=='__main__':
    for n,ext in [('mulher',700),('casal',900),('maos3',500),('maos2',500)]:
        im=Image.open(f'/tmp/f/{n}.jpg').convert('RGB');w,h=im.size
        # estende o alto em quadrados, para manter a proporção
        c=Image.new('RGB',(w,h+ext),(127,127,127));c.paste(im,(0,ext))
        m=Image.new('L',c.size,0);m.paste(255,(0,0,w,ext+6))
        o=tapa(c,m,4);o.save(f'/tmp/f/{n}_x.png')
        if n in('mulher','casal'):
            pm=Image.new('L',c.size,0);pm.paste(Image.open(f'/tmp/f/{n}_m.png'),(0,ext))
            tapa(o,pm,40).save(f'/tmp/f/{n}_p.png')
        print(n,flush=True)
