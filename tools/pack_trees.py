"""Packs the renders of tools/bake_trees.py into one grey picture: rows = [sunlight 10deg, sunlight 38deg, skylight 10, skylight 38, coverage 10, coverage 38], columns = trees.
usage: python tools/pack_trees.py renderdir assets/I_trees.webp [cell width] [quality]"""
import sys,numpy as np,cv2
R,O=sys.argv[1:3];CW=int(sys.argv[3]) if len(sys.argv)>3 else 128;Q=int(sys.argv[4]) if len(sys.argv)>4 else 70;CH=CW*16//9;KS=(2.4,2.5) # gains that bring the lit parts to about .8
rows=[[] for _ in range(6)]
for k in range(12):
    for j,p in enumerate((10,38)):
        s=np.load(f'{R}/t{k}_{p}_sun.npy');b=np.load(f'{R}/t{k}_{p}_sky.npy');al=(s[...,1]+b[...,1])*.5
        P=np.stack([s[...,0],b[...,0],al],-1).astype(np.float32);P=cv2.resize(P,(CW,CH),interpolation=cv2.INTER_AREA);a=P[...,2:3];c=P[...,:2]/np.maximum(a,1e-3)
        # colour under empty texels: spread from the covered ones, so that mip levels do not darken the outline
        w=a.copy();acc=c*w
        for r in(1.5,3,6,14,40):
            g=cv2.GaussianBlur(acc,(0,0),r);h=cv2.GaussianBlur(w,(0,0),r)[...,None];f=g/np.maximum(h,1e-5);m=np.clip(w*4,0,1);c=c*m+f*(1-m);n=np.clip(h*8,0,1);w=np.maximum(w,n*.9);acc=c*w
        rows[j].append(np.clip(c[...,0]*KS[0],0,1)**.5);rows[2+j].append(np.clip(c[...,1]*KS[1],0,1)**.5);rows[4+j].append(np.clip(a[...,0],0,1))
im=np.vstack([np.hstack(r) for r in rows]);im=(np.clip(im,0,1)*255+.5).astype(np.uint8);cv2.imwrite(O,im,[cv2.IMWRITE_WEBP_QUALITY,Q]);import os;print(im.shape,os.path.getsize(O)//1024,'KB','means',[round(float(im[i*CH:(i+1)*CH].mean()),1) for i in range(6)])
