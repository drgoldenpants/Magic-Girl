// ---------- the city: the bay at the end of the film: sailing boats with lanterns in their rigging, nobody on deck, each with its wake; what stands on the two barges of the fireworks ----------
const BAY={
 // metres from the eye of the last pictures | degrees to the right of north | heading (degrees) | size | metres a second
 at:[[560,33,250,1.0,3.2],[690,50,75,1.15,3.0],[840,24,300,1.1,3.4],[1010,40,95,1.3,3.2],[1180,57,240,1.2,3.0],[1650,22,80,1.6,4.0],[1780,47,265,1.7,3.8],[1960,33,100,1.5,3.6],[2150,58,285,1.7,4.0],[2320,16,110,1.6,3.6],[2500,42,80,1.9,4.2],[2900,27,270,1.9,4.0],[3150,53,95,2.0,4.0],[3700,36,260,2.2,4.4],[4300,48,80,2.4,4.4],[4700,23,100,2.4,4.4]],
 on:X=>X.pass!=='pano'&&(X.f>4811.5||CUP.on),
 build(){const v=[],tri=(a,b,c,k)=>{const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));for(const p of[a,b,c])v.push(...p,...n,k);},quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k);},box=(x0,x1,y0,y1,z0,z1,k)=>{const p=(i,j,l)=>[i?x1:x0,j?y1:y0,l?z1:z0];quad(p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),k);quad(p(1,0,0),p(0,0,0),p(0,1,0),p(1,1,0),k);quad(p(1,0,1),p(1,0,0),p(1,1,0),p(1,1,1),k);quad(p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),k);quad(p(0,1,1),p(1,1,1),p(1,1,0),p(0,1,0),k);};
  // hull in sections from the stern to the bow, waterline y = 0
  const Z=[-11,-9,-5,0,5,9,12.5],B=[2.0,2.6,3.05,3.1,2.5,1.4,.05],D=[2.0,1.85,1.7,1.7,1.85,2.15,2.6];
  for(let i=0;i<6;i++)for(const s of[-1,1]){const p=(j,h)=>[s*B[j]*(h>0?1:.72),h>0?D[j]:-.3,Z[j]];s>0?quad(p(i+1,0),p(i,0),p(i,1),p(i+1,1),0):quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),0);}
  quad([-1.45,-.3,-11],[1.45,-.3,-11],[2.0,2.0,-11],[-2.0,2.0,-11],0);for(let i=0;i<6;i++)quad([-B[i],D[i]-.15,Z[i]],[B[i],D[i]-.15,Z[i]],[B[i+1],D[i+1]-.15,Z[i+1]],[-B[i+1],D[i+1]-.15,Z[i+1]],2);
  box(-1.4,1.4,1.6,2.9,-7,1.5,3);box(-.14,.14,1.7,25,2.2,2.5,2);box(-.1,.1,4.0,4.25,-9.5,2.3,2);box(-.08,.08,2.5,2.7,12,14.6,2);
  // main sail and jib, bellied by the wind
  const sail=(P,Q,R,belly)=>{const n=7,at=(u,w)=>{const p=V.add(V.add(V.mul(P,1-u-w),V.mul(Q,u)),V.mul(R,w));p[0]+=belly*27*u*w*(1-u-w)+belly*1.2*(u*(1-u)+w*(1-w))*.4;return p;};for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){tri(at(i/n,j/n),at((i+1)/n,j/n),at(i/n,(j+1)/n),1);if(i+j<n-1)tri(at((i+1)/n,j/n),at((i+1)/n,(j+1)/n),at(i/n,(j+1)/n),1);}};
  sail([0,4.4,2.0],[0,4.4,-9.2],[0,24.2,2.1],1.5);sail([0,3.0,13.6],[0,3.6,3.2],[0,22.2,2.7],1.3);
  const eye=[134,-642],I=[],q=[];for(const[r,a,h,s,sp]of this.at){const x=eye[0]+r*sin(rad(a)),z=eye[1]-r*cos(rad(a));if(CITY.d(x,z)>-40)continue;I.push(x,z,rad(180-h),s,sp,I.length/8,0,0);}
  this.I=I;this.boat=new Mesh(new Float32Array(v),[3,3,1],null,I,[4,4]);
  // lanterns: along the stays from bow to mast head to stern, one at the stern, warm light in the cabin
  const L=[],W=[1,.60,.26],C=[1,.86,.62],lp=(b,x,y,z,r,c,k)=>L.push(...I.slice(b*8,b*8+5),x,y,z,r,c[0]*k,c[1]*k,c[2]*k);
  for(let b=0;b<I.length/8;b++){for(let i=1;i<11;i++){const t=i/11,sg=1.6*sin(PI*t);lp(b,.5,mix(2.9,25,t)-sg,mix(14,2.4,t),.20,W,1.5);lp(b,.5,mix(25,3.2,t)-sg,mix(2.4,-10.6,t),.20,W,1.5);}lp(b,0,25.4,2.4,.34,C,2.6);lp(b,0,3.4,-10.8,.42,W,2.4);for(const s of[-1,1])for(let k=0;k<3;k++)lp(b,s*1.55,2.3,-5.5+k*2.6,.32,W,1.8);}
  // barges: racks of tubes, crates, a rail; a lamp at each corner
  const n0=v.length;v.length=0;for(let r=0;r<4;r++){for(let i=0;i<13;i++){const x=-15+i*1.9+(r&1)*.6,z=-3.6+r*2.1;box(x,x+.7,2.1,3.5+.5*(i%3),z,z+.7,4);}box(-15.6,10,2.1,2.5,-3.9+r*2.1,-3.9+r*2.1+.22,2);}for(const s of[-1,1]){box(-18.5,18.5,2.9,3.0,s*5.1-.05,s*5.1+.05,2);for(let i=0;i<9;i++)box(-18.5+i*4.6,-18.4+i*4.6,2.1,3.0,s*5.1-.05,s*5.1+.05,2);}
  this.racks=new Mesh(new Float32Array(v),[3,3,1],null,FIREW.barge.flatMap(([x,z],i)=>[x,z,.5+i,1,0,90+i,0,0]),[4,4]);
  FIREW.barge.forEach(([x,z],i)=>{for(const a of[-1,1])for(const b of[-1,1])L.push(x,z,.5+i,1,0,a*18.4,3.5,b*5,.42,2.2,1.32,.57);});
  this.lamps=new Mesh(new Float32Array([-1,-1,1,-1,1,1,-1,1]),[2],[0,1,2,0,2,3],L,[4,4,4]);
  const w=[];for(let i=0;i<=16;i++)for(const s of[-1,1])w.push(s,i/16);const J=[];for(let i=0;i<16;i++)J.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);this.wake=new Mesh(new Float32Array(w),[2],J,I,[4,4]);
  const place=`float tm=(uFr-4900.)/30.;vec2 dr=vec2(sin(iA.z),cos(iA.z));float c=dr.y,s=dr.x;vec2 O=iA.xy+dr*iB.x*tm;`;
  this.p=new Prog('bay0',CITYFS+`in vec3 vP,vN;in vec4 vA,vB;in vec3 vL;flat in vec2 vK;void main(){if(vP.y<uClip)discard;float k=vK.x;vec3 n=normalize(vN);if(dot(n,uEye-vP)<0.)n=-n;vec3 al=D(58.,40.,34.),em=vec3(0.);
   if(k<.5){al=mix(D(226.,220.,212.),D(28.,44.,84.),step(.45,fract(vK.y*.37)));al=mix(al,D(150.,44.,36.),smoothstep(.25,.15,vL.y));al=mix(al,D(236.,200.,130.),smoothstep(.12,.05,abs(vL.y-1.42)));}
   else if(k<1.5){float seam=fract(vL.y*.42+vL.z*.05),l=smoothstep(.0,.06,seam)*smoothstep(1.,.94,seam);al=mix(D(240.,228.,206.),D(214.,96.,70.),step(.66,fract(vK.y*.61+.2)))*(.82+.18*l);em=al*vec3(1.,.60,.28)*(.55*exp(-max(vL.y-3.,0.)*.10)+.10);}   // lit from the lanterns on deck
   else if(k>2.5&&k<3.5){al=D(210.,196.,176.);float w=step(.3,fract(vL.z*.38))*step(1.95,vL.y)*step(vL.y,2.65)*step(.5,abs(n.x));em=vec3(1.,.62,.28)*1.5*w;}
   else if(k>3.5)al=D(70.,74.,84.);
   if(vK.y>89.){/* the barges: striped tubes in wooden racks, in the light of the four lamps */al=k>3.5?mix(D(206.,62.,48.),D(232.,218.,196.),step(.5,fract(vL.x*.263+vL.y*.55))):D(168.,128.,90.);vec3 lampW=vec3(1.,.62,.30)*(.16+1.5*(exp(-length(vL-vec3(sign(vL.x)*18.4,3.4,sign(vL.z)*5.))*.20)));em=al*lampW;}
   vec3 c=al*(clight(n,.35,vP.y)+D(150.,166.,210.)*.55*max(0.,dot(n,normalize(vec3(.60,.35,-.70)))))+em;o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,
   CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aK;layout(location=3)in vec4 iA;layout(location=4)in vec4 iB;out vec3 vP,vN,vL;out vec4 vA,vB;flat out vec2 vK;void main(){${place}float ro=iB.x>0.?.05*sin(uT*.9+iB.y*2.)+.07:0.;vec3 p=aP;p.xy=vec2(p.x*cos(ro)-p.y*sin(ro),p.x*sin(ro)+p.y*cos(ro));p*=iA.w;p.y+=iB.x>0.?.16*sin(uT*1.3+iB.y):0.;
    vP=vec3(O.x+c*p.x+s*p.z,p.y,O.y-s*p.x+c*p.z);vN=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);vL=aP;vK=vec2(aK,iB.y);vA=uVP*vec4(vP,1.);vB=uPVP*vec4(vP,1.);gl_Position=vA;}`);
  this.pl=new Prog('bay1',CITYFS+`in vec2 vQ;in vec3 vC;void main(){float r=length(vQ)*2.6;o=vec4(vC*(smoothstep(1.15,.35,r)+.12*exp(-r*r*.55)*smoothstep(2.6,1.8,r)),0.);vel=vec4(0.);}`,
   CITYVS+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;out vec2 vQ;out vec3 vC;uniform float uClip;void main(){${place}vec3 L=iB.yzw*iA.w;vec3 q=vec3(O.x+c*L.x+s*L.z,L.y,O.y-s*L.x+c*L.z),d=q-uEye;float l=length(d);d/=l;float R=iC.x*iA.w,pr=max(R,uPx*l*1.15);vec3 r=normalize(cross(d,vec3(0.,1.,.0001))),u=cross(r,d);
    vQ=aQ;vC=iC.yzw*pow(R/pr,1.05)*(.88+.12*sin(uT*2.3+L.z*3.+L.y*5.))*exp(-l*.00016);gl_Position=q.y<uClip?vec4(2.,2.,2.,1.):uVP*vec4(q+(r*aQ.x+u*aQ.y)*pr*2.6-d*min(l*.5,pr*1.5),1.);}`);
  this.pw=new Prog('bay2',CITYFS+`in vec2 vQ;in vec3 vP;void main(){float u=vQ.y,e=abs(vQ.x),fw=max(fwidth(vP.x),fwidth(vP.z)),b=mix(n2(vP.xz*.9)*.6+n2(vP.xz*2.3)*.4,.5,smoothstep(.4,1.4,fw));float a=(exp(-pow((e-.86)/.10,2.))*.75+exp(-pow(e/.34,2.))*exp(-u*3.5))*smoothstep(.25,.75,b+.12)*pow(1.-u,1.5)*smoothstep(0.,.03,u);o=vec4(D(176.,186.,222.)*a*.55*exp(-length(vP-uEye)*.00025),0.);vel=vec4(0.);}`,
   CITYVS+`layout(location=0)in vec2 aP;layout(location=3)in vec4 iA;layout(location=4)in vec4 iB;out vec2 vQ;out vec3 vP;void main(){${place}vec2 p=vec2(aP.x*(2.2+aP.y*15.),9.-aP.y*78.)*iA.w;vQ=aP;vP=vec3(O.x+c*p.x+s*p.y,.12,O.y-s*p.x+c*p.y);gl_Position=uVP*vec4(mix(uEye,vP,.9985),1.);}`);}};
CITY.part.bay={init(){BAY.build();},draw(X){if(!BAY.on(X))return;BAY.p.use(X.u);BAY.boat.draw();BAY.racks.draw();},
 glow(X){if(!BAY.on(X))return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);if(X.pass==='main'){BAY.pw.use(X.u);BAY.wake.draw();}BAY.pl.use(X.u);BAY.lamps.draw();}};
CITY.order.push('bay');
