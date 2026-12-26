import sys,os,json,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,pose,view,sdf
CACHE=os.environ.get('RCACHE','/tmp/claude-0/s/147426593606/scratchpad/bl/cache');OUTD=os.environ.get('OUT','/tmp/claude-0/s/147426593606/scratchpad/bl/out')+'/'
_d=np.load(CACHE+'/body.npz',allow_pickle=True);J=_d['J'].item();BODY=_d['out'].item();BIND=dict(lean=.45);MB=np.stack(pose.pose(J,BIND));MB23=np.stack(pose.pose(J,BIND,ext=True));T=MB[1]   # T: torso frame of the bind pose
def skin(o,M=MB): q=np.c_[o['v'],np.ones(len(o['v']))];return np.einsum('nb,bij,nj->ni',o['w'],M,q)[:,:3]
def arr(o,evaluated=True):
    """evaluated mesh -> vertices, triangles, normals (world space)"""
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg) if evaluated else o;m=e.to_mesh();m.calc_loop_triangles();n=len(m.vertices);v=np.empty(n*3,np.float32);m.vertices.foreach_get('co',v);nn=np.empty(n*3,np.float32);m.vertex_normals.foreach_get('vector',nn);t=np.empty(len(m.loop_triangles)*3,np.int32);m.loop_triangles.foreach_get('vertices',t);M=np.array(o.matrix_world);v=v.reshape(-1,3)@M[:3,:3].T+M[:3,3];nn=nn.reshape(-1,3)@np.linalg.inv(M[:3,:3]);e.to_mesh_clear();return v,t.reshape(-1,3),nn/np.maximum(np.linalg.norm(nn,axis=1),1e-9)[:,None]
def fresh(): bpy.ops.wm.read_factory_settings(use_empty=True)
def collider(o,thick=.004,fric=8.):
    o.modifiers.new('c','COLLISION');s=o.collision;s.thickness_outer=thick;s.thickness_inner=.02;s.cloth_friction=fric;s.damping=.5
def cloth(o,pin=None,quality=8,mass=.2,tension=15,comp=15,shear=5,bend=.5,air=1.,shrink=0.,pressure=None,selfc=False,dist=.004,pinstiff=1.):
    m=o.modifiers.new('cloth','CLOTH');s=m.settings;s.quality=quality;s.mass=mass;s.tension_stiffness=tension;s.compression_stiffness=comp;s.shear_stiffness=shear;s.bending_stiffness=bend;s.air_damping=air;s.shrink_min=shrink
    if pin is not None: g=o.vertex_groups.new(name='pin');[g.add([int(i)],float(w),'REPLACE') for i,w in pin.items()];s.vertex_group_mass='pin';s.pin_stiffness=pinstiff
    if pressure: s.use_pressure=True;s.uniform_pressure_force=pressure
    c=m.collision_settings;c.use_collision=True;c.distance_min=dist;c.collision_quality=3;c.use_self_collision=selfc;c.self_distance_min=dist*.8;return m
def simulate(n):
    sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=n+5
    for o in sc.objects:
        for m in o.modifiers:
            if m.type=='CLOTH': m.point_cache.frame_start=1;m.point_cache.frame_end=n+5
    for f in range(1,n+1): sc.frame_set(f)
