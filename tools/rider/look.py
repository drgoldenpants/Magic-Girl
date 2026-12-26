"""look.py out stage views : Cycles view of a simulated drape with the posed skin parts, stick and pack box"""
from common import *
import json
from sdf import *
out=sys.argv[1];stage=int(sys.argv[2]);vi=sys.argv[3].split(',');f32=sys.argv[4] if len(sys.argv)>4 else CACHE+'/drape.f32'
j=json.load(open(CACHE+'/drape.json'));n=j['n'];X=np.fromfile(f32,np.float32).reshape(-1,n,3)[stage];b=np.fromfile(CACHE+'/dress.bin',np.uint8);t=json.load(open(CACHE+'/dress.json'))['t'];F=b[12*n:12*n+12*t].view(np.int32).reshape(-1,3)
M=np.array(j['O']).reshape(18,4,4).transpose(0,2,1);fresh();sk=view.pbr('s',(.78,.50,.38),.5,.25);dr=view.pbr('dress',(.045,.16,.36),.85,sheen=.3);wd=view.pbr('w',(.45,.28,.14),.6);pk=view.pbr('p',(.30,.16,.06),.7)
o=view.mesh('dress',X,F,dr);m=o.modifiers.new('s','SUBSURF');m.render_levels=1;m=o.modifiers.new('t','SOLIDIFY');m.thickness=.0015
for k,q in BODY.items(): p=view.mesh(k,skin(q,M),q['f'],sk);m=p.modifiers.new('s','SUBSURF');m.render_levels=1
from mathutils import Matrix
def cyl(a,b,r,r2=None):
    a,b=np.array(a,float),np.array(b,float);d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=r,radius2=r if r2 is None else r2,depth=np.linalg.norm(d),location=(a+b)/2);o=bpy.context.object;from mathutils import Vector;o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler();o.data.materials.append(wd);return o
if stage>=0: cyl((0,0,-.92),(0,0,.44),.0135);cyl((0,0,.42),(0,0,1.2),.04,.16)
if len(sys.argv)<=5:
    v,f=mesh(lambda p:rbox(p,[0,.352,.172],[.130,.150,.066],.038),[-.16,.17,.08],[.16,.53,.26],.01);view.mesh('pack',v@M[1][:3,:3].T+M[1][:3,3],f,pk)
VW={'back':((-.9,.95,1.5),(0,.15,.10)),'side':((1.9,.45,.05),(0,.15,.10)),'left':((-1.9,.45,.05),(0,.15,.10)),'front':((-.8,.6,-1.6),(0,.15,-.05)),'top':((.4,1.9,.6),(0,.15,.05)),'rear':((0,.45,1.9),(0,.15,.0))}
view.setup((620,560),10,threads=3);view.shots(out,[(VW[k][0],VW[k][1],58) for k in vi],min(3,len(vi)))
