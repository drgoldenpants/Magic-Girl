"""The black cat on the stick in front of her: the surface of the user's cat model (STL, sitting cat with collar, and its bow tie), thinned out, its head freed so that it can turn, its feet closed round the stick.
CAT=<folder with obj_1_Jiji_cat.stl and obj_2_Jiji_cat_Bowtie.stl> python parts_cat.py [quick] -> assets/rider_cat.bm.gz : pos (rest place in the frame of its part, metres), cd = (part / 10, length of the fur, mask, baked occlusion)
Parts: 0 sitting body with tail (mask: 0 .. .45 along the tail), 1 head, 2 ears (mask: pale inside), 3 eyes (length and mask hold the place on the eye, 0 .. 1 both ways), 4 nose, 5 collar and bow tie, 8 whiskers.
Both frames have their origin in the middle of the neck: x to its right, y up, looking along -z. src/28_cat.js moves the parts. The STL itself is not part of the project."""
import sys,os,numpy as np;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);sys.path.insert(0,HERE+'/..')
import bpy,bm
from kit3d import *
from scipy.spatial import cKDTree;from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components,dijkstra
CAT=os.environ.get('CAT','/tmp/claude-0/s/147426593606/scratchpad/stl_cat2')+'/';U=.003/.76;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));Q='quick' in sys.argv
def load(p):
    b=open(CAT+p,'rb').read();n=int.from_bytes(b[80:84],'little');assert len(b)==84+50*n
    t=np.frombuffer(b,np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]),n,84)['v'].astype(float);u,i=np.unique(np.round(t.reshape(-1,3)*1000).astype(np.int64),axis=0,return_inverse=True);f=i.reshape(-1,3);f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];return u/1000.,f
def sub(v,f,k): f=f[k];u,i=np.unique(f,return_inverse=True);return v[u],i.reshape(-1,3)
def thin(v,f,target):
    me=bpy.data.meshes.new('m');me.from_pydata(v.tolist(),[],f.tolist());ob=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(ob);md=ob.modifiers.new('d','DECIMATE');md.ratio=min(1,(target//3 if Q else target)/len(f));dg=bpy.context.evaluated_depsgraph_get();e=ob.evaluated_get(dg).to_mesh();e.calc_loop_triangles()
    return np.array([x.co for x in e.vertices]),np.array([t.vertices[:] for t in e.loop_triangles])
def graph(v,f): E=np.concatenate([f[:,:2],f[:,1:],f[:,[2,0]]]);E=np.unique(np.sort(E,1),axis=0);return coo_matrix((np.linalg.norm(v[E[:,0]]-v[E[:,1]],axis=1)+1e-9,(E[:,0],E[:,1])),shape=(len(v),)*2).tocsr()
VS=[];FS=[];CS=[];k_=0
def add(v,f,part,fur=0.,mask=0.):
    global k_;v=np.asarray(v,float);o=lambda x:np.broadcast_to(x,(len(v),));VS.append(v);FS.append(np.asarray(f)+k_);CS.append(np.stack([o(part)/10,o(fur),o(mask)],1));k_+=len(v)
V,F=load('obj_1_Jiji_cat.stl');lab=connected_components(graph(V,F),directed=False)[1];n_=np.bincount(lab);main=n_.argmax();fl=lab[F[:,0]]
NECK=np.array([124.,108.7,67.]);RB=np.array([[-1.,0,0],[0,0,1],[0,1,0]])   # body: right, up, back in the model's axes
m=np.array([-.821,.570,.019]);m/=np.linalg.norm(m);p=np.radians(14.);b=np.cross(m,[0,0,1.]);b/=np.linalg.norm(b);u=np.cross(b,m);RH=np.stack([m,u*np.cos(p)+b*np.sin(p),b*np.cos(p)-u*np.sin(p)])   # head: turned 35 degrees and lifted 14 in the model
inB=lambda v:(v-NECK)@RB.T;inH=lambda v:(v-NECK)@RH.T
bv0,bf0=sub(V,F,fl==main);cc=bv0[bf0].mean(1);zc=cc[:,2];tl=cc[:,1]>135
# ---- body and tail
v,f=sub(bv0,bf0,(zc<68.6)|tl);v,f=thin(v,f,9000);w=v.copy();y=v[:,2]
g=graph(v,f);tip=np.where(v[:,1]>150,v[:,2],-1).argmax();d=dijkstra(g,directed=False,indices=tip);L=62.;tail=np.clip(1-d/L,0,1)
x=v[:,0]-123.8;x*=1-.35*ss(30,2,y);dr=5.5-np.sqrt(5.5**2-np.minimum(np.abs(x),4.9)**2);w[:,0]=123.8+x;w[:,2]=y-dr*ss(16,3,y)*ss(6,30,d);v=inB(w);print('body',v.min(0).round(1),v.max(0).round(1),'tail',tail.max(),(tail>0).sum())
add(v*U,f,0,.8-.45*ss(-60,-66,v[:,1]),.45*tail)
# ---- head with ears
v,f=sub(bv0,bf0,(zc>64.6)&~tl);hv0=inH(v);hf0=f;v,f=thin(hv0,f,9000);N=vnormals(v,f);ear=ss(30,37,v[:,1])*ss(4,9,np.abs(v[:,0]));en=nrm(np.stack([np.sign(v[:,0])*.45,0*ear,-.89+0*ear],1));inner=ss(23,28,v[:,1])*ss(5,9,np.abs(v[:,0]))*ss(.50,.78,(N*en).sum(1));print('head',v.min(0).round(1),v.max(0).round(1))
add(v*U,f,1,.8*(1-.6*ear)*(1-inner)+.04,inner);CS[-1][:,0]=np.where(ear>.5,.2,.1)
# ---- eyes: the bulging field inside the crease of the lids; length and mask = place on the eye, 1 = the crease
O=(np.array([[577,399],[612,415],[640,455],[651,500],[645,545],[615,565],[580,558],[540,535],[513,515],[512,480],[520,440],[543,407]],float)-[450,800])/[14,-14];C=np.array([9.4,22.8]);a=np.arctan2(*(O-C).T[::-1]);o=np.argsort(a)
from scipy.interpolate import CubicSpline
rO=CubicSpline(np.r_[a[o],a[o][0]+2*np.pi],np.r_[np.hypot(*(O-C).T)[o],np.hypot(*(O-C)[o[0]])],bc_type='periodic')
n=np.cross(hv0[hf0[:,1]]-hv0[hf0[:,0]],hv0[hf0[:,2]]-hv0[hf0[:,0]]);cf=hv0[hf0].mean(1)
def onEye(P,s): q=P[:,:2]*[s,1]-C;return q/rO(np.arctan2(q[:,1],q[:,0]))[:,None]*[s,1]
hd=VS[-1]/U;re_=np.min([np.linalg.norm(onEye(hd,s),axis=1)+9*(hd[:,2]>-2) for s in(1,-1)],0);CS[-1][:,1]*=ss(1.05,1.45,re_)   # no fur on the eyes
for s in(1,-1):
    v,f=sub(hv0,hf0,(np.linalg.norm(onEye(cf,s),axis=1)<1.07)&(cf[:,2]<-4)&(n[:,2]<0));v,f=thin(v,f,900);q=np.clip(onEye(v,s)/1.1,-1,1)*.5+.5;N=vnormals(v,f);print('eye',s,v.min(0).round(1),v.max(0).round(1));add((v+N*.22)*U,f,3,q[:,0],q[:,1])
# ---- nose, collar, bow tie
for i in range(len(n_)):
    if i==main or n_[i]==15362: continue   # the two ovals are the pupils: src/28_cat.js paints them, so that they can move
    v,f=sub(V,F,fl==i)
    if v[:,2].min()>80: v,f=thin(inH(v),f,400);nose=v.mean(0);print('nose',nose.round(1));add(v*U,f,4)
    else: v,f=thin(inB(v),f,1200);print('collar',v.min(0).round(1),v.max(0).round(1));cl=v;add(v*U,f,5)
v,f=load('obj_2_Jiji_cat_Bowtie.stl');k=(np.abs(v[:,0]-435.2)<1.5)&(np.abs(v[:,2]-6.8)<2);back=v[k][:,1].max();print('bow',v.min(0),v.max(0),'back of the knot',back.round(1));v,f=thin(v,f,2600);fr=cl[np.abs(cl[:,0])<3];j=fr[:,2].argmin()
v=np.stack([-(v[:,0]-435.2),v[:,2]-6.8+fr[fr[:,2]<fr[:,2].min()+1.5][:,1].mean(),v[:,1]-back+fr[:,2].min()+.5],1)*[.85,.85,.85]+[0,.15*fr[j,1],.15*(fr[:,2].min()+.5)];add(v*U,f,5)
# ---- whiskers: two strong hairs from the holes in each cheek
t=np.linspace(0,1,12)[:,None]
for s in(1,-1):
    for x,y,up in((13.3,14.0,.12),(12.7,10.6,-.10)):
        k=(np.abs(hv0[:,0]-s*x)<.8)&(np.abs(hv0[:,1]-y)<.8)&(hv0[:,2]<8);p=np.array([s*(x-.4),y,hv0[k][:,2].mean()+.3]);q=p+t*19*np.array([s*.96,up,-.10])+t*t*np.array([-s*.8,-1.4,6.]);v,f=tube(q,.24*(1-t[:,0]*.75),5);add(v*U,f,8)
v,f_,c=np.vstack(VS),np.vstack(FS),np.vstack(CS);wh=(c[:,0]*10).round()==8;N=vnormals(v,f_);A=ao(v,N,bvh(v,f_[~wh[f_].any(1)]),24 if Q else 64,.12,.0012);A[wh]=.9
E=np.concatenate([edges_(f_),edges_(f_)[:,::-1]]);dg=np.maximum(np.bincount(E[:,0],minlength=len(v)),1)
for _ in range(2): A=.4*A+.6*np.bincount(E[:,0],A[E[:,1]],len(v))/dg
OUT=HERE+'/../../assets/rider_cat.bm.gz';print(bm.write(OUT,f_,pos=v,cd=np.c_[c,A]),os.path.getsize(OUT),'bytes')
np.savez(os.environ.get('RCACHE','/tmp')+'/cat_test.npz',v=v,f=f_)
