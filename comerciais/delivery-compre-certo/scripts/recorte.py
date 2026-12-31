import numpy as np,onnxruntime as ort,cv2,os
so=ort.SessionOptions();so.log_severity_level=3;so.enable_cpu_mem_arena=False
s=ort.InferenceSession('mod/lite.onnx',so,providers=['CPUExecutionProvider']);inp=s.get_inputs()[0]
def mask(a):
    h,w=a.shape[:2];x=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float16 if '16' in inp.type else np.float32)
    o=s.run(None,{inp.name:x})[-1].astype(np.float32).squeeze()
    if o.min()<0 or o.max()>1.01:o=1/(1+np.exp(-o))
    return cv2.resize(o,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
P={'pe':('enviado-pelo-felipe',None),
'novi':('tem-novidade-chegando',(100,120,1030,925)),'aten':('atencao-santa-monica',(520,50,980,915)),'cont':('a-contagem-ja-comecou',(0,110,560,1270)),'ofer':('vem-ai-ofertas-especiais',(150,60,1000,760)),'pens':('escolha-mais-dificil',(250,150,850,860))}
os.makedirs('cut',exist_ok=True)
for k,(n,b) in P.items():
    a=cv2.cvtColor(cv2.imread(f'compre-certo-mascote-{n}.png'),cv2.COLOR_BGR2RGB)
    if b:a=a[b[1]:b[3],b[0]:b[2]]
    m=mask(a); np.save(f'cut/{k}.npy',m); cv2.imwrite(f'cut/{k}_a.png',cv2.cvtColor(a,cv2.COLOR_RGB2BGR))
    bg=np.array([255,0,160.]);c=a*m[...,None]+bg*(1-m[...,None]);c=c.clip(0,255).astype(np.uint8);h=700;cv2.imwrite(f'cut/{k}_v.jpg',cv2.cvtColor(cv2.resize(c,(int(c.shape[1]*h/c.shape[0]),h)),cv2.COLOR_RGB2BGR));print(k,a.shape,flush=True)
