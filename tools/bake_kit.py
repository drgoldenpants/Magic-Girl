"""Small modelling kit on top of bpy for the hard-surface bakes (car, train): build parts from cages, sweeps, lathes and plates,
clip surfaces with implicit functions, collect triangle meshes with split normals. Used by bake_car.py, bake_train.py."""
import bpy,bmesh,numpy as np,math
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
from math import sin,cos,pi,tau,sqrt
bpy.ops.wm.read_factory_settings(use_empty=True)
SC=bpy.context.scene;COL=SC.collection
PARTS=[]
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def _link(me,name):
    o=bpy.data.objects.new(name,me);COL.objects.link(o);return o
def evaluate(o,ang=40):
    """triangles with split normals from the evaluated object (corners that share vertex and normal are merged)"""
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();me.shade_smooth()
    if ang is not None: me.set_sharp_from_angle(angle=math.radians(ang))
    me.calc_loop_triangles();n=len(me.vertices);co=np.empty(n*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    t=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',t);lv=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',lv)
    ln=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',ln);ln=ln.reshape(-1,3)
    key=np.c_[lv,np.round(ln*200).astype(np.int32)];u,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();first=np.zeros(len(u),int);first[inv[::-1]]=np.arange(len(inv))[::-1]
    v=co[u[:,0]].copy();nn=nrm(ln[first].copy());f=inv[t].reshape(-1,3);e.to_mesh_clear();me0=o.data;bpy.data.objects.remove(o,do_unlink=True);bpy.data.meshes.remove(me0);return v,nn,f
def add(name,mat,v,n,f,sym=False):
    p=dict(name=name,mat=mat,v=np.asarray(v,np.float32),n=np.asarray(n,np.float32),f=np.asarray(f,np.int32),sym=sym);PARTS.append(p);return p
def mesh_obj(name,verts,faces,sub=0,crease=None,bevel=None,seg=3,solid=None,offset=0,simple=False,bang=30,flip=False,rec=True):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,p)) for p in verts],[],[tuple(int(i) for i in q) for q in faces]);me.validate()
    bm=bmesh.new();bm.from_mesh(me)
    if rec: bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if flip: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    if crease:
        l=bm.edges.layers.float.get('crease_edge') or bm.edges.layers.float.new('crease_edge');bm.verts.ensure_lookup_table()
        for a,b,c in crease:
            e=bm.edges.get((bm.verts[a],bm.verts[b]))
            if e is not None: e[l]=c
    bm.to_mesh(me);bm.free();o=_link(me,name)
    if solid:
        m=o.modifiers.new('sol','SOLIDIFY');m.thickness=solid;m.offset=offset;m.use_even_offset=True;m.use_quality_normals=True
    if bevel:
        m=o.modifiers.new('bev','BEVEL');m.width=bevel;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(bang);m.miter_outer='MITER_ARC'
    if sub:
        m=o.modifiers.new('sub','SUBSURF');m.levels=sub;m.render_levels=sub
        if simple:m.subdivision_type='SIMPLE'
    return o
def grid_faces(nu,nv,cu=False,cv=False):
    f=[]
    for i in range(nu if cu else nu-1):
        for j in range(nv if cv else nv-1):
            a=i*nv+j;b=((i+1)%nu)*nv+j;c=((i+1)%nu)*nv+(j+1)%nv;d=i*nv+(j+1)%nv;f.append((a,b,c,d))
    return f
def grid(name,mat,P,cu=False,cv=False,caps=False,sub=0,ang=50,sym=False,flip=False,crease=None,rec=True,**k):
    P=np.asarray(P,float);nu,nv=P.shape[:2];f=grid_faces(nu,nv,cu,cv)
    if caps: f.append(tuple(range(nv))[::-1]);f.append(tuple((nu-1)*nv+j for j in range(nv)))
    v,n,t=evaluate(mesh_obj(name,P.reshape(-1,3),f,sub=sub,crease=crease,flip=flip,rec=rec,**k),ang);return add(name,mat,v,n,t,sym)
def surf(P,flip=False):
    """open grid surface with smooth analytic normals -> v,n,f"""
    P=np.asarray(P,float);nu,nv=P.shape[:2];a=np.gradient(P,axis=0);b=np.gradient(P,axis=1);n=nrm(np.cross(a,b));f=np.array(grid_faces(nu,nv));t=np.vstack([f[:,[0,1,2]],f[:,[0,2,3]]])
    if flip: n=-n
    fn=np.cross(P.reshape(-1,3)[t[:,1]]-P.reshape(-1,3)[t[:,0]],P.reshape(-1,3)[t[:,2]]-P.reshape(-1,3)[t[:,0]]);s=(fn*n.reshape(-1,3)[t[:,0]]).sum(1)
    if s.sum()<0: t=t[:,::-1]
    return P.reshape(-1,3),n.reshape(-1,3),t
def smooth_path(pts,n,closed=False):
    p=np.asarray(pts,float);q=np.vstack([p[-1],p,p[0],p[1]]) if closed else np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1],q[i],q[i+1],q[i+2]
        for t in np.linspace(0,1,40,endpoint=False): o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    o.append(q[-2]);o=np.array(o);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o[:,:3],axis=0),axis=1))];t=np.linspace(0,s[-1],n);return np.stack([np.interp(t,s,o[:,i]) for i in range(p.shape[1])],1)
def frames(p,up=(0,1,0)):
    t=nrm(np.gradient(p,axis=0));up=np.asarray(up,float);x=[];prev=None
    for i in range(len(p)):
        u=up if prev is None else prev;u=u-t[i]*(u@t[i])
        if np.linalg.norm(u)<1e-4:u=np.array([1.,0,0])-t[i]*t[i][0]
        u/=np.linalg.norm(u);x.append(u);prev=u
    u=np.array(x);return t,u,np.cross(t,u)
def lin(P,n): 
    P=np.asarray(P,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,s[-1],n);return np.stack([np.interp(t,s,P[:,i]) for i in range(3)],1)
def tube(name,mat,pts,r,seg=12,n=None,flat=1.,up=(0,1,0),chord=None,sym=False,ang=50,smooth=True,caps=True):
    """round tube, or streamlined arm if chord is given (length along the side axis, r = half thickness along 'up')"""
    P=np.asarray(pts,float);P=smooth_path(P,n or max(6,len(P)*6)) if smooth and len(P)>2 else (P if n is None else lin(P,n))
    s=np.linspace(0,1,len(P));R=np.interp(s,np.linspace(0,1,len(np.atleast_1d(r))),np.atleast_1d(r));t,u,w=frames(P,up);V=[];a=np.linspace(0,tau,seg,endpoint=False)
    if chord is not None:
        C=np.interp(s,np.linspace(0,1,len(np.atleast_1d(chord))),np.atleast_1d(chord));cx=np.cos(a)*.5;th=np.sin(a)*(1.02-.36*np.cos(a))
        for i in range(len(P)): V.append(P[i]+np.outer(cx*C[i],w[i])+np.outer(th*R[i],u[i]))
    else:
        for i in range(len(P)): V.append(P[i]+np.outer(np.cos(a)*R[i],w[i])+np.outer(np.sin(a)*R[i]*flat,u[i]))
    f=grid_faces(len(P),seg,False,True)
    if caps: f.append(tuple(range(seg)));f.append(tuple((len(P)-1)*seg+j for j in range(seg))[::-1])
    v,nn,t=evaluate(mesh_obj(name,np.array(V).reshape(-1,3),f),ang);return add(name,mat,v,nn,t,sym)
def rotm(ax=0,ay=0,az=0):
    cx,sx,cy,sy,cz,sz=cos(ax),sin(ax),cos(ay),sin(ay),cos(az),sin(az)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def box(name,mat,c,h,rot=None,bevel=.004,seg=2,sym=False,taper=None,ang=30):
    v=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float)*np.asarray(h,float)
    if taper is not None: v[:,:2]*=np.where(v[:,2:3]>0,taper,1.)
    if rot is not None: v=v@np.array(rot).T
    v+=np.asarray(c,float);f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)];a,n,t=evaluate(mesh_obj(name,v,f,bevel=bevel,seg=seg),ang);return add(name,mat,a,n,t,sym)
def hexa(name,mat,v,bevel=.004,seg=2,sym=False,ang=30):
    """box with eight free corners, order x-,y-,z- ... as in box()"""
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)];a,n,t=evaluate(mesh_obj(name,v,f,bevel=bevel,seg=seg),ang);return add(name,mat,a,n,t,sym)
def round_poly(P,r,seg=5):
    P=np.asarray(P,float);n=len(P);o=[];r=np.broadcast_to(r,(n,))
    for i in range(n):
        a,b,c=P[i-1],P[i],P[(i+1)%n];u=a-b;w=c-b;lu,lw=np.linalg.norm(u),np.linalg.norm(w);u=u/lu;w=w/lw;d=min(r[i],lu*.48,lw*.48)
        if d<1e-5: o.append(b);continue
        p0=b+u*d;p1=b+w*d
        for t in np.linspace(0,1,seg): o.append((1-t)**2*p0+2*t*(1-t)*b+t*t*p1)
    return np.array(o)
def plate(name,mat,outline,th,to3d,bevel=.003,seg=2,sym=False,round_=0,ang=30,cuts=0,holes=()):
    """flat outline (2D points) -> plate of thickness th; to3d maps (a,b,offset) -> xyz; holes = list of 2D outlines cut through"""
    P=np.asarray(outline,float)
    if np.any(np.asarray(round_)): P=round_poly(P,round_)
    bm=bmesh.new();loops=[P]+[np.asarray(h,float) for h in holes];ed=[]
    for L in loops:
        vs=[bm.verts.new((p[0],p[1],0)) for p in L];ed+= [bm.edges.new((vs[i],vs[(i+1)%len(vs)])) for i in range(len(vs))]
    bmesh.ops.triangle_fill(bm,use_beauty=True,use_dissolve=False,edges=ed)
    if cuts: bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>cuts],cuts=2,use_grid_fill=False);bmesh.ops.triangulate(bm,faces=bm.faces[:])
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=_link(me,name);m=o.modifiers.new('sol','SOLIDIFY');m.thickness=th;m.offset=0;m.use_even_offset=True
    if bevel:
        m=o.modifiers.new('bev','BEVEL');m.width=min(bevel,th*.45);m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(50)
    me2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o,do_unlink=True)
    co=np.empty(len(me2.vertices)*3,np.float32);me2.vertices.foreach_get('co',co);co=co.reshape(-1,3);q=np.array([to3d(*c) for c in co],np.float32);me2.vertices.foreach_set('co',q.ravel());me2.update()
    bm=bmesh.new();bm.from_mesh(me2);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me2);bm.free();v,n,t=evaluate(_link(me2,name),ang);return add(name,mat,v,n,t,sym)
def lathe(name,mat,prof,c,seg=64,axis='x',sym=False,ang=35,closed=False):
    """profile rows (axial, radius) revolved about an axis through c"""
    p=np.asarray(prof,float);a=np.linspace(0,tau,seg,endpoint=False);V=np.stack([np.stack([np.full(seg,q[0]),np.cos(a)*q[1],np.sin(a)*q[1]],1) for q in p])
    if axis=='z': V=V[...,[1,2,0]]
    if axis=='y': V=V[...,[2,0,1]]
    v,n,t=evaluate(mesh_obj(name,(V+np.asarray(c,float)).reshape(-1,3),grid_faces(len(p),seg,closed,True)),ang);return add(name,mat,v,n,t,sym)
def clip(v,n,f,g):
    """keeps the part of a triangle mesh where g(p)>0; crossing edges are cut exactly on the linear zero"""
    v=np.asarray(v,float);n=np.asarray(n,float);d=g(v);V=list(v);N=list(n);cut={};F=[]
    def x(a,b):
        k=(min(a,b),max(a,b))
        if k not in cut:
            t=d[a]/(d[a]-d[b]);p=v[a]+(v[b]-v[a])*t
            for _ in range(4):
                e=g(p[None])[0];
                if abs(e)<1e-5:break
                t=np.clip(t-e/((d[b]-d[a])+1e-12),0,1);p=v[a]+(v[b]-v[a])*t
            cut[k]=len(V);V.append(p);N.append(nrm(n[a]+(n[b]-n[a])*t))
        return cut[k]
    for t in f:
        s=[d[i]>0 for i in t];c=sum(s)
        if c==3:F.append(tuple(t))
        elif c==1:
            i=s.index(True);a,b,e=t[i],t[(i+1)%3],t[(i+2)%3];F.append((a,x(a,b),x(a,e)))
        elif c==2:
            i=s.index(False);a,b,e=t[i],t[(i+1)%3],t[(i+2)%3];p,q=x(a,b),x(a,e);F.append((p,b,e));F.append((p,e,q))
    V,N,F=np.array(V),np.array(N),np.array(F);u=np.unique(F);m=np.full(len(V),-1);m[u]=np.arange(len(u));return V[u],N[u],m[F]
def border(v,f):
    """boundary loops of a triangle mesh (positions merged) as lists of vertex indices"""
    key=np.round(v*2e4).astype(np.int64);_,rep=np.unique(key,axis=0,return_inverse=True);rep=rep.ravel();first={};
    for i,r in enumerate(rep): first.setdefault(r,i)
    E={}
    for t in f:
        for a,b in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])): E[(rep[a],rep[b])]=1
    nx={}
    for (a,b) in E:
        if (b,a) not in E: nx.setdefault(a,[]).append(b)
    L=[]
    while nx:
        s=next(iter(nx));l=[s];c=s
        while True:
            q=nx.get(c)
            if not q:break
            b=q.pop()
            if not q: nx.pop(c)
            if b==s: L.append(([first[i] for i in l],True));l=None;break
            l.append(b);c=b
        if l: L.append(([first[i] for i in l],False))
    return L
def skirt(name,mat,v,n,f,th,sel=None,sym=False,rnd=.35):
    """gives an open shell a visible, slightly rounded edge: strip along every boundary loop, going inwards by th"""
    for l,cl in border(v,f):
        p=v[l];q=n[l]
        if sel is not None and not sel(p.mean(0),p): continue
        if len(l)<3: continue
        t=nrm(np.gradient(np.vstack([p[-1:],p,p[:1]]) if cl else p,axis=0));t=t[1:-1] if cl else t;o=nrm(np.cross(t,q)) # outward in the surface
        r=th*rnd;P=np.stack([p,p+o*r*.7-q*r*.3,p+o*r-q*r,p+o*r-q*th],1);grid(name,mat,P,cu=cl,ang=60,sym=sym,rec=False)
        w=PARTS[-1];c=(w['n']*0);fn=np.cross(w['v'][w['f'][:,1]]-w['v'][w['f'][:,0]],w['v'][w['f'][:,2]]-w['v'][w['f'][:,0]]);k=np.repeat(np.arange(len(l)),4) if len(w['v'])==len(l)*4 else None
        # orientation: the strip must face outwards
        ref=nrm(o.mean(0)+1e-9);cen=w['v'][w['f']].mean(1);j=np.argmin(((cen[:,None]-p[None])**2).sum(2),1) if len(cen)*len(p)<4e6 else np.zeros(len(cen),int)
        if (fn*(o[j]+q[j]*.3)).sum()<0: w['f']=w['f'][:,::-1].copy();w['n']=-w['n']
class Body:
    """ray casts against collected parts, used to drape lines and small parts on a surface"""
    def __init__(s,parts):
        V=[];F=[];o=0
        for p in parts:
            V.append(p['v']);F.append(p['f']+o);o+=len(p['v'])
            if p['sym']: q=p['v']*[-1,1,1];V.append(q);F.append(p['f'][:,::-1]+o);o+=len(q)
        s.t=BVHTree.FromPolygons([tuple(map(float,a)) for a in np.vstack(V)],[tuple(map(int,a)) for a in np.vstack(F)])
    def hit(s,o,d):
        r=s.t.ray_cast(Vector(o),Vector(d).normalized());return (None,None) if r[0] is None else (np.array(r[0]),np.array(r[1]))
    def drape(s,pts,d,off=2.,n=60,smooth=True):
        P=smooth_path(pts,n) if smooth else lin(pts,n);d=np.asarray(d,float);d/=np.linalg.norm(d);R=[];Q=[]
        for p in P:
            h,m=s.hit(p-d*off,d)
            if h is not None:
                if m@d>0:m=-m
                R.append(h);Q.append(m)
        return np.array(R),np.array(Q)
def ribbon(name,mat,P,N,w,h=.0012,sym=False):
    """thin raised line that follows a surface (panel gaps, stripes)"""
    t=nrm(np.gradient(P,axis=0));b=nrm(np.cross(t,N));V=np.stack([P-b*w-N*h,P-b*w*.8+N*h,P+b*w*.8+N*h,P+b*w-N*h],1);v,n,f=surf(V)
    if (n*np.repeat(N,4,0)).sum()<0: n=-n;f=f[:,::-1]
    return add(name,mat,v,n,f,sym)
def save(path):
    d={'n':len(PARTS)}
    for i,p in enumerate(PARTS): d['v%d'%i]=p['v'];d['m%d'%i]=p['n'];d['f%d'%i]=p['f'];d['i%d'%i]=np.array([p['mat'],p['name'],str(int(p['sym']))])
    np.savez(path,**d);print('parts',len(PARTS),'verts',sum(len(p['v']) for p in PARTS),'tris',sum(len(p['f']) for p in PARTS))
