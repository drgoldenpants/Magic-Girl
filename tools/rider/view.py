"""Quick Cycles look at meshes: view.shots(objs, out, cams, size) ; objs are Blender objects already in the scene"""
import bpy, math, numpy as np
from mathutils import Vector
def setup(size=(520,520),spp=16,threads=2,sun=(.5,.8,-.6),sky=(.55,.65,.85),strength=.9,sunE=3.2):
    sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=spp;c.use_denoising=True;c.max_bounces=3;c.diffuse_bounces=2;c.glossy_bounces=2;c.transparent_max_bounces=8
    sc.render.threads_mode='FIXED';sc.render.threads=threads;sc.render.resolution_x,sc.render.resolution_y=size;sc.view_settings.view_transform='AgX' if 'AgX' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0];bg.inputs[0].default_value=(*sky,1);bg.inputs[1].default_value=strength
    l=bpy.data.lights.new('sun','SUN');l.energy=sunE;l.angle=.03;o=bpy.data.objects.new('sun',l);o.rotation_euler=Vector(sun).to_track_quat('Z','Y').to_euler();sc.collection.objects.link(o);return sc
def cam(eye,at,lens=70):
    sc=bpy.context.scene;c=bpy.data.cameras.new('c');c.lens=lens;c.clip_start=.01;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);e,a=Vector(eye),Vector(at);z=(e-a).normalized();x=Vector((0,1,0)).cross(z).normalized();y=z.cross(x)
    from mathutils import Matrix
    o.matrix_world=Matrix(((x.x,y.x,z.x,e.x),(x.y,y.y,z.y,e.y),(x.z,y.z,z.z,e.z),(0,0,0,1)));return o
def shots(out,cams,ncols=3):
    import cv2;sc=bpy.context.scene;r=[]
    for i,(e,a,l) in enumerate(cams):
        sc.camera=cam(e,a,l);sc.render.filepath=out+'_%d.png'%i;bpy.ops.render.render(write_still=True);r.append(cv2.imread(out+'_%d.png'%i))
    while len(r)%ncols:r.append(r[-1]*0)
    cv2.imwrite(out+'.jpg',np.vstack([np.hstack(r[i:i+ncols]) for i in range(0,len(r),ncols)]),[1,90])
def mesh(name,V,F,mat=None,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(v) for v in V],[],[tuple(int(i) for i in f) for f in F]);m.update()
    if smooth: m.shade_smooth()
    o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o)
    if mat: m.materials.append(mat)
    return o
def pbr(name,col,rough=.6,sss=0,metal=0,sheen=0,nodes=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;p=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0];p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if sss: p.inputs['Subsurface Weight'].default_value=sss;p.inputs['Subsurface Radius'].default_value=(.012,.004,.002);p.inputs['Subsurface Scale'].default_value=1
    if sheen: p.inputs['Sheen Weight'].default_value=sheen
    if nodes: nodes(m,p)
    return m
