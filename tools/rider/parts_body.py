"""Skin parts of the rider in rest space with rig weights -> cache/body.npz (J: joints, out: head, arms with closed hands, legs; open: arms with open hands)
Joints and neck come from the anatomy source (body.py); arms, hands and legs are designed in limbs.py after the proportions of the figure."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, body, pose, limbs as LB
CACHE=os.environ.get('RCACHE','/tmp/claude-0/s/147426593606/scratchpad/bl/cache');OUTD=os.environ.get('OUT','/tmp/claude-0/s/147426593606/scratchpad/bl/out')+'/';os.makedirs(CACHE,exist_ok=True);SC=1.08
def run():
    P,R,J0,eyes,names,W,I,desc,wsum,pa=body.build();off=np.array([0,.5-J0['upperarm01.R____head'][1]*SC,.005]);tr=lambda q:np.asarray(q)*SC+off;P=tr(P);J0={k:tr(v) for k,v in J0.items()}
    J=dict(neck=J0['neck01____head'],head=J0['head____head'])
    for s in 'LR': J.update({'sh'+s:J0[f'upperarm01.{s}____head'],'el'+s:J0[f'lowerarm01.{s}____head'],'wr'+s:J0[f'wrist.{s}____head'],'hip'+s:J0[f'upperleg01.{s}____head'],'kn'+s:J0[f'lowerleg01.{s}____head'],'an'+s:J0[f'foot.{s}____head']})
    HS,UP=1.17,.022;hw=wsum(desc({'head____head'}));r=np.clip((P[:,1]-.555)/(J['head'][1]-.555),0,1);r=r*r*(3-2*r);P=P+np.where((r>0)&(np.abs(P[:,0])<.11),r*UP,0)[:,None]*np.array([0,1.,0]);hj=J['head']+np.array([0,UP,0])
    k=(hw*(HS-1))[:,None];P=P+(P-hj)*k;J['head']=hj;eyes=[(((tr(c)+[0,UP,0])-hj)*HS+hj,e*SC*HS) for c,e in eyes];out={}
    for s in 'LR':   # hand frame: a along the hand, b out of the palm, c towards the index finger
        g=pose.side(s);kn=[J0[f'finger{k}-1.{s}____head'] for k in range(2,6)];w=J0[f'wrist.{s}____head'];a=pose.norm(kn[1]-w);c=pose.norm(kn[0]-kn[3]);b=pose.norm(np.cross(c,a))*g
        if np.dot(b,J0[f'finger1-3.{s}____head']-w)<0: b=-b
        c=pose.norm(c-a*np.dot(a,c)-b*np.dot(b,c));J['ha'+s]=np.stack([a,b,c],1)
        # narrow shoulders like the figure: the whole arm moves towards the middle
        for k in ('sh','el','wr'): J[k+s]=np.asarray(J[k+s],float)+np.array([-g*.027,0,0])
        J['gc'+s]=J['wr'+s]+J['ha'+s]@LB.GRIPC
    u,f=R['head'];hb=wsum(desc({'head____head'}))[u];y=P[u][:,1];lo=np.clip((J['neck'][1]+.012-y)/.03,0,1);BW=np.zeros((len(u),18));BW[:,3]=hb;BW[:,2]=np.clip(1-hb,0,1)*(1-lo);BW[:,1]=np.clip(1-BW[:,2]-BW[:,3],0,1);out['head']=dict(v=P[u],f=f,w=BW)
    J['eyeR'],J['eyeL']=[c for c,_ in eyes];J['eyer']=np.array(eyes[0][1]);op={};A=LB.ArmField(J);HP=LB.handposes();lg,_=LB.legpart(J);ag,ao=(LB.armpart(A,HP,k) for k in 'go')
    for s in 'LR':
        for d,k,p in ((out,'arm',ag),(op,'arm',ao),(out,'leg',lg)): q=LB.side_of(p,s);q['w23']=q['w'];q['w']=LB.to18(q['w']);d[k+s]=q
    return out,J,op
if __name__=='__main__':
    out,J,op=run();np.savez(CACHE+'/body.npz',J=np.array(J,dtype=object),out=np.array(out,dtype=object),open=np.array(op,dtype=object))
    print({k:np.round(v,3).tolist() for k,v in J.items() if k[:2] not in('ha',)});print({k:(len(o['v']),len(o['f'])) for k,o in out.items()},{k:len(o['v']) for k,o in op.items()})
    M=pose.pose(J,ext=True);import bpy,view;bpy.ops.wm.read_factory_settings(use_empty=True);view.setup((620,620),12);sk=view.pbr('s',(.78,.50,.38),.5,.25);wd=view.pbr('w',(.45,.28,.14),.6);A=np.stack(M)
    for k,o in out.items(): w=o.get('w23',o['w']);q=np.c_[o['v'],np.ones(len(o['v']))];p=np.einsum('nb,bij,nj->ni',w,A[:w.shape[1]],q)[:,:3];view.mesh(k,p,o['f'],sk)
    bpy.ops.mesh.primitive_cylinder_add(radius=.0135,depth=1.3,location=(0,0,-.2));bpy.context.object.data.materials.append(wd)
    view.shots(OUTD+'pose',[((1.9,.5,-.6),(0,.2,-.12),62),((.9,.6,-1.6),(0,.2,-.12),62),((.25,.22,-.75),(0,.04,-.25),75)])
