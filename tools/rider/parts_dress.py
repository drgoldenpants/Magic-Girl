"""The dress of the figure as one garment -> cache/dress.npz, dress.bin, dress.json (mesh for the cloth solver)
Plain navy cloth: loose bodice with a small V-neck, smooth shoulders without seams, straight sleeves that open into a wide bell, very wide flared skirt.
It is cut for riding: the sleeves point forward and down like her arms on the stick, the hem is longer at the back.
The shape is a distance field, turned into an even mesh of squares (the threads of the cloth follow them); the openings are cut afterwards. All folds come from the solver.
The solver works on a finer mesh: every edge halved, the new points put on the same shape. Its first points are those of the coarse mesh, which is what the page stores.
Files: dress.bin/dress.json = fine mesh (n points, t triangles, then positions, triangles, labels of the openings, diagonals), dress_c.bin = the coarse one, dress.npz both.
env: NF number of squares of the coarse mesh, SEEDS layouts tried"""
from common import *
from sdf import *
import bmesh,json
from scipy.spatial import cKDTree
from collections import defaultdict
fresh()
TJ=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/torso.json'))
S={s:J['sh'+s] for s in 'LR'};sgn=dict(L=-1.,R=1.)
ARM={s:pose.norm(np.array([sgn[s]*.42,-.62,-.66])) for s in 'LR'};SL=.292      # direction and length of the sleeves
SR=lambda t:np.interp(t,[-.03,.02,.07,.11,.15,.19,.23,.27,.31,.36],[.043,.046,.0455,.0450,.0475,.0540,.0630,.0730,.0835,.095])   # radius along the sleeve
hem=lambda z:-.112-.14*z
WY=.262;FL=lambda y:np.clip((WY-y)/(WY+.100),0,1.35)                       # flare of the skirt: 0 at the waist, 1 at the hem
SINK=lambda y:.30*np.clip(y-.255,0,1)**1.0*np.clip((y-.255)/.05,0,1)   # above the waist the cone sinks into the bodice
RX=lambda y:.092+.222*FL(y)**1.12-SINK(y)
RZ=lambda y:.085+.205*FL(y)**1.12-SINK(y)
def torso(m,g=.007):
    e=lambda k,d:ell(m,TJ[k][0],np.array(TJ[k][1])+d);d=e('chest',[g,g,g+.002]);d=smin(d,e('waist',[g+.003,.02,g+.004]),.10);a,b,r0,r1=TJ['shoulder'];d=smin(d,cap(m,a,b,r0+g-.001,r1+g-.001),.05);a,b,r0,r1=TJ['collar'];return smin(d,cap(m,a,b,r0+g-.001,r1+g-.002),.03)
def garment(q):
    m=np.stack([np.abs(q[...,0]),q[...,1],q[...,2]],-1);x,y,z=m[...,0],m[...,1],m[...,2];d=torso(m)
    k=np.sqrt((x/RX(y))**2+((z-.004)/RZ(y))**2);sk=(k-1)*np.minimum(RX(y),RZ(y))*.86;sk=np.maximum(sk,np.maximum(y-.36,hem(z)-.028-y));d=smin(d,sk,.055)
    for s in 'LR':
        a=ARM[s];p=q-S[s];t=p@a;r=L(p-t[...,None]*a);c=np.maximum((r-SR(t))*.94,np.maximum(t-SL-.028,-.035-t));d=smin(d,c,.046)
    return d
# the V: straight edges in front down to where the skin of the neck ends (y .538), a shallow curve at the back, corners on the shoulders
NX,NY,VY=.059,.566,.5412
def neck(q):   # > 0 : cloth
    x=np.abs(q[...,0]);y,z=q[...,1],q[...,2];f=VY+(NY-VY)*(x/NX)**1.06;b=.551+(NY-.551)*(x/NX)**2;k=np.clip((z+.034)/.036,0,1);k=k*k*(3-2*k);e=f+(b-f)*k-y   # below this line there is cloth
    return np.where(x<NX+.03,smax(e*.8,(x-NX)*.8,.008),(x-NX)*.8)
def cutf(q):   # > 0 : cloth, < 0 : opening
    y=q[...,1];c=(y-hem(q[...,2]))*.95;c=np.where(c>.06,.06,c);c=np.where(y>.47,np.minimum(c,neck(q)),c)
    for s in 'LR':
        t=(q-S[s])@ARM[s];r=L(q-S[s]-t[...,None]*ARM[s]);c=np.where((t>.16)&(r<.15)&(y>.10),np.minimum(c,SL-t),c)
    return c
def clip(V,T,G,h):   # cuts the mesh along cutf = 0; vertices near the line are moved onto it, so no slivers appear. G: which edge of a triangle is only a diagonal
    c=cutf(V);g=grad(cutf,V);near=np.abs(c)<.40*h;V=V.copy();V[near]-=(g*(c/np.maximum((g*g).sum(1),1e-9))[:,None])[near];c[near]=0;V=list(V);new={};out=[];og=[]
    def mid(i,j):
        k=(min(i,j),max(i,j))
        if k not in new: t=c[i]/(c[i]-c[j]);new[k]=len(V);V.append(V[i]+(V[j]-V[i])*t)
        return new[k]
    for t,dg in zip(T,G):
        s=c[t]
        if (s>=0).all():
            if (s>0).any(): out.append(list(t));og.append(dg)
            continue
        if (s<=0).all(): continue
        poly=[]
        for a in range(3):
            i,j=t[a],t[(a+1)%3]
            if c[i]>=0: poly.append(i)
            if c[i]*c[j]<0: poly.append(mid(i,j))
        for a in range(1,len(poly)-1): out.append([poly[0],poly[a],poly[a+1]]);og.append(3)
    V=np.array(V);T=np.array(out);u=np.unique(T);m=np.full(len(V),-1);m[u]=np.arange(len(u));return V[u],m[T],np.array(og)
gv,gt=mesh(garment,[-.50,-.24,-.42],[.50,.64,.42],.0068);print('marching cubes',len(gv),flush=True)
g=view.mesh('d',gv,gt);bm=bmesh.new();bm.from_mesh(g.data)
def tidy(): bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3])
bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=8e-4);bmesh.ops.dissolve_degenerate(bm,dist=1e-4,edges=bm.edges[:]);tidy()
for _ in range(8):   # a welded sliver can leave an edge with three faces: collapse it
    bad=[e for e in bm.edges if len(e.link_faces)>2]
    if not bad: break
    bmesh.ops.collapse(bm,edges=bad);bmesh.ops.dissolve_degenerate(bm,dist=1e-4,edges=bm.edges[:]);tidy()
seen=set();isl=[]
for v in bm.verts:
    if v in seen: continue
    st=[v];c=[];seen.add(v)
    while st:
        x=st.pop();c.append(x)
        for e in x.link_edges:
            y=e.other_vert(x)
            if y not in seen: seen.add(y);st.append(y)
    isl.append(c)
isl.sort(key=len);bmesh.ops.delete(bm,geom=[v for c in isl[:-1] for v in c],context='VERTS');bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
for _ in range(8):   # quadriflow wants every edge used once in each direction and no pinched vertices
    bad=[e for e in bm.edges if len(e.link_faces)==2 and not e.is_contiguous];pin=[v for v in bm.verts if not v.is_manifold]
    if not bad and not pin: break
    bmesh.ops.delete(bm,geom=list({f for e in bad for f in e.link_faces}|{f for v in pin for f in v.link_faces}),context='FACES');bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if len(e.link_faces)==1],sides=40);tidy();bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
for _ in range(3): bmesh.ops.smooth_vert(bm,verts=bm.verts[:],factor=.4,use_axis_x=True,use_axis_y=True,use_axis_z=True)
bm.to_mesh(g.data);print('islands',len(isl),'open edges',sum(len(e.link_faces)==1 for e in bm.edges));bm.free();bpy.context.view_layer.objects.active=g;g.select_set(True)
NF=int(os.environ.get('NF','12000'));src=g.data.copy()
def topo(tr):
    ed=np.sort(np.concatenate([tr[:,[0,1]],tr[:,[1,2]],tr[:,[2,0]]]),1);u,c=np.unique(ed,axis=0,return_counts=True);return u,c
def finish(V,F):   # squares -> cut, even triangles; returns the mesh and how good it is
    tr=[];dg=[]
    for f in F:   # squares -> two triangles over the shorter diagonal, which is remembered
        if len(f)==3: tr.append(f);dg.append(3);continue
        a,b,c,d=f
        if np.linalg.norm(V[a]-V[c])<np.linalg.norm(V[b]-V[d]): tr+=[[a,b,c],[a,c,d]];dg+=[2,0]
        else: tr+=[[a,b,d],[b,c,d]];dg+=[1,2]
    V,tr,dg=clip(V,np.array(tr),np.array(dg),.0092)
    # slivers left by the cut: short edges are collapsed where that keeps the sheet a sheet
    for _ in range(6):
        ue,cn=topo(tr);l=np.linalg.norm(V[ue[:,0]]-V[ue[:,1]],axis=1);sh=np.where(l<.0040)[0]
        if not len(sh): break
        nb=defaultdict(set)
        for a,b in ue: nb[a].add(b);nb[b].add(a)
        bd_=np.zeros(len(V),bool);bd_[ue[cn==1].ravel()]=True;used=set();m_=np.arange(len(V));n_=0
        for k in sh[np.argsort(l[sh])]:
            a,b=ue[k]
            if a in used or b in used or len(nb[a]&nb[b])!=(1 if cn[k]==1 else 2) or (bd_[a] and bd_[b] and cn[k]!=1): continue
            if bd_[b] and not bd_[a]: a,b=b,a
            m_[b]=a;n_+=1;used|=nb[a]|nb[b]|{a,b}
        tr=m_[tr];k=(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2]);tr,dg=tr[k],dg[k]
        if not n_: break
    u=np.unique(tr);m_=np.full(len(V),-1);m_[u]=np.arange(len(u));V,tr=V[u],m_[tr];ue,cn=topo(tr);bn=defaultdict(list)
    for a,b in ue[cn==1]: bn[a].append(b);bn[b].append(a)
    wrong=(cn>2).sum()+sum(len(v)!=2 for v in bn.values())
    # labels of the openings: 0 hem, 1 neck, 2 left cuff, 3 right cuff
    lab=np.full(len(V),-1)
    for i in bn: p=V[i];s_='L' if p[0]<0 else 'R';lab[i]=1 if p[1]>.49 and abs(p[0])<.10 else 0 if p[1]<.10 and abs((p-S[s_])@ARM[s_]-SL)>.01 else 2 if p[0]<0 else 3
    # even edges: the openings are smoothed along themselves, the rows next to them follow; every vertex stays on the shape
    bi=np.array([k for k,v in bn.items() if len(v)==2]);nb=np.array([bn[k] for k in bi]);isb=np.zeros(len(V),bool);isb[bi]=True;tip=isb&(lab==1)&(np.abs(V[:,0])<.006)&(V[:,2]<0);V0=V.copy();E2=np.concatenate([ue,ue[:,::-1]]);dn=np.bincount(E2[:,0],minlength=len(V))
    mean=lambda W:np.stack([np.bincount(E2[:,0],W[E2[:,1],r],len(V)) for r in range(3)],1)/dn[:,None]
    def onto(ix): d=garment(V[ix]);gr=grad(garment,V[ix]);V[ix]-=gr*(d/np.maximum((gr*gr).sum(1),1e-9))[:,None]
    fr=~tip[bi]
    for it in range(30):
        q=V[bi]*.5+.25*(V[nb[:,0]]+V[nb[:,1]]);V[bi[fr]]=q[fr]
        if it%2==1: q=V[bi]*1.52-.26*(V[nb[:,0]]+V[nb[:,1]]);V[bi[fr]]=q[fr]
    near=isb.copy();rings=[]
    for r in range(4): n2=near.copy();np.logical_or.at(n2,E2[:,0],near[E2[:,1]]);rings.append(np.where(n2&~near)[0]);near=n2
    for it in range(12):
        for R_ in rings: V[R_]=V[R_]*.45+.55*mean(V)[R_]
    onto(np.where(near&~isb)[0]);onto(bi)
    for it in range(2): V=np.where(isb[:,None],V,V*.6+.4*mean(V));onto(np.where(~isb)[0])
    fn=np.cross(V[tr[:,1]]-V[tr[:,0]],V[tr[:,2]]-V[tr[:,0]]);cen=V[tr].mean(1);gr=grad(garment,cen);side=(fn*gr).sum(1)
    if (side>0).mean()<.5: tr=tr[:,[0,2,1]];dg=np.array([2,1,0,3])[dg];fn=-fn;side=-side
    cosn=side/np.maximum(np.linalg.norm(fn,axis=1)*np.linalg.norm(gr,axis=1),1e-12);ar=np.linalg.norm(fn,axis=1)/2;l=np.linalg.norm(V[ue[:,0]]-V[ue[:,1]],axis=1)
    # threads of the skirt and the sleeves should run down and around
    ed=set();dge=set()
    for t,d in zip(tr,dg):
        for z in range(3):
            e=(min(t[z],t[(z+1)%3]),max(t[z],t[(z+1)%3]));(dge if d==z else ed).add(e)
    ed=np.array([e for e in ed if e not in dge]);mid=V[ed].mean(1);d=V[ed[:,1]]-V[ed[:,0]];d/=np.linalg.norm(d,axis=1)[:,None]+1e-12;k=mid[:,1]<.19;ax=np.stack([mid[:,0]*.55,-np.ones(len(mid)),mid[:,2]*.55],1);c=(d*ax).sum(1)/np.linalg.norm(ax,axis=1);al=np.cos(4*np.arccos(np.clip(np.abs(c[k]),0,1))).mean()
    irr=(np.bincount(np.array([list(e) for e in ed]).ravel(),minlength=len(V))[~isb]!=4).sum();flip=(cosn<.5).sum();sc=wrong*10+flip*3+irr*.02+np.std(l)/l.mean()*4-al*1.0+max(0,len(V)-11000)*.01
    info=dict(verts=len(V),triangles=len(tr),area=float(ar.sum().round(3)),edge_mm=[float(x) for x in (1000*np.percentile(l,[0,1,50,99,100])).round(1)],smallest_mm2=float((ar.min()*1e6).round(1)),loops=[int((lab==k).sum()) for k in range(4)],moved_mm=float((np.linalg.norm(V-V0,axis=1).max()*1000).round(1)),wrong=int(wrong),flipped=int(flip),irregular=int(irr),threads_down=float(al.round(2)),score=float(round(sc,2)));return sc,V,tr,dg,lab,info
best=None
for sd in range(int(os.environ.get('SEEDS','6'))):   # the best of several layouts
    g.data=src.copy();r=bpy.ops.object.quadriflow_remesh(use_mesh_symmetry=False,use_preserve_sharp=False,use_preserve_boundary=False,smooth_normals=False,mode='FACES',target_faces=NF,seed=sd)
    if 'FINISHED' not in r: print('quadriflow',sd,r);continue
    m=g.data;res=finish(np.array([v.co for v in m.vertices]),[list(p.vertices) for p in m.polygons]);print('layout',sd,res[5],flush=True)
    if best is None or res[0]<best[0]: best=res
_,V,tr,dg,lab,info=best;assert info['wrong']==0 and info['flipped']==0,info
# order in space, so that neighbours are neighbours in memory
def morton(p): q=((p-p.min(0))/(np.ptp(p,axis=0).max()+1e-9)*1023).astype(np.int64);s=lambda x:sum(((x>>i)&1)<<(3*i) for i in range(10));return s(q[:,0])|s(q[:,1])<<1|s(q[:,2])<<2
o=np.argsort(morton(V),kind='stable');rk=np.empty(len(V),int);rk[o]=np.arange(len(V));V,lab,tr=V[o],lab[o],rk[tr]
# the fine mesh. A triangle with the corners a b c and the halves x (ab) y (bc) z (ca) becomes a x z, x b y, z y c, x y z; every small triangle keeps a diagonal parallel to the old one
def refine(V,tr,dg,lab):
    n=len(V);em={};pa=[]
    def half(a,b):
        k=(a,b) if a<b else (b,a)
        if k not in em: em[k]=n+len(pa);pa.append(k)
        return em[k]
    T=[];G=[]
    for (a,b,c),d in zip(tr.tolist(),dg.tolist()):
        x,y,z=half(a,b),half(b,c),half(c,a);T+=[[a,x,z],[x,b,y],[z,y,c],[x,y,z]]
        # sides of the small triangles parallel to ab, bc, ca: a x z -> ax | xz par. bc | za;  x b y -> xb, by, yx par. ca;  z y c -> zy par. ab, yc, cz;  x y z -> xy par. ca, yz par. ab, zx par. bc
        G+=[3,3,3,3] if d==3 else [d,d,d,{0:1,1:2,2:0}[d]]
    pa=np.array(pa);T=np.array(T);ue,cn=topo(tr);bd={tuple(e) for e in ue[cn==1].tolist()};bn=defaultdict(list)
    for a,b in bd: bn[a].append(b);bn[b].append(a)
    M=(V[pa[:,0]]+V[pa[:,1]])/2;lb=np.full(len(pa),-1);tip=set(np.where((lab==1)&(np.abs(V[:,0])<.006)&(V[:,2]<0))[0].tolist())
    for k,(a,b) in enumerate(pa.tolist()):
        if (a,b) not in bd: continue
        lb[k]=lab[a]
        if a in tip or b in tip: continue
        o=[q for q in bn[a] if q!=b]+[q for q in bn[b] if q!=a];M[k]=(9*(V[a]+V[b])-V[o[0]]-V[o[1]])/16   # openings stay round
    for _ in range(2): d=garment(M);gr=grad(garment,M);M-=gr*(d/np.maximum((gr*gr).sum(1),1e-9))[:,None]
    return np.vstack([V,M]),T,np.array(G),np.r_[lab,lb],pa
Vc,trc,dgc,labc=V,tr,dg,lab
# where the ring of the neckline is held: 4.5 mm in front of the skin of the neck base (head.npz), with the share of the neck bone of the skin below it
V,tr,dg,lab,pa=refine(V,tr,dg,lab);fn=np.cross(V[tr[:,1]]-V[tr[:,0]],V[tr[:,2]]-V[tr[:,0]]);gr=grad(garment,V[tr].mean(1));cosn=(fn*gr).sum(1)/np.maximum(np.linalg.norm(fn,axis=1)*np.linalg.norm(gr,axis=1),1e-12);ue,_=topo(tr);l=1000*np.linalg.norm(V[ue[:,0]]-V[ue[:,1]],axis=1);print('fine mesh',len(V),len(tr),'edges mm',np.percentile(l,[0,1,50,99,100]).round(1),'flipped',int((cosn<.4).sum()));assert (cosn<.4).sum()==0
hd=np.load(CACHE+'/head.npz');hv,hf,hw=hd['v'],hd['f'],hd['w'];k=hv[:,1]<.62;hn=np.zeros_like(hv);c_=np.cross(hv[hf[:,1]]-hv[hf[:,0]],hv[hf[:,2]]-hv[hf[:,0]])
for q in range(3): np.add.at(hn,hf[:,q],c_)
hn/=np.linalg.norm(hn,axis=1)[:,None]+1e-12;hv,hn,hw=hv[k],hn[k],hw[k];ax=np.array([0,0,-.010]);sg=np.sign(((hv-ax)*[1,0,1]*hn).sum(1).mean());ring=[];tk=cKDTree(hv)
for i in np.where(lab==1)[0]:
    d,q=tk.query(V[i],8);w_=np.exp(-(d/.006)**2)+1e-9;w_/=w_.sum();n_=(hn[q]*w_[:,None]).sum(0)*sg;n_/=np.linalg.norm(n_);h_=((V[i]-hv[q])@n_*w_).sum();t_=V[i]+n_*np.clip(.0045-h_,-.02,.02);ring.append([int(i),*[round(float(x),5) for x in t_],round(float((hw[q][:,2:4].sum(1)*w_).sum()),3),round(float(h_*1000),1)])
print('neckline above the skin before mm',np.percentile([r[5] for r in ring],[0,50,100]).round(1),'share of the neck bone up to',max(r[4] for r in ring))
json.dump(dict(n=len(V),t=len(tr),nc=len(Vc),tc=len(trc),arm=[list(map(float,ARM[s])) for s in 'LR'],sleeve=SL,ring=ring),open(CACHE+'/dress.json','w'))
def binary(p,V,tr,lab,dg): np.concatenate([V.astype(np.float32).ravel().view(np.uint8),tr.astype(np.int32).ravel().view(np.uint8),lab.astype(np.int32).view(np.uint8),dg.astype(np.int32).view(np.uint8)]).tofile(p)
binary(CACHE+'/dress.bin',V,tr,lab,dg);binary(CACHE+'/dress_c.bin',Vc,trc,labc,dgc);np.savez(CACHE+'/dress.npz',v=V.astype(np.float32),f=tr.astype(np.int32),lab=lab.astype(np.int8),dg=dg.astype(np.int8),vc=Vc.astype(np.float32),fc=trc.astype(np.int32),half=pa.astype(np.int32));print('dress',info)
