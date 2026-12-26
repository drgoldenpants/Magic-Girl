// ---------- light of the race in the journey: floodlights in the haze and on the asphalt, sparks from under the car ----------
const RACEK={cone:.026,wet:.075,red:1.9,spark:1};   // strengths: light in the haze below the masts, their reflection on the road, red light of the rain lamp on her, sparks
// quarter size: the light on the way from the eye to what one sees (six places round the point nearest to each lamp), and the lamps mirrored long and soft in the road
const FS_RAIR=G_CAM+`in vec2 uv;uniform sampler2D uD;uniform vec4 uL[10];uniform vec2 uK;out vec4 o;
void main(){vec3 d=camRay(uv);float z=texture(uD,uv).z,c=dot(d,-uCamM[2].xyz),T=min(z>0.?z/c:900.,900.);vec3 s=vec3(0.);
 for(int i=0;i<10;i++){vec4 L=uL[i];if(L.w<=0.)continue;vec3 l=L.xyz-uEye,A=normalize(vec3(-L.x*.55,-L.y,0.));float t=dot(l,d),k=0.;
  for(int j=0;j<6;j++){float q=t+(float(j)-2.5)*3.;if(q<1.||q>T)continue;vec3 p=uEye+d*q-L.xyz;float r=length(p);k+=smoothstep(.80,.985,dot(p,A)/r)/(1.+r*r*.035)*smoothstep(1.,9.,q);}
  s+=vec3(.62,.82,1.)*k*L.w*uK.x;}
 if(d.y<-.002){float t=-uEye.y/d.y;vec3 p=uEye+d*t;float on=smoothstep(13.,9.,abs(p.x))*(1.-smoothstep(120.,260.,t))*smoothstep(.10*t+.6,.03*t+.2,abs(T-t));if(on>0.)for(int i=0;i<10;i++){vec4 L=uL[i];if(L.w<=0.)continue;vec3 l=L.xyz-p;float r=length(l);l/=r;vec3 m=vec3(d.x,-d.y,d.z);
   // rough asphalt draws a lamp out along the line of sight, hardly across it
   vec2 a=normalize(m.xz),b=normalize(l.xz);float x=a.x*b.y-a.y*b.x,e=abs(asin(clamp(m.y,-1.,1.))-asin(clamp(l.y,-1.,1.))),f=.05+.95*pow(1.-clamp(m.y,0.,1.),5.);
   s+=vec3(.70,.88,1.)*on*L.w*uK.y*f*step(0.,dot(a,b))*exp(-x*x/.0011)*exp(-e*e*9.);}}
 o=vec4(s,1.);}`;
const RACEL={lamps:[],
 // onto the world, before the girl and the car. Masts close by give nothing: passing twice a second they would make the picture pulse
 air(rt,cc,pc,t,k=1){const e=cc.pos,l=this.lamps.map(p=>{const z=e[2]-p[2];return{p,z,w:sstep(16,75,z)*(1-sstep(150,260,z))};}).filter(q=>q.w>0).sort((a,b)=>a.z-b.z).slice(0,10),u=[];if(!l.length)return;const last=l.length===10?l[9].z:1e9;for(let i=0;i<10;i++){const q=l[i];u.push(...(q?[...q.p,q.w*(1-sstep(last*.7,last,q.z))]:[0,0,0,0]));}
  const r=this.rt||=new RT(W>>2,H>>2,1);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);r.bind();fsq(this.p||=new Prog('rair',FS_RAIR),{...camU(cc,pc,t),uD:POST.env.tex[1],uL:u,uK:[RACEK.cone*k,RACEK.wet*k]});rt.bind();blendAdd();fsq(POST.copy,{uC:r.tex[0]});gl.disable(gl.BLEND);},
 // the floor of the car touches the road: [from, to] in pictures of the scene
 hits:[[846,858],[893,906],[1027,1041]],
 // sparks leave the floor slower than the car, fly, fall and jump once; each is a streak as long as its way while the shutter is open
 sparks(S,f,cc){const a=[];for(const[h0,h1]of this.hits){if(f<h0||f>h1+26)continue;for(let k=h0;k<=min(h1,floor(f));k++){const g=S.rig(k),b=S.rig(k-1),v=V.sub(M.pt(g.car,[0,0,0]),M.pt(b.car,[0,0,0])),n=floor(15*sin(PI*(k-h0+.5)/(h1-h0+1)))+2;
   for(let i=0;i<n;i++){const R=q=>hash1(k*131.7+i*17.3+q*5.1),age=f-k-R(0),life=9+15*R(1)*R(1);if(age<.1||age>life)continue;const p0=V.mad(M.pt(g.car,[(R(2)-.5)*.62,.035,.72+.2*R(3)]),v,R(0)),dr=.28+.34*R(4),side=(R(5)-.5)*.085,up=.022+.080*R(6)*R(6),G=.0109;
    const at=s=>{const w=(1-exp(-.045*s))/.045,T=2*up/G;let y=up*s-.5*G*s*s;if(s>T){const u=s-T;y=max(.35*up*u-.5*G*u*u,0);}return[p0[0]+v[0]*(1-dr)*w+side*s,.03+max(y,0),p0[2]+v[2]*(1-dr)*w];};
    const pj=(p,c)=>{const m=c.vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return w<.5?null:[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,w];},P=pj(at(age-.28),S.rig(f-.28).cc),Q=pj(at(age+.28),S.rig(f+.28).cc);if(!P||!Q)continue;
    const dx=(Q[0]-P[0])*ASP,dy=Q[1]-P[1],L=Math.hypot(dx,dy);if(L>.9)continue;const e=1-age/life,I=RACEK.spark*(2.2+4*R(7))*e*sstep(0,.8,age)/(1+L*7),w=clamp(.0040*cc.F/P[2],.0012,.0045);a.push((P[0]+Q[0])/2,(P[1]+Q[1])/2,L*.62+w,w*2,Math.atan2(dy,dx),5,0,0,I,I*(.30+.35*e),I*(.03+.16*e*e),0);}}}
  return a;}};
