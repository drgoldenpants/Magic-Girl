"""Bakes light into the race car and writes assets/car.bin.gz.
usage: <python with embreex> tools/bake_carlight.py model.npz assets/car.bin.gz [directions]
Per vertex: 6 directional sky transfers (light that arrives from +x,-x,+y,-y,+z,-z with cos^2 lobes, occlusion by the car and the darkened road included),
irradiance of the rain light and the wing strips with shadows and one bounce, material id."""
import sys,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hsmesh
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
MATN='PAINT PAINTD PAINTE PAINTW PAINTL WINGR CARBON CARBONG GLOSSB BLACK DARK SUIT RUBBER RING METAL METALW DMETAL STEELB EXHIN RIM GLASS LAMP STRIP HELMET WHITE LINE SEAM'.split()
REDALB=dict(PAINT=.62,PAINTD=.40,PAINTE=.66,PAINTW=.66,PAINTL=.7,WINGR=.25,RING=.6,METAL=.5,METALW=.7,HELMET=.7,WHITE=.8,SUIT=.4,LAMP=.3,STRIP=.3)
z=np.load(sys.argv[1]);ND=int(sys.argv[3]) if len(sys.argv)>3 else 1400
V=[];N=[];F=[];M=[];S=[];o=0
for i in range(int(z['n'])):
    v=z['v%d'%i];V.append(v);N.append(z['m%d'%i]);F.append(z['f%d'%i]+o);q=z['i%d'%i];M+= [MATN.index(q[0])]*len(v);S+=[q[2]=='1']*len(v);o+=len(v)
V=np.vstack(V).astype(float);N=np.vstack(N).astype(float);F=np.vstack(F);M=np.array(M);S=np.array(S);n0=len(V)
fs=S[F[:,0]];mF=F[fs][:,::-1]
AV=np.vstack([V,V*[-1,1,1]]);AF=np.vstack([F,mF+n0]);AM=np.r_[M,M] # mirrored half for the ray caster
sc=rtcs.EmbreeScene();TriangleMesh(sc,AV[AF].astype(np.float32));fid=len(AF)
def occ(o,d): return sc.run(o.astype(np.float32),d.astype(np.float32),query='OCCLUDED')!=-1
# area-uniform directions
k=np.arange(ND)+.5;y=1-2*k/ND;ph=k*np.pi*(1+5**.5);r=np.sqrt(1-y*y);DIR=np.stack([r*np.cos(ph),y,r*np.sin(ph)],1)
# road under the car: openness seen from the ground, on a grid
gx=np.linspace(-2.6,2.6,66);gz=np.linspace(-7.,2.6,116);GX,GZ=np.meshgrid(gx,gz);gp=np.stack([GX.ravel(),np.full(GX.size,.002),GZ.ravel()],1);go=np.zeros(len(gp));w=0
for d in DIR[DIR[:,1]>.02][::4]: go+=d[1]*~occ(gp,np.broadcast_to(d,gp.shape));w+=d[1]
go=(go/w).reshape(GX.shape)
def ground(p):
    a=np.clip((p[:,0]+2.6)/5.2*65,0,64.999);b=np.clip((p[:,2]+7)/9.6*115,0,114.999);i=a.astype(int);j=b.astype(int);u=a-i;v=b-j;g=go[j,i]*(1-u)*(1-v)+go[j,i+1]*u*(1-v)+go[j+1,i]*(1-u)*v+go[j+1,i+1]*u*v;out=(np.abs(p[:,0])>2.5)|(p[:,2]>2.5)|(p[:,2]<-6.9);return np.where(out,1.,g)
P0=V+N*.0022
# rain light and strips
LP=[(x,.47+y,.885) for x in(-.03,0,.03) for y in(-.05,-.025,0,.025,.05)];SP=[(s*.4785,.859+y,.930) for s in(-1,1) for y in(-.04,-.013,.013,.04)]
def lamp(P,N):
    E=np.zeros(len(P))
    for pts,I in((LP,1./len(LP)),(SP,.055/4)):
        for q in pts:
            d=np.array(q)-P;r2=(d*d).sum(1);r=np.sqrt(r2);d/=r[:,None];c=np.clip((N*d).sum(1),0,1);h=sc.run(P.astype(np.float32),d.astype(np.float32),query='DISTANCE')<r-.022;E+=I*c*~h/(r2+.006)*np.where(d[:,2]<0,1.,.55)
    return E
E1=lamp(P0,N);EA=np.r_[E1,E1];alb=np.array([REDALB.get(MATN[m],.03) for m in AM])
T=np.zeros((n0,6));E2=np.zeros(n0)
gE=np.array([0.])
for d in DIR:
    c=N@d;I=np.nonzero(c>0)[0]
    if not len(I):continue
    w=c[I]*4/ND;q=P0[I];r=sc.run(q.astype(np.float32),np.broadcast_to(d,q.shape).astype(np.float32),query='INTERSECT',output=True);h=r['primID'];free=h<0
    if d[1]<0:
        t=-q[:,1]/d[1];gp_=q+d*t[:,None];g=ground(gp_)
        # light of the lamps that the road throws back
        dl=np.array([0,.47,.9])-gp_;r2=(dl*dl).sum(1);e=np.clip(dl[:,1],0,1)/np.sqrt(r2)/(r2+.05)*.16*(gp_[:,2]>.1);E2[I]+=w*e*free
    else: g=1.
    for a in range(3): T[I,a*2+(0 if d[a]>0 else 1)]+=w*free*g*d[a]**2
    H=np.nonzero(~free)[0]
    if len(H):
        ff=AF[h[H]];u=r['u'][H];v=r['v'][H];e=(EA[ff[:,0]]*(1-u-v)+EA[ff[:,1]]*u+EA[ff[:,2]]*v)*alb[ff[:,0]];E2[I[H]]+=w[H]*e
        # white light passed on by lit car surfaces: a little from the hit direction
        a_=np.where(alb[ff[:,0]]>.2,.10,.02);hy=.25+.75*np.clip(np.r_[N,N*[-1,1,1]][ff[:,0]][:,1],0,1)
        T[I[H],2]+=w[H]*a_*hy*.5
E=E1+E2;print('sky',T.mean(0).round(3),'lamp direct %.3f bounce %.3f max %.2f'%(E1.mean(),E2.mean(),E.max()))
q=lambda a:np.clip(np.round(a),0,255).astype(np.uint8)
TQ=q(np.sqrt(np.clip(T*2,0,1))*63)*4;EQ=q(np.clip(np.log2(1+E*16)/np.log2(1+16*40),0,1)*255)//2*2 # sqrt and log coded, coarser steps so that the file stays small
att=np.c_[TQ,EQ,M.astype(np.uint8)]
# symmetric parts first, then the rest
ps=F[fs];pa=F[~fs];idx=np.vstack([ps,pa]);out=hsmesh.write(sys.argv[2],V,N,att,idx,bits=14,extra=dict(sym=int(len(ps)*3)))
np.savez(sys.argv[1].replace('.npz','_lit.npz'),V=V,N=N,F=F,M=M,S=S,T=T,E=E)
