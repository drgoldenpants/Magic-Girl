// ---------- her hair in the one flight: simulated locks shaded in dark umber; fringe and side locks are few big claws of their own (23_girl_hair_data.js, tools/rider/girl_hair.py) ----------
// The locks behind the band keep their places, so her outline from behind stays what it was. No single strands are drawn.
const G_GLOCK=G_LOCK.replace('(id.w>0.?2.2*(1.-smoothstep(.35,.75,s)):0.)','(.40*(1.-smoothstep(.10,.50,s)))'),
 VS_GLOCK=VS_RLOCK.replace(G_LOCK,()=>G_GLOCK).replace('1.-mix(.30,.52,fr)*smoothstep(mix(.45,.38,fr),1.,aV.x)','1.-(1.-fr)*.10*smoothstep(.55,1.,aV.x)'),
 FS_GLOCK=G_NOISE+G_PANO+G_LIGHT+G_HAIRL+G_RIDER_CEL+`
in vec3 vW;in vec4 vU;const vec3 GHAIR=vec3(${GHAIRC});
void main(){
 vec3 V=normalize(uEyeO-vP),N=normalize(vN),radial=normalize(vR);
 if(dot(N,V)<0.)N=normalize(N-1.02*V*dot(N,V));
 float s=vU.y,r=vQ.z,edge=abs(vQ.w),width=clamp(fwidth(vQ.w),.025,.37);
 // Keep one dark mass at the crown. The animated tips break it into
 // broader locks whose shapes follow the rest coordinates of the model.
 vec3 n=normalize(mix(N,radial,.79-.24*smoothstep(.52,.93,s)));
 float gap=(1.-smoothstep(-.55,.1,vU.w))*.16;
 float tone=.41+.20*dot(n,uSun)*vQ.y+.17*n.y+.08*(r-.5)-gap;
 float aa=clamp(length(fwidth(n))*.24,.053,.16);
 vec3 crown=celSwatch(vec3(.020,.016,.015),vec3(.037,.027,.023),vec3(.053,.034,.027),tone,aa);
 vec3 dye=GHAIR*(.92+.14*r);
 vec3 light=celLight(dye,n,vL.rgb,vQ.y,vec2(vL.w),1.-gap,0.,aa);
 vec3 c=mix(crown,min(light,crown*1.45),.12);
 // Only the outside of a lock catches the thin brown crescent of light.
 float outline=1.-smoothstep(.04,.32,dot(N,V));
 float rim=outline*smoothstep(.22,.56,dot(n,uSun))*vQ.y;
 c+=vec3(.0055,.0036,.0021)*uSunC*rim;
 float line=smoothstep(.90-width*.4,.99+width*.4,edge)*smoothstep(.50,.84,s);
 c*=1.-.32*line*(1.-smoothstep(.21,.37,width));
 for(int i=0;i<3;i++)if(uPt[i].w>0.){
  vec3 d=uPt[i].xyz-vP;float q=dot(d,d);
  c+=uPtC[i]/(q+uPt[i].w)*dye*.18*celLevel(dot(n,d*inversesqrt(max(q,1e-6))),.11);
 }
 outH(celTurn(c,dot(N,V),.23*(1.-rim)),0.);
}`;
if(!VS_GLOCK.includes('(1.-fr)*.10')||!G_GLOCK.includes('.40*(1.-smooth'))console.log('girl: the lock shader has changed, 27l does not fit');
const GIRLLOCKS={init(R){if(this.R===R)return this;this.R=R;const H=HAIRDATA,Y=GIRLHAIR,n=H.n,D=s=>new Uint16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),u=D(H.d),v=D(Y.d),at=new Float32Array(n*135),kind=H.kind.slice(),cr=H.crease.slice();
  for(let i=0;i<n*15;i++)for(let k=0;k<9;k++)at[i*9+k]=u[i*9+k]*H.sc[k]+H.lo[k];
  this.old=R.hRest;const fat=[1.6,1,1.55,1.25,1.3];for(let i=0;i<n*15;i++)for(let k=6;k<9;k++)at[i*9+k]*=fat[H.kind[floor(i/15)]];
  Y.slot.forEach((g,q)=>{for(let i=0;i<15;i++)for(let k=0;k<9;k++)at[(g*15+i)*9+k]=v[(q*15+i)*9+k]*Y.sc[k]+Y.lo[k];kind[g]=0;cr[g]=Y.crease[q];});
  // the old cap under the claws lies flat and ends higher
  for(let g=70;g<77;g++)if(!Y.slot.includes(g))for(let i=0;i<15;i++){const o=(g*15+i)*9,c=[0,.7735,-.033],d=[0,1,2].map(k=>at[o+k]-c[k]),l=Math.hypot(d[0]/.0835,d[1]/.0855,d[2]/.105),k=mix(1,min(1,1.045/l),min(1,i/4));for(let e=0;e<3;e++){at[o+e]=c[e]+d[e]*k;at[o+6+e]*=.6;}if(g>69){const s=at[o+1];at[o+1]=max(s,mix(s,.812+.3*max(0,s-.80),.8*sstep(6,14,i)));}}
  // no thin wires: widen the locks behind the band and group their tips; the single one that stood off beside the bow is taken away
  for(let g=0;g<n;g++)if(!Y.slot.includes(g)&&g<62){const m=(g*15+7)*9+3,w=Math.hypot(at[m],at[m+1],at[m+2]),f=g===21?0:max(1.40,min(2.75,.0186/w));for(let i=0;i<15;i++)for(let k=3;k<9;k++)at[(g*15+i)*9+k]*=k<6?f:g===21?0:1.13*sqrt(f);}
  // a soft bob: the ends behind her ears lie together in a few broad clumps that end at one height, not in a fringe of single wisps
  {const N=9,c=[0,-.033];for(let g=0;g<n;g++)if(!Y.slot.includes(g)&&g!==21){const e=(g*15+14)*9;if(at[e+1]>.755)continue;const a=Math.atan2(at[e],at[e+2]-c[1]);if(abs(a)>1.70)continue;/* 0: straight behind */
    const w=4.1/N,to=(Math.round(a/w-.5)+.5)*w,mid=1-abs(a-to)/(w*.5),low=mix(.6985,.7180,sstep(.5,2.0,abs(a)))-.0085*mid,rise=low-at[e+1];
    for(let i=0;i<15;i++){const o=(g*15+i)*9,u=sstep(.42,1,i/14),x=at[o],z=at[o+2]-c[1],q=.72*(to-a)*u,co=cos(q),si=sin(q);at[o]=x*co+z*si;at[o+2]=c[1]+z*co-x*si;at[o+1]+=.80*rise*sstep(.25,1,i/14);for(const k of[3,6]){const X=at[o+k],Z=at[o+k+2];at[o+k]=X*co+Z*si;at[o+k+2]=Z*co-X*si;}for(let k=3;k<6;k++)at[o+k]*=1+.30*sstep(.35,.75,i/14)*(1-sstep(.86,1,i/14));}}}
  // over the ears the hair lies behind them, so that they are seen
  for(let g=0;g<n;g++)if(!Y.slot.includes(g))for(let i=0;i<15;i++){const o=(g*15+i)*9,y=at[o+1],z=at[o+2];if(abs(at[o])>.06)at[o+2]+=.030*sstep(.785,.735,y)*sstep(.030,-.015,z);}
  const rest=this.rest=new Float32Array(45*n),tx=new Float32Array(180*n);for(let l=0;l<n;l++)for(let i=0;i<15;i++){const p=j=>(l*15+j)*9,a=p(max(i-1,0)),b=p(min(i+1,14)),d=[0,1,2].map(k=>at[b+k]-at[a+k]),q=1/(V.len(d)+1e-9),o=(3*l*15+i)*4;for(let k=0;k<3;k++){rest[(l*15+i)*3+k]=at[p(i)+k];tx[o+k]=d[k]*q;tx[o+60+k]=at[p(i)+3+k];tx[o+120+k]=at[p(i)+6+k];}tx[o+3]=H.rnd[l];tx[o+63]=cr[l];tx[o+123]=kind[l];}
  this.lkt=tex2D(15,3*n,gl.RGBA32F,{nearest:true});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,15,3*n,gl.RGBA,gl.FLOAT,tx);
  this.hi=lockGrid(36,18,8);this.p=new Prog('glock',FS_GLOCK,VS_GLOCK);this.tmp=new Float32Array(45*Y.slot.length);return this;},
 // the new locks follow the old ones that lay there
 pose(G){const Y=GIRLHAIR,o=this.tmp,A=this.old,B=this.rest;Y.slot.forEach((g,q)=>{for(let i=0;i<45;i++){let d=0;for(const[j,w]of Y.drv[q])d+=w*(G[j*45+i]-A[j*45+i]);o[q*45+i]=B[g*45+i]+.70*d;}});Y.slot.forEach((g,q)=>{for(let i=0;i<45;i++)G[g*45+i]=o[q*45+i];});},
 // no lock dips into the forehead: a rounded form a little larger than the skull keeps them off
 clear(G){const Y=GIRLHAIR;for(const g of Y.slot)for(let i=1;i<15;i++){const j=g*45+3*i,x=G[j]/.0885,y=(G[j+1]-.7735)/.0905,z=(G[j+2]+.033)/.1115,l=Math.hypot(x,y,z);if(l<1&&y>-.55){const k=1/l;G[j]*=k;G[j+1]=.7735+(G[j+1]-.7735)*k;G[j+2]=-.033+(G[j+2]+.033)*k;}}},
 draw(R,u){this.p.use(u);gl.bindVertexArray(this.hi.v);gl.drawElementsInstanced(gl.TRIANGLES,this.hi.n,gl.UNSIGNED_SHORT,0,R.ng);}};
