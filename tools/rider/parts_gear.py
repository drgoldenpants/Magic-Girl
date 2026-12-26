"""Straps, belt, pumps, shorts in the rest pose with bone weights -> cache/gear.npz"""
from common import *
from sdf import *
from kit3d import *
import json,os,limbs as LB
from scipy.spatial import cKDTree
rg=np.random.default_rng(8);BI=pose.BI
def W1(**k): w=np.zeros(18);[w.__setitem__(BI[n],v) for n,v in k.items()];return w
A=Asm();lea=hx('6a4022');web=hx('8b5a2e');dark=hx('2c1a10');steel=hx('b9bcc2');brass=hx('9a7b45')
def mott(P,c,s=0,k=1.): return np.clip(np.asarray(c)*(1+k*.14*fbm(P*24,4,s)[:,None]+k*.08*fbm(P*90,2,s+3)[:,None]),0,1)
# ---- straps and belt over the bodice (torso bone). They lie on the clothed torso of torso.json, which the cloth solver (dressup.mjs) uses too
TJ=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/torso.json'))
def mann(p):
    m=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1);B=TJ['blend'];d=ell(m,*TJ['chest']);d=smin(d,ell(m,*TJ['waist']),B[0]);d=smin(d,ell(m,*TJ['hips']),B[1]);d=smin(d,cap(m,*TJ['shoulder']),B[2]);d=smin(d,cap(p,*TJ['collar']),B[3]);return smin(d,cap(p,*TJ['neck']),B[4])
def onto(P,off,lift=None):
    P=np.asarray(P,float).copy()
    for _ in range(10): d=mann(P);g=nrm(grad(mann,P));P+=g*(off-d)[:,None]*(1 if lift is None else lift[:,None])
    return P,nrm(grad(mann,P))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));sg=lambda x,q:np.sign(x)*np.abs(x)**q
OFF=.0060   # the cloth lies .0035 above the torso shape
tw=W1(torso=1);BANDS=[]   # middle line, outward direction, half width: the page presses the cloth under them
def smooth(P,n):
    for _ in range(n): P=np.vstack([P[:1],.5*P[1:-1]+.25*(P[2:]+P[:-2]),P[-1:]])
    return P
def belt(P,N,w,prof,hug,col,mat,sd=0,edge=.24):
    """strap that follows the body across its width too. w: width per row, prof: (side -1..1, height) round the strap, hug: 0 stiff and flat, 1 like cloth"""
    n=len(P);w=np.broadcast_to(w,(n,));hug=np.broadcast_to(hug,(n,))[:,None];T,U,B=frames(P,N);V=[];M=[]
    for a,h in prof: q=P+B*(a*w/2)[:,None];s_,m=onto(q,OFF,hug[:,0]);u=nrm(N*(1-hug)+m*hug);V.append(s_+u*h);M.append(u)
    V=np.stack(V,1);k=len(prof);i,j=np.meshgrid(np.arange(n-1),np.arange(k),indexing='ij');i,j=i.ravel(),j.ravel();q=np.stack([i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k],1);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);W_=V.reshape(-1,3)
    top=np.array([h for _,h in prof]);e=np.abs(np.array([a for a,_ in prof]));c=mott(W_,col,sd,.8)*np.tile(1+edge*ss(.88,1.,e)-.12*np.exp(-((e-.80)/.06)**2),n)[:,None]
    VN=vnormals(W_,F);f0=(VN*np.repeat(nrm(np.stack(M,1).mean(1)),k,0))[np.tile(top>top.max()*.9,n)].sum();F=F if f0>0 else F[:,::-1]
    for r,g in ((0,1),(n-1,-1)):   # closed ends
        c0=len(W_);W_=np.vstack([W_,V[r].mean(0)]);c=np.vstack([c,c[r*k]]);t=np.stack([np.full(k,c0),r*k+np.arange(k),r*k+(np.arange(k)+1)%k],1);nn=np.cross(W_[t[:,1]]-W_[c0],W_[t[:,2]]-W_[c0]).sum(0);F=np.vstack([F,t if nn@T[r]*g<0 else t[:,::-1]])
    A.add(W_,F,np.clip(c,0,1),mat,None,tw);return lambda a,h:onto(P+B*(a*w/2)[:,None],OFF,hug[:,0])[0]+nrm(N*(1-hug)+onto(P+B*(a*w/2)[:,None],OFF,hug[:,0])[1]*hug)*h,T,U,B
def stitches(P,N,col): V,f,n=threads(P,N,.0052,.0033);A.add(V,f,col,(.7,0,0,0),n,w=tw)
def rod(P,r,col=steel,closed=False,k=9,mat=(.24,1,0,0)): V,f=tube(np.asarray(P,float),r,k,closed);A.add(V,f,col,mat,w=tw)
def frame(c,T_,B_,U_,l,h,r,col=steel,q=.35,n=28): a=np.linspace(0,2*np.pi,n,endpoint=False);rod(c+T_*(sg(np.cos(a),q)*l/2)[:,None]+B_*(sg(np.sin(a),q)*h/2)[:,None],r,col,True)
PAD=[(-1,.0004),(-.5,0),(0,0),(.5,0),(1,.0004),(1.0,.0022),(.965,.0036),(.90,.0040),(.80,.0035),(.66,.0043),(.34,.0050),(0,.0053),(-.34,.0050),(-.66,.0043),(-.80,.0035),(-.90,.0040),(-.965,.0036),(-1.0,.0022)]   # padded leather, rolled edges, groove for the seam
WEB=[(-1,.0002),(0,0),(1,.0002),(1.0,.0016),(.93,.0024),(.80,.0022),(0,.0025),(-.80,.0022),(-.93,.0024),(-1.0,.0016)]   # flat webbing
tan=hx('e09a66');wbc=hx('c48c5c');thr=hx('f2e2c6')
for sx in (-1,1):
    S_=np.array(TJ['strap']);S_=np.vstack([[[.047,.452,.112],[.049,.477,.1065]],S_[1:],[[.090,.240,.122]]])*[sx,1,1];n=110;P=resample(S_,n);t=np.linspace(0,1,n);on=ss(.07,.20,t)*ss(.95,.86,t);P,N=onto(P,OFF,on)
    for _ in range(26): P=smooth(P,1);dd=mann(P);P=P+N*(np.clip(OFF-dd,0,None)+.25*np.clip(OFF-dd,None,0)*ss(.24,.32,t)*ss(.86,.80,t))[:,None]   # pulled tight: it bridges hollows and never enters the body
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];N=nrm(smooth(N,6))
    # behind the shoulder the strap leaves the body and dives into the pack: its face keeps turning evenly
    wd=.040-.016*ss(.515,.53,t);BANDS.append(np.c_[P,N,wd/2][4:-4:3])
    e=int(.525*n);m=slice(0,e);w=.040*np.ones(e);w[-4:]*=[.98,.90,.72,.36];f,T,U,B=belt(P[m],N[m],w,PAD,on[m]*.85,tan,(.48,0,.12,0),1)
    for a in (-1,1): stitches(f(a*.80,.0037)[2:-4],U[2:-4],thr)
    i0=int(.475*n);m=slice(i0,n);f2,T2,U2,B2=belt(P[m]-N[m]*.0004,N[m],.024,WEB,on[m]*.7,wbc*.92,(.80,0,.8,0),2)
    # ladder buckle at the end of the padded part, loose end of the webbing below it
    i=int(.532*n);T0,U0,B0=[x[0] for x in frames(P[i:i+2],N[i:i+2])];c=P[i]+N[i]*.0048;frame(c,T0,B0,U0,.024,.036,.0020);[rod([c+T0*x+B0*.0175+U0*z,c+T0*x-B0*.0175+U0*z],.0017) for x,z in((-.0035,.0012),(.0045,.0006))]
    j=slice(int(.545*n),int(.625*n));q=P[j]+N[j]*.0030;q=resample(q,16);nq=np.stack([np.interp(np.linspace(0,1,16),np.linspace(0,1,len(N[j])),N[j][:,x]) for x in range(3)],1);nq=nrm(nq);q=q+nq*(.0035*np.linspace(0,1,16)**2)[:,None];V,F=strip(q,nq,.0225,.0020);A.add(V,F,mott(V,wbc,3),(.80,0,.8,0),w=tw);V,F=strip(q[-3:]+nq[-3:]*.0004,nq[-3:],.0236,.0026);A.add(V,F,tan*.9,(.5,0,.12,0),w=tw)
# hip belt: from the lower corners of the pack round the waist
Q=np.array([(.092,.250,.150),(.112,.245,.118),(.109,.237,.080),(.095,.232,.030),(.074,.232,-.034),(.040,.232,-.068),(0,.232,-.076)]);Q=np.vstack([Q,Q[-2::-1]*[-1,1,1]]);n=132;Pb=resample(Q,n);t=np.linspace(0,1,n);on=ss(.13,.24,np.minimum(t,1-t));Pb,N=onto(Pb,OFF,on);Pb=smooth(Pb,8);N=nrm(smooth(N*[1,.15,1],10));BANDS.append(np.c_[Pb,N,np.full(n,.020)][6:-6:3])
wh=.040;f,T,U,B=belt(Pb,N,wh,WEB,on*.6,wbc,(.80,0,1.,0),4)
for a in (-1,1): stitches(f(a*.86,.0024),U,thr)
wing=np.minimum(t,1-t)<.150   # leather wings next to the pack
for m in (np.where(wing&(t<.5))[0],np.where(wing&(t>.5))[0]):
    k=np.arange(len(m)) if m[0]==0 else np.arange(len(m))[::-1];w=.030+.016*ss(1,9,k);w=w*(1-.55*np.clip((k-(len(m)-6))/6,0,1)**2);g,T1,U1,B1=belt(Pb[m]+N[m]*.0020,N[m],w,PAD,on[m]*.4,tan*.95,(.48,0,.12,0),6);[stitches(g(a*.80,.0037)[2:-3],U1[2:-3],thr) for a in(-1,1)]
for tt in (.178,.822):   # double ring slider at each side
    i=int(tt*(n-1));c=Pb[i]+N[i]*.0050;[frame(c+T[i]*x,T[i],B[i],U[i],.017,.052,.0021,q=.45) for x in(-.0095,.0095)];rod([c+B[i]*.024,c-B[i]*.024],.0020)
i=n//2;c=Pb[i]+N[i]*.0050;frame(c,T[i],B[i],U[i],.046,.050,.0026,q=.30);rod([c+B[i]*.025,c-B[i]*.025],.0021);rod([c+U[i]*.0022,c+T[i]*.023+U[i]*.0030],.0016)   # buckle in front
m=slice(i+6,i+22);q=smooth(Pb[m]+N[m]*.0034,2);V,F=strip(q,N[m],.036,.0024);A.add(V,F,mott(V,wbc*1.03,5),(.80,0,1.,0),w=tw);V,F=strip(q[-3:]+N[m][-3:]*.0004,N[m][-3:],.0375,.0030);A.add(V,F,tan*.9,(.5,0,.12,0),w=tw)
# ---- red low-heeled pumps after the figure (limbs.py), on the foot bones. Material .25 in the last channel: smooth clean leather
PUMP=dict(upper=(hx('ae2329'),.36),lining=(hx('dcb49a'),.70),edge=(hx('7d1c22'),.45),sole=(hx('8a5a3c'),.62),heel=(hx('a42026'),.38),lift=(hx('2a1716'),.60),liftcap=(hx('33201c'),.75))
_,LG=LB.legpart(J)
for k,V,Q in LB.pump(80)[0]:
    c,ro=PUMP[k];V=LB.app(LG['SR'],V);N=LB.vnq(V,Q);N=np.where(np.linalg.norm(N,axis=1,keepdims=True)<.5,np.roll(N,1,0),N)
    for s in 'LR':
        m=np.array([1 if s=='R' else -1.,1,1]);A.add(V*m,LB.tri(Q)[:,::-1] if s=='L' else LB.tri(Q),c,(ro,0,0,.25 if k in('upper','heel','edge') else 0),N*m,w=W1(**{'ft'+s:1}))
# loose dark breeches under the dress: one plain baggy shape, built in the riding pose and brought back to the rest pose
hp={k:pose.app(MB[BI['th'+k]],J['hip'+k]) for k in 'LR'};kp={k:pose.app(MB[BI['th'+k]],J['kn'+k]) for k in 'LR'}
Ti=np.linalg.inv(MB[BI['torso']])
def COLL(p):   # what the dress rests on (torso shape and thighs of the solver); the breeches stay inside it
    d=mann((p@Ti[:3,:3].T)+Ti[:3,3])
    for k in 'LR': d=np.minimum(d,cap(p,hp[k],kp[k],.072,.052))
    return d
def breech(p):
    d=ell(p,[0,.112,.002],[.100,.090,.082])
    for k in 'LR':
        a=hp[k];b=kp[k];u=nrm(b-a);l=np.linalg.norm(b-a);t=(p-a)@u;leg=cap(p,a,b,.067,.0545)+.0016*np.sin(t*115+2*np.sin(p[...,1]*60))*np.clip(1-np.abs(t/l-.24)/.20,0,1)-.0022*np.exp(-((t/l-.355)/.022)**2);d=smin(d,smax(leg,t-l*.37,.004),.050)
    return np.maximum(d,COLL(p)+.0020)
v,f=mesh(breech,[-.26,-.30,-.32],[.26,.26,.16],.0072);nn=nrm(grad(breech,v));dd=np.stack([L(v-np.array([0,.17,.01]))-.10]+[cap(v,hp[k]+(kp[k]-hp[k])*.25,kp[k],.05) for k in 'LR'],1);w3=np.exp(-dd/.022);w3/=w3.sum(1,keepdims=True);w=np.zeros((len(v),18));w[:,BI['root']]=w3[:,0];w[:,BI['thL']]=w3[:,1];w[:,BI['thR']]=w3[:,2]
Mi=np.linalg.inv(np.einsum('nb,bij->nij',w,MB));A.add(np.einsum('nij,nj->ni',Mi,np.c_[v,np.ones(len(v))])[:,:3],f,hx('10131f'),(.95,0,.3,0),nrm(np.einsum('nij,nj->ni',Mi[:,:3,:3],nn)),w=w)
V,F,N,C,Mt=A.out();W=np.concatenate(A.w);print('gear',len(V),len(F),flush=True)
open(os.path.dirname(os.path.abspath(__file__))+'/../../src/23_band_data.js','w').write('// generated by tools/rider/parts_gear.py: straps and belt as point, outward direction, half width (torso space)\nconst BANDDATA='+json.dumps([[[round(float(x),4) for x in r] for r in b] for b in BANDS],separators=(',',':'))+';\n')
np.savez(CACHE+'/gear.npz',v=V,f=F,n=N,c=C,m=Mt,w=W)
if not os.environ.get('SHOW'): sys.exit()
fresh();M=MB
pk=np.load(CACHE+'/pack.npz')
def show(name,V,F,C,w):
    p=np.einsum('nb,bij,nj->ni',w,M,np.c_[V,np.ones(len(V))])[:,:3];o=view.mesh(name,p,F);a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT');lin=np.where(C<.04045,C/12.92,((C+.055)/1.055)**2.4);a.data.foreach_set('color',np.c_[lin,np.ones(len(V))].astype(np.float32).ravel())
    def nodes(m,p):
        t=m.node_tree;n=t.nodes.new('ShaderNodeVertexColor');n.layer_name='Col';t.links.new(n.outputs[0],p.inputs['Base Color'])
    o.data.materials.append(view.pbr(name,(1,1,1),.65,nodes=nodes))
show('gear',V,F,C,W);show('pack',pk['v'],pk['f'],pk['c'],np.tile(tw,(len(pk['v']),1)));sk=view.pbr('s',(.78,.50,.38),.5,.25)
for k,q in BODY.items(): view.mesh(k,skin(q),q['f'],sk)
view.setup((620,620),16,threads=3);view.shots(OUTD+'gear',[((-1.3,.5,1.2),(0,.12,.02),62),((1.6,.4,.1),(0,.12,.02),62),((.95,.15,.1),(.09,-.19,.05),85)])
