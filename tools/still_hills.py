#!/usr/bin/env python3
"""still_hills.py - shot K (green hills): one landscape that stands still, and a camera that flies over it smoothly

  python3 tools/still_hills.py <old k_ter.bin.gz with 32 maps> <old 12_tracks_k.js>  -> assets/k_ter.bin.gz (one map) and new rows in src/12_tracks_k.js

The clip was measured as 32 height maps, one every 10 pictures; shown one after the other they let the hills rise and sink. Here they are joined by place instead
of time: every point keeps the height it had when she was about 10 m in front of it. The camera rows are freed from measuring noise and its height follows the new ground.
Needs numpy, scipy."""
import sys,gzip,re,ast
import numpy as np
from scipy.ndimage import gaussian_filter1d,gaussian_filter,map_coordinates
from pathlib import Path
R=Path(__file__).resolve().parent.parent;NX,NZ,NK=53,91,32
d=np.frombuffer(gzip.open(sys.argv[1]).read(),np.uint16).astype(np.int64).reshape(NK,NZ,NX);h=(np.cumsum(np.cumsum(d,0)&65535,2)&65535)*.01-132
key=np.array([2517+10*k for k in range(30)]+[2812,2819]);js=open(sys.argv[2]).read()
def rows(name):
    a=js.index(name)+len(name);b=js.index(']]',a)+2;return a,b,np.array(ast.literal_eval(js[a:b].replace('\n','')),float)
f=np.arange(2512,2822.);X=-130+5*np.arange(NX);Z=-400+5*np.arange(NZ)
def smooth(v,s):    # keeps value and slope at both ends
    n=int(4*s);e=np.concatenate([2*v[0]-v[n:0:-1],v,2*v[-1]-v[-2:-n-2:-1]]);return gaussian_filter1d(e,s)[n:-n]
on=lambda t:np.stack([np.interp(f,t[:,0],t[:,i]) for i in range(1,t.shape[1])],1)
_,_,pos=rows('pos:');p=on(pos);p=np.stack([smooth(c,7) for c in p.T],1)
# --- the landscape
c=np.interp(-Z,-p[:,2],f)-10;w=np.exp(-.5*((key[None]-np.clip(c,2517,2819)[:,None])/14.)**2);w/=w.sum(1,keepdims=True);H=np.einsum('jk,kji->ji',w,h)
G,Q=np.meshgrid(X,Z);near=np.sqrt(((G[...,None]-p[::4,0])**2+(Q[...,None]-p[::4,2])**2).min(-1))
k1=np.clip((near-12)/25,0,1);k2=np.clip((near-45)/50,0,1);H=(H*(1-k1)+gaussian_filter(H,1.0,mode='nearest')*k1);H=H*(1-k2)+gaussian_filter(H,2.2,mode='nearest')*k2
at=lambda x,z:map_coordinates(H,[(z+400)/5,(x+130)/5],order=3,mode='nearest')
g=np.max([at(p[:,0]+o,p[:,2]) for o in(-.9,0,.9)],0);y=smooth(g,9)+1.28
for _ in range(60):
    low=np.maximum(0,.80-(y-g))
    if low.max()<.02:break
    y=y+smooth(low,7)*1.3
p[:,1]=smooth(y,3);print('height over ground %.2f..%.2f m, speed %.3f..%.3f m per picture'%((p[:,1]-g).min(),(p[:,1]-g).max(),*np.percentile(np.linalg.norm(np.diff(p,axis=0),axis=1),[0,100])))
q=np.clip(np.round((H+132)*100),0,65535).astype(np.int64);q=np.diff(q,axis=1,prepend=0)&65535
open(R/'assets/k_ter.bin.gz','wb').write(gzip.compress(q.astype('<u2').tobytes(),9,mtime=0))
# --- camera
_,_,cam=rows('TRACKS.cam.K=');ca=np.stack([smooth(v,s) for v,s in zip(on(cam).T,(9,6,6))],1)
far=np.stack([p[:,0]/200,p[:,1]/200,p[:,2]/200],1)   # the ranges stand 60 units = 12 km away
def put(js,name,v,st,dg):
    a=js.index(name)+len(name);b=js.index(']]',a)+2;i=np.arange(0,len(f),st);t=[','.join(['[%d'%f[k]]+['%g'%round(x,n) for x,n in zip(v[k],dg)])+']' for k in i];L=[','.join(t[j:j+12]) for j in range(0,len(t),12)];return js[:a]+'['+',\n'.join(L)+']'+js[b:]
js=put(js,'TRACKS.cam.K=',ca,3,(4,3,3));js=put(js,'pos:',p,3,(3,3,3));js=put(js,'TRACKS.hills.far=',far,12,(4,4,4))
(R/'src/12_tracks_k.js').write_text(js)
