"""bake_cliffsky.py : cloudy sky of the cliff shot as a panorama (azimuth -112..112, elevation -4..74 degrees) -> assets/D_sky.webp
Cloud masses are placed by hand where the clip has them (az, el, half width, half height, strength); bake_cliffsky.c ray-marches them in 3D with the sun ahead (48 degrees up)."""
import sys,os,time,subprocess,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scipy.ndimage import gaussian_filter
from cliff_geo import Noise2,ss,mix
O=os.environ['OUT']+'/cliff/';HERE=os.path.dirname(os.path.abspath(__file__));A=os.path.dirname(HERE)+'/assets/'
W,H=int(os.environ.get('W',2048)),int(os.environ.get('H',720));AZ,E0,E1=112.,-4.,74.;SUN=(-17.,48.)
# groups from the front to the back: name, [f1,a1,f2,a2,f3,a3,density], puffs
BIG=[.032,2.5,.090,1.2,.19,.9,.9];MID=[.048,2.3,.135,1.1,.26,.8,1.25];LOW=[.070,2.0,.19,.95,.34,.7,1.8];WIS=[.022,2.6,.06,1.6,.09,3.4,.085]
B=[('small',LOW,[(46,8,5,1.6,1.0),(52,7.6,4,1.3,.95),(57,8.4,5,2.2,1.0)]),
 ('base',MID,[(47,18,12,4.8,1.1),(33,13.5,11,3.6,1.1),(57,15,7,4.8,1),(22,9.8,10,2.2,.95),(7,10.4,11,2.2,.9),(40,10.8,14,2.4,1.0)]),
 ('low',LOW,[(-41,10,8,4.4,1),(-32,10,6.5,3.4,.95),(-27,13.5,4.2,3,.95),(-20,11,5.5,3.4,.95),(-14,12.5,6,3.8,1),(-5,10,8,3,.95),(-8,14.5,4,2.4,.9)]),
 ('mid',MID,[(1,26,4.6,3.0,.95),(5,25,4,3.2,1),(9.5,23.5,5.5,4.6,1),(-7,20,6.5,4.0,.95),(3,17,9,5,1.05),(13,16,7,5,1)]),
 ('towR',MID,[(25,29,3.8,4.2,.95),(16,28,3.4,3.4,.95),(28,23,8,4.6,1.05),(35,21,8,4,.95),(18,19,5,4,.9)]),
 ('left',MID,[(-51,22,5.5,4.4,1),(-46,17,6.5,5.,1),(-57,14,7,3.4,1),(-67,14,6,2.6,.9),(-73,11.5,5,1.8,.9),(-88,13,8,3.6,1),(-99,20,9,5,1)]),
 ('massR',BIG,[(42,29,12,7,1.15),(52,24,9,9,1.1),(60,28,2.6,3.4,.9),(70,20,8,8,1),(84,14,11,5,1),(97,24,12,9,1),(34,30,6,5,.95)]),
 ('bankL',BIG,[(-25.5,45,6,4.2,1.1),(-30,40,8,4.6,1.15),(-22,38,5,2.6,1),(-40,38,10,5.4,1.2),(-49,33,9,4.6,1.1),(-37,32,9,2.8,1),(-56,30,7,3.8,1),(-61,25,5,3.8,.95),(-15,37.4,3.4,1.3,.7)]),
 ('bankR',BIG,[(31.5,45,4.2,3.4,1),(38,45,7,3.8,1),(43,42,8,4.6,1),(48,38,6,4.4,1),(33.5,40,4.6,4.4,1),(40,35,9,5.6,1.05),(29,35.6,3,2.4,.9)]),
 ('high',BIG,[(-40,57,12,4.4,.9),(-66,51,12,7,.95),(-90,44,13,7,.95),(90,44,12,7,.9)]),
 ('wisp',WIS,[(-9,33,4,1.2,.62),(10,34,4,1.1,.62),(-26,25,9,1.4,.6)]),
 ('far',LOW,[(-52,6.6,9,1.8,.85),(-36,6.2,8,1.6,.85),(-24,7,7,1.8,.9),(-9,6.4,9,1.6,.85),(8,6.6,8,1.6,.8),(24,6.2,9,1.6,.85),(38,6.0,7,1.4,.8),(66,8,10,2.4,.9),(84,8,10,2.4,.9),(-70,7.4,9,2.2,.85),(-90,8,10,2.6,.9)])]
TM=lambda x:np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
_x=np.r_[0,np.geomspace(1e-5,9,6000)];inv=lambda y:np.interp(np.clip(y,0,.985),TM(_x),_x)
def march():
    f=O+'sky_%d.npy'%W;t=''.join('%s %s\n'%(len(p),' '.join(map(str,[57.3]+q)))+''.join('%g %g %g %g %g\n'%x for x in p) for _,q,p in B);L=[np.cos(np.radians(SUN[1]))*np.sin(np.radians(SUN[0])),np.sin(np.radians(SUN[1])),-np.cos(np.radians(SUN[1]))*np.cos(np.radians(SUN[0]))]
    exe=O+'cliffsky';subprocess.check_call(['gcc','-O3','-ffast-math','-march=native','-fopenmp','-o',exe,HERE+'/bake_cliffsky.c','-lm']);r=subprocess.run([exe],input=('%d %d %g %g %g %g %g %g %d\n'%(W,H,AZ,E0,E1,*L,len(B))+t).encode(),stdout=subprocess.PIPE,check=True).stdout;a=np.frombuffer(r,'f4').reshape(H,W,3);np.save(f,a);return a
def main():
    t0=time.time();a=np.load(O+'sky_%d.npy'%W) if '-c' in sys.argv else march();print('march',round(time.time()-t0,1));az=(np.arange(W)+.5)/W*2*AZ-AZ;el=(np.arange(H)+.5)/H*(E1-E0)+E0;X,Y=np.meshgrid(az,el);l=np.hypot((SUN[0]-X)*np.cos(np.radians(np.clip(Y,0,70))),SUN[1]-Y)
    n1,n2,n4=[Noise2(71+i) for i in range(3)];C=lambda *v:np.array(v,float)/255;wis=n4.fbm(X*np.cos(np.radians(np.clip(Y,0,80)))/9+Y*.08,Y/2.4,5)
    sky=mix(C(186,214,228),C(112,186,216),ss(1,16,Y)[...,None]);sky=mix(sky,C(80,170,213),ss(12,36,Y)[...,None]);sky=mix(sky,C(62,156,210),ss(34,60,Y)[...,None]);sky=mix(sky,C(14,122,198),(ss(12,58,X)*ss(10,32,Y)*.95)[...,None]);sky=mix(sky,C(22,120,186),(ss(-44,-75,X)*ss(8,26,Y)*.8)[...,None]);sky=mix(sky,C(198,228,239),(.50*np.exp(-(l/14)**2))[...,None]);sky=mix(sky,C(206,224,235),(.42*ss(.48,.74,wis)*ss(14,24,Y)*ss(60,25,l))[...,None])
    I,Am,T=[a[...,k].astype(float) for k in range(3)];op=1-T;i0=I/np.maximum(op,.02);I=I*(i0/(i0+.80))*1.5;KS,KA=float(os.environ.get('KS',.62)),float(os.environ.get('KA',.36))
    amb=mix(np.array([.17,.55,.90]),np.array([.30,.66,1.0]),ss(20,40,Y)[...,None]);amb=mix(amb,np.array([.52,.70,1.0]),(ss(-14,-34,X)*ss(26,36,Y))[...,None]);hz=ss(15,2,Y)[...,None]*op[...,None]*.62;L=inv(sky)*T[...,None]+I[...,None]*KS*np.array([1.,.975,.95])+Am[...,None]*KA*amb;img=TM(L);img=mix(img,mix(C(176,206,222),C(222,232,240),ss(.3,1.3,i0)[...,None]),hz)
    st=ss(.42,.66,n1.fbm(X/16+3,Y/1.5,5))*ss(-.5,1.5,Y)*ss(9,4.5,Y);img=mix(img,mix(C(212,224,234),C(172,204,222),n2.fbm(X/20,Y/2,3)[...,None]),(st*.62)[...,None]);img=mix(img,C(186,212,226),(ss(6,-.5,Y)*.70)[...,None]);img=mix(img,C(150,190,210),ss(.4,-1.5,Y)[...,None]*.6)
    o=np.clip(img*255,0,255).astype(np.uint8)[...,::-1];cv2.imwrite(A+'D_sky.webp',o,[cv2.IMWRITE_WEBP_QUALITY,int(os.environ.get('Q',72))]);print(o.shape,os.path.getsize(A+'D_sky.webp')//1024,'KB',round(time.time()-t0,1));cv2.imwrite(O+'sky_fin.jpg',o[::-1],[1,92])
main()
