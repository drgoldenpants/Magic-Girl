"""bake_clifflight.py target spp [parts...] : path-traced light (Cycles, CPU) on the surfaces written by bake_cliff.py.
Two bakes per target, sun and sky, both with bounce light -> $OUT/cliff/<target>_sun.npy, _sky.npy (rows as in the npz)"""
import bpy,sys,os,time,numpy as np
O=os.environ['OUT']+'/cliff/';target=sys.argv[1];spp=int(sys.argv[2]);parts=sys.argv[3:] or ['wall','plat','spur','cap']+[f[:-4] for f in sorted(os.listdir(O)) if f.startswith('r_') and f.endswith('.npz')];t0=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.render.threads_mode='FIXED';sc.render.threads=2;sc.cycles.use_denoising=False
sc.cycles.samples=spp;sc.cycles.max_bounces=3;sc.cycles.diffuse_bounces=3;sc.cycles.use_adaptive_sampling=False;sc.cycles.seed=7;sc.render.bake.margin=2;sc.cycles.debug_use_spatial_splits=False
def grid(name,P,col,flip=False,mask=None):
    ny,nx=P.shape[:2];me=bpy.data.meshes.new(name);co=np.stack([P[...,0],-P[...,2],P[...,1]],-1).reshape(-1,3).astype('f4');a=(np.arange(ny-1)[:,None]*nx+np.arange(nx-1)[None]).ravel();q=np.stack([a,a+1,a+nx+1,a+nx],1)
    if mask is not None: q=q[mask.ravel()[q].all(1)]
    if flip is None: e1=P[1:,:-1]-P[:-1,:-1];e2=P[:-1,1:]-P[:-1,:-1];flip=np.cross(e2,e1)[...,1].mean()<0  # tops look up
    if flip:q=q[:,::-1]
    me.vertices.add(len(co));me.vertices.foreach_set('co',co.ravel());me.loops.add(q.size);me.loops.foreach_set('vertex_index',q.ravel().astype('i4'));me.polygons.add(len(q));me.polygons.foreach_set('loop_start',np.arange(0,q.size,4,dtype='i4'))
    uv=me.uv_layers.new(name='uv');i=q.ravel()%nx;j=q.ravel()//nx;uv.data.foreach_set('uv',np.stack([(i+.5)/nx,(j+.5)/ny],1).astype('f4').ravel());me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',np.zeros(len(q),bool))
    ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob);m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');d=nt.nodes.new('ShaderNodeBsdfDiffuse');nt.links.new(d.outputs[0],o.inputs[0])
    im=bpy.data.images.new(name+'_c',nx,ny,float_buffer=True);im.colorspace_settings.name='Non-Color';px=np.ones((ny,nx,4),'f4');px[...,:3]=np.clip(col,0,1)**2.2;im.pixels.foreach_set(px.ravel());t=nt.nodes.new('ShaderNodeTexImage');t.image=im;nt.links.new(t.outputs[0],d.inputs[0])
    b=bpy.data.images.new(name+'_b',nx,ny,float_buffer=True);b.colorspace_settings.name='Non-Color';bt=nt.nodes.new('ShaderNodeTexImage');bt.image=b;nt.nodes.active=bt;me.materials.append(m);return ob,b
obs={}
SKIP=dict(cap=['spur'],spur=['cap'],wall=['spur'],plat=['spur'],**{k:['cap','spur'] for k in parts if k[:3]=='r_l'})  # the spur grid overlaps the crag and is not seen together with it
for p in parts:
    if p in SKIP.get(target,[]): continue
    f=O+p+'.npz'
    if not os.path.exists(f): print('no',p);continue
    z=np.load(f);P=z['P'];col=z['col'];mk=z['mask'] if 'mask' in z else None;fl=bool(z['flip']) if p[:2]=='r_' else None if 'flip' in z else False
    if p!=target: st=max(1,P.shape[1]//900);P=P[::st,::st];col=col[::st,::st];mk=None if mk is None else mk[::st,::st]
    obs[p]=grid(p,P,col,fl,mk)
s=6000.;grid('sea',np.array([[[-s,0,s],[s,0,s]],[[-s,0,-s],[s,0,-s]]],float),np.ones((2,2,3))*np.array([.02,.30,.38]))
su=bpy.data.lights.new('sun','SUN');su.angle=.02;so=bpy.data.objects.new('sun',su);sc.collection.objects.link(so);import mathutils
D=mathutils.Vector((-.207,.636,.743)).normalized();so.rotation_mode='QUATERNION';so.rotation_quaternion=D.to_track_quat('Z','Y')  # ahead of the flight, 48 degrees up (glitter and shadows of the clip)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputWorld');bg=nt.nodes.new('ShaderNodeBackground');nt.links.new(bg.outputs[0],o.inputs[0]);tc=nt.nodes.new('ShaderNodeTexCoord');sx=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(tc.outputs['Generated'],sx.inputs[0]);cr=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(sx.outputs[2],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements;e[0].position=.0;e[0].color=(.80,.95,1.05,1);e[1].position=1;e[1].color=(.42,.68,1.05,1);k=e.new(.25);k.color=(.86,1.0,1.12,1)
ob,b=obs[target];bpy.context.view_layer.objects.active=ob;ob.select_set(True);print('scene',len(obs),round(time.time()-t0,1),flush=True)
for nm,ss_,bs in(('sun',np.pi,0.),('sky',0.,1.)):
    su.energy=ss_;so.hide_render=ss_==0;bg.inputs[1].default_value=bs;bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='IMAGE_TEXTURES',use_clear=True,margin=2);a=np.empty(b.size[0]*b.size[1]*4,'f4');b.pixels.foreach_get(a);a=a.reshape(b.size[1],b.size[0],4)[...,:3];np.save(O+target+'_'+nm+'.npy',a.astype('f2'));print(nm,round(time.time()-t0,1),'mean',a.mean((0,1)).round(3),flush=True)
