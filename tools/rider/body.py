"""Head+neck, forearms+hands and lower legs in rider space (metres, x right, y up, -z forward). Output: parts.npz"""
import sys, numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0]);import mhbase as mh
def sym(n,w): return {n%s:w for s in('l','r')}
T={'macrodetails/caucasian-female-child':.36,'macrodetails/asian-female-child':.34,'macrodetails/caucasian-female-young':.16,'macrodetails/asian-female-young':.14,
 'macrodetails/universal-female-child-averagemuscle-minweight':.45,'macrodetails/universal-female-child-averagemuscle-averageweight':.25,'macrodetails/universal-female-young-averagemuscle-minweight':.18,'macrodetails/universal-female-young-averagemuscle-averageweight':.12,
 'head/head-oval':.45,'nose/nose-scale-horiz-decr':.45,'nose/nose-scale-vert-decr':.30,'nose/nose-volume-decr':.45,'nose/nose-point-up':.35,'nose/nose-scale-depth-decr':.25,'nose/nose-hump-decr':.3,
 'mouth/mouth-scale-horiz-decr':.45,'mouth/mouth-scale-vert-decr':.30,'mouth/mouth-lowerlip-volume-decr':.10,'mouth/mouth-upperlip-volume-decr':.05,'mouth/mouth-cupidsbow-incr':.15,'mouth/mouth-angles-up':.16,'mouth/mouth-trans-up':.12,'head/head-age-decr':.30,'head/head-round':.20,'chin/chin-width-decr':.45,'chin/chin-height-decr':.42,'chin/chin-prominent-decr':.10,'chin/chin-jaw-drop-decr':.25,'chin/chin-triangle':.25,
 'neck/neck-scale-horiz-decr':.45,'neck/neck-scale-depth-decr':.35,'forehead/forehead-scale-vert-incr':.10,'eyebrows/eyebrows-trans-up':.15,
 **sym('eyes/%s-eye-scale-incr',.90),**sym('eyes/%s-eye-height2-incr',.18),**sym('eyes/%s-eye-height1-incr',.05),**sym('eyes/%s-eye-height3-incr',.12),**sym('eyes/%s-eye-corner2-up',.20),**sym('eyes/%s-eye-bag-decr',.5),**sym('eyes/%s-eye-trans-down',.10),**sym('cheek/%s-cheek-volume-incr',.18),**sym('cheek/%s-cheek-bones-decr',.15)}
def build(T=T):
    V,F,Fu,uv,names,W,I,J=mh.load(T);S=.1
    conv=lambda p:np.stack([-p[...,0],p[...,1],-p[...,2]],-1)*S   # MakeHuman faces +z with her left at +x
    par={}
    import json;d=json.load(open(mh.MH+'/x/package/public/data/models/human_full_size.json'));pa=[b['parent'] for b in d['bones']]
    def desc(root):
        r={i for i,n in enumerate(names) if n in root};ch=True
        while ch:
            ch=False
            for i,p in enumerate(pa):
                if p in r and i not in r:r.add(i);ch=True
        return r
    def wsum(s): return (W*np.isin(I,list(s))).sum(1)
    def part(mask):
        f=F[mask[F].all(1)];u=np.unique(f);m=np.full(len(V),-1);m[u]=np.arange(len(u));return u,m[f]
    J={k:conv(v) for k,v in J.items()}
    hv=[np.array(sorted({v for f in np.array(d['faces']).reshape(-1,10) if f[5]==k for v in f[1:5]})) for k in (6,7)]  # eye helpers r,l
    eyes=[(conv(V[h].mean(0)),float(np.linalg.norm(V[h]-V[h].mean(0),axis=1).max()*S)) for h in hv]
    P=conv(V);R={}
    R['head']=part(wsum(desc({'neck01'}))>.35)
    for s in 'LR':
        R['arm'+s]=part(wsum(desc({'upperarm02.'+s+'____head'}))>.5);R['leg'+s]=part((wsum(desc({'lowerleg01.'+s}))>.02)&(wsum(desc({'foot.'+s}))<.98))
    return P,R,J,eyes,names,W,I,desc,wsum,pa
if __name__=='__main__':
    P,R,J,eyes,*_=build()
    for k,(u,f) in R.items(): print(k,len(u),len(f),P[u].min(0).round(3),P[u].max(0).round(3))
    print('eyes',eyes);print({k:J[k].round(3).tolist() for k in J if k.split('__')[0] in('head','neck01','upperarm01.R','lowerarm01.R','wrist.R','upperleg01.R','lowerleg01.R','foot.R','root') and k.endswith('head')})
    import bpy,view
    bpy.ops.wm.read_factory_settings(use_empty=True);view.setup((560,560),12);u,f=R['head'];sk=view.pbr('s',(.78,.50,.38),.5,.25);o=view.mesh('h',P[u],f[:,::-1] if False else f,sk);md=o.modifiers.new('s','SUBSURF');md.render_levels=2
    for c,r in eyes:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=c);e=bpy.context.object;e.data.shade_smooth();e.data.materials.append(view.pbr('e',(.85,.85,.85),.1))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r*.50,location=c+np.array([0,0,-r*.60]));e=bpy.context.object;e.data.shade_smooth();e.data.materials.append(view.pbr('i',(.06,.03,.02),.1))
    c=P[u][P[u][:,1]>P[u][:,1].max()-.2].mean(0);view.shots('/tmp/claude-0/s/147426593606/scratchpad/bl/out/head',[(c+np.array([0,0,-.8]),c,85),(c+np.array([.6,.05,-.55]),c,85),(c+np.array([.8,.0,.0]),c,85)])
