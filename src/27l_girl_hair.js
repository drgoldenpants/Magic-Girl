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
 // Shade groups from the skull out. The tips move away from it and take
 // their own light as the wind separates them.
 vec3 n=normalize(mix(N,radial,.64-.40*smoothstep(.49,.89,s)));
 float slot=1.-smoothstep(-.55,.10,vU.w);
 float turn=smoothstep(.68-width*.2,.84+width*.2,edge)*smoothstep(.14,.52,s);
 float gap=(1.-.42*slot)*(1.-.39*turn)*mix(.72,1.,smoothstep(.0,.12,s));
 if(vU.z>2.5&&vU.z<3.5)gap*=.78;
 vec3 dye=GHAIR*(.87+.19*smoothstep(.11,.82,s)+.17*(r-.5));
 vec3 c=celLight(dye,n,vL.rgb,vQ.y,vec2(vL.w),gap,0.,length(fwidth(n))*.39);
 // A broken arc of reflected sky follows the crown, cut into short pointed
 // accents by the individual locks. All coordinates are on the moving hair.
 vec3 up=normalize(vec3(0.,1.,0.)+V*.33);
 float a=dot(radial,up)-.60+.105*(r-.5)+.048*vQ.w;
 float w=clamp(fwidth(a)*.66,.012,.13),span=(.026+.063*r)*(1.-.61*edge);
 float gleam=1.-smoothstep(span-w,span+w,abs(a));
 gleam*=smoothstep(-.18,.30,dot(N,up))*gap*(.50+.50*vL.w);
 // The 3D locks pick up the sky on the crown and at the narrow turning edge.
 // Separate the broad reflected colour from the small graphic glint.
 vec3 sky=ambient(reflect(-V,N))*vL.w;
 c+=vec3(1.,.70,.70)*sky*gap*(.017+.045*pow(1.-sat(dot(N,V)),4.));
 c+=vec3(.090,.062,.060)*celLamp(ambient(up)+.067*uSunC*vQ.y)*gleam;
 float rim=(1.-smoothstep(.09,.31,dot(N,V)))*smoothstep(.18,.43,dot(n,uSun))*vQ.y;
 c+=vec3(.035,.029,.030)*uSunC*rim*gap;
 vec3 lamps[3]=vec3[3](uSun,uL2,uL3);
 vec3 radiance[3]=vec3[3](uSunC*vQ.y,uL2C*vL.w,uL3C*vL.w);
 for(int i=0;i<3;i++){
  vec3 L=lamps[i],H=normalize(L+V);
  float sparkle=smoothstep(.75,.97,dot(N,H))*sat(dot(N,L)*1.2+.1);
  c+=radiance[i]*vec3(.024,.017,.016)*sparkle*gap;
 }
 float line=smoothstep(.91-width*.44,.99+width*.44,edge)*smoothstep(.23,.59,s);
 c*=1.-.55*line*(1.-smoothstep(.20,.37,width));
 for(int i=0;i<3;i++)if(uPt[i].w>0.){
  vec3 d=uPt[i].xyz-vP;float q=dot(d,d);
  c+=uPtC[i]/(q+uPt[i].w)*dye*.18*celLevel(dot(n,d*inversesqrt(max(q,1e-6))),.11);
 }
 outH(celTurn(c,dot(N,V),.48*(1.-rim)),0.);
}`;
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
