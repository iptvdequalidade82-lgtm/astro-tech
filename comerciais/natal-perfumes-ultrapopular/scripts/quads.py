import cv2, numpy as np, json, glob, os
Q={}
for f in sorted(glob.glob('out/mask/*.png')):
    n=os.path.basename(f)[:-4]
    m=cv2.imread(f,0); _,b=cv2.threshold(m,128,255,cv2.THRESH_BINARY)
    b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((15,15),np.uint8))
    cs,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    c=max(cs,key=cv2.contourArea); h=cv2.convexHull(c)
    p=None
    for e in np.linspace(0.01,0.1,40):
        a=cv2.approxPolyDP(h,e*cv2.arcLength(h,True),True)
        if len(a)==4: p=a.reshape(4,2); break
    if p is None: p=cv2.boxPoints(cv2.minAreaRect(c))
    # order tl,tr,br,bl
    s=p.sum(1); d=np.diff(p,axis=1).ravel()
    q=[p[np.argmin(s)],p[np.argmin(d)],p[np.argmax(s)],p[np.argmax(d)]]
    Q[n]=[[int(x),int(y)] for x,y in q]
json.dump(Q,open('scripts/quads_auto.json','w'),indent=0)
