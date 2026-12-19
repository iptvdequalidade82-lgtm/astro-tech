import sys
from rembg import remove, new_session
from PIL import Image, ImageFilter
s=new_session('isnet-general-use')
for src,dst,up in [('out/logo_crop.png','public/brand/logo.png',4),('out/escudo_crop.png','public/brand/escudo.png',3)]:
    im=Image.open(src).convert('RGB')
    im=im.resize((im.width*up,im.height*up),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,80,2))
    out=remove(im,session=s)
    out=out.crop(out.getbbox()); out.save(dst); print(dst,out.size)
