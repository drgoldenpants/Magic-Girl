"""Renders the forest cards of the viaduct shot: cedars (crowns of upturned tufts), bamboo groves and low mixed foliage, grown by script and lit in Cycles.
usage: <blender python> tools/bake_trees.py outdir [samples] [only]
Writes per tree and view pitch: <outdir>/t<k>_<pitch>_{sun,sky}.npy (linear, premultiplied) ; tools/pack_trees.py makes the atlas from them."""
import bpy,sys,os,math,numpy as np
from math import sin,cos,pi,tau
OUT=sys.argv[1];SPP=int(sys.argv[2]) if len(sys.argv)>2 else 48;ONLY=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
os.makedirs(OUT,exist_ok=True)
CW,CH=144,256;SUN=np.array([.38,.90,.12]);SUN/=np.linalg.norm(SUN) # x right, y up, z towards the viewer
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
class Geo:
    def __init__(s): s.v=[];s.f=[];s.c=[];s.o=0
    def quads(s,P,col):  # P: (n,4,3), col: (n,) shade 0..1
        n=len(P);s.v.append(P.reshape(-1,3));s.f.append(np.arange(n*4).reshape(-1,4)+s.o);s.o+=n*4;s.c.append(np.repeat(col,4))
def spikes(g,base,dirn,L,W,rng,shade,blades=2):
    """needle tufts: slim diamond blades along dirn, crossed"""
    n=len(base);d=nrm(dirn);u=nrm(np.cross(d,rng.normal(size=(n,3))));w=np.cross(d,u);L=np.broadcast_to(L,(n,))[:,None];W=np.broadcast_to(W,(n,))[:,None]
    for b in range(blades):
        a=pi*b/blades;s=u*cos(a)+w*sin(a);P=np.stack([base,base+d*L*.45+s*W,base+d*L,base+d*L*.45-s*W],1);g.quads(P,shade)
def sugi(seed,slim=.27,n=120,lift=.55,H=1.,ragged=.25,dense=1.):
    """cedar: a pointed crown made of flame-like foliage tufts that turn upwards, dark gaps between them"""
    rng=np.random.default_rng(seed);g=Geo();lean=rng.normal(0,.015,2);ph=rng.uniform(0,tau,4)
    h=np.sort(rng.beta(1.12,1.02,n))*.90+.07;h=np.r_[h,np.linspace(.90,.985,9)];n=len(h);az=np.arange(n)*2.39996+rng.normal(0,.6,n)
    prof=lambda t:np.clip(1-t,0,1)**.92*(1-.50*np.exp(-t*8))*1.12+.006
    lump=1+ragged*np.sin(az*2+ph[0]+h*5)+ragged*.8*np.sin(az*3+h*19+ph[1]);L=np.minimum(slim*prof(h)*lump*rng.uniform(.62,1.14,n),.228)
    B=[];D=[];Sh=[];S=[]
    for i in range(n):
        ax=np.array([cos(az[i]),0,sin(az[i])]);sd=np.array([-ax[2],0,ax[0]]);p0=np.array([lean[0]*h[i],h[i],lean[1]*h[i]]);m=2+int(5*L[i]/slim*1.5)
        for q in range(m):
            t=rng.uniform(.38,1.) if q else 1.;c=p0+ax*L[i]*t+sd*rng.normal(0,.20)*L[i]+np.array([0,-.30*L[i]*t*(1-h[i]*.6)+rng.normal(0,.008),0])
            up=nrm(ax*rng.uniform(.25,.95)+sd*rng.normal(0,.40)+np.array([0,lift+rng.uniform(-.25,.45),0]));l=(.020+.062*(1-h[i])**.75)*rng.uniform(.7,1.35)*min(1.,.35+L[i]/slim*1.6);k=int((26+46*(1-h[i]))*dense)
            u=rng.uniform(-.45,1.,k);w=l*.34*np.sqrt(np.clip(1-u,0,1))*np.clip(u+.62,0,1)**.5;o=nrm(rng.normal(size=(k,3)));P=c+up*(u*l)[:,None]+o*w[:,None]
            B.append(P);D.append(up*.9+o*.62+rng.normal(0,.22,(k,3)));Sh.append(np.clip(.28+.40*(u+.45)/1.45+rng.uniform(-.14,.16)+rng.normal(0,.08,k),0,1));S.append(np.full(k,l/.075))
    B=np.vstack(B);D=np.vstack(D);Sh=np.concatenate(Sh);S=np.concatenate(S)
    for r in range(4): spikes(g,B+rng.normal(0,.0045,B.shape),D+rng.normal(0,.25,D.shape),rng.uniform(.014,.030,len(B))*(.6+.5*S),rng.uniform(.0022,.0042,len(B))*(.7+.4*S),rng,np.clip(Sh+rng.normal(0,.08,len(B)),0,1))
    m=1700;t=rng.uniform(.05,.93,m);a=rng.uniform(0,tau,m);r=slim*prof(t)*rng.uniform(.10,.62,m);P=np.stack([np.cos(a)*r,t,np.sin(a)*r],1);spikes(g,P,np.stack([np.cos(a),rng.uniform(-.2,.6,m),np.sin(a)],1),.05,.013,rng,np.full(m,.08))
    return g,lean
def bamboo(seed,n=15,spread=.17,H=.98,bend=1.):
    """grove of bamboo: arching stems with hanging sprays of narrow leaves, tips at different heights"""
    rng=np.random.default_rng(seed+300);g=Geo();B=[];D=[];Sh=[];T=[]
    for i in range(n):
        az=i*2.39996+rng.normal(0,.5);ro=math.sqrt((i+.1)/n)*spread;ax=np.array([cos(az),0,sin(az)]);b=ax*ro*.55;h=H*(rng.uniform(.88,1.0) if i<4 else rng.uniform(.68,.96)*(1-.22*(i/n)));out=rng.uniform(.02,.10)*bend;rot=rng.normal(0,.5);ox=np.array([cos(az+rot),0,sin(az+rot)])
        path=lambda t:b+np.stack([ox[0]*out*(t**2.3)*1.5+ax[0]*ro*.5*t,h*(t-.22*np.clip(t-.72,0,1)**1.4*4*bend),ox[2]*out*(t**2.3)*1.5+ax[2]*ro*.5*t],-1)
        m=26
        for q in range(m):
            t=.22+.78*(q+rng.uniform(0,1))/m;c=path(np.array(t));a=rng.uniform(0,tau);sd=np.array([cos(a),0,sin(a)]);l=(.030+.075*math.sin(pi*min(1,t*.62+.24)))*rng.uniform(.7,1.25);k=54;u=rng.uniform(0,1,k)**.8
            P=c+sd*(u*l)[:,None]+np.stack([0*u,.18*l*u-.95*l*u*u,0*u],1)+rng.normal(0,.0065,(k,3));d=sd*(.55+.2*u)[:,None]+np.stack([0*u,-.25-.9*u,0*u],1)+rng.normal(0,.38,(k,3));B.append(P);D.append(d);Sh.append(np.clip(.62+.22*u+rng.uniform(-.22,.18)+rng.normal(0,.09,k),0,1))
    B=np.vstack(B);D=np.vstack(D);Sh=np.concatenate(Sh)
    for r in range(3): spikes(g,B+rng.normal(0,.0055,B.shape),D+rng.normal(0,.22,D.shape),rng.uniform(.012,.026,len(B)),rng.uniform(.0017,.0032,len(B)),rng,np.clip(Sh+rng.normal(0,.08,len(B)),0,1),blades=1+(r==0))
    return g,np.zeros(2)
def copse(seed,H=.62,n=11,wide=.25):
    """low mixed foliage between the tall trees: several uneven leafy heads"""
    rng=np.random.default_rng(seed+700);g=Geo();B=[];D=[];Sh=[]
    for i in range(n):
        az=i*2.39996+rng.normal(0,.4);r=math.sqrt((i+.3)/n)*wide*.82;top=H*rng.uniform(.55,1.0)*(1-.35*(i/n));R=rng.uniform(.065,.115)
        for q in range(9):
            e=nrm(rng.normal(size=3)*np.array([1,.75,1])+np.array([0,.45,0]));c=np.array([cos(az)*r,top-R*.9,sin(az)*r])+e*R*rng.uniform(.45,1.05);l=R*rng.uniform(.45,.8);k=150;u=nrm(rng.normal(size=(k,3)));w=rng.uniform(.2,1.,k)**.5;P=c+u*(w*l)[:,None]*np.array([1.2,.7,1.2]);P[:,1]-=((P[:,0]-c[0])**2+(P[:,2]-c[2])**2)/l*.7
            B.append(P);D.append(u*np.array([1,.4,1])+e*.4+np.stack([0*w,rng.uniform(-.5,.35,k),0*w],1));Sh.append(np.clip(.42+.25*(u@e)+rng.uniform(-.16,.22)+rng.normal(0,.08,k),0,1))
        m=520;P=np.stack([cos(az)*r+rng.normal(0,R*.6,m),rng.uniform(0,max(.05,top-R),m),sin(az)*r+rng.normal(0,R*.6,m)],1);spikes(g,P,rng.normal(size=(m,3)),.024,.007,rng,np.full(m,.10))
    B=np.vstack(B);D=np.vstack(D);Sh=np.concatenate(Sh)
    for r in range(3): spikes(g,B+rng.normal(0,.006,B.shape),D+rng.normal(0,.3,D.shape),rng.uniform(.011,.024,len(B)),rng.uniform(.0022,.0042,len(B)),rng,np.clip(Sh+rng.normal(0,.08,len(B)),0,1),blades=1+(r==0))
    return g,np.zeros(2)
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.render.threads_mode='FIXED';sc.render.threads=2;sc.cycles.samples=SPP;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=3;sc.cycles.transmission_bounces=4;sc.render.resolution_x=CW*2;sc.render.resolution_y=CH*2;sc.render.resolution_percentage=100;sc.view_settings.view_transform='Raw';sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='16';sc.render.image_settings.color_mode='RGBA';sc.cycles.filter_width=1.2;return sc
def leafmat():
    m=bpy.data.materials.new('leaf');m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');mx=t.nodes.new('ShaderNodeMixShader');a=t.nodes.new('ShaderNodeBsdfDiffuse');b=t.nodes.new('ShaderNodeBsdfTranslucent');c=t.nodes.new('ShaderNodeAttribute');c.attribute_name='sh';r=t.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=.30;r.inputs[4].default_value=.80
    t.links.new(c.outputs['Fac'],r.inputs[0]);t.links.new(r.outputs[0],a.inputs[0]);t.links.new(r.outputs[0],b.inputs[0]);mx.inputs[0].default_value=.32;t.links.new(a.outputs[0],mx.inputs[1]);t.links.new(b.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0]);return m
def tomesh(g,mat):
    v=np.vstack(g.v);f=np.vstack(g.f);c=np.concatenate(g.c);me=bpy.data.meshes.new('t');me.vertices.add(len(v));me.vertices.foreach_set('co',v[:,[0,2,1]].astype(np.float32).ravel()*np.tile([1,-1,1],len(v)));me.loops.add(len(f)*4);me.loops.foreach_set('vertex_index',f.ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(len(f))*4);me.polygons.foreach_set('loop_total',np.full(len(f),4));a=me.attributes.new('sh','FLOAT','POINT');a.data.foreach_set('value',c.astype(np.float32));me.update();me.materials.append(mat);o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o);return o
def rd(p):
    i=bpy.data.images.load(p);w,h=i.size;a=np.empty(w*h*4,np.float32);i.pixels.foreach_get(a);bpy.data.images.remove(i);return a.reshape(h,w,4)[::-1].copy()
def bl(v): return (float(v[0]),float(-v[2]),float(v[1]))   # y-up (z to the viewer) -> blender z-up
TREES=[lambda:sugi(1,.235,130),lambda:sugi(2,.205,135,.7),lambda:sugi(3,.26,130,.4,ragged=.32),lambda:sugi(4,.22,105,.6,ragged=.35),lambda:sugi(5,.245,145,.8,ragged=.2),lambda:sugi(6,.175,120,.65),lambda:sugi(7,.265,120,.5,ragged=.36),
 lambda:bamboo(1,16,.15),lambda:bamboo(2,13,.11,1.0,1.35),lambda:bamboo(3,20,.19,.90,.9),lambda:copse(1),lambda:copse(2,.55,13,.27)]
def main():
    for k,mk in enumerate(TREES):
        if ONLY and k not in ONLY: continue
        g,lean=mk();sc=scene();mat=leafmat();ob=tomesh(g,mat)
        # trunk
        if k<7:
         me=bpy.data.meshes.new('trunk');a=np.linspace(0,tau,8,endpoint=False);V=[(cos(q)*.011*(1-t*.9),sin(q)*.011*(1-t*.9),t*.95) for t in(0,1) for q in a];me.from_pydata(V,[],[(i,(i+1)%8,8+(i+1)%8,8+i) for i in range(8)]);tm=bpy.data.materials.new('tr');tm.use_nodes=True;tm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.25,.25,.25,1);me.materials.append(tm);bpy.context.scene.collection.objects.link(bpy.data.objects.new('trunk',me))
        cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.sensor_fit='VERTICAL';co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
        su=bpy.data.lights.new('s','SUN');su.energy=pi;su.angle=math.radians(1.5);so=bpy.data.objects.new('s',su);sc.collection.objects.link(so)
        from mathutils import Vector
        so.rotation_euler=Vector(bl(SUN)).to_track_quat('Z','Y').to_euler();w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];ge=nt.nodes.new('ShaderNodeNewGeometry');sx=nt.nodes.new('ShaderNodeSeparateXYZ');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.35;mr.inputs[2].default_value=.9;mr.inputs[3].default_value=.06;mr.inputs[4].default_value=1.25;nt.links.new(ge.outputs['Incoming'],sx.inputs[0])
        inv=nt.nodes.new('ShaderNodeMath');inv.operation='MULTIPLY';inv.inputs[1].default_value=-1.;nt.links.new(sx.outputs[2],inv.inputs[0]);nt.links.new(inv.outputs[0],mr.inputs[0]);nt.links.new(mr.outputs[0],bg.inputs[0])
        for pitch in(10,38):
            p=math.radians(pitch);d=Vector((0,-cos(p),sin(p)));cam.ortho_scale=1.08;c=Vector((0,0,.5))+d*4;co.location=c;co.rotation_euler=d.to_track_quat('Z','Y').to_euler()
            for nm,s,b in(('sun',pi,0.),('sky',0.,1.)):
                su.energy=s;bg.inputs[1].default_value=b;sc.render.filepath=OUT+'/tmp.exr';bpy.ops.render.render(write_still=True);im=rd(OUT+'/tmp.exr')[...,[1,3]];np.save(OUT+'/t%d_%d_%s.npy'%(k,pitch,nm),im)
        print('tree',k,'quads',sum(len(f) for f in g.f),'lit',np.load(OUT+'/t%d_10_sun.npy'%k)[...,0].mean().round(4),flush=True)
main()
