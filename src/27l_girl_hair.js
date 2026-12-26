// ---------- her hair in the one flight: the same locks, moved by the same simulation, but smooth and full like modelled clay, with a broad soft shine; fringe and side locks are few big claws of their own (23_girl_hair_data.js, tools/rider/girl_hair.py) ----------
// The locks behind the band keep their places, so her outline from behind stays what it was. No single strands are drawn.
const G_GLOCK=G_LOCK.replace('(id.w>0.?2.2*(1.-smoothstep(.35,.75,s)):0.)','(.40*(1.-smoothstep(.10,.50,s)))'),
 VS_GLOCK=VS_RLOCK.replace(G_LOCK,()=>G_GLOCK).replace('1.-mix(.30,.52,fr)*smoothstep(mix(.45,.38,fr),1.,aV.x)','1.-(1.-fr)*.10*smoothstep(.55,1.,aV.x)'),
 FS_GLOCK=G_NOISE+G_PANO+G_LIGHT+G_HAIRL+`in vec3 vW;in vec4 vU;const vec3 GHAIR=vec3(${GHAIRC});
void main(){vec3 V=normalize(uEyeO-vP),T=normalize(vT),N=normalize(vN),W=normalize(vW);if(dot(N,V)<0.)N=normalize(N-1.02*V*dot(N,V));float s=vU.y,r=vQ.z,x=vU.x,fw=fwidth(x)+1e-6;
 // soft grooves drawn with the finger, from the root towards the tip
 float w=max(abs(vU.x)/max(abs(vQ.w),.05),.004),u=x*150.+r*37.,k=1.-smoothstep(.25,.9,fw*150.),e=.12,g0=n2(vec2(u-e,s*1.3+r*9.)),g1=n2(vec2(u+e,s*1.3+r*9.));N=normalize(N-W*(g1-g0)*.42*k*smoothstep(.02,.25,s)*smoothstep(1.,.7,s));
 float fa=1.-smoothstep(.0011,.0032,fw);/* from afar the thin light edges of the locks would break up into dots */float in_=smoothstep(.10,-.55,vU.w),ed=abs(vQ.w),gap=(1.-.50*in_)*mix(.55,1.,smoothstep(.0,.12,s))*(1.-.50*smoothstep(.55,1.,ed)*smoothstep(1.,.70,s));if(vU.z>2.5&&vU.z<3.5)gap*=.74;
 vec3 alb=GHAIR*(.82+.28*smoothstep(.0,.9,s)+.16*(r-.5)+.16*(g0-.5)*k);
 vec3 am=ambient(N);float ar=clamp(dot(am,vec3(1.))/max(dot(ambient(vec3(0.,.25,0.)),vec3(1.)),1e-4),.35,1.7),nv=sat(dot(N,V)),tv=dot(T,V),to=asin(clamp(tv,-1.,1.));vec3 c=alb*vL.rgb*gap*mix(1.,ar,.75)*1.15;
 // the sky as a wide soft gleam on the rounded upper sides
 vec3 R=reflect(-V,N);c+=vec3(1.,.70,.70)*ambient(R)*vL.w*gap*(.022+.11*fa*pow(1.-nv,4.));
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*vQ.y,uL2C*vL.w,uL3C*vL.w);
 for(int i=0;i<3;i++){vec3 L=Ls[i],H=normalize(L+V);float nl=dot(N,L),df=sat(nl*.72+.28),nh=sat(dot(N,H)),sl=dot(T,L),h=(asin(clamp(sl,-1.,1.))+to)*.5,an=g1_(h+.05,.24);
  c+=Lc[i]*gap*(alb*.318*df*1.05+vec3(1.,.72,.68)*(.050*ggx(nh,.36)*.318*sat(nl*1.2+.1)+.034*an*df*pow(nh,3.))+vec3(1.,.84,.88)*.04*fa*pow(1.-nv,4.)*sat(nl+.35));}
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float q=dot(d,d);c+=uPtC[i]/(q+uPt[i].w)*alb*.16*sat(.4+.6*dot(N,d)/sqrt(q));}
 outH(c,0.);}`.replace('void main(){','float g1_(float x,float w){return exp(-x*x/(2.*w*w));}\nvoid main(){');
if(!VS_GLOCK.includes('(1.-fr)*.10')||!G_GLOCK.includes('.40*(1.-smooth'))console.log('girl: the lock shader has changed, 27l does not fit');
const GIRLLOCKS={init(R){if(this.R===R)return this;this.R=R;const H=HAIRDATA,Y=GIRLHAIR,n=H.n,D=s=>new Uint16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),u=D(H.d),v=D(Y.d),at=new Float32Array(n*135),kind=H.kind.slice(),cr=H.crease.slice();
  for(let i=0;i<n*15;i++)for(let k=0;k<9;k++)at[i*9+k]=u[i*9+k]*H.sc[k]+H.lo[k];
  this.old=R.hRest;const fat=[1.6,1,1.55,1.25,1.3];for(let i=0;i<n*15;i++)for(let k=6;k<9;k++)at[i*9+k]*=fat[H.kind[floor(i/15)]];
  Y.slot.forEach((g,q)=>{for(let i=0;i<15;i++)for(let k=0;k<9;k++)at[(g*15+i)*9+k]=v[(q*15+i)*9+k]*Y.sc[k]+Y.lo[k];kind[g]=0;cr[g]=Y.crease[q];});
  // the old cap under the claws lies flat and ends higher
  for(let g=70;g<77;g++)if(!Y.slot.includes(g))for(let i=0;i<15;i++){const o=(g*15+i)*9,c=[0,.7735,-.033],d=[0,1,2].map(k=>at[o+k]-c[k]),l=Math.hypot(d[0]/.0835,d[1]/.0855,d[2]/.105),k=mix(1,min(1,1.045/l),min(1,i/4));for(let e=0;e<3;e++){at[o+e]=c[e]+d[e]*k;at[o+6+e]*=.6;}if(g>69){const s=at[o+1];at[o+1]=max(s,mix(s,.812+.3*max(0,s-.80),.8*sstep(6,14,i)));}}
  // no thin wires: every lock behind the band is at least 14 mm wide to each side; the single one that stood off beside the bow is taken away
  for(let g=0;g<n;g++)if(!Y.slot.includes(g)&&g<62){const m=(g*15+7)*9+3,w=Math.hypot(at[m],at[m+1],at[m+2]),f=g===21?0:max(1.15,min(2.3,.0142/w));for(let i=0;i<15;i++)for(let k=3;k<9;k++)at[(g*15+i)*9+k]*=k<6?f:g===21?0:sqrt(f);}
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
