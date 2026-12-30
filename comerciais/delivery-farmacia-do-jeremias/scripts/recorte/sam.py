import numpy as np,onnxruntime as ort
from PIL import Image
E=ort.InferenceSession('/tmp/m/sam_vision_encoder.onnx');D=ort.InferenceSession('/tmp/m/sam_prompt_encoder_mask_decoder.onnx')
def sam(im,pts,labels):
    s=1024/max(im.size);r=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    a=np.zeros((1024,1024,3),np.float32);x=(np.asarray(r).astype(np.float32)-[123.675,116.28,103.53])/[58.395,57.12,57.375];a[:r.height,:r.width]=x
    e=E.run(None,{'pixel_values':a.transpose(2,0,1)[None]});n=[o.name for o in E.get_outputs()];d=dict(zip(n,e))
    d['input_points']=(np.array(pts,np.float32)*s)[None,None];d['input_labels']=np.array(labels,np.int64)[None,None]
    iou,m=D.run(None,{i.name:d[i.name] for i in D.get_inputs()});print('iou',iou)
    out=[]
    for k in range(3):
        q=Image.fromarray(m[0,0,k]).resize((1024,1024),Image.BICUBIC).crop((0,0,r.width,r.height)).resize(im.size,Image.BICUBIC);out.append(np.asarray(q))
    return out,iou[0,0]
