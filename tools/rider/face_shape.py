"""Shape of her head: natural anatomy (MakeHuman base, mix of child and young woman) pulled smoothly to the proportions measured in the clips (fit_face.py),
then drawn onto a designed face form (proportions of the figure the user chose: round eyes far apart, small nose and mouth, short soft chin), eyelids modelled ring by ring on the eyeballs. Rest space of the rider: metres, x to her right, y up, she looks along -z."""
import numpy as np,body,mhbase
from collections import defaultdict
from scipy.interpolate import CubicSpline
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));mm=1e-3
nz=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def mix(ch,yo,asia):
    a='macrodetails/%s-female-%s';u='macrodetails/universal-female-%s-averagemuscle-%sweight'
    return {a%('caucasian','child'):ch*(1-asia),a%('asian','child'):ch*asia,a%('caucasian','young'):yo*(1-asia),a%('asian','young'):yo*asia,u%('child','min'):ch*.4,u%('child','average'):ch*.6,u%('young','min'):yo*.4,u%('young','average'):yo*.6}
BABY={'macrodetails/caucasian-female-baby':.035,'macrodetails/asian-female-baby':.065,'macrodetails/universal-female-baby-averagemuscle-minweight':.04,'macrodetails/universal-female-baby-averagemuscle-averageweight':.06}
MIX={**mix(.45,.45,.65),**BABY}
def simil(A,B):
    a,b=A.mean(0),B.mean(0);U,S,Vt=np.linalg.svd((B-b).T@(A-a));D=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]);R=U@D@Vt;s=(S*np.diag(D)).sum()/((A-a)**2).sum();return s,R,b-s*R@a
from face_form import *
import face_form as ff
# ---- places of single points (mm): vertex -> place in the front view (depth from the designed face), mirrored for the other side
HND={244:(0,795),1684:(0,781),234:(0,766),220:(0,754),136:(0,745),133:(0,736),135:(0,727),1427:(0,715.5),201:(0,708),291:(0,705.2),1498:(0,703.4),1418:(0,701.4),297:(0,699.6),307:(0,697.4),317:(0,694.8),1706:(0,685.8),491:(0,663.6),733:(0,659.4),1526:(0,655.4),1420:(8.0,699.2),380:(21.4,676.4)}
H3={1535:(0,650.6,-124.2),1660:(0,647.2,-118.0),732:(0,646.8,-113.2),747:(0,647,-107),766:(0,648.4,-98.5),944:(0,650.4,-88),769:(0,648,-77),1587:(16.5,650.6,-108),1659:(27.0,654.8,-99),870:(39.0,663.0,-87.5),848:(51.0,672.6,-76)}
JAW=[((60.0,680.0,-69),2.),((64.8,688.0,-59),2.),((68.0,697.5,-51),1.5),((44.5,669.0,-60),1.2),((49.0,676.5,-48),1.2)]   # edge of the jaw up to the ear, and the hollow under it (fullness of cheeks and jaw, small chin set back: measured on the figure, tools note in README)
CHEEK=[(.722,73.6),(.708,69.6),(.694,64.2),(.681,56.0)]   # widest places at these heights
# ---- eyes: outline of the round opening of her right eye, eyeball, rings around the outline (distance, height above the ball)
EC=np.array([.0384,.7325])
EYE_UP=[[-14.6,-3.2],[-13.9,1.4],[-11.5,6.8],[-7.6,10.9],[-2.2,13.2],[3.6,13.1],[8.8,10.7],[12.8,6.6],[15.2,1.9],[15.9,-1.2]]
EYE_LO=[[15.9,-1.2],[14.6,-5.6],[11.0,-9.7],[5.6,-12.0],[-.4,-12.4],[-6.0,-11.2],[-10.6,-8.5],[-13.5,-5.6],[-14.6,-3.2]]
EYE_UP,EYE_LO=[[[a+EC[0]*1000,b+EC[1]*1000] for a,b in q] for q in (EYE_UP,EYE_LO)]
BALL=np.array([31.5,732.4,ff.zface(38.4,732.4)+22.0])*mm;RB=.024
OU=[0.,.50,1.60,3.10];HU=[.15,1.15,1.75,2.0];OL=[0.,.65,1.70,3.20];HL=[.15,.95,1.40,1.65]
CLOSE_UP=[1,1,1,.97,.80,.55,.30,.12];CLOSE_LO=[.10,.10,.10,.085,.06,.04,.02,.01]   # share of the lid movement per ring
# ---- mouth: small, thin soft lips. half width, line between the lips, upper and lower border (mm); rings from the border inwards
MW=15.6
def mline(x): return 676.8+3.6*np.clip(x/MW,0,1.25)**2.0-.22*np.exp(-(x/2.8)**2)
def mup(x): x=np.asarray(x,float);return mline(x)+np.where(x<3.0,3.3-.6*np.clip(1-x/3.0,0,1)**1.6,3.3*np.sqrt(np.clip(1-(np.clip((x-3.0)/(MW-3.0),0,1))**1.7,0,1)))
def mdown(x): return mline(x)-4.6*np.clip(1-np.clip(np.asarray(x,float)/MW,0,1)**2.2,0,1)**.75
MRING=((466,463),(509,508),(468,465),(474,473),(520,521),(537,538));MU=[0,.10,.21,.32,.43,.54,.64,.74,.83,.905,.96,.99,1,.985,.94,.85,.70,.52,.26,0]
MOUT=[1.0,.4,-.05,-.4,-.8,-1.2];MZC=[.1,.1,.3,.9,1.9,3.2];MUP=[(1.,.25,-.15),(.50,0,-1.0),(.09,.03,-.45),(0,.03,.9),(0,.02,2.6),(0,.01,5.)];MDN=[(1.,-.25,-.1),(.48,0,-1.25),(.09,-.03,-.5),(0,-.03,.9),(0,-.02,2.7),(0,-.01,5.)]
def mouth(F,vf):
    """(vertex, place in mm, weight) of the lips, right half and middle"""
    o=[]
    for r,(a,b) in enumerate(MRING):
        L=loop(F,vf,a,b)
        for j in range(20):
            u=MU[j];x=u*(MW+MOUT[r]);xm=u*MW;e=u**8;k,dy,dz=(MUP if j<=12 else MDN)[r];m=mline(xm);y=m+k*((mup(xm) if j<=12 else mdown(xm))-m)+dy*(1-e);o.append((L[j],(x,y,float(zface(x,y))+dz*(1-u**3)+MZC[r]*e),12. if r else 4.))
    return o
def curve(P): P=np.array(P)*mm;d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];return CubicSpline(d/d[-1],P,bc_type='natural')
def topo(f):
    vf=defaultdict(list);nb=defaultdict(set)
    for i,q in enumerate(f):
        for k in range(4): vf[int(q[k])].append(i);nb[int(q[k])]|={int(q[(k+1)%4]),int(q[(k-1)%4])}
    return vf,nb
def loop(f,vf,a,b):
    L=[a,b]
    while len(L)<400:
        p,c=L[-2],L[-1];fa=[i for i in vf[c] if p in f[i]];r=[i for i in vf[c] if i not in fa]
        if len(vf[c])!=4: break
        n=int((set(int(x) for x in f[r[0]])&set(int(x) for x in f[r[1]])-{c}).pop())
        if n==L[0]: return L
        L.append(n)
    raise ValueError('open loop')
def rings(F,vf,nb):
    """8 rings around her right eye with matching columns, ring 0 = inner edge of the lid"""
    L=[loop(F,vf,a,b) for a,b in ((2135,2142),(1,54),(1361,1379),(3,55),(5,56),(1411,1410),(90,89),(152,151))];o=[L[1]]
    for r in L[2:]: s=set(r);o.append([next(q for q in nb[p] if q in s) for p in o[-1]])
    s=set(L[0]);return [[next(q for q in nb[p] if q in s) for p in L[1]]]+o
def edges(F): return np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]),1),axis=0)
def lapl(X,F):
    E=edges(F);w=1/np.maximum(np.linalg.norm(X[E[:,0]]-X[E[:,1]],axis=1),4e-4);n=len(X);A=coo_matrix((np.r_[w,w],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();return diags(1/np.asarray(A.sum(1)).ravel())@A-diags(np.ones(n))
def vnorm(X,F):
    n=np.zeros_like(X);c=np.cross(X[F[:,2]]-X[F[:,0]],X[F[:,3]]-X[F[:,1]])
    for k in range(4): np.add.at(n,F[:,k],c)
    return nz(n)
def build(old):
    """old: head of parts_body.py (same mesh, gives place, scale and weights). Returns vertices, quads, info"""
    P,R,*_=body.build(MIX);u,F=R['head'];v=P[u];O=old['v'];sk=(O[:,1]>.775)|((O[:,2]>-.02)&(O[:,1]>.70));s,Rr,t=simil(v[sk],O[sk]);X=s*v@Rr.T+t;vf,nb=topo(F);RG=rings(F,vf,nb);mir=cKDTree(X).query(X*[-1,1,1])[1];N_=len(X)
    ear=(np.abs(X[:,0])>.079)&(X[:,2]>-.06)&(X[:,1]>.67)&(X[:,1]<.785);ce=np.array([.080,.722,-.030]);sg=np.sign(X[:,0])[:,None]*[1,0,0]+[0,1,1];ea=np.radians(9.);Q_=(X*sg-ce)*[.96,1.14,1.10];XE=(ce+np.stack([Q_[:,0],Q_[:,1]*np.cos(ea)-Q_[:,2]*np.sin(ea),Q_[:,2]*np.cos(ea)+Q_[:,1]*np.sin(ea)],1)+[-.0004,.0095,-.0200])*sg   # ears: from the brow to the base of the nose, top leans back a little
    # vertices behind the lids and inside the mouth do not belong to the outer surface
    def behind(rgs,sd):
        stop=set(i for r in rgs for i in r);se=set(n for i in sd for n in nb[i] if n not in stop);q=list(se)
        while q:
            for n in nb[q.pop()]:
                if n not in stop and n not in se: se.add(n);q.append(n)
        return se
    ml=[loop(F,vf,a,b) for a,b in MRING];inn=np.zeros(N_,bool);inn[list(behind(ml,ml[-1]))]=True;e2=behind(RG,RG[0]);inn[list(e2)]=True;inn[[int(mir[i]) for i in e2]]=True
    ids=[];tg=[];wt=[]
    def add(i,p,w):
        ids.append(int(i));tg.append(np.array(p)*mm);wt.append(w)
        if abs(p[0])>1e-6: ids.append(int(mir[i]));tg.append(np.array([-p[0],p[1],p[2]])*mm);wt.append(w)
    for i,(x,y) in HND.items(): add(i,(x,y,float(zface(x,y))),4.)
    if ff.FIG is None:
        for i,p in H3.items(): add(i,p,3.)
        for p,w in JAW: add(int(np.argmin(((X-np.array(p)*mm)**2).sum(1)+(ear|inn)*1.)),p,w)
    for i,p,w in mouth(F,vf): add(i,p,w)
    for y,w in (CHEEK if ff.FIG is None else []): k=np.nonzero((np.abs(X[:,2]+.062)<.012)&(X[:,0]>.04)&(np.abs(X[:,1]-(y-.010 if y<.71 else y))<.007))[0];i=int(k[np.argmax(X[k,0])]);add(i,(w,y*1000,float(tab('s',y*1000))),2.)
    yn=X[:,1];col=(yn<np.minimum(.6075+.40*(X[:,2]+.078),.660))&~ear;cz=np.interp(yn,[.585,.61,.645,.668],[-.012,-.0150,-.0260,-.0290]);an=np.arctan2(X[:,2]-cz,X[:,0]);rc=np.interp(yn,[.585,.60,.62,.645,.668],[.0330,.0312,.0302,.0308,.0330]);XC=np.stack([np.cos(an)*rc,yn,cz+np.sin(an)*rc*1.03],1)
    fi=np.nonzero((yn>.800)|((X[:,2]>-.024)&(yn>.712))|col|(ear&(X[:,2]>-.045)))[0];XT=np.where(ear[:,None],XE,np.where(col[:,None],XC,X))   # skull and ears stay, the neck becomes a slender column, everything between is a smooth surface
    # lids: columns along the upper and the lower lid, evenly spread on the round outline
    r1=X[RG[1]];n=28;ki,ko=int(np.argmin(r1[:,0])),int(np.argmax(r1[:,0]));fw=[(ki+j)%n for j in range(((ko-ki)%n)+1)];bw=[(ko+j)%n for j in range(((ki-ko)%n)+1)]
    if r1[fw,1].mean()<r1[bw,1].mean(): fw,bw=bw[::-1],fw[::-1]
    cu,cl=curve(EYE_UP),curve(EYE_LO);Q=np.zeros((n,2));up=np.zeros(n,bool);up[fw]=True
    for sq,c in ((bw,cl),(fw,cu)):
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(r1[sq][:,:2],axis=0),axis=1))];d=.12*d/d[-1]+.88*np.linspace(0,1,len(d))
        for q,t_ in zip(sq,d): Q[q]=c(t_)
    T=np.roll(Q,-1,0)-np.roll(Q,1,0);N=nz(np.stack([-T[:,1],T[:,0]],1));N*=np.sign(((Q-EC)*N).sum(1))[:,None];x0,x1=EYE_UP[0][0]*mm,EYE_UP[-1][0]*mm;x=(Q[:,0]-x0)/(x1-x0)
    for r in range(4):
        k=ss(-.012,.012,Q[:,1]-EC[1]);o=OU[r]*k+OL[r]*(1-k);h=HU[r]*k+HL[r]*(1-k);p=Q+N*(o*mm)[:,None];d2=((p-BALL[:2])**2).sum(1);zb=BALL[2]-np.sqrt(np.maximum((RB+h*mm)**2-d2,.012**2));zf=zface(p[:,0]*1000,p[:,1]*1000)*mm;z=zb if r<2 else zb*(1-[0,0,.35,.75][r])+np.minimum(zf,zb-.0002)*[0,0,.35,.75][r];q=np.c_[p,z]
        for j,i in enumerate(RG[r]): w=5. if r==3 else 40.;ids+=[int(i),int(mir[i])];tg+=[q[j],q[j]*[-1,1,1]];wt+=[w,w]
    # smoothest surface through all these places; the natural detail stays only on skull, ears and neck; then twice onto the designed face
    face=ss(-.030,-.052,X[:,2])*ss(.600,.630,X[:,1])*(1-ss(.785,.800,X[:,1]))*(1-ear);keep=(1-face)*np.maximum(ear,ss(.690,.730,X[:,1]));L=lapl(X,F);b0=L.T@(diags(keep)@(L@X));hI,hT,hW=np.r_[np.array(ids),fi],np.concatenate([np.array(tg),XT[fi]]),np.r_[np.array(wt),np.full(len(fi),6.)]
    def solve(I,T_,w): W=coo_matrix((w,(np.arange(len(I)),I)),(len(I),N_)).tocsr();return splu((L.T@L+W.T@W+1e-12*diags(np.ones(N_))).tocsc()).solve(b0+W.T@(w[:,None]*T_))
    Y=solve(hI,hT,hW);held=np.zeros(N_,bool);held[ids]=True;held[fi]=True;fr=np.nonzero(~held&~inn&(face>.05)&(X[:,1]>.655))[0]
    if ff.FIG is None:
        for it in range(4): q=onface(Y[fr]);zs=tab('s',Y[fr][:,1]*1000)*mm;k=(1-ss(-.002,.012,Y[fr][:,2]-zs))*ss(.648,.656,Y[fr][:,1]);w=(.25+.5*it)*face[fr]*k+1e-4;Y=solve(np.r_[hI,fr],np.concatenate([hT,q]),np.r_[hW,w])
    else:      # the figure: cheeks, jaw line and front by angle and height, under side of the jaw and throat by nearest place
        edge=lambda a:np.interp(a,[0,10,20,30,45,60,75,85],[653.5,655,658.5,662.,668.5,675.,683.,690.])
        for it in range(8):
            y_=Y[:,1]*1000;a_=np.degrees(np.arctan2(np.abs(Y[:,0])*1000,-(Y[:,2]*1000-ff.ZC)));e_=edge(a_);vn=vnorm(Y,F)
            up_=np.nonzero(~held&~inn&~ear&(a_<84)&(y_>e_-1)&(y_<790))[0];lo_=np.nonzero(~held&~inn&~ear&(y_<e_+1)&(y_>626)&(a_<112)&(Y[:,2]<-.022))[0]
            q1=onface(Y[up_]);w1=(.3+.25*it)*(1-ss(72,84,a_[up_]))*(1-ss(770,790,y_[up_]))+1e-4;q2,d2_=ff.throat(Y[lo_],vn[lo_]);w2=(.2+.2*it)*(1-ss(12,30,d2_))*ss(638,650,y_[lo_])*(1-ss(95,112,a_[lo_]))+1e-4
            Y=solve(np.r_[hI,up_,lo_],np.concatenate([hT,q1,q2]),np.r_[hW,w1,w2])
    Y=(Y+Y[mir]*[-1,1,1])/2;vn=vnorm(Y,F);cls=np.zeros(N_)
    for j in range(n):     # shallow fold of the upper lid
        s_=float(ss(.05,.25,x[j])*(1-ss(.90,1.02,x[j])))*float(ss(.004,.010,Q[j,1]-EC[1]))
        for r in range(4,7):
            for i in (RG[r][j],int(mir[RG[r][j]])): dn,dy=[(-.0002,0),(-.0013,-.0002),(.0004,-.0006)][r-4];Y[i]+=vn[i]*dn*s_+np.array([0,dy*s_,0])
    top=lambda a:np.interp(a,Q[fw][:,0],Q[fw][:,1]);bot=lambda a:np.interp(a,Q[bw[::-1]][:,0],Q[bw[::-1]][:,1])
    for j in range(n):
        h=max(0.,top(Q[j,0])-bot(Q[j,0]))/RB
        for r in range(8):
            for i in (RG[r][j],int(mir[RG[r][j]])): cls[i]=h*(CLOSE_UP[r] if up[j] else -CLOSE_LO[r])
    return Y,F,dict(rings=RG,mir=mir,up=up,ki=ki,ko=ko,fw=fw,bw=bw,close=cls,out=Q,x0=x0,x1=x1)
def subdiv(n,F):
    """one step of Catmull-Clark: sparse matrix from old to new vertices, new quads, old edges"""
    E=edges(F);m=len(E);k=len(F);key={(int(a),int(b)):i for i,(a,b) in enumerate(E)};ei=lambda a,b:np.array([key[(min(p,q),max(p,q))] for p,q in zip(a.tolist(),b.tolist())]);fe=np.stack([ei(F[:,i],F[:,(i+1)%4]) for i in range(4)],1);cnt=np.bincount(fe.ravel(),minlength=m);bd=cnt==1
    FM=coo_matrix((np.full(4*k,.25),(np.repeat(np.arange(k),4),F.ravel())),(k,n)).tocsr();EM=coo_matrix((np.full(2*m,.5),(np.repeat(np.arange(m),2),E.ravel())),(m,n)).tocsr();EF=coo_matrix((np.full(4*k,1.),(fe.ravel(),np.repeat(np.arange(k),4))),(m,k)).tocsr()@FM   # sum of face points at an edge
    ed=diags(bd.astype(float))@EM+diags((~bd).astype(float))@(EM*.5+EF*.25)
    VF=coo_matrix((np.ones(4*k),(F.ravel(),np.repeat(np.arange(k),4))),(n,k)).tocsr();VE=coo_matrix((np.ones(2*m),(E.ravel(),np.repeat(np.arange(m),2))),(n,m)).tocsr();val=np.asarray(VF.sum(1)).ravel();ne=np.asarray(VE.sum(1)).ravel();I=diags(np.ones(n))
    inn=diags(1/np.maximum(val,1)**2)@(VF@FM)+diags(2/np.maximum(val*ne,1))@(VE@EM)+diags((val-3)/np.maximum(val,1))@I;vb=np.zeros(n,bool);vb[E[bd].ravel()]=True;BE=coo_matrix((np.ones(2*bd.sum()),(E[bd].ravel(),np.repeat(np.nonzero(bd)[0],2))),(n,m)).tocsr();bnd=(BE@EM)*.25+I*.5
    S=diags((~vb).astype(float))@inn+diags(vb.astype(float))@bnd
    from scipy.sparse import vstack
    M=vstack([S,ed,FM]).tocsr();a,b,c,d=F.T;e=n+fe;p=n+m+np.arange(k);G=np.concatenate([np.stack([a,e[:,0],p,e[:,3]],1),np.stack([b,e[:,1],p,e[:,0]],1),np.stack([c,e[:,2],p,e[:,1]],1),np.stack([d,e[:,3],p,e[:,2]],1)]);return M,G,E
