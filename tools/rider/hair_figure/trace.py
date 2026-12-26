import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from geo import *;import show,cv2,json
from scipy.sparse.csgraph import connected_components
from scipy.ndimage import gaussian_filter,gaussian_filter1d
from scipy.interpolate import RegularGridInterpolator,CubicSpline
C=np.load(S+'hair/figout/curv.npz');H,M=C['H'],C['M'];O=np.array([0,757,-35.]);nrm=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9)
# ---- tips: convex blobs
hot=np.where((H>.19)&(V[:,1]<905))[0];_,l=connected_components(A[hot][:,hot],directed=False);T=[]
for k in range(l.max()+1):
    q=hot[l==k]
    if M[q].sum()<8: continue
    c=V[q].mean(0);ext=np.ptp(V[q],0).max()
    if ext>26 or (abs(c[0])<15 and c[2]<-155) : continue        # edges of the band, nose
    if abs(c[2]+50)<14 and c[1]>765 and abs(c[0])>70 and M[q].sum()<60: continue
    far=q[np.argmax(((V[q]-O)*[1,-.8,1])@nrm((c-O)*[1,-.8,1]))];T.append((int(q[np.argmax(H[q])]),c,float(M[q].sum())))
print(len(T),'tips')
# ---- first way out of the head seen from the middle: the closed hair surface without the claws
sc=show.scene(V,F);th=np.radians(np.arange(0,180.1,1.5));ph=np.radians(np.arange(-180,180.1,1.5));TH,PH=np.meshgrid(th,ph,indexing='ij')
dr=lambda t,p:np.stack([np.sin(t)*np.sin(p),np.cos(t),-np.sin(t)*np.cos(p)],-1);Dg=dr(TH,PH)
q=sc.run(np.broadcast_to(O.astype(np.float32),Dg.reshape(-1,3).shape).copy(),Dg.reshape(-1,3).astype(np.float32),output=True);R=np.where(q['geomID']>=0,q['tfar'],np.nan).reshape(TH.shape)
zz=-35+Dg[...,2]*np.nan_to_num(R);R[(R>172)|((TH<np.radians(50))&(zz>-64)&(zz<28)&(R>138))]=np.nan;ok=np.isfinite(R);gf=lambda s:(gaussian_filter(np.where(ok,R,0),s,mode=['nearest','wrap']),gaussian_filter(ok.astype(float),s,mode=['nearest','wrap']))
a0,b0=gf(9);wide=a0/np.maximum(b0,1e-9);a1,b1=gf(1.6);R=np.where(b1>.25,a1/np.maximum(b1,1e-9),wide);R=gaussian_filter(R,1.2,mode=['nearest','wrap']);print('surface',np.nanmin(R),np.nanmax(R))
RI=RegularGridInterpolator((th,ph),R);rad=lambda d:RI(np.stack([np.arccos(np.clip(d[...,1],-1,1)),np.arctan2(d[...,0],-d[...,2])],-1))
# outer surface, seen from outside; under the bow the inner one
q=sc.run((O+Dg.reshape(-1,3)*260).astype(np.float32),(-Dg.reshape(-1,3)).astype(np.float32),output=True);Q=np.where(q['geomID']>=0,260-q['tfar'],np.nan).reshape(TH.shape);zz=-35+Dg[...,2]*np.nan_to_num(Q);bw=((TH<np.radians(66))&(zz>-64)&(zz<32)&(Q>138))|(Q>200);Q=np.where(bw|~np.isfinite(Q),R,Q);Q=gaussian_filter(Q,2.6,mode=['nearest','wrap'])
az=lambda c:np.degrees(np.arctan2(c[...,0],-(c[...,2]+35)))
cut=H<-.09;idx=np.where(~cut)[0];Gs=G[idx][:,idx];mp=np.full(n,-1);mp[idx]=np.arange(len(idx));L=[]
for t,c0,m in T:
    if mp[t]<0: continue
    d=np.full(n,np.inf);d[idx]=dijkstra(Gs,directed=False,indices=mp[t],limit=100);tip=V[t];cs=[tip];s_=[0.];w_=[0.];h_=[0.];wmax=0;Tn=None
    for s in np.arange(4,96,3.):
        k=np.where(np.abs(d-s)<1.9)[0]
        if len(k)<6: break
        P=V[k];c=np.average(P,axis=0,weights=M[k]);Tn=nrm(c-cs[-1]) if Tn is None or s<8 else nrm(.5*Tn+.5*nrm(c-cs[-2 if len(cs)>1 else -1]))
        B=nrm(c-O);B=nrm(B-Tn*(B@Tn));U=np.cross(B,Tn);u=(P-c)@U;b=(P-c)@B;lo,hi=np.quantile(u,[.03,.97]);w=(hi-lo)/2;top,bot=np.quantile(b[np.abs(u-(lo+hi)/2)<.6*w+1],[.93,.04]);h=np.clip((top-bot)/2,.45*w,.95*w)
        cc=c+U*(lo+hi)/2+B*(top-h)
        if s>14 and (w>1.33*wref or np.linalg.norm(cc-cs[-1])>8 or w>21): break
        wref=w if s<=14 else max(wref,w);wref=max(wref,5.);cs.append(cc);s_.append(s);w_.append(w);h_.append(h)
    if len(cs)<4: print('dropped',tip.round(0),len(cs));continue
    L.append(dict(tip=tip,C=np.array(cs),w=np.array(w_),h=np.array(h_)))
L.sort(key=lambda q:az(q['tip']))
np.savez(S+'hair/figout/surf.npz',th=th,ph=ph,R=R,Q=Q)
json.dump([dict(C=q['C'].round(2).tolist(),w=q['w'].round(2).tolist(),h=q['h'].round(2).tolist()) for q in L],open(S+'hair/figout/claws.json','w'))
for i,q in enumerate(L):
    e=q['C'][-1];o=e-O;print(i,q['tip'].round(0),'az %.0f'%az(q['tip']),'len %.0f'%np.linalg.norm(np.diff(q['C'],axis=0),axis=1).sum(),'w %.1f'%q['w'].max(),'h %.1f'%q['h'].max(),'end',e.round(0),'below %.0f'%(float(np.squeeze(rad(nrm(o)[None])))-np.linalg.norm(o)))
def draw(fn,views,items,m=900):
    rows=[]
    for yaw,el in views:
        im,pp,hh=show.base(V,F,(0,790,-30),yaw,el,340,m);dd=show.axes(yaw,el)[0]
        for i,(P,w,col) in enumerate(items):
            uv,z=show.proj(P,(0,790,-30),yaw,el,340,m)
            for j in range(len(P)-1):
                x,y=np.clip(uv[j].astype(int),0,m-1);vis=not hh[y,x] or z[j]<(pp[y,x]-np.array([0,790,-30]))@dd+24
                if vis: cv2.line(im,tuple(uv[j].astype(int).tolist()),tuple(uv[j+1].astype(int).tolist()),col,2,cv2.LINE_AA)
                if j==0 and vis: cv2.putText(im,str(i),tuple((uv[0]+[3,4]).astype(int).tolist()),0,.5,(160,0,0),2)
        rows.append(im)
    cv2.imwrite(fn,np.vstack([np.hstack(rows[i:i+2]) for i in range(0,len(rows),2)]))
if __name__=='__main__':
    it=[(q['C'],q['w'],(0,150,0)) for q in L];draw(S+'hair/figout/c1.jpg',((0,0),(315,0),(45,0),(90,0)),it);draw(S+'hair/figout/c2.jpg',((135,0),(180,0),(225,0),(270,0)),it)
