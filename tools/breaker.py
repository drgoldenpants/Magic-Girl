#!/usr/bin/env python3
"""breaker.py - a plunging breaker, computed: python3 tools/breaker.py <out.npz> <steepness a k> <depth d k> [points]

Water without friction, free surface, gravity; one wave length = 2 pi, g = 1. The surface is followed with the water itself (Longuet-Higgins and Cokelet 1976; as a vortex sheet, Baker, Meiron and Orszag 1982): from the potential on
the surface an integral equation gives the velocity of every point, Bernoulli's law the new potential. A steep wave of the linear theory is let go; its crest outruns itself, throws a jet, the jet falls like everything that falls.
The points are particles: the distance between neighbours shows how the water, and the foam on it, is drawn out. Checked by the conservation of energy and of volume."""
import sys,numpy as np
def run(ak,kd,N=256,T=14.,every=.04):
    al=2*np.pi*np.arange(N)/N; k=np.fft.fftfreq(N,1/N); filt=np.exp(-36*(np.abs(k)/(N/2))**10); D=lambda f:np.fft.ifft(1j*k*np.fft.fft(f)*(np.abs(k)<N/2))
    th=np.tanh(kd) if kd<20 else 1.; y0=ak*np.cos(al)+.5*ak**2*np.cos(2*al)*(1 if kd>20 else (3-th**2)/(2*th**3)*.5); z=al+1j*y0; om=np.sqrt(th)
    phi=ak*om/th*np.exp(0 if kd>20 else 0)*np.sin(al)*(np.exp(y0) if kd>20 else np.cosh(kd+y0)/np.cosh(kd))
    odd=((np.arange(N)[:,None]-np.arange(N)[None])%2==1)
    def rates(z,phi):
        p=z-al; za=1+D(p); pa=np.real(D(phi)); d=z[:,None]-z[None]
        with np.errstate(all='ignore'): K=np.where(odd,1/np.tan(d/2),0)*(2*2*np.pi/N)/(4j*np.pi)              # every second point: the integral without its pole
        if kd<20: K=K-(1/np.tan((z[:,None]-(np.conj(z)[None]-2j*kd))/2))*(2*np.pi/N)/(4j*np.pi)                 # the bottom: a mirrored sheet
        # below the sheet: q* = K g + g/(2 za); the potential along the surface fixes g
        A=np.real(za[:,None]*K)+.5*np.eye(N); g=np.linalg.solve(A+1e-13*np.eye(N),pa); q=np.conj(K@g+g/(2*za)); return q,.5*np.abs(q)**2-z.imag,g
    def energy(z,phi,q):
        za=1+D(z-al); un=np.imag(np.conj(za)*q)*1.; return (.5*np.sum(phi*un)+.5*np.sum(z.imag**2*za.real))*2*np.pi/N,np.sum(z.imag*za.real)*2*np.pi/N
    out=[];t=0.;nxt=0.;E0=None
    while t<T:
        q,f,g=rates(z,phi)
        if not np.isfinite(q).all() or np.abs(q).max()>6: break
        if t>=nxt-1e-9:
            e=energy(z,phi,q); E0=E0 or e; out.append((t,z.copy(),q.copy(),e[0]/E0[0],e[1]-E0[1])); nxt+=every
        ds=np.abs(np.roll(z,-1)+2*np.pi*(np.arange(N)==N-1)-z); dt=min(.012,.28*np.sqrt(ds.min()),.35*ds.min()/np.abs(q).max()*2.5,max(nxt-t,1e-4))
        k1=(q,f); k2=rates(z+dt/2*k1[0],phi+dt/2*k1[1]); k3=rates(z+dt/2*k2[0],phi+dt/2*k2[1]); k4=rates(z+dt*k3[0],phi+dt*k3[1])
        z=z+dt/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]); phi=phi+dt/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]); t+=dt
        z=al+np.fft.ifft(np.fft.fft(z-al)*filt); phi=np.real(np.fft.ifft(np.fft.fft(phi)*filt))
        # has the jet reached the surface before it?
        j=np.argmax(z.real-al-(z.real-al).mean()); 
        if len(out)>3 and touches(z): break
    return out
def touches(z):
    n=len(z); q=np.concatenate([z,z+2*np.pi]); a,b=q[:-1],q[1:]; i=np.nonzero((b-a).real<0)[0]
    if not len(i): return False
    cr=lambda u,v:u.real*v.imag-u.imag*v.real
    for s in range(i[0]-40,i[-1]+40):
        c,d=a[s%len(a)],b[s%len(a)]; e=d-c; k=np.abs(np.arange(len(a))-s%len(a))>len(z)//8; x=cr(e,a-c)*cr(e,b-c)<0; f=b-a; y=cr(f,c-a)*cr(f,d-a)<0
        if (x&y&k).any(): return True
    return False
if __name__=='__main__':
    o=run(float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]) if len(sys.argv)>4 else 256); np.savez(sys.argv[1],t=[q[0] for q in o],z=[q[1] for q in o],q=[q[2] for q in o],e=[q[3] for q in o],v=[q[4] for q in o]); print(sys.argv[2:],'pictures',len(o),'last t %.2f'%o[-1][0],'energy %.4f'%o[-1][3],'volume %.1e'%o[-1][4],'overhang',bool((np.diff(o[-1][1].real)<0).any()))
