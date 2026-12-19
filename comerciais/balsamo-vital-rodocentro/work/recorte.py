import sys
from PIL import Image
from rembg import remove, new_session
src=Image.open(sys.argv[1]).convert("RGB")
s=new_session("isnet-general-use")
for name,box in [("caixa",(213,283,433,813)),("frasco",(385,425,573,830))]:
    c=src.crop(box)
    c=c.resize((c.width*3,c.height*3),Image.LANCZOS)
    out=remove(c,session=s)
    out.save(f"work/{name}-raw.png")
    print(name,out.size)
