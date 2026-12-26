// Step 1 of tools/fit_mist.py: for every third frame of shot I the distance to the land, its place in landscape metres and a mask of steam (1), rider (2), train (4) and viaduct (8) on a 192 x 108 grid,
// computed from the sources without a browser. usage: node tools/fit_mist.cjs <out dir>
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../src'),O=process.argv[2],rd=f=>fs.readFileSync(path.join(R,f),'utf8');fs.mkdirSync(O,{recursive:true});
const px=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:px,apply:()=>px,construct:()=>px});
const code='const rad=x=>x*Math.PI/180;const G_NOISE="",G_D="",G_ID="",G_IV="",G_CAM="";const ASP=16/9,W=1280,H=720,FGK=1;class RT{constructor(){this.tex=[0]}bind(){}}class Prog{}class IVol{}const assetTex=()=>0,fsq=()=>0;'+rd('00_math.js')+'const TRACKS={cam:{},rider:{}},RKEY={},RLOOK={},RBROOM={};'+rd('12_tracks_I.js')+rd('36_b_mist.js')+'\n'+rd('36_train.js').split('// ---- viaduct: one bay')[0].replace(/G_LOW=`[^`]*`/,'G_LOW=0')+rd('36_a_veil.js')+rd('37_steam.js')+`
const G=iGrid(),NX=192,NY=108,C=f=>{const c=spline(TRACKS.cam.I,f);return{w:M.mul(M.tr(c[0],c[1],c[2]),M.mul(M.ry(rad(c[3])),M.mul(M.rx(rad(c[4])),M.rz(rad(c[5])))))};},st=new ISteam();
for(let f=2208;f<=2406;f+=3){const cw=C(f).w,iv=M.invRigid(cw),e=[cw[12],cw[13],cw[14]],sh=iShift(f),lw=iLow,o=new Uint8Array(NX*NY),a=new Float32Array(NX*NY),xz=new Float32Array(NX*NY*2),low=(x,z)=>sstep(-90,-435,x)*sstep(-430,-600,z)*lw;
 const P=st.puffs(f).filter(p=>p.a>.1).map(p=>{const v=M.pt(iv,p.p),d=-v[2];return d<.5?null:[(v[0]/d*IF/ASP*.5+.5)*NX,(.5-v[1]/d*IF*.5)*NY,p.R*1.15*IF/d*.5*NY];}).filter(Boolean),rr=spline(TRACKS.rider.I,f),rx=(rr[0]/-rr[2]*IF/ASP*.5+.5)*NX,ry=(.5-rr[1]/-rr[2]*IF*.5)*NY;
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,d=V.norm(M.dir(cw,[((i+.5)/NX*2-1)*ASP/IF,(1-(j+.5)/NY*2)/IF,-1]));let m=0;
  for(let t=20;t<1600;){const X=e[0]+d[0]*t,Y=e[1]+d[1]*t,Z=e[2]-sh+d[2]*t,h=Y-G(X,Z)+low(X,Z);if(h<0){a[k]=t;xz[k*2]=X;xz[k*2+1]=Z;break;}if(Y>330)break;t+=max(.8,min(20,h*.45));}
  for(const p of P)if((i+.5-p[0])**2+(j+.5-p[1])**2<p[2]*p[2]){m|=1;break;}if(((i-rx)/38)**2+((j-ry)/26)**2<1)m|=2;
  {let t0=0,t1=1e9;[[-1.6,1.6],[0,5],[-19,60]].forEach(([p,q],c)=>{let x=(p-e[c])/d[c],y=(q-e[c])/d[c];if(x>y)[x,y]=[y,x];t0=max(t0,x);t1=min(t1,y);});if(t0<t1)m|=4;}
  if(!(m&4))for(let t=1;t<330;t*=1.04){const X=e[0]+d[0]*t,Y=e[1]+d[1]*t,Z=e[2]+d[2]*t;if(Z>30)continue;if(Z-sh<-275||Y<-60)break;if(Y<.2&&abs(X+2.7e-4*max(0,-Z-90)**2)<2.6+.16*max(0,-2-Y)){m|=8;break;}}
  o[k]=m;}
 fs.writeFileSync(O+'/'+f+'.bin',Buffer.from(a.buffer));fs.writeFileSync(O+'/'+f+'.xz',Buffer.from(xz.buffer));fs.writeFileSync(O+'/'+f+'.msk',Buffer.from(o.buffer));}
`;(new Function('fs','O','px','gl',code))(fs,O,px,px);
