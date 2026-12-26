"""Offline bake of the distant landscape of the hills shot K (pastures, hedges, tree clumps, wooded ridges, blue ranges) with Blender's Cycles.
  python tools/bake_hills_land.py render [px per degree] [samples]   -> WORK/kland.npz (light, kinds, distance)      needs bpy, numpy
  python tools/bake_hills_land.py comp                               -> assets/k_land.webp (colour with opacity)     needs numpy, cv2, PIL
  python tools/bake_hills_land.py trees [samples]                    -> assets/k_trees.webp (four trees for the near crest, side by side)
The observer sits at the origin, z up, azimuth 0 = +y. Outlines are [azimuth, elevation] in degrees read off the clip."""
import math, os, sys, time, numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));ASSETS=HERE+'/../assets/';WORK=os.environ.get('OUT','/tmp/hillbake').rstrip('/')+'/'
AZ=(-46.,82.);EL=(-18.,8.);GZ=-43.
R=np.random.default_rng(11)
P=lambda t:np.array([[float(v) for v in q.split(',')] for q in t.split()])
at=lambda L,a:np.interp(a,L[:,0],L[:,1])
# upper edge of the pastures, foot of the forest behind them
RIM=P('-46,-3.4 -20,-3.5 -8,-3.7 0,-3.1 8,-3.2 14,-3.2 20,-3.4 26,-4.0 31,-4.9 35,-5.4 40,-5.1 45,-4.8 48,-4.5 52,-4.9 57,-5.2 63,-5.0 72,-4.4 82,-4.0')
RIDGE=P('-46,3.4 -32,3.4 -27,3.5 -22,3.2 -17,3.2 -14,2.7 -11,2.2 -8,1.7 -5,1.1 -2,.7 2,.4 6,.2 10,-.4 14,-1.2 18,-2.2')      # wooded ridge on the left
PLAIN=P('-10,.4 5,.2 15,.3 25,.1 35,.2 45,.0 60,-.4 82,-.6')                                                              # far end of the forest plain
PEAK=P('43,-1.6 45,-.4 46.6,.7 48,2.0 49.3,3.3 50.2,4.5 51,5.3 52,5.6 53,5.5 54,4.9 55,3.9 56,2.6 57,1.3 58.4,.2 60,-1.0 62,-2.4')
SHOULD=P('49,-4.8 51.5,-3.2 53.5,-2.0 55.5,-1.3 57.5,-1.0 59.5,-1.3 61.5,-2.1 63.5,-3.2 66,-4.6')
RANGES=[(9000,P('-6,.2 0,.6 2,1.25 3.4,1.45 5,1.2 7,.7 10,.9 13,1.9 15.5,2.6 18,2.5 21,1.9 24,1.5 27,1.9 29.5,2.5 32,2.6 34,2.1 37,1.5 40,1.6 43,1.7 45.5,2.2 47.5,2.4 50,1.9 54,1.6 57,1.9 60,1.7 63,1.9 66,1.4 70,1.8 75,1.3 82,1.5')),
        (14000,P('-6,.8 4,.9 10,1.5 14,2.0 20,2.3 25,2.0 30,1.8 36,1.9 41,2.0 46,1.7 52,1.6 57,2.4 60,2.9 64,2.5 68,2.1 73,2.6 78,2.2 82,2.4'))]
HEDGE=[P('29,-8.7 32,-8.2 35,-7.6 38,-7.0 41,-6.7 45,-6.6 49,-6.4 52,-6.1 55,-6.2 58,-6.7 62,-6.3 68,-5.6'),P('30,-9.9 33,-9.9 36,-10.2 39,-10.7 42,-11.4 45,-12.3'),P('8,-7.1 12,-7.1 16,-7.3 20,-7.5'),P('-6,-4.7 -2,-4.6 3,-4.5 6,-4.8 10,-5.3'),P('58,-7.4 63,-8.0 70,-8.8')]
# single trees and bushes: azimuth, elevation of the foot, height m, width/height, kind (0 dark tree, 1 olive bush, 2 bright bush)
def trees():
    T=[]
    A=lambda a,e,h,w,k=0:T.append((a,e,h,w,k))
    for a,e,h,w in((21.6,-10.6,25,.80),(23.6,-10.9,26,.78),(25.6,-10.4,19,.95),(27.3,-10.6,15.5,1.05),(20.2,-10.9,17,.9),(22.6,-11.6,15,1.2),(24.9,-11.7,12,1.3),(28.9,-10.5,10,1.25),(30.6,-10.2,8,1.3),(31.9,-9.8,8,1.0),(33.0,-9.3,4.5,1.6)):A(a,e,h,w)      # clump A
    for a,e,h,w in((17.0,-11.6,15,.95),(18.3,-11.8,12,1.1),(15.7,-11.9,9,1.4),(14.2,-12.2,7,1.6),(19.3,-12.0,9,1.3)):A(a,e,h,w)
    for i in range(46):a=R.uniform(6,31);A(a,-12.0-.7*R.random()-.02*abs(a-20),R.uniform(3.0,6.5),R.uniform(1.2,1.9))                       # fringe below
    for a,e,h,w in((43.6,-11.2,21,.95),(45.3,-11.4,23,.92),(47.4,-11.2,22,.90),(49.3,-11.3,24,.92),(50.9,-11.0,17,1.05),(41.8,-11.6,13,1.2),(40.1,-11.6,9,1.4),(44.4,-12.8,13,1.3),(47.0,-13.0,14,1.25),(49.6,-12.9,13,1.3),(42.4,-13.0,8.5,1.6),(52.2,-11.4,10,1.3),(46.0,-13.8,8,1.6)):A(a,e,h,w)   # clump B
    for a,e,h,w in((54.4,-9.7,9.5,1.15),(55.6,-9.7,8.5,1.25),(53.4,-9.7,5,1.3)):A(a,e,h,w)
    for a,e,h,w in((38.6,-14.2,5.2,1.9),(40.4,-14.4,6.0,1.7),(42.3,-14.4,6.2,1.7),(43.8,-14.3,4.6,1.9),(37.0,-13.8,5.5,1.5),(35.8,-13.6,4.4,1.7)):A(a,e,h,w,1)
    for a,e,h,w in((50.4,-13.8,6.2,1.7),(52.2,-13.4,7.0,1.6),(54.2,-13.0,7.4,1.6),(56.2,-12.6,7.4,1.6),(58.4,-12.2,7,1.7),(60.6,-11.8,7,1.7),(63,-11.4,7,1.7),(66,-11.2,7,1.8)):A(a,e,h,w,2)
    for i in range(16):A(R.uniform(30,37),-12.4-1.0*R.random(),R.uniform(2.5,4.5),1.7,0)
    # left: hedge trees in front of the ridge, a dark wedge running down to the right
    for i in range(90):a=R.uniform(-12,-1.5);A(a,-4.6+.9*R.random()+.02*(a+6)**2*0,R.uniform(12,24),R.uniform(.9,1.3))
    for i in range(46):t=R.random();a=4.5+8.0*t;A(a,-3.0-1.9*t-.25*R.random(),R.uniform(16,24)*(1-.55*t),R.uniform(.9,1.3))
    for a,e,h in((3.8,-5.2,11),(4.8,-5.1,9),(5.4,-5.3,8),(11.6,-5.2,8),(12.6,-5.1,6),(-2.6,-4.9,8),(1.2,-4.8,6),(7.6,-5.0,7)):A(a,e,h,1.2)
    for i in range(30):a=R.uniform(-40,-10);A(a,-4.8-.5*R.random(),R.uniform(12,22),R.uniform(.9,1.3))
    for a,e,h in((36.5,-5.6,7),(48.6,-4.9,9),(49.4,-4.9,7),(33.6,-5.3,6),(42.2,-5.2,5),(61,-5.4,9),(64,-5.3,10),(66,-5.2,9),(69,-5.1,11),(72,-5,10)):A(a,e,h,1.25)
    return T
# ------------------------------------------------------------- geometry
def crown(seed,nl,nq,leaf,flat=.55,width=.5,lo=.18):
    """tree of height 1: lumps of leaf quads on dark cores. returns verts, quads, material index per quad"""
    r=np.random.default_rng(seed);V=[];Q=[];M=[];lump=[]
    for i in range(nl):
        t=(i+.5)/nl;z=lo+(.97-lo)*t**.85;env=width*math.sqrt(max(.03,1-((z-.52)/.52)**2));a=i*2.39996+r.uniform(-.5,.5);q=env*r.uniform(.25,.86)*(1-.5*max(0,z-.75)*3);s=r.uniform(.11,.20)*(1.15-.35*t);lump.append((q*math.cos(a),q*math.sin(a),min(z,1-s*flat),s))
    per=nq//nl
    for x,y,z,s in lump:
        b=len(V);n1,n2=5,8                                        # core
        for j in range(n1+1):
            for i in range(n2):p=math.pi*j/n1;a=2*math.pi*i/n2;k=s*.80;V.append((x+k*math.sin(p)*math.cos(a),y+k*math.sin(p)*math.sin(a),z+k*flat*math.cos(p)))
        for j in range(n1):
            for i in range(n2):Q.append((b+j*n2+i,b+(j+1)*n2+i,b+(j+1)*n2+(i+1)%n2,b+j*n2+(i+1)%n2));M.append(1)
        d=r.normal(size=(per,3));d[:,2]=np.abs(d[:,2])*1.0-.35;d/=np.linalg.norm(d,axis=1)[:,None]
        for k in range(per):
            p=np.array([x,y,z])+d[k]*np.array([s,s,s*flat])*r.uniform(.86,1.10);n=d[k]*np.array([1,1,1/flat])+r.normal(size=3)*.55;n/=np.linalg.norm(n);u=np.cross(n,[0,0,1.]);u/=np.linalg.norm(u)+1e-6;v=np.cross(n,u);c,q=math.cos(k*1.7),math.sin(k*1.7);u,v=u*c+v*q,v*c-u*q;w=leaf*r.uniform(.6,1.3);b=len(V);V+=[tuple(p-u*w-v*w*.55),tuple(p+u*w-v*w*.55),tuple(p+u*w+v*w*.55),tuple(p-u*w+v*w*.55)];Q.append((b,b+1,b+2,b+3));M.append(0)
    b=len(V)                                                      # trunk
    for h,k in((0,.028),(lo+.25,.016)):
        for i in range(6):a=i/6*2*math.pi;V.append((k*math.cos(a),k*math.sin(a),h))
    for i in range(6):Q.append((b+i,b+(i+1)%6,b+6+(i+1)%6,b+6+i));M.append(1)
    return np.array(V),np.array(Q),M
def fb(x,y,s,seed,n=4):
    """smooth value noise 0..1"""
    r=np.random.default_rng(seed);o=0;t=0;a=1.
    for i in range(n):
        g=r.random((64,64));u=x/s*2**i+17.3*i;v=y/s*2**i+5.1*i;iu=np.floor(u).astype(int);iv=np.floor(v).astype(int);fu=u-iu;fv=v-iv;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv);G=lambda p,q:g[p%64,q%64];o=o+a*((G(iu,iv)*(1-fu)+G(iu+1,iv)*fu)*(1-fv)+(G(iu,iv+1)*(1-fu)+G(iu+1,iv+1)*fu)*fv);t+=a;a*=.5
    return o/t
def ground(az,d):
    """height of the pasture: rolling, gentle steps, falls away behind the rim"""
    a=np.radians(az);x=np.sin(a)*d;y=np.cos(a)*d;rim=at(RIM,az);dr=720.+0*az;zr=np.tan(np.radians(rim))*dr;t=np.clip((d-120)/(dr-120),0,1.6)
    z=GZ+(zr-GZ)*np.clip(t,0,1)**1.6+5.0*(fb(x,y,210,3,3)-.5)*np.clip(1-t,0,1)*np.clip(t*5,0,1)+1.8*(fb(x,y,60,4,3)-.5)*np.clip(1.1-t,0,1);return z-np.maximum(0,d-dr)**1.25*.10
def footdist(az,el):
    """where a ray meets the pasture"""
    for d in np.arange(130,715,3.):
        if math.degrees(math.atan2(float(ground(np.array([az]),d)[0]),d))>=el:return d
    return 715.
def render(px,spp):
    import bpy
    t0=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('THREADS','2'));sc.cycles.samples=spp;sc.cycles.use_denoising=False;sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=3;sc.cycles.transmission_bounces=2;sc.cycles.use_adaptive_sampling=False;sc.render.film_transparent=True;sc.cycles.pixel_filter_type='BLACKMAN_HARRIS';sc.cycles.filter_width=1.3
    vl=sc.view_layers[0];vl.use_pass_mist=True;sc.view_settings.view_transform='Raw'
    for n in('K1','K2','K3'):a=vl.aovs.add();a.name=n;a.type='COLOR'
    W=bpy.data.worlds.new('w');sc.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=.42;W.mist_settings.start=0;W.mist_settings.depth=20000;W.mist_settings.falloff='LINEAR'
    s=bpy.data.lights.new('s','SUN');s.energy=3.6;s.angle=.02;so=bpy.data.objects.new('s',s);sc.collection.objects.link(so);import mathutils as mu
    sd=mu.Vector((-.62,-.10,.78)).normalized();so.rotation_euler=sd.to_track_quat('Z','Y').to_euler()
    def mat(name,albedo,kind,transl=0.,rough=None,noise=None):
        m=bpy.data.materials.new(name);m.use_nodes=True;N=m.node_tree.nodes;Lk=m.node_tree.links;N.clear();o=N.new('ShaderNodeOutputMaterial');d=N.new('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(albedo,)*3+(1,);sh=d.outputs[0]
        if transl:
            t=N.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(albedo*1.1,)*3+(1,);x=N.new('ShaderNodeMixShader');x.inputs[0].default_value=transl;Lk.new(d.outputs[0],x.inputs[1]);Lk.new(t.outputs[0],x.inputs[2]);sh=x.outputs[0]
        Lk.new(sh,o.inputs[0]);k=[0]*9;k[kind]=1
        for i,n in enumerate(('K1','K2','K3')):
            a=N.new('ShaderNodeOutputAOV');a.aov_name=n;a.inputs[0].default_value=(*k[i*3:i*3+3],1)
        return m
    # kinds: 0 tree, 1 pasture, 2 forest | 3 olive, 4 bright bush, 5 range | 6 peak, 7 its shoulder
    mt=[mat('tree',.55,0,.30),mat('olive',.6,3,.3),mat('bright',.6,4,.3),mat('forest',.55,2,.2),mat('range',.5,5),mat('past',.5,1),mat('core0',.12,0),mat('core1',.16,3),mat('core2',.16,4),mat('core3',.10,2),mat('peak',.55,6,.1),mat('peakc',.3,6),mat('should',.55,7,.2),mat('shouldc',.10,7)]
    def mesh(name,V,Q,mats,mi=None):
        m=bpy.data.meshes.new(name);V=np.asarray(V,np.float32);Q=np.asarray(Q,np.int32);m.vertices.add(len(V));m.vertices.foreach_set('co',V.ravel());m.loops.add(Q.size);m.loops.foreach_set('vertex_index',Q.ravel());m.polygons.add(len(Q));m.polygons.foreach_set('loop_start',np.arange(0,Q.size,4,dtype=np.int32));m.polygons.foreach_set('loop_total',np.full(len(Q),4,np.int32))
        for x in mats:m.materials.append(x)
        if mi is not None:m.polygons.foreach_set('material_index',np.asarray(mi,np.int32))
        m.update();m.validate();o=bpy.data.objects.new(name,m);sc.collection.objects.link(o);return o
    def scatter(name,child,pts):
        """pts: x,y,z,scale,turn -> one small square per copy"""
        p=np.asarray(pts,float);n=len(p);c,q=np.cos(p[:,4]),np.sin(p[:,4]);h=p[:,3]*.5;V=np.zeros((n,4,3))
        for i,(a,b) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))):V[:,i,0]=p[:,0]+(a*c-b*q)*h;V[:,i,1]=p[:,1]+(a*q+b*c)*h;V[:,i,2]=p[:,2]
        o=mesh(name,V.reshape(-1,3),np.arange(n*4).reshape(-1,4),[]);o.instance_type='FACES';o.use_instance_faces_scale=True;o.instance_faces_scale=1.;o.show_instancer_for_render=False;child.parent=o;return o
    def grid(name,A,D,Z,m):
        a=np.radians(A);X=np.sin(a)*D;Y=np.cos(a)*D;n,k=A.shape;i=np.arange(n*k).reshape(n,k);return mesh(name,np.stack([X,Y,Z],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4),[m])
    # pasture
    az=np.linspace(AZ[0]-2,AZ[1]+2,700);dd=np.concatenate([np.linspace(110,300,120),np.linspace(304,720,150),np.linspace(726,900,20)]);A,D=np.meshgrid(az,dd);grid('past',A,D,ground(A,D),mt[5])
    # hedges and single trees
    big=[crown(100+i,26,7600,.021,.58,.50,.20) for i in range(4)];bush=[crown(120+i,15,2600,.036,.62,.62,.04) for i in range(3)];small=[crown(140+i,9,620,.062,.55,.55,.06) for i in range(5)]
    lots={}
    def put(k,kind,x,y,z,s,wd):lots.setdefault((k,kind),[]).append((x,y,z,s,R.uniform(0,6.28)))
    for a,e,h,w,k in trees():
        d=footdist(a,e) if e>-14.6 else 170.;q=math.radians(a);x,y=math.sin(q)*d,math.cos(q)*d;z=float(ground(np.array([a]),d)[0])-.4;put(('b',R.integers(4)) if h>8.5 and k==0 and w<1.15 else ('s',R.integers(3)),k,x,y,z,h*(1. if w<1.15 else w*.80),w)
    for L in HEDGE:
        n=int((L[-1,0]-L[0,0])*9)
        for i in range(n):
            a=L[0,0]+(L[-1,0]-L[0,0])*(i+R.random())/n;e=at(L,a)+R.normal()*.03;d=footdist(a,e);q=math.radians(a)
            if R.random()<.12:continue
            put(('s',R.integers(3)),0,math.sin(q)*d,math.cos(q)*d,float(ground(np.array([a]),d)[0])-.3,R.uniform(1.2,2.6)*(1.7 if R.random()<.12 else 1),1.4)
    # wooded sheets: bottom line at one distance, top line at another, covered with crowns
    def sheet(name,a0,a1,bot,top,d0,d1,size,cover,seed,pw=1.,kind=3,wav=(1.,9,.35)):
        ground_m=mt[{3:9,4:11,5:13}[kind]]
        A,T=np.meshgrid(np.linspace(a0,a1,240),np.linspace(0,1,60));D=d0*(d1/d0)**T;e=bot(A)+(top(A)-bot(A))*T**pw;rel=wav[2]*(fb(A*wav[0],T*wav[1],3.,seed,4)-.5)*np.clip(T*(1-T)*5,0,1)*(top(A)-bot(A));e=e+rel;grid(name,A,D,np.tan(np.radians(e))*D-size*.5,ground_m)
        n=int(cover*(a1-a0)*60);aa=R.uniform(a0,a1,n);tt=R.random(n);dn=d0*(d1/d0)**tt;ee=bot(aa)+(top(aa)-bot(aa))*tt**pw+wav[2]*(fb(aa*wav[0],tt*wav[1],3.,seed,4)-.5)*np.clip(tt*(1-tt)*5,0,1)*(top(aa)-bot(aa));q=np.radians(aa);sz=size*(.6+.9*R.random(n)**1.5)
        for i in range(n):put(('f',R.integers(5)),kind,math.sin(q[i])*dn[i],math.cos(q[i])*dn[i],math.tan(math.radians(ee[i]))*dn[i]-size*.55,sz[i],1.)
    c=lambda v:(lambda a:v+0*a);f=lambda L:(lambda a:at(L,a))
    sheet('ridge',-46,18,c(-5.0),f(RIDGE),900,1700,23,1.55,31)
    sheet('plain',-8,84,c(-5.9),f(PLAIN),900,5200,36,1.9,32,.72,3,(.50,24,.62))
    sheet('peak',43,62,c(-3.2),f(PEAK),2500,3300,21,9.,33,1.,4,(1.6,7,.16))
    sheet('should',49,66,c(-5.6),f(SHOULD),1500,2000,19,4.5,34,1.,5)
    for i,(d,L) in enumerate(RANGES):
        A,T=np.meshgrid(np.linspace(-8,84,900),np.linspace(0,1,40));e=-1.2+(at(L,A)+1.2+.16*(fb(A,A*0,1.3,50+i,5)-.5))*T**.8+.5*(fb(A*1.,T*3+A*.3,2.2,60+i,5)-.5)*np.clip(T*(1-T)*4,0,1);grid('range%d'%i,A,d*(1+.12*T),np.tan(np.radians(e))*d*(1+.12*T),mt[4])
    # dark stand-ins under the instances, then the copies
    geo={'b':big,'s':bush,'f':small};core={0:6,1:7,2:8,3:9,4:11,5:13};n=0
    for (k,kind),pts in lots.items():
        V,Q,M=geo[k[0]][k[1]];o=mesh('t%s%d_%d'%(k[0],k[1],kind),V,Q,[mt[{0:0,1:1,2:2,3:3,4:10,5:12}[kind]],mt[core[kind]]],M);scatter('s%s%d_%d'%(k[0],k[1],kind),o,pts);n+=len(pts)
    print('built %d plants in %.0f s'%(n,time.time()-t0),flush=True)
    cam=bpy.data.cameras.new('c');cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR';cam.longitude_min=math.radians(AZ[0]);cam.longitude_max=math.radians(AZ[1]);cam.latitude_min=math.radians(EL[0]);cam.latitude_max=math.radians(EL[1]);cam.clip_end=1e5;cam.clip_start=1;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);co.rotation_euler=(math.pi/2,0,0);sc.camera=co
    w,h=int((AZ[1]-AZ[0])*px),int((EL[1]-EL[0])*px);sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.resolution_percentage=100
    im=sc.render.image_settings
    if hasattr(im,'media_type'):im.media_type='MULTI_LAYER_IMAGE'
    im.file_format='OPEN_EXR_MULTILAYER';sc.render.image_settings.color_depth='16';sc.render.image_settings.exr_codec='NONE';sc.render.filepath=WORK+'kland';bpy.ops.render.render(write_still=True);print('rendered %dx%d in %.0f s'%(w,h,time.time()-t0),flush=True)
def trees_near(spp,cell=288):
    """four broad trees seen from the side, lit from the upper left like the landscape"""
    import bpy,mathutils as mu
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('THREADS','2'));sc.cycles.samples=spp;sc.cycles.use_denoising=False;sc.cycles.max_bounces=4;sc.render.film_transparent=True;sc.view_settings.view_transform='Raw'
    W=bpy.data.worlds.new('w');sc.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[1].default_value=.40;W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
    s=bpy.data.lights.new('s','SUN');s.energy=3.6;s.angle=.02;so=bpy.data.objects.new('s',s);sc.collection.objects.link(so);so.rotation_euler=mu.Vector((-.62,-.22,.76)).normalized().to_track_quat('Z','Y').to_euler()
    def mat(n,a,tr):
        m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;N.clear();o=N.new('ShaderNodeOutputMaterial');d=N.new('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(a,a,a,1);sh=d.outputs[0]
        if tr:t=N.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(a,a,a,1);x=N.new('ShaderNodeMixShader');x.inputs[0].default_value=tr;L.new(d.outputs[0],x.inputs[1]);L.new(t.outputs[0],x.inputs[2]);sh=x.outputs[0]
        L.new(sh,o.inputs[0]);return m
    ms=[mat('leaf',.55,.3),mat('core',.10,0)]
    for i,(nl,nq,leaf,flat,wd,lo) in enumerate(((64,42000,.0105,.66,.54,.13),(54,38000,.0108,.70,.50,.12),(74,46000,.0105,.62,.60,.10),(44,30000,.0125,.70,.66,.06))):
        V,Q,M=crown(200+i,nl,nq,leaf,flat,wd,lo);V=V+np.array([i*1.4,0,0]);m=bpy.data.meshes.new('t%d'%i);m.from_pydata(V.tolist(),[],Q.tolist());m.materials.append(ms[0]);m.materials.append(ms[1]);m.polygons.foreach_set('material_index',np.asarray(M,np.int32));m.update();sc.collection.objects.link(bpy.data.objects.new('t%d'%i,m))
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1.4*4;co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);co.location=(1.4*1.5,-20,.52+.4);co.rotation_euler=(math.pi/2-.02,0,0);sc.camera=co;sc.render.resolution_x=cell*4;sc.render.resolution_y=int(cell*.86);sc.render.resolution_percentage=100
    im=sc.render.image_settings;im.file_format='OPEN_EXR';im.color_depth='16';im.color_mode='RGBA';im.exr_codec='NONE';sc.render.filepath=WORK+'ktrees.exr';bpy.ops.render.render(write_still=True)
def comp_trees():
    from PIL import Image;from scipy import ndimage as ndi
    D=exr(WORK+'ktrees.exr');g=lambda s:next(D[k] for k in D if k.split('.')[-1]==s);al=np.clip(g('A'),0,1);L=(g('R')+g('G')+g('B'))/3/np.maximum(al,1e-3);v=L[al>.9];lo,hi=np.percentile(v,[4,97]);q=np.clip((L-lo)/(hi-lo),0,1.1);st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));a0,a1,a2=[np.array(c,float) for c in((20,50,34),(54,104,40),(150,180,72))];t1=st(.05,.50,q)[...,None];t2=st(.42,1.05,q)[...,None];c=(a0*(1-t1)+a1*t1)*(1-t2)+a2*t2
    w=np.where(al>.4,al,0);acc=c*w[...,None];wa=w.copy()
    for s in(1,3,8,20):b=ndi.gaussian_filter(w,s);e=np.clip(1-wa,0,1);acc+=ndi.gaussian_filter(c*w[...,None],(s,s,0))*e[...,None];wa+=b*e
    o=np.dstack([np.clip(acc/np.maximum(wa,1e-4)[...,None],0,255),al*255]).astype(np.uint8);Image.fromarray(o,'RGBA').save(ASSETS+'k_trees.webp',quality=88,alpha_quality=90,method=6);print(o.shape,os.path.getsize(ASSETS+'k_trees.webp'))
def exr(path):
    """uncompressed scan-line EXR (half or float, one or several parts) -> {channel: array}"""
    import struct
    b=open(path,'rb').read();multi=struct.unpack_from('<I',b,4)[0]&0x1000;o=8;parts=[];D={}
    while b[o]:
        A={}
        while b[o]:
            e=b.index(0,o);n=b[o:e].decode();o=e+1;e=b.index(0,o);o=e+1;s,=struct.unpack_from('<i',b,o);o+=4;A[n]=b[o:o+s];o+=s
        o+=1;parts.append(A)
        if not multi:break
    if multi:o+=1
    for A in parts:
        ch=[];c=A['channels'];q=0
        while c[q]:e=c.index(0,q);ch.append((c[q:e].decode(),struct.unpack_from('<i',c,e+1)[0]));q=e+17
        x0,y0,x1,y1=struct.unpack('<4i',A['dataWindow']);w,h=x1-x0+1,y1-y0+1;assert A['compression'][0]==0,'compressed';off=np.frombuffer(b,'<u8',h,o);o+=8*h
        for n,_ in ch:D[n]=np.zeros((h,w),np.float32)
        for p in off:
            q=int(p)+(4 if multi else 0);y,_=struct.unpack_from('<2i',b,q);q+=8
            for n,t in ch:D[n][y-y0]=np.frombuffer(b,'<f2' if t==1 else '<f4',w,q);q+=w*(2 if t==1 else 4)
    return D
def comp():
    """light, kind and distance -> display colours, measured by eye and by mean on the clip"""
    import cv2;from PIL import Image;from scipy import ndimage as ndi
    D=exr(WORK+'kland.exr');g=lambda s:next(D[k] for k in D if k.endswith(s));L=(g('Combined.R')+g('Combined.G')+g('Combined.B'))/3;al=np.clip(g('Combined.A'),0,1);K=np.stack([g('K1.R'),g('K1.G'),g('K1.B'),g('K2.R'),g('K2.G'),g('K2.B'),g('K3.R'),g('K3.G')],-1);mist=g('Mist.Z') if any(k.endswith('Mist.Z') for k in D) else g('Mist.V');H,W=L.shape;px=W/(AZ[1]-AZ[0]);sm=lambda v,s:ndi.gaussian_filter(v,s*px)
    st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));Az,El=np.meshgrid(AZ[0]+(np.arange(W)+.5)/px,EL[1]-(np.arange(H)+.5)/px);tot=np.maximum(K.sum(-1),1e-4);A=np.maximum(al,1e-3);Lu=L/A;d=np.maximum(mist/A,0)*20000;out=np.zeros((H,W,3))
    x=np.radians(Az)*d;n1=fb(Az*1.,El*3.2,2.6,71,5);n2=fb(Az*1.,El*4.,.8,72,4);n3=fb(Az*1.,El*2.2,7.,73,3)
    # shade, middle, sunlit
    PAL=[((32,70,96),(62,112,118),(168,210,172)),None,((42,98,140),(72,134,160),(142,194,186)),((58,84,50),(128,142,64),(206,198,100)),((44,96,48),(100,158,58),(178,218,100)),((66,130,198),(84,148,208),(116,176,220)),((56,112,176),(72,134,190),(134,192,208)),((38,92,144),(52,114,160),(98,160,182))]
    big_=fb(Az*.45,El*3.6,1.5,75,4)-.5;lift={0:-.05+.5*(n1-.5),2:-.04+1.5*big_,6:st(52.6,47.5,Az+.35*(5.6-El))*.55-.22+.8*(n2-.5),7:-.10+.9*(n2-.5)}
    under=np.where(El<at(HEDGE[1],Az),1.,0.)*st(29.,31.,Az);band=st(.25,-.25,El-at(HEDGE[0],Az))*st(28.,31.,Az)*(1-under)   # fields between the hedges
    for i,p in enumerate(PAL):
        m=K[...,i]/tot
        if m.max()<.05:continue
        if i==1:
            rim=np.interp(Az,RIM[:,0],RIM[:,1])-El;t=.72*np.exp(-rim/1.5)+.95*(n3-.42)+.55*(n1-.5)+.25*(n2-.5)+.36;t=np.clip(t-.30*sm(under,.12)-.10*sm(band,.12)*np.exp(-rim/2.),0,1)[...,None];c=np.array([120,190,92.])*(1-t)+np.array([220,232,150.])*t;q=np.clip(Lu/np.percentile(Lu[m>.95],80),.35,1.1);c=c*(.45+.55*q[...,None])+np.array([10,24,40.])*(1-np.clip(q,0,1))[...,None]
        else:
            b=m>.9;v=Lu[b] if b.any() else Lu[m>.4];lo,hi=np.percentile(v,[4,97]);q=np.clip((Lu-lo)/(hi-lo),0,1.15);q={5:lambda v:.45+.40*(sm(v,.10)-.5),6:lambda v:.42+.55*(sm(v,.035)-.5)}.get(i,lambda v:v)(q);q=np.clip(q+(n2-.5)*.10+lift.get(i,0.),0,1.15);a0,a1,a2=[np.array(c_,float) for c_ in p];t1=st(.08,.52,q)[...,None];t2=st(.46,1.02,q)[...,None];c=(a0*(1-t1)+a1*t1)*(1-t2)+a2*t2
        out+=c*m[...,None]
    h=(.62*(1-np.exp(-np.maximum(d-250,0)/4200))*(1-K[...,5]/tot))[...,None];hz=np.array([112,170,216.]);hz=hz+(np.array([150,198,228.])-hz)*st(-.5,1.6,El)[...,None]*.6;out=out*(1-h)+hz*h
    w=np.clip(al,0,1);w=np.where(w>.35,w,0);acc=out*w[...,None];wa=w.copy()                  # colour reaches past the edges, so that filtering finds no dark fringe
    for s in(.8,2,5,14):b=ndi.gaussian_filter(w,s);bc=ndi.gaussian_filter(out*w[...,None],(s,s,0));e=np.clip(1-wa,0,1);acc+=bc*e[...,None]*.999;wa+=b*e
    out=acc/np.maximum(wa,1e-4)[...,None]
    o=np.dstack([np.clip(out+.5,0,255),al*255]).astype(np.uint8);im=Image.fromarray(o,'RGBA');im.save(ASSETS+'k_land.webp',quality=90,alpha_quality=95,method=6);print(o.shape,os.path.getsize(ASSETS+'k_land.webp'));return o
if __name__=='__main__':
    if sys.argv[1]=='comp':comp()
    if sys.argv[1]=='trees':trees_near(int(sys.argv[2]) if len(sys.argv)>2 else 32)
    if sys.argv[1] in('trees','comptrees'):comp_trees()
    if sys.argv[1]=='render':render(float(sys.argv[2]) if len(sys.argv)>2 else 14,int(sys.argv[3]) if len(sys.argv)>3 else 48)
