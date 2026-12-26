import os,json,subprocess,tempfile,shutil,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))
def settle(name,V,F,rest=None,pins=(),sdf=None,box=None,h=.005,g=(0,-9.8,0),frames=60,sub=20,press=0,wind=(0,0,0),mu=.4,selfT=None,ramp=0,seed=1,turb=.4,**cloth):
    """pins: list of (vertex, target xyz, compliance); sdf(p[...,3]) -> distance, sampled on a grid over box=(lo,hi)"""
    d=tempfile.mkdtemp(prefix='settle_',dir=os.environ.get('RCACHE','/tmp/claude-0/s/147426593606/scratchpad/bl/cache'));w=lambda n,a,t:np.asarray(a,t).tofile(d+'/'+n)
    w('pos.bin',V,np.float32);w('rest.bin',V if rest is None else rest,np.float32);w('tri.bin',F,np.int32);w('pin.bin',[[i,*p,c] for i,p,c in pins],np.float32);j=dict(dir=d,name=name,g=list(map(float,g)),frames=frames,sub=sub,press=press,wind=list(map(float,wind)),mu=mu,selfT=selfT,ramp=ramp,seed=seed,turb=turb,cloth=cloth)
    if sdf is not None:
        lo,hi=map(np.asarray,box);n=np.ceil((hi-lo)/h).astype(int)+1;G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1);w('grid.bin',sdf(G),np.float32);j['grid']=dict(lo=[float(x) for x in lo],h=h,N=[int(x) for x in n])
    json.dump(j,open(d+'/job.json','w'));print(subprocess.run(['node',HERE+'/settle.mjs',d+'/job.json'],capture_output=True,text=True,check=True).stdout.strip(),flush=True);o=np.fromfile(d+'/out.bin',np.float32).reshape(-1,3).astype(float);shutil.rmtree(d);return o
def grid(nu,nv,fn):
    """regular sheet: fn(u,v) -> xyz ; returns vertices, triangles (alternating diagonals), uv"""
    u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij');P=fn(u,v).reshape(-1,3);T=[]
    for i in range(nu-1):
        for j in range(nv-1):
            a,b,c,d=i*nv+j,(i+1)*nv+j,(i+1)*nv+j+1,i*nv+j+1;T+=[[a,b,c],[a,c,d]] if (i+j)%2 else [[a,b,d],[b,c,d]]
    return P,np.array(T),np.stack([u,v],-1).reshape(-1,2)
