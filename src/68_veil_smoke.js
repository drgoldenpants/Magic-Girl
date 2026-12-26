// ---------- link of the journey: the smoke of the start. Every rear wheel of the grid (39d_city_grid.js) spins and throws smoke that stays where it was made, spreads low over the road and drifts; she flies above it, everything stays in sight ----------
// Axes of the city (metres, seconds since the lights went out). GRID.ZC: place of her camera when the world of the track takes over.
const SMOKE={X0:-17,X1:21,ST:.3,H:4.6,
 // what has been thrown up until second t: [x, z, radius, height, amount]
 puffs(t){const o=[],put=(x,z,a,m,big=1)=>{if(a<=0)return;const r=(.26+1.10*Math.pow(a,.8))*big,h=(.26+.80*Math.pow(a,.75))*big;o.push([x+.35*a,z+1.3*(1-exp(-a*2.5))-4.2*a*a/(a+.8),r,h,m*min(1,a*7)*exp(-max(0,a-1.0)/1.9)*.60/(r*r*.75+.20)]);};
  for(let i=0;i<20;i++){const t0=GRID.react(i),dur=1.15+.9*hash1(i*4.7)+(i<2?1.1:0),n=Math.ceil(dur/.075);for(let k=0;k<n;k++){const e=t0-.05+k*.075,a=t-e;if(a<=0)break;const c=GRID.car(i,max(e,0)),q=k/n,s=(i<4?1.35:1)*(1-q*q)*(.45+1.1*hash1(i*7+k*1.9));for(const w of[-.86,.86])put(c[0]+w*(1+.35*min(a,1.5))+(hash1(i*31+k*3+w)-.5)*.3,c[1]+.5+(hash1(k*17+i+w)-.5)*.5,a,s*(.7+.6*hash1(i*5+k*2.3+w)));}}
  // what is left of the last tyre warming behind the line: a few low rags of haze close to the road, road and stands stay in sight
  for(let k=0;k<40;k++){const u=(k+.5)/40,z=GRID.LINE-24-u*92,m=sstep(0,.22,u)*sstep(1,.62,u),q=hash1(k*3.1),x=(k&1?1:-1)*(2.2+4.6*hash1(k*7.7))+.10*t,e=hash1(k*1.3);o.push([x,z+(q-.5)*5,.9+1.3*q,.28+.22*e,(.02+.07*m)*(.25+1.1*e)]);}
  return o;},
 // second at which car c passes place z
 when(c,z){let a=0,b=20;for(let i=0;i<24;i++){const m=(a+b)/2;if(GRID.car(c,m)[1]>z)a=m;else b=m;}return b;},
 // map seen from above: amount, amount x height, red light of the cars, age is in the height
 map(t){const S=this,NX=Math.round((S.X1-S.X0)/S.ST),Z1=GRID.LINE+190,Z0=GRID.ZC-60,NZ=Math.round((Z1-Z0)/S.ST),d=S.d||=new Float32Array(NX*NZ*4);d.fill(0);const add=(x,z,r,f)=>{const R=r*2.2,i0=max(0,floor((x-R-S.X0)/S.ST)),i1=min(NX-1,Math.ceil((x+R-S.X0)/S.ST)),j0=max(0,floor((z-R-Z0)/S.ST)),j1=min(NZ-1,Math.ceil((z+R-Z0)/S.ST));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=S.X0+(i+.5)*S.ST-x,Z=Z0+(j+.5)*S.ST-z,g=exp(-(X*X+Z*Z)/(r*r)*1.1);if(g>.004)f((j*NX+i)*4,g);}};
  for(const[x,z,r,h,m]of S.puffs(t))add(x,z,r,(o,g)=>{d[o]+=m*g;d[o+1]+=m*g*h;});
  for(let i=0;i<20;i++){const c=GRID.car(i,t);add(c[0],c[1]+1.6,2.1,(o,g)=>{d[o+2]+=g;});}
  const T=S.tex||=tex2D(NX,NZ,gl.RGBA16F);gl.bindTexture(gl.TEXTURE_2D,T);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NX,NZ,gl.RGBA,gl.FLOAT,d);return{tex:T,box:[S.X0,Z0,1/(S.X1-S.X0),1/(Z1-Z0)],Z0,Z1};}};
const FS_SMOKE=`in vec2 uv;out vec4 o;uniform sampler3D uNoi;uniform sampler2D uDep,uMap;uniform mat4 uCam;uniform vec4 uBox;uniform float uF,uAsp,uSec,uIn,uSky,uTop;uniform vec2 uLamp;
vec4 mp(vec2 q){vec2 t=(q-uBox.xy)*uBox.zw;if(min(t.x,t.y)<0.||max(t.x,t.y)>1.)return vec4(0.);return textureLod(uMap,t,0.);}
// thickness of the smoke at a place: rolls and billows eat into the soft heap of the map
float dens(vec3 p,vec4 m,float w,int fine){if(m.x<.004)return 0.;float h=m.y/m.x*(.45+1.25*smoothstep(.2,.75,mix(textureLod(uNoi,vec3(p.xz*.075,uSec*.03).xzy,0.).r,.47,uIn))),y=p.y/h,b=m.x*exp(-y*y*1.25)*1.15;if(b<.01)return 0.;vec3 q=vec3(p.x-.35*uSec,p.y-1.1*uSec*.6,p.z+.5*uSec);float l=log2(max(w,.02)*8.);
 float n=textureLod(uNoi,q*.17+vec3(0.,uSec*.015,0.),max(l,0.)).r*1.15,g=textureLod(uNoi,q*.47+.37,max(l+1.5,0.)).r;float e=(n-.46)*2.1+(g-.42)*1.35;e*=1.-.9*uIn;if(fine>0&&uIn<.9)e+=(textureLod(uNoi,q*1.3+.11,max(l+3.,0.)).g-.42)*.95;
 float s=min(b,1.3)+e*(.78+.34*min(b,1.))-.17;return smoothstep(.10,1.10,s)*(.20+.80*min(b,2.6));}
// in the thick of it: billows that stream past close by and further off, dark towards the road, and the lamps of the masts (every 38 m on both sides) as halos that come up out of the grey and sweep past overhead
vec3 inside(vec3 ro,vec3 rd){vec3 d=vec3(0.,uSec*.35,0.);float n=textureLod(uNoi,(ro+rd*2.4-d)*vec3(.26,.26,.0105),0.).r*.50+textureLod(uNoi,(ro+rd*7.)*vec3(.13,.13,.0060)+.4,0.).r*.38+textureLod(uNoi,(ro+rd*3.2-d)*vec3(.62,.62,.013)+.7,1.).r*.12,s=smoothstep(.33,.63,n),up=smoothstep(-.55,.6,rd.y);
 vec3 c=mix(vec3(.25,.31,.40),vec3(.74,.82,.90),s*(.62+.38*up)+.10*up);float L=0.;
 for(int i=0;i<8;i++){float left=i<4?1.:0.,z0=left>.5?-265.1:-258.,k=floor((ro.z-z0)/38.)-float(i<4?i:i-4);vec3 l=vec3(left>.5?-9.8:9.8,13.2,z0+38.*k)-ro;float D=length(l),g=dot(rd,l/D)-1.;L+=exp(-D*.021)*smoothstep(0.,14.,-l.z)*(.62*exp(g*150.)+.34*exp(g*15.));}
 return c+vec3(.82,.92,1.)*L*(.55+.45*s);}
void main(){vec3 rd=normalize(mat3(uCam)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.)),ro=uCam[3].xyz;o=vec4(0.);float z=texture(uDep,uv).z,far=z>0.&&z<uSky?z/dot(rd,-uCam[2].xyz):900.;
 float t0=.12,t1=min(far,420.);if(ro.y>uTop){if(rd.y>=-1e-3)t1=0.;else t0=(uTop-ro.y)/rd.y;}if(rd.y>1e-3)t1=min(t1,(uTop-ro.y)/rd.y);if(rd.y<-1e-3)t1=min(t1,-ro.y/rd.y);
 // along the straight only as far as the map reaches
 {float a=(uBox.y-ro.z)/rd.z,b=(uBox.y+1./uBox.w-ro.z)/rd.z;t0=max(t0,min(a,b));t1=min(t1,max(a,b));a=(uBox.x-ro.x)/rd.x;b=(uBox.x+1./uBox.z-ro.x)/rd.x;t0=max(t0,min(a,b));t1=min(t1,max(a,b));}
 vec3 hj=fract(vec3(gl_FragCoord.xyx)*.1031);hj+=dot(hj,hj.yzx+33.33);float j=fract((hj.x+hj.y)*hj.z),T=1.,t=t0;vec3 C=vec3(0.);float ax=pow(max(-rd.z,0.),24.);vec3 fog=mix(vec3(.47,.55,.64),vec3(.74,.82,.89),.55*ax+.45*smoothstep(-.35,.55,rd.y));
 if(t1>t0){float h0=.16+.010*t0;t+=h0*j;int n=0;for(int i=0;i<130&&n<36&&T>.012;i++){float w=t*.0016,h=.20+.040*max(t-t0,0.)+.0085*t0;vec3 p=ro+rd*t;if(t>t1)break;vec4 m=mp(p.xz);float st=m.x<.004?mix(.5+.035*t,max(h,.5),uIn):h;if(uIn>.0){float n=textureLod(uNoi,(p-vec3(0.,uSec*.4,0.))*vec3(.17,.22,.010),0.).r,a=1.-exp(-uIn*uIn*uIn*9.*pow(n,3.)*st*2.2*smoothstep(.3,2.,t));C+=T*a*fog*(.52+1.0*smoothstep(.25,.75,n));T*=1.-a;}if(m.x<.004){if(uIn>.6)n++;t+=st;continue;}n++;float d=dens(p,m,max(w,h*.35),1);
  if(d>.006){// light of the masts from both sides above: what lies over a place takes it away
   vec3 q1=p+vec3(-.36,.50,-.26),q2=p+vec3(.10,1.05,.12);float u1=uIn>.97?.8:dens(q1,mp(q1.xz),max(w,h*.35),1),u2=uIn>.97?.8:dens(q2,m,.7,0),l=mix(.66*exp(-3.4*u1)+.34*exp(-1.7*u2),.44,smoothstep(.2,.95,uIn)),y=p.y/uTop;float pool=.80+.34*exp(-pow(mod(p.z-uLamp.y+6.,38.)-19.,2.)/90.);
   vec3 c=mix(vec3(.17,.22,.30),vec3(.80,.86,.92),clamp(l*1.02*pool,0.,1.));c=mix(c,vec3(1.,.27,.10)*(.55+.6*l),min(m.z*.80*exp(-abs(p.y-.62)*.9),.86));
   c=mix(c,vec3(.29,.42,.55),.55*(1.-exp(-max(t-40.,0.)/260.)));c=mix(c,fog,uIn*mix((1.-exp(-t*.35))*.7,.88,uIn));
   float a=1.-exp(-d*h*.95*smoothstep(.0,mix(20.,.9,smoothstep(0.,.5,uIn)),t)*smoothstep(0.,.35,far-t+.1));a*=1.-.92*smoothstep(.35,.95,uIn);C+=T*a*c;T*=1.-a;}   // in the thick of it single heaps, 3 m a picture, would only flicker
  t+=d>.006||t<6.?h:h*1.5;}}
 // deep in the bank nothing is left of the world, the far things go first
 if(uIn>0.){float a=1.-exp(-min(far,400.)*(exp(mix(-7.2,1.6,uIn*uIn))-exp(-7.2)));float n=textureLod(uNoi,(ro+rd*3.)*vec3(.16,.16,.009)-vec3(0.,uSec*.05,0.),0.).r;C+=T*a*fog*(.70+.70*n);T*=1.-a;}
 float A=clamp((1.-T)*1.013,0.,1.);vec3 cc=C/max(1.-T,1e-4);if(uIn>.2)cc=mix(cc,inside(ro,rd),.92*smoothstep(.2,.9,uIn));o=vec4(clamp(cc,0.,1.)*A,A);}`;
const CAMF1=(A,n)=>CITY.lens(LEGS.find(l=>l.k==='E').a+n-A.a);   // the lens of the city closes in towards the one of the track
VEILS.smoke={
 // the camera in the axes of the city at picture x from the change, and the second of the start
 see(x,L){const h=L.hold/2,T=JT(),n=T.cut[L.j]+x,sec=(LEGS[L.j].b+x+h-GRID.F0)/30,A=journeyFlight(L.j),B=x>-h?journeyFlight(L.j+1):null,at=(q,n)=>{const i=clamp(n-q.a,0,q.N),k=min(floor(i),q.N-1),t=i-k,w=camBetween(q.w,i);return{w,v:V.mix(q.v[k],q.v[k+1],t)};},toCity=q=>{q.w[14]+=GRID.ZC;return q;},city=q=>{q.w[13]-=GRID.Y;return q;};
  if(x<=-h)return{...city(at(A,n)),F:x<-h?CAMF1(A,n):A.F1,sec};if(x>=h)return{...toCity(at(B,n)),F:B.F,sec};
  // between: from the one place to the other, evenly
  const a=city(at(A,T.leg[L.j].to)),b=toCity(at(B,T.leg[L.j+1].from)),t=(x+h)/L.hold,q=slerp(quat(a.w),quat(b.w),sstep(0,1,t)),p=[12,13,14].map(i=>mix(a.w[i],b.w[i],t));return{w:unquat(q,p),v:V.mul(V.sub([b.w[12],b.w[13],b.w[14]],[a.w[12],a.w[13],a.w[14]]),1/L.hold),F:exp(mix(Math.log(A.F1),Math.log(B.F),t)),sec};},
 // how deep she is in the bank: 0 outside, 1 where the worlds change
 deep:(x,L)=>{const h=L.hold/2;return 0;},
 draw(x,L,J){const q=this.see(x,L);if(x>L.out)return null;const thick=abs(x)<=L.hold/2,k=thick?'t':'';if(thick&&this.last&&this.last.x===x&&this.last.w===W)return this.last.r;const z=thick?2:1,p=this.p||=new Prog('vsmoke',FS_SMOKE),rt=this['rt'+k]||=new RT(W>>z,H>>z,1),m=SMOKE.map(q.sec),sky=J&&J.side==='B'?2500:3500;rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  fsq(p,{uNoi:cloudTile(),uDep:POST.env.tex[1],uMap:m.tex,uCam:q.w,uBox:m.box,uF:q.F,uAsp:ASP,uSec:q.sec,uIn:this.deep(x,L),uSky:sky,uTop:SMOKE.H,uLamp:[0,GRID.ZC]});
  const so=this['so'+k]||=new RT(W>>z,H>>z,1);so.bind();fsq(this.sp||=new Prog('vsoft',FS_VSOFT),{uC:rt.tex[0]});
  const v=M.dir(M.invRigid(q.w),q.v),wz=max(-v[2],.2*Math.hypot(...v),1e-3),van=[clamp(v[0]/wz*q.F/ASP*.5+.5,-1,2),clamp(v[1]/wz*q.F*.5+.5,-1,2)];
  const r={tex:so.tex,van,rad:mix(.02,.12,this.deep(x,L)),n:20,dull:1};this.last=thick?{x,w:W,r}:null;return r;},
 haze(x,L){const k=this.deep(x,L);return k>.02?[.34*k*k,[.70,.78,.85]]:null;},
 tint(x,L){const k=this.deep(x,L);return V.mix([1,1,1],[1.06,1.08,1.10],k);}};
// the haze lies there as long as she is in the city
{const j=LINKS.findIndex(l=>l.type==='smoke');if(j>0){LINKS[j].inn=LEGS[j].b-LEGS[j].a+(LINKS[j].hold+LINKS[j-1].hold)/2;LINKS[j].out=max(LINKS[j].out,60);}}
