import sys
from rembg import remove, new_session
from PIL import Image
import numpy as np
s=new_session('isnet-general-use')
M={'189':'estrela','190':'fita','191':'laco','192':'galho','193':'bolas','194':'sacola','195':'aberto','196':'aberto2','197':'presente_amarelo','198':'presente_azul','199':'calendario','200':'gorro'}
for k,v in M.items():
    im=Image.open(f'assets/flow/{k}.jpg').convert('RGB')
    im=im.resize((im.width*2,im.height*2),Image.LANCZOS)
    out=remove(im,session=s,post_process_mask=True)
    a=np.array(out); a[...,3]=np.where(a[...,3]<12,0,a[...,3]); out=Image.fromarray(a)
    out=out.crop(out.getbbox()); out.save(f'public/obj/{v}.png'); print(v,out.size)
