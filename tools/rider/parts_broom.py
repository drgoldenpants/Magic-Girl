"""Broom stick, leather ring, dark core of the bristles (rider space, root bone) -> cache/broom.npz"""
from common import *
from kit3d import *
rg=np.random.default_rng(5);A=Asm();w=np.zeros(18);w[0]=1
def Rb(t): t=np.clip(t,0,1);return .040+.135*t**.85+.02*np.sin(np.pi*t)
z=np.linspace(-.925,.47,210);k=24;a=np.arange(k)*2*np.pi/k;P=np.stack([.0030*np.sin(z*5.1+1)*np.clip((-.05-z)*6,-1,1),.0035*np.sin(z*3.7+.6)*np.clip((-.05-z)*4,-1,1),z],1);T,U,B=frames(P,[0,1.,0])
# peeled hazel: pale wood with long grain, a few flat knots, greyer and darker where the hands and legs rub
co=lambda fz,fa:np.stack(np.broadcast_arrays(z[:,None]*fz,np.cos(a)[None]*fa,np.sin(a)[None]*fa),-1)
KN=((-.71,.8,.0032),(-.52,3.4,.0024),(-.36,5.1,.0028),(-.12,2.,.0022),(.09,4.2,.0030),(.24,.4,.0025));R=np.full((len(z),k),.0131)+.0009*fbm(co(7,1.2),3,2)+.0005*fbm(co(14,7),2,4);kn=np.zeros((len(z),k));kr=kn.copy()
for zk,ak,h in KN: da=np.angle(np.exp(1j*(a-ak)))[None]*.0131;dz=z[:,None]-zk;R+=h*np.exp(-(dz/.010)**2-(da/.0075)**2);e=np.sqrt((dz/.0075)**2+(da/.0052)**2);kn+=np.exp(-e**4);kr+=np.exp(-((e-1.25)/.30)**2)
R*=np.clip((z+.925)/.004+.55,0,1)[:,None]**.5;V,F=loft(P,U,B,np.stack([np.cos(a)[None]*R,np.sin(a)[None]*R],-1));n=vnormals(V,F)
g=fbm(co(3.2,2.6),4,7);g2=fbm(co(9,11),3,8);wn=fbm(co(4,1.),2,9);c=hx('c79f6a')[None,None]*(1+.16*g+.13*g2)[...,None]*(1+wn[...,None]*np.array([.02,-.04,-.10]));c=c+(hx('dcbf90')-c)*np.clip(g*1.3-.25,0,.6)[...,None];c=c*(1-.50*np.clip(kn,0,1)-.20*np.clip(kr,0,1))[...,None]
hand=(.5*(1+np.tanh((z+.36)/.05))*.5*(1-np.tanh((z+.12)/.05)))[:,None,None];c=c*(1-hand*(.10+.10*np.clip(g2+.4,0,1))[...,None]);c=np.vstack([c.reshape(-1,3),np.tile(hx('dcc194'),(2,1))]);en=V[:,2]<-.9235;rr=np.linalg.norm(V[:,:2]-P[0,:2],axis=1);c[en]=(hx('d9b987')*(1+.10*np.sin(rr[en]*4200))[:,None]);A.add(V,F,np.clip(c,0,1),(.58,0,.0,.5),n,w)
def ring(z0,R0,rr,sq,col):
    a=np.linspace(0,2*np.pi,56,endpoint=False);b=np.arange(12)*2*np.pi/12;sg=lambda x:np.sign(x)*np.abs(x)**.8;V=[];wob=.0009*fbm(np.stack([np.cos(a),np.sin(a),0*a],1)*1.7,3,9)
    for i,t in enumerate(a): V.append(np.stack([np.cos(t)*(R0+wob[i]+rr*sg(np.cos(b))),np.sin(t)*(R0+wob[i]+rr*sg(np.cos(b))),z0+.0016*np.sin(t*2+1)+rr*sq*sg(np.sin(b))],1))
    V=np.concatenate(V);n=len(a);i,j=np.meshgrid(np.arange(n),np.arange(12),indexing='ij');i=i.ravel();j=j.ravel();q=np.stack([i*12+j,((i+1)%n)*12+j,((i+1)%n)*12+(j+1)%12,i*12+(j+1)%12],1);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);A.add(V,F,np.clip(col*(1+.20*fbm(V*[30,30,30],3,4)[:,None]+.10*fbm(V*[160,160,30],2,6)[:,None]),0,1),(.46,0,.30,0),None,w)
ring(.509,.0462,.0072,1.10,hx('7d5340'))
# core so that nothing shines through between the straws
t=np.linspace(0,.60,12);P=np.stack([0*t,0*t,.42+.86*t],1);T,U,B=frames(P,[0,1.,0]);V,F=loft(P,U,B,circ(1,20)[None]*(np.minimum(Rb(t)*.60,.028+.17*np.clip(t-.118,0,1))*np.clip((.62-t)*5,.15,1))[:,None,None]);A.add(V,F,hx('2a190c'),(1,0,0,0),None,w);t=np.linspace(0,1,7);P=np.stack([0*t,0*t,.428+.076*t],1);V,F=loft(P,np.tile([1.,0,0],(7,1)),np.tile([0,1.,0],(7,1)),circ(1,16)[None]*(.0270+.0050*t)[:,None,None]);A.add(V,F,hx('1c100a'),(1,0,0,0),None,w)
V,F,N,C,M_=A.out();W=np.concatenate(A.w);np.savez(CACHE+'/broom.npz',v=V,f=F,n=N,c=C,m=M_,w=W);print('broom',len(V),len(F))
