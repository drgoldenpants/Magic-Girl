// ---------- the city seen from high up: every street in the colour of its lamps, and the traffic as single cars that really drive: white where they come towards the eye, red where they leave it, with their light on the road
// before them; trams on the boulevard, signals at the crossings. Comes in smoothly with the height of the eye, at street level there is nothing of it ----------
CITY.part.veins={init(){const R=rng(60221),RO=[...CITY.plan().roads,...CITY.belt.ways()],STEP=3,W_=1700,way=new Float32Array(W_*RO.length*4),v=[],I=[];let n=0;
  // where two streets meet: the points of each road that lie on another
  const cell=new Map(),key=(x,z)=>(x/14|0)*4096+(z/14|0);RO.forEach((r,k)=>r.kind==='path'||r.p.forEach(p=>{const q=key(p.x+3000,p.z+3000);(cell.get(q)||cell.set(q,[]).get(q)).push([p,k,r.w]);}));
  const meets=(p,k)=>{let m=1e9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const[q,o]of cell.get(key(p.x+3000+i*14,p.z+3000+j*14))||[])if(o!==k)m=min(m,Math.hypot(q.x-p.x,q.z-p.z));return m;};
  const sig=[],lane=[],TONE=[[1,.57,.23],[1,.70,.40],[.92,.88,.84],[1,.60,.27],[1,.52,.18],[1,.74,.46]],TINT=[[1,.84,.60],[1,.95,.84],[.86,1,1.30],[1,.87,.66],[1,.78,.50],[1.04,.97,.84]],of=RO.map((r,k)=>r.kind==='boulevard'||r.kind==='quay'?5:r.kind==='canyon'?3:(k*7+3)%5),tone=[...of.map(i=>TONE[i]),...of.map((i,k)=>RO[k].kind==='path'?[1.3,1.3,1.3]:TINT[i])];
  RO.forEach((r,k)=>{const P=r.p;if(P.length<2)return;
   // the way in even steps, for the cars
   let j=0;const N=min(W_-2,Math.ceil(r.len/STEP)+1);for(let i=0;i<=N;i++){const s=min(i*STEP,r.len);while(j<P.length-2&&P[j+1].s<s)j++;const a=P[j],b=P[j+1],u=clamp((s-a.s)/(b.s-a.s||1),0,1);way.set([mix(a.x,b.x,u),mix(a.y,b.y,u),mix(a.z,b.z,u),0],(k*W_+i)*4);}
   const near=P.map(p=>r.kind==='path'?99:meets(p,k));let hit=[];near.forEach((d,i)=>{if(d<4&&(!hit.length||P[i].s-hit.at(-1).s>18))hit.push(P[i]);});
   for(let i=0;i<P.length;i++){const p=P[i];let c=1e9;for(const h of hit)c=min(c,abs(h.s-p.s));for(const s of[-1,1])v.push(p.x,p.y+1.6,p.z,p.tx,p.tz,p.s,r.w,s,k,min(c,99));if(i)I.push(n-2,n-1,n,n-1,n+1,n);n+=2;}
   if(r.kind==='straight'||r.kind==='path')return;
   // signals: on both sides before the crossing, half of the streets at a time
   if(r.w>4.7)for(const h of hit)for(const s of[-1,1]){const o=r.w+1.2,a=s*(r.w+5);sig.push(h.x-h.tz*o*s-h.tx*a,h.y+4.6,h.z+h.tx*o*s-h.tz*a,(h.x*.013+h.z*.017)%1+(r.kind==='up'?.5:0));}
   if(r.kind==='canyon')return;
   // cars: in loose groups, never two alike in distance
   const wide=r.w>6.5,gap=wide?21:r.kind==='quay'?34:30;for(const dir of[1,-1])for(const off of wide?[.27,.68]:[.44]){let s=R()*gap;while(s<r.len){const g=noise1(s*.011+k*3.7+off*9+dir*17)*.5+.5;if(R()<.25+.75*g)lane.push(k,s,dir*((wide?14.5:9.5)+(off>.5?-1.6:0)),off*r.w*dir,r.len,R(),.75+R()*.5,0);s+=gap*(.35+1.3*R()*R()+.35);}}
   if(r.kind==='boulevard')for(const dir of[1,-1])for(let s=90+R()*200;s<r.len;s+=390+R()*120)lane.push(k,s,dir*10.5,.02*dir+dir*1.6,r.len,R(),1,1);});
  this.way=tex2D(W_,RO.length,gl.RGBA32F,{nearest:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W_,RO.length,gl.RGBA,gl.FLOAT,way);
  const Q=[],J=[];for(let k=0;k<3;k++){const o=k*4;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])Q.push(a,b,k);J.push(o,o+1,o+2,o,o+2,o+3);}
  this.cars=new Mesh(new Float32Array(Q),[3],J,lane,[4,4]);this.sig=new Mesh(new Float32Array([-1,-1,1,-1,1,1,-1,1]),[2],[0,1,2,0,2,3],sig,[4]);
  this.m=new Mesh(new Float32Array(v),[3,2,1,1,1,1,1],I);this.tone=tex2D(RO.length,2,gl.RGBA32F,{nearest:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,RO.length,2,gl.RGBA,gl.FLOAT,new Float32Array(tone.flatMap(c=>[...c,1])));
  const high=`smoothstep(60.,210.,uEye.y-Y_)*smoothstep(3842.,3880.,uFr)*exp(-l*.00036)*smoothstep(60.,160.,l)`;
  // the light of the lamps on the road: pools that join to a ribbon far off
  this.p=new Prog('cvein',CITYFS+`in vec4 vD;flat in vec3 vT;in float vA,vC;uniform float uTint;
   void main(){float x=vD.x,s=vD.y,W_=vD.w,fs=max(fwidth(s),fwidth(x)*W_),k=floor(s/22.),sd=mod(k,2.)<1.?1.:-1.,ds=s-k*22.-11.,far=smoothstep(5.,14.,fs);
    // first a tint: every street gets the colour of its own lamps and a darker roadway, so that the cars stand out on it; then the lamps themselves, small bright points over the kerb.
    // What gets smaller than two pixels goes over to its mean
    if(uTint>.5){float m_=smoothstep(1.12,.80,abs(x))*vA*vD.z;o=vec4(mix(vec3(1.),vT*mix(.94,.68,smoothstep(.95,.55,abs(x))),clamp(m_*1.35,0.,1.)),1.);vel=vec4(1.);return;}
    float dl=(x-sd*1.08)*W_,r=max(.62,fs*.80),lamp_=mix(exp(-(ds*ds+dl*dl)/(r*r))*min(6.,2.5/(r*r)),.035*smoothstep(1.3,.6,abs(x)),far),meet=exp(-vC*vC/120.)*exp(-x*x*1.6);
    vec3 c=(vT*.72+.20)*lamp_+vT*exp(-ds*ds/40.-pow((x-sd*.62)*W_,2.)/22.)*.075*(1.-far)+vec3(1.,.84,.64)*meet*.05;
    o=vec4(c*vA*vD.z,0.);vel=vec4(0.);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec2 aT;layout(location=2)in float aS;layout(location=3)in float aW;layout(location=4)in float aX;layout(location=5)in float aK;layout(location=6)in float aC;uniform sampler2D uTone;uniform float uTint;
   out vec4 vD;flat out vec3 vT;out float vA,vC;
   void main(){float l=length(aP-uEye),real_=max(aW,3.)*1.5,half_=max(real_,uPx*l*2.2),Y_=aP.y;vec3 p=aP+vec3(-aT.y,0.,aT.x)*aX*half_;vT=texelFetch(uTone,ivec2(int(aK+.5),int(uTint+.5)),0).rgb;vC=aC;vD=vec4(aX*1.5,aS,min(1.,real_*1.3/half_),max(aW,3.)*half_/real_);
    vA=${high};gl_Position=uVP*vec4(mix(uEye,p,.996),1.);}`);   // never moved aside: a ribbon with one end in the dark would stretch across the picture
  // a car: two lamps in one point, white or red as it is seen from before or behind, and the light it throws on the road. A tram: a long row of lit windows
  this.pc=new Prog('cveinc',CITYFS+`in vec3 vQ;in vec3 vC;in float vL;void main(){vec3 c;if(vQ.z<.5){float r=length(vQ.xy)*2.4;c=vC*(smoothstep(1.2,.3,r)+.10*exp(-r*r*.7)*smoothstep(2.4,1.7,r));}
    else if(vQ.z<1.5){float u=vQ.y*.5+.5,w=mix(.25,1.,u);c=vC*exp(-vQ.x*vQ.x*2.2/(w*w))*smoothstep(0.,.10,u)*(1.-u)*(1.-u);}
    else{float u=vQ.y*vL,f=abs(fract(u/2.4)-.5),w=fwidth(u)/2.4;c=vC*smoothstep(1.,.55,abs(vQ.x))*smoothstep(1.,.985,abs(vQ.y))*mix(smoothstep(.5,.36,f)*1.25,.95,smoothstep(.15,.5,w));}
    o=vec4(c,0.);vel=vec4(0.);}`,CITYVS+`layout(location=0)in vec3 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;uniform sampler2D uWay;out vec3 vQ,vC;out float vL;
   vec3 at(float s,out vec2 t){float u=clamp(s,0.,iB.x-.01)/3.;int i=int(u);vec3 a=texelFetch(uWay,ivec2(i,int(iA.x+.5)),0).xyz,b=texelFetch(uWay,ivec2(i+1,int(iA.x+.5)),0).xyz;t=normalize(b.xz-a.xz+vec2(1e-4,0.));return mix(a,b,u-float(i));}
   void main(){float dir=sign(iA.z),s=mod(iA.y+iA.z*uT+3.*sin(uT*.35+iB.y*40.),iB.x);vec2 t;vec3 q=at(s,t);float ends=smoothstep(0.,24.,s)*smoothstep(iB.x,iB.x-24.,s);vec2 h=t*dir;q.xz+=vec2(-t.y,t.x)*iA.w;
    float l=length(q-uEye),Y_=q.y,a=${high}*ends;vec2 to=normalize(uEye.xz-q.xz+1e-4);float f=dot(h,to);vec3 p;vQ=aQ;vC=vec3(0.);vL=16.;
    if(aQ.z<.5){if(iB.w>.5)a=0.;float R=.62,pr=max(R,uPx*l*1.3);q.y+=.8;q.xz+=h*2.*sign(f);vec3 d=normalize(q-uEye),r=normalize(cross(d,vec3(0.,1.,.0001))),u=cross(r,d);p=q+(r*aQ.x+u*aQ.y)*pr*2.4;
      float wh=smoothstep(-.12,.30,f),rd=smoothstep(.12,-.30,f);vC=(vec3(4.2,3.95,3.5)*wh+vec3(4.0,.20,.07)*rd)*iB.z*pow(R/pr,1.4)*a;}
    else if(aQ.z<1.5){if(iB.w>.5)a=0.;float wd=max(1.7,uPx*l*1.1),ln=max(9.,uPx*l*2.5);q.y+=.5;q.xz+=h*(2.6+ln*(aQ.y*.5+.5))+vec2(-h.y,h.x)*aQ.x*wd;p=q;vC=vec3(.62,.58,.50)*iB.z*(1.7/wd)*(9./ln)*a;}
    else{if(iB.w<.5)a=0.;float wd=max(1.5,uPx*l*1.1);q.y+=3.2;q.xz+=h*aQ.y*16.+vec2(-h.y,h.x)*aQ.x*wd;p=q;vC=vec3(1.5,1.30,.96)*(1.5/wd)*a;}
    gl_Position=a<=0.?vec4(2.,2.,2.,1.):uVP*vec4(mix(uEye,p,.9955),1.);}`);
  this.ps=new Prog('cveins',CITYFS+`in vec2 vQ;in vec3 vC;void main(){float r=length(vQ)*2.4;o=vec4(vC*(smoothstep(1.2,.3,r)+.10*exp(-r*r*.7)*smoothstep(2.4,1.7,r)),0.);vel=vec4(0.);}`,CITYVS+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;out vec2 vQ;out vec3 vC;
   void main(){vec3 q=iA.xyz,d=q-uEye;float l=length(d),Y_=q.y;d/=l;vec3 r=normalize(cross(d,vec3(0.,1.,.0001))),u=cross(r,d);float R=.30,pr=max(R,uPx*l*1.3),c=fract(iA.w+uT/44.);vQ=aQ;
    vC=mix(vec3(2.6,.14,.05),vec3(.10,2.2,.95),smoothstep(.0,.004,c)*smoothstep(.45,.446,c))*pow(R/pr,1.3)*${high};gl_Position=uVP*vec4(q+(r*aQ.x+u*aQ.y)*pr*2.4-d*min(l*.5,1.),1.);}`);},
 draw(){},
 glow(X){if(X.pass!=='main'||X.cam.pos[1]<60)return;gl.enable(gl.BLEND);gl.blendFunc(gl.DST_COLOR,gl.ZERO);this.p.use({...X.u,uTone:this.tone,uTint:1});this.m.draw();gl.blendFunc(gl.ONE,gl.ONE);this.p.use({...X.u,uTone:this.tone,uTint:0});this.m.draw();this.pc.use({...X.u,uWay:this.way});this.cars.draw();this.ps.use(X.u);this.sig.draw();}};
if(!CITY.order.includes('veins'))CITY.order.push('veins');
