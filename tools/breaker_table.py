#!/usr/bin/env python3
"""breaker_table.py <breaker.npz of breaker.py 0.42 1.0> <out.js> [check.png] - the sections of the great wave of 68gb_barrel.js out of the computed breaker, from the steep front to the moment the lip strikes the water.

While the jet hangs together with the wave the shapes are those of the computation; from TB on the jet is in free fall (nothing but gravity acts on it), the face behind it goes on with the wave.
One row is one moment, one column one particle of the surface: x, y (metres, wave standing still), the place of the particle on the calm sea (metres; tells how foam is drawn out), and how much water lies behind it (metres)."""
import sys,base64,numpy as np
M=20.; NU,NS=256,16; TA,TB=2.05,3.2                            # metres of one unit; moments: front steep, jet free
o=np.load(sys.argv[1]); t=o['t']; Z=o['z']; Q=o['q']; N=Z.shape[1]; al=2*np.pi*np.arange(N)/N
P=np.concatenate([Z-2*np.pi,Z,Z+2*np.pi],1); V=np.concatenate([Q]*3,1); A=np.concatenate([al-2*np.pi,al,al+2*np.pi])
i1=np.argmin(abs(t-TB)); z1,q1=P[i1],V[i1]; acc=(V[i1]-V[i1-3])/(t[i1]-t[i1-3])
# the jet: its tip (farthest ahead of where the wave carries it) and the part that falls freely
bend=np.abs(np.gradient(np.unwrap(np.angle(np.gradient(z1))))); mid=slice(N//2,len(z1)-N//2); over=np.nonzero(np.gradient(z1.real)<0)[0]; over=over[(over>N)&(over<2*N)]; tip=over[0]-1+np.argmax(bend[over[0]-4:over[0]+5])-3
face=over[np.argmin(z1.real[over])]; fx=np.array([z.real[max(0,face-25):face+25].min() for z in P]); c=np.polyfit(t[i1-8:i1+1],[P[j].real[np.nonzero(np.gradient(P[j].real)<0)[0]].min() if (np.gradient(P[j].real)<0).any() else np.nan for j in range(i1-8,i1+1)],1)[0] if 0 else (np.interp(z1.imag[face],z1.imag[tip:face+30][::-1],z1.real[tip:face+30][::-1])*0+np.mean(q1.real[over[len(over)//2:]]))
def edge(j):                                                    # how far the hollow of the face has come at moment j
    z=P[j]; k=np.arange(tip,min(face+40,len(z))); return z.real[k].min() if (np.gradient(z.real[k])<0).any() else np.nan
e=np.array([edge(j) for j in range(i1-10,i1+1)]); ok=~np.isnan(e); c=np.polyfit(t[i1-10:i1+1][ok],e[ok],1)[0]
free=np.clip(1-np.abs(acc+1j)/.55,0,1); w=np.zeros(len(z1)); L=np.arange(len(z1)); lo=tip; 
s=np.concatenate([[0],np.cumsum(np.abs(np.diff(z1)))]); jet=.62; d=np.abs(s-s[tip]); w=np.where(L<=tip,np.clip(1-d/.95,0,1),np.clip(1-d/.55,0,1)); w=w*w*(3-2*w)
def moment(T):
    if T<=t[i1]:
        j=min(np.searchsorted(t,T),len(t)-1); a=(T-t[j-1])/(t[j]-t[j-1]); z=P[j-1]*(1-a)+P[j]*a
    else:
        u=T-t[i1]; carried=z1+c*u-.10j*u*u*np.clip(1-d/2.2,0,1); z=carried*(1-w)+(z1+q1*u-.5j*u*u)*w
    return z-c*(T-t[i1])
floor=z1.imag[face:face+N//2].min()
TC=TB
while True:
    z=moment(TC); 
    y=np.interp(z[tip].real,z.real[face:face+N//2],z.imag[face:face+N//2]); 
    if z[tip].imag<=y+.02 or TC>7: break
    TC+=.01
print('tip %d face %d wave speed %.3f (%.1f m/s), lip lands at %.2f, thrown for %.2f s, tube %.1f m wide'%(tip,face,c,c*np.sqrt(M*9.81),TC,(TC-TB)*np.sqrt(M/9.81),(moment(TC)[tip].real-z1.real[tip:face+30].min())*M))
# columns: u 0 back .. 5 crest .. 8.5 rim .. 11.5 top of the hollow .. 13 its deepest place .. 14.5 foot .. 17.35 where the lip strikes .. 19
zc=moment(TC); hollow=tip+np.argmax(zc.imag[tip+3:face+1]-0*1)+3; k=np.arange(face,face+N//2); foot=k[np.argmax(zc.imag[k]<floor+.10)]; hit=k[np.argmin(np.abs(zc.real[k]-zc[tip].real))]
back=tip-np.argmax((zc.real[tip]-zc.real[:tip+1][::-1])*M>78); crest=back+np.argmax(zc.imag[back:tip]); end=k[np.argmax(zc.real[k]>zc.real[hit]+11/M)] if (zc.real[k]>zc.real[hit]+11/M).any() else k[-1]
key=[(0,back),(5,crest),(8.5,tip),(11.5,max(hollow,tip+4)),(13,face),(14.5,max(foot,face+2)),(17.35,hit),(19,end)]; print(key)
from scipy.interpolate import PchipInterpolator as PC
u=np.linspace(0,19,NU); idx=PC([a for a,_ in key],[b for _,b in key])(u)
rows=[]
for r in range(NS):
    z=moment(TA+(TC-TA)*r/(NS-1)); f=PC(L,np.stack([z.real,z.imag,A],1)); q=f(idx); x,y=(q[:,0]-z1.real[tip:face+30].min())*M,(q[:,1]-floor)*M; p=x+1j*y;
    it=int(round(8.5/19*(NU-1))); th=np.array([np.abs(p[i]-(p[:it+1] if i>it else p[it:])).min()+.10 for i in range(NU)]); th=np.minimum(th,40)     # the way to the other side of the sheet
    th=np.convolve(np.pad(th,3,'edge'),np.ones(7)/7,'valid'); rows.append(np.stack([x-8.6,y-1.0,q[:,2]*M,th],1))
R=np.array(rows,np.float32)
open(sys.argv[2],'w').write("// made by tools/breaker_table.py: the sections of a plunging breaker, computed from the laws of motion of water (tools/breaker.py). %d particles x %d moments; x, y, place on the calm sea, water behind it, in metres\nconst BREAKER={NU:%d,NS:%d,T:%.3f,C:%.2f,D:'%s'};\n"%(NU,NS,NU,NS,(TC-TA)*np.sqrt(M/9.81),c*np.sqrt(M*9.81),base64.b64encode(R.astype('<f2').tobytes()).decode()))
if len(sys.argv)>3:
    from PIL import Image,ImageDraw
    im=Image.new('RGB',(1500,620),'white'); D=ImageDraw.Draw(im); T=lambda p:(1000+p[0]*16,450-p[1]*22*.727)
    for r in range(0,NS,1): D.line([T(p) for p in R[r]],fill=(200,0,0) if r==NS-1 else (0,0,int(255*r/NS)),width=1)
    for i in range(0,NU,4): x,y=T(R[-1][i]); D.ellipse([x-2,y-2,x+2,y+2],outline='green')
    D.line([T((0,3.6)),T((0.5,3.6))],fill='magenta',width=8); im.save(sys.argv[3])
