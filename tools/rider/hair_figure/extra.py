import json,numpy as np
from scipy.interpolate import CubicSpline
S=__import__('os').environ['FIG']+'/';M=np.load(S+'stlface/map.npz');r,th,ys,zc=M['r'],M['th'],M['ys'],float(M['zc']);o=[]
for pts,w in(([(95.5,765),(92,776),(85,791),(77,808),(70,822)],[0,4.5,8,10,11]),([(-97,728),(-99.5,738),(-103,752),(-106,768),(-107.5,785)],[0,4,6.5,7.5,8]),([(101.5,728),(100.5,738),(100,752),(100.5,768),(102,785)],[0,4,6,7,7.5])):
    q=CubicSpline(np.arange(5),np.array(pts,float))(np.linspace(0,4,17));w=np.interp(np.linspace(0,4,17),range(5),w);h=np.minimum(w*.75,6);C=[]
    for (a,y),hh in zip(q,h): i=np.abs(ys-y).argmin();j=np.abs(th-a).argmin();R=np.nanmedian(r[max(0,i-3):i+4,j-3:j+4])-hh;C.append([np.sin(np.radians(a))*R,y,zc-np.cos(np.radians(a))*R])
    o.append(dict(C=np.round(C,2).tolist(),w=w.tolist(),h=h.tolist()));print(np.round(C[::4],0).tolist())
json.dump(o,open(S+'hair/figout/add.json','w'))
