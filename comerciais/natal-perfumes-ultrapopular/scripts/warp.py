import cv2, json, numpy as np, sys, os
Q=json.load(open('scripts/quads.json')); os.makedirs('out/faces',exist_ok=True)
for n,q in Q.items():
    if n in ('07','09','14','17'): continue
    q=np.float32(q); tl,tr,br,bl=q
    w=(np.linalg.norm(tr-tl)+np.linalg.norm(br-bl))/2; h=(np.linalg.norm(bl-tl)+np.linalg.norm(br-tr))/2
    H=900; W=int(round(H*w/h))
    M=cv2.getPerspectiveTransform(q,np.float32([[0,0],[W,0],[W,H],[0,H]]))
    im=cv2.imread(f'assets/cliente/bruto/{n}.jpg')
    out=cv2.warpPerspective(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(f'out/faces/{n}.png',out)
