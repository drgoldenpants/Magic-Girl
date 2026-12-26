// ---------- Shots J and M: low over the dusk ocean with one hand in the water ----------
// Both shots fly under the same sky (tools/bake_dusksky.py) and share its rocks (tools/bake_duskrock.py), the water and the spray.
// water: FFT waves; dark where one looks down into it, long bright smears of the broken clouds where the view gets flat
// courses on the water. What a hand or a broom leaves behind stays where it fell: uX[i] is the place of the emitter 2i frames ago (x, z) with two values it had then, and a point
// of the water belongs to the nearest place of that line. Gives back [age in frames (below 0: ahead of it), way to the right of the line, heading x, z]
const DTN=17,G_TRAIL=`#define TRAIL(N,A) vec4 N(vec2 p,out vec2 m){float b=1e9;vec4 r=vec4(-9.,9.,0.,-1.);m=vec2(0.);for(int i=0;i<${DTN-1};i++){vec2 a=A[i].xy,d=a-A[i+1].xy,v=p-a;float n=max(dot(d,d),1e-8),k=min(-dot(v,d)/n,1.);if(i>0)k=max(k,0.);vec2 e=v+d*k;float q=dot(e,e);if(q<b){b=q;d/=sqrt(n);float l=dot(v,vec2(-d.y,d.x));r=vec4((float(i)+k)*2.,sign(l)*sqrt(q),d);m=mix(A[i].zw,A[i+1].zw,max(k,0.));}}return r;}
uniform vec4 uWay[${DTN}];TRAIL(wayAt,uWay)
`;
const FS_DUSKSEA=G_NOISE+G_D+G_CAM+G_SEA+G_SEAREFL+G_TRAIL+`in vec2 vX;in vec3 vW;uniform sampler2D uFo,uMirR;uniform vec4 uDm,uDk,uGlint,uFoL,uHz,uNr,uLk,uStk;uniform vec3 uNe,uDeep,uDeepB,uScat,uReC,uSunD,uFoS,uTro;uniform vec2 uMrK,uCon,uRg;uniform float uHs,uFr,uFp,uLat,uJy;uniform vec3 uSl;
layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// foam and water of the wakes: f thick foam, m thin milky foam, t trough, k = calm
struct Wk{float f,m,t,k,u;vec2 s;};
//<wake>
void main(){vec3 V=uEye-vW;float t=length(V);V/=t;vec2 p=vW.xz,s;float v;
 if(uJy>1.5){oC=vec4(uHz.rgb*.35,1.);oV=vec4(velOf(vW,vec3(0.)),t,1.);return;}   // the storm sea (68g_storm_sea.js) lies over it: only its distance is needed, for rain and lightning
 {vec4 a=texture(uS0,vX/uSeaL.x),b=texture(uS1,vX*SR1/uSeaL.y),c=vec4(0.,0.,uSeaV,1.);if(t<uSeaF)c=mix(texture(uS2,vX*SR2/uSeaL.z),c,smoothstep(.6,1.,t/uSeaF));
  // close to the lens the ripples are only a blur
  vec3 A=uSeaA*uSl*vec3(1.,mix(uNr.z,1.,smoothstep(uNr.x,uNr.y,t)),mix(uNr.w,1.,smoothstep(uNr.x,uNr.y,t)));s=a.xy*A.x+SR1*b.xy*A.y+SR2*c.xy*A.z;v=max(.5*dot(vec3(a.z-dot(a.xy,a.xy),b.z-dot(b.xy,b.xy),c.z-dot(c.xy,c.xy)),A*A),0.);}
 // the eye always finds waves of about the same size on the picture: the middle tile once more, widened with the distance
 {float L=log2(max(t/uLk.x,1.)),k=floor(L),f=L-k,q=exp2(-k);vec2 x1=vX*SR1/uSeaL.y,dx=dFdx(x1)*q*uLk.z,dy=dFdy(x1)*q*uLk.z;x1*=q;
  s+=SR1*(textureGrad(uS1,x1+k*.37,dx,dy).xy*(1.-f)+textureGrad(uS1,x1*.5+k*.37+.37,dx*.5,dy*.5).xy*f)*uLk.y/sqrt(f*f+(1.-f)*(1.-f));v*=uLk.w;}
 float cr=clamp(vW.y/uHs,-1.,1.);
 // swell right in front of the lens: its near face is smooth and dark
 // k0: the way she flies over this place, zw: place along the course and to its right
 vec2 k0=vec2(uDm.y,-uDm.x),zw=vec2(0.);vec2 e=p-uEye.xz,q=(vec2(dot(e,uDm.xy),dot(e,vec2(uDm.y,-uDm.x)))-vec2(uDk.x,.55))/uDm.zw;float dn=texture(uFo,vX*vec2(.13,.11)).a-.45,dm=smoothstep(1.18,.86,length(q)+.55*dn-.30*cr)*uDk.y;
 // the flight draws the ripples near the lens out into streaks: they run towards the point she flies to
 if(t<13.){vec2 m;vec4 W4=wayAt(p,m);k0=W4.zw;zw=vec2(uDk.w-W4.x*uLat,W4.y);}{vec2 k=k0,h=vec2(-k.y,k.x),z=zw;float a=texture(uFo,vec2(z.x*.13,z.y*.26)).a-.47,b=texture(uFo,vec2(z.x*.34+.3,z.y*.80+.1)).a-.47;s+=(k*(a*1.3+b)+h*b*.5)*uStk.x*(1.-.85*dm)*smoothstep(uStk.z,uStk.y,t);}
 Wk w=wake(p,vX,t);s=mix(s,s*.4,w.k)+w.s;
 vec4 R=seaRefl(vec3(p.x,0.,p.y),V,s,v+uFr);
 if(uMrK.x>0.&&t<9.){vec3 nr=normalize(vec3(-s.x*.55,1.,-s.y*.55)),r=reflect(-V,nr);r.y=max(r.y,.03);vec4 q=uVP*vec4(p.x+r.x*uMrK.y,-r.y*uMrK.y,p.y+r.z*uMrK.y,1.);vec2 u=q.xy/max(q.w,.01)*.5+.5;if(q.w>.05&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 m=textureLod(uMirR,u,1.+12.*sqrt(v));R.rgb=R.rgb*(1.-m.a*.85)+m.rgb*max(R.w,.10)*uMrK.x;}}
 // many small facets look at the sky even where the mean slope looks into the water
 {float k=pow(max(R.w,.004),uFp-1.);R*=k;}
 vec2 vh=normalize(V.xz+1e-5);float fs=dot(s,vh),ct=max(dot(-V,uSunD),0.);
 vec3 body=mix(uDeep,uDeepB,smoothstep(-.2,.9,cr)*.6)*(1.+.25*cr)+uScat*(smoothstep(.2,1.,cr)*.35+max(-fs,0.)*.55+w.t*.5)*(.5+.8*ct*ct);
 float rl=dot(R.rgb,vec3(.3,.5,.2))/max(R.w,.02),g=mix(uRg.x,uRg.y,smoothstep(.04,.30,V.y));
 vec3 rc=R.rgb*uReC*g*(.70+.30*smoothstep(.12,1.3,rl))*mix(vec3(1.),uNe,smoothstep(.10,.34,V.y));
 // looking down into the water close by, only the deep blue of the upper sky comes back (uNe)
 vec3 col=body*(1.-R.w)*(1.-.35*dm)+rc*(1.-dm*uDk.z);
 col+=uGlint.rgb*seaGlint(V,uSunD,s,v+uGlint.w)*(1.-gMir*uStk.w)*(1.-.7*dm)*(1.-.85*clamp(w.t+w.m,0.,1.));
 {vec2 z=zw;float k1=texture(uFo,vec2(z.x*.13,z.y*.10)).a,k2=texture(uFo,vec2(z.x*.30+.4,z.y*.34)).a;col=mix(col,uTro*(.30+2.1*smoothstep(.40,.62,k1*.6+k2*.4))*(1.+w.u*.45)+col*.22,w.t*.88);}
 vec3 n=normalize(vec3(-s.x*1.3,1.,-s.y*1.3));float li=.46+.40*n.y+.45*max(0.,dot(n,uSunD));vec3 fc=mix(uFoS,uFoL.rgb*(.80+.55*pow(ct,3.)),clamp(li*.72,0.,1.));
 col=mix(col,mix(uFoS,fc,.35)*.92+col*.15,clamp(w.m,0.,1.)*.75);col=mix(col,fc*li,clamp(w.f,0.,1.)*uFoL.w);
 // the one flight: the eye flies close over fast water, whose great bright and dark patches would beat from picture to picture: they are drawn together (even light)
 if(uJy>0.){float lm=max(dot(col,vec3(.3,.5,.2)),1e-4),rf=dot(D(70.,92.,164.),vec3(.3,.5,.2));col*=pow(lm/rf,-.62*smoothstep(110.,15.,t));col=mix(col,D(70.,92.,164.),.32*smoothstep(60.,8.,t));
  col*=1.+.55*(texture(uFo,vec2(p.x*.11+p.y*.04,p.y*.23)).a-.47)*smoothstep(130.,25.,t);
  // and the wind's foam, lying on the water and going with the waves: small caps on the crests and torn threads behind them
  if(t<420.){vec2 wd=vec2(dot(p,vec2(.82,.57)),dot(p,vec2(-.57,.82)));float l0=texture(uFo,p*.021).a,l1=texture(uFo,p*.093+.3).a,tr=texture(uFo,wd*vec2(.016,.12)).a;
   float cf=max(smoothstep(.20,.75,cr+1.1*(l1-.47))*smoothstep(.47,.58,l0),smoothstep(.60,.76,tr)*smoothstep(.46,.60,l0)*.7);
   col=mix(col,mix(D(140.,164.,214.),D(224.,218.,236.),l1),cf*.55*smoothstep(420.,160.,t)*smoothstep(3.,9.,t)*(1.-.7*dm));}}
 // journey: the low sun comes through the tops of the waves, its path lies broken across the sea, the foam is lace
 if(uJy>0.){vec2 sh=normalize(uSunD.xz+1e-5);float to=max(dot(-vh,sh),0.),far=smoothstep(2.,9.,t),fo=clamp(w.f+w.m,0.,1.);
  float th=smoothstep(.05,.85,cr)*smoothstep(-.02,.22,fs)*pow(to,3.)*(1.-.8*dm)*(1.-smoothstep(25.,90.,t));col+=D(56.,130.,190.)*th*.7*(1.-fo);
  vec3 nr=normalize(vec3(-s.x*.8,1.,-s.y*.8)),r=reflect(-V,nr);float az=max(dot(normalize(r.xz+1e-5),sh),0.),path=pow(az,140.)*.34+pow(az,30.)*.05;
  col+=mix(D(200.,190.,232.),D(246.,228.,224.),az*az)*path*smoothstep(.0,.5,r.y+.25)*(.25+.75*smoothstep(-.3,.5,dot(s,sh)*4.+.2))*far*(.30+.55*max(R.w,.0))*(1.-fo);
  if(fo>.02&&t<30.){vec2 z=zw;float h=texture(uFo,vec2(z.x*.9,z.y*1.3)).a*.6+texture(uFo,vec2(z.x*2.3+.2,z.y*3.1)).a*.4;col*=1.+fo*(1.-smoothstep(9.,30.,t))*1.3*(smoothstep(.36,.62,h)-.55);}}
 {float L=dot(col,vec3(.3,.5,.2));col*=mix(uCon.x,uCon.y,smoothstep(.03,.75,L));}
 vec3 hc=mix(uHz.rgb,envR(normalize(vec3(-V.x,.030,-V.z)),2.),.55);col=mix(col,hc,1.-exp(-t*uHz.w));oC=vec4(col,1.);oV=vec4(velOf(vW,vec3(0.)),t,1.);}`;
// sky of the reflections: the breaks in the clouds are brighter than the picture can hold. uAJ: azimuth here -> azimuth of the sky picture
const G_DUSKENV=G_SKYPIC.replace('SKY(','SKY0(')+`uniform vec2 uAJ;uniform vec4 uGl;vec3 SKY(vec3 d,float lod){float a=degrees(atan(d.x,-d.z))*uAJ.x+uAJ.y,e=degrees(asin(clamp(d.y,-1.,1.)));vec3 c=SKY0(d,lod);float l=dot(c,vec3(.3,.5,.2));
 float k=.80+uGl.x*exp(-pow((a-3.5)/6.,2.))-.34*exp(-pow((a-23.)/11.,2.))+uGl.w*exp(-pow((a-60.)/9.,2.));c*=k*(1.+uGl.y*smoothstep(1.1,3.2,l));
 c+=vec3(1.,.74,.56)*uGl.z*exp(-pow((a-47.)/5.,2.)-pow((e-9.)/9.,2.));return c;}
`;
// ---- rocks: carved reliefs on curved sheets
const VS_BOARD=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;uniform mat4 uVP;uniform vec4 uB,uPB;out vec2 vU;out vec3 vW,vS;
vec3 at(vec4 b){return vec3(b.x+aP.x*b.z-aP.z*b.w,aP.y,b.y+aP.x*b.w+aP.z*b.z);}void main(){vU=aU;vW=at(uB);vS=at(uPB)-vW;gl_Position=uVP*vec4(vW,1.);}`;
const FS_BOARD=G_D+G_CAM+`in vec2 vU;in vec3 vW,vS;uniform sampler2D uTx;uniform vec4 uGw,uFgC,uFt;uniform vec3 uSn,uTi;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec4 x=texture(uTx,vU,-.4);if(x.a<.03)discard;vec3 c=D(x.r*255.,x.g*255.,x.b*255.)*uTi,d=normalize(vW-uEye);
 // the glare of the low sun spills over the edges, haze gathers over the water
 float a=degrees(acos(clamp(dot(d,uSn),-1.,1.))),t=length(vW-uEye),ed=1.-textureLod(uTx,vU,4.5).a*.62-textureLod(uTx,vU,5.7).a*.42;c+=uGw.rgb*(max(ed,0.)*3.2*exp(-a*a/(uGw.w*uGw.w*1.7))+.12*exp(-a*a/(uGw.w*uGw.w)));
 c=mix(c,uFgC.rgb,1.-exp(-t*uFgC.w));c=mix(c,uFt.rgb,uFt.w*exp(-max(vW.y,0.)*.55));oC=vec4(c,x.a);oV=vec4(velOf(vW,vS),t,x.a);}`;
const skyDir=(a,e)=>[sin(rad(a))*cos(rad(e)),sin(rad(e)),-cos(rad(a))*cos(rad(e))];
// ---- spray: torn veils, threads and drops. Flight as in 30_spray.js: a pure function of the frame
const VS_DSPRAY=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 aA;layout(location=2)in vec4 aB;layout(location=3)in vec4 aC;layout(location=4)in vec4 aD;uniform mat4 uVP,uPVP;uniform vec4 uScr;uniform float uShut;out vec2 vQ;out vec4 vC;out vec3 vP;flat out vec4 vE;flat out vec4 vD;
void main(){vec4 a=uVP*vec4(aA.xyz,1.),b=uPVP*vec4(aB.xyz,1.);vC=aC;vP=aA.xyz;vQ=aQ;vE=vec4(0.);vD=aD;if(a.w<.15||b.w<.08){gl_Position=vec4(9.,9.,9.,1.);return;}
 vec2 p=a.xy/a.w*uScr.xy,q=mix(p,b.xy/b.w*uScr.xy,uShut),d=p-q;float l=length(d),r=max(aA.w*uScr.z/a.w,uScr.w);float mx=uScr.y*1.05;if(l>mx)q=p-d*mx/l,l=mx;d=l>.01?d/l:vec2(0.,1.);
 // threads are long and thin along their flight
 if(aC.y>1.5){vec4 c=uVP*vec4(aA.xyz+aD.xyz,1.);vec2 g=c.xy/max(c.w,.1)*uScr.xy-p;float m=length(g);q=p-g-d*l*.5;d=p-q;l=length(d);d/=max(l,.01);}
 vec2 n=vec2(-d.y,d.x),c=mix(q-d*r,p+d*r,aQ.x*.5+.5)+n*r*aQ.y;vE=vec4(l/r,r,d);float cov=aC.y>.5?1.:min(1.,aA.w*uScr.z/a.w/uScr.w);vC.x*=cov*(aC.y>.5?pow(r/(r+l*.40),.50):pow(r/(r+l*.42),.60));vC.x*=aC.y>.5?smoothstep(.45,1.2,a.w):smoothstep(.2,.6,a.w);gl_Position=vec4(c/uScr.xy,0.,1.);}`;
const FS_DSPRAY=`in vec2 vQ;in vec4 vC;in vec3 vP;flat in vec4 vE;flat in vec4 vD;uniform sampler2D uFo;uniform vec3 uEye,uSun,uLa,uLb,uLs;uniform vec2 uSdS;out vec4 o;
void main(){float h=vE.x*.5+1.,x=max(abs(vQ.x)*h-h+1.,0.),r=length(vec2(x,vQ.y)),a,li=1.;if(r>1.)discard;vec2 g=vec2(vQ.x*h,vQ.y);float sd=vC.z;
 if(vC.y<.5)a=pow(1.-r*r,.8)*mix(1.,smoothstep(-1.,-.2,vQ.x)*smoothstep(1.,.5,vQ.x),min(1.,vE.x*.25));
 else{float s=sd*6.283;vec2 u=g;if(vC.y<1.5)u=mat2(cos(s),sin(s),-sin(s),cos(s))*g;
  // density of the veil: soft body, eaten by streaky noise, more so as it ages
  vec2 k=vC.y<1.5?vec2(.105,.115):vec2(.05,.30),o1=vec2(sd*7.31,sd*3.77);vec4 A=texture(uFo,u*k+o1),B=texture(uFo,u*k*2.7+o1.yx+A.a*.05);
  float n=A.a*.62+B.a*.38,rd=1.-abs(n*2.-.86)*2.2,b=(1.-r*r);float hgt=b*(vC.y<1.5?1.05:.9)+(n-.44)*(vC.y<1.5?2.6:2.9)+rd*.16-.30-vC.w*.55;
  a=smoothstep(0.,vC.y<1.5?.75:.5,hgt)*smoothstep(1.,.5,r);vec4 C=texture(uFo,(u+vec2(.22,.30)*(vC.y<1.5?1.:.4))*k+o1);li=clamp(.62+(n-C.a)*2.2+.22*dot(vE.zw*g.x+vec2(-vE.w,vE.z)*g.y,uSdS)+.25*(1.-hgt),0.,1.15);}
 vec3 V=normalize(vP-uEye);float c=max(dot(V,uSun),0.);a*=vC.x;o=vec4(mix(uLs,uLa+uLb*(.20+1.3*pow(c,6.)),li),1.)*a;}`;
class DuskSpray extends Spray{
 // emitters as in Spray; k: 0 drop, 1 veil, 2 thread (len = seconds of flight it covers)
 constructor(em,seed){super(em,seed);this.prog=DuskSpray.pr=DuskSpray.pr||new Prog('dspray',FS_DSPRAY,VS_DSPRAY);this.d=new Float32Array(16*4096);
  gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i+1,1);}gl.bindVertexArray(null);}
 draw(f,cam,pcam,o){const L=this.L,g=.0109,D=this.d;let lo=0,hi=L.length;while(lo<hi){const m=(lo+hi)>>1;if(L[m][0]<f-this.max)lo=m+1;else hi=m;}let n=0;const pos=(q,t)=>{const k=q[8],e=1-exp(-k*t);return[q[2]+q[5]*e/k,q[3]+(q[6]+g/k)*e/k-g*t/k,q[4]+q[7]*e/k];};const S=[];
  for(let i=lo;i<L.length&&L[i][0]<=f;i++){const q=L[i],a=f-q[0];if(a>=q[1])continue;const p=pos(q,a);if(p[1]<(q[11]>.5?-.05:-.03))continue;const z=(p[0]-cam.pos[0])*-cam.w[8]+(p[1]-cam.pos[1])*-cam.w[9]+(p[2]-cam.pos[2])*-cam.w[10];if(z<.15||o.part&&(z<o.z0)!==(o.part===2))continue;S.push([z,q,a,p]);}
  S.sort((a,b)=>b[0]-a[0]);
  for(const[z,q,a,p]of S.slice(0,4096)){const r=pos(q,max(0,a-1)),u=a/q[1],k=q[11],al=q[10]*(k>.5?sstep(0,k>1.5?.08:.14,u)*Math.pow(1-u,1.15):sstep(1,.55,u)),w=pos(q,max(0,a-(k>1.5?q[14]:0)));D.set([p[0],p[1],p[2],q[9]+(k>1.5?0:q[14]*a),r[0],r[1],r[2],0,al*(o.a==null?1:o.a),k,q[12],u,p[0]-w[0],p[1]-w[1],p[2]-w[2],0],n*16);n++;}
  if(!n)return 0;gl.disable(gl.DEPTH_TEST);blendPre();this.prog.use({uVP:cam.vp,uPVP:pcam.vp,uScr:[W/2,H/2,cam.F*H/2,.62*H/720],uShut:o.shut||.5,uFo:DUSK.fo,uSdS:sprayDir(cam,o.sun),uEye:cam.pos,uSun:o.sun,uLa:o.amb,uLb:o.lit,uLs:o.shade});
  gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,D.subarray(0,n*16),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.bindVertexArray(null);gl.disable(gl.BLEND);return n;}
}
// ---- splash: a volume marched along the view rays. Every point behind the emitter belongs to the water that left it at one frame (its age follows
// from the distance) with one launch velocity (from the place and the age), so the lumps fly on ballistic paths and grow while they fly.
// The shutter smears along the birth frame: noise that is coarse in that direction is already motion blurred
// uAx: [heading x, z, speed, frame], uMo: [share of the flight speed the water takes along, drag of that, drag of the throw, gravity]; age from the distance by a table
const G_DAGE=`uniform vec4 uAx,uMo;uniform float uAgT[33],uQm;float dAge(float q){float k=sqrt(clamp(q/uQm,0.,1.))*31.99;int i=int(k);return mix(uAgT[i],uAgT[i+1],k-float(i));}
`;
const dAgeTab=(mo,V,qm)=>{const T=new Float32Array(33);for(let i=1;i<33;i++){const q=qm*(i/32)**2;let lo=0,hi=q/V+mo[0]/mo[1]+1;for(let k=0;k<40;k++){const a=(lo+hi)/2;V*(a-mo[0]*(1-exp(-mo[1]*a))/mo[1])<q?lo=a:hi=a;}T[i]=lo;}return T;};
const FS_DVOL=G_DAGE+`in vec2 uv;uniform mat4 uCamM;uniform vec3 uEye;uniform float uF,uAsp;uniform sampler3D uNoise;uniform vec4 uO,uB0,uB1,uNo,uZ,uTh,uTk;uniform float uE[11],uS[33],uHt[33],uMode,uCv;uniform vec3 uSun,uLa,uLb,uLs;out vec4 o;
// envelope of the splash at p (behind, right, up). m: where the water sits in its own frame: birth frame, direction or side, speed or height
float env(vec3 p,out vec3 m,out float a){a=dAge(max(p.x,0.));float k=clamp(a,0.,31.99);int i=int(k);float S=mix(uS[i],uS[i+1],k-float(i));m=vec3(0.);if(S<.01||a>uNo.w*1.5)return 0.;m.x=uAx.w-a;
 if(uMode<.5){float E=(1.-exp(-uMo.z*a))/uMo.z+uB1.w;vec2 u=vec2(p.y,p.z+.00545*uMo.w*a*a)/E;float U=length(u),ph=atan(u.y,u.x);if(ph<-1.6)ph+=6.2832;
  k=clamp((ph+.1745)/.34907,0.,9.999);i=int(k);float Uc=mix(uE[i],uE[i+1],k-float(i));if(U>Uc*2.4)return 0.;
  // jets: the front of the sheet runs ahead in fingers and falls back between them; surges: the whole splash rises and falls
  float F=textureLod(uNoise,vec3(m.x*.060,ph*uTk.x,uZ.w),0.).b-.5,G=textureLod(uNoise,vec3(m.x*.045+.3,ph*.15,uZ.w+.5),0.).b-.5;Uc*=max(.25,1.+uTh.z*(F*2.4+G*3.6));
  float x=U/Uc;m.yz=vec2(ph,U*8.);return S*smoothstep(1.05,.62,x)*mix(uTh.w,1.,smoothstep(.36,.78,x));}
 // mist that stays behind: [height at birth, growth, width, growth, drift to the side]
 float F=textureLod(uNoise,vec3(m.x*.050,.3,uZ.w),0.).b-.5,h=(uE[0]+uE[1]*pow(a,.8))*max(.25,1.+uTh.z*F*3.),w=uE[2]+uE[3]*a,l=(p.y-uE[4]*a)/w,z=p.z/h;m.yz=vec2(l,z);
 return S*exp(-l*l)*smoothstep(1.15,.15,z)*(1.-.4*smoothstep(.25,.0,z));}
float lump(vec3 m){vec3 q=m*uNo.xyz+uZ.w*1.7;vec4 n=textureLod(uNoise,q,0.),k=textureLod(uNoise,q.xzy*vec3(1.6,2.7,2.9)+.31+(n.b-.5)*.12,0.);return clamp((n.r*.34+n.b*.34+k.r*.18+k.b*.14-.36)/.32,0.,1.);}
// a soft torn body of white water: a ridge that starts at the emitter, drifts aside with age and sinks; round lumps are eaten out of it from its rim.
// uE: [aside at birth, reached soon, per frame, lean with the height, width, growth, height at birth, age of the crest, height per frame, inner and outer width], uHt: height of the crest by age
float torn(vec3 p,out float a,bool fine){a=dAge(max(p.x,0.));float k=clamp(a,0.,31.99);int i=int(k);k-=float(i);float S=mix(uS[i],uS[i+1],k),b=uAx.w-a;S*=smoothstep(-.02,uB1.w,p.x);if(S<.01||a>uNo.w*1.5||p.z<0.)return 0.;
 float pr=uE[6]+a/uE[7]*exp(1.-a/uE[7])*(1.-uE[6])+uE[8]*a,z=p.z/(mix(uHt[i],uHt[i+1],k)*max(.2,1.+uZ.z*(textureLod(uNoise,vec3(b*.06,.3,uZ.w),0.).b-.5))*pr+.001);if(z>1.15)return 0.;
 float y=p.y-uE[0]-uE[1]*(1.-exp(-a/1.5))-uE[2]*a-uE[3]*p.z,l=y/(uE[4]+uE[5]*a);l/=l<0.?uE[9]:uE[10];float e=S*exp(-l*l)*smoothstep(1.15,uTh.w,z)*smoothstep(-.1,.05,p.z);if(e<.03)return 0.;
 vec3 q=vec3(b*uNo.x,y*uNo.y/(1.+uTk.x*a)+b*.137,p.z*uNo.z/(.35+pr)+b*.071)+uZ.w*1.7;float n=textureLod(uNoise,q,0.).r*.62+.38*(fine?textureLod(uNoise,q*vec3(.7,1.1,1.1)+.31+(textureLod(uNoise,q*.5+.37,0.).b-.5)*.2,0.).g:.48);
 return clamp((e-mix(uTh.x,uTh.y,clamp(a/uNo.w,0.,1.))*(1.-clamp((n-.30)/.36,0.,1.)))*uTk.y,0.,1.)*smoothstep(uNo.w*1.5,uNo.w*.6,a)/(1.+a*a*uTk.z);}
float dens(vec3 p,out float a){if(uMode>1.5)return torn(p,a,true);vec3 m;float e=env(p,m,a);if(e<.03)return 0.;return clamp((e-mix(uTh.x,uTh.y,clamp(a/uNo.w,0.,1.))*(1.-lump(m)))*uTk.y,0.,1.)*smoothstep(uNo.w*1.5,uNo.w*.6,a)/(1.+a*a*uTk.z);}
void main(){vec2 s=uv*2.-1.;vec3 d=normalize(mat3(uCamM)*vec3(s.x*uAsp/uF,s.y/uF,-1.)),fw=-normalize(uCamM[2].xyz);vec2 h=uAx.xy,r=vec2(-h.y,h.x),e=uEye.xz-uO.xz;
 vec3 O=vec3(-dot(e,h),dot(e,r),uEye.y-uO.y)/uO.w,d1=vec3(-dot(d.xz,h),dot(d.xz,r),d.y)/uO.w,iv=1./(d1+1e-6*sign(d1)+1e-9),A=(vec3(uB0.x,uB0.z,0.)-O)*iv,B=(vec3(uB0.y,uB0.w,uB1.x)-O)*iv,lo=min(A,B),hi=max(A,B);
 float t0=max(max(lo.x,lo.y),max(lo.z,.30)),t1=min(hi.x,min(hi.y,hi.z)),zs=uZ.x/max(dot(d,fw),.1);if(uZ.y>.5)t1=min(t1,zs);else if(uZ.y<-.5)t0=max(t0,zs);if(t1<=t0){o=vec4(0.);return;}
 float n=uB1.y,dt=(t1-t0)/n,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),T=1.,sg=uB1.z/uO.w;vec3 C=vec3(0.),L1=vec3(-dot(uSun.xz,h),dot(uSun.xz,r),uSun.y);float c=max(dot(d,uSun),0.),pf=.25+1.2*pow(c,5.);
 for(float i=0.;i<n;i++){float t=t0+(i+j)*dt,a,a2;vec3 p=O+d1*t,m;p.y-=uCv*p.x*p.x;float v=dens(p,a);if(v<.004)continue;v*=smoothstep(.30,.95,t);
  // light comes from the low sun and from the sky above; the lumps throw soft shade on each other
  float li,l2,k=1.-exp(-v*sg*dt);if(uMode>1.5){li=exp(-torn(p+L1*uTh.z,a2,false)*uTk.w);l2=exp(-torn(p+vec3(0.,0.,uTh.z*1.3),a2,false)*uTk.w*.8);}
  else{float s1=dens(p+L1*.045,a2),s2=env(p+L1*.15,m,a2),up=dens(p+vec3(0.,0.,.06),a2);li=exp(-(s1*.07+s2*.045)*uB1.z*uTk.w);l2=exp(-up*.09*uB1.z*uTk.w);}
  vec3 col=mix(uLs,uLa,.55*li+.45*l2)+uLb*pf*li*(1.-.6*v);C+=T*k*col;T*=1.-k;if(T<.02)break;}
 o=vec4(C,1.-T);}`;
class DuskVol{
 // o: E: launch speed (m/frame) at -10,10,30..190 deg (0 right, 90 up) | mist: [height at birth, growth, width, growth, drift, rise]; mo: [share of the flight speed the water takes along, its drag, drag of the throw, gravity], box: [behind from, to, right from, to, up], n: steps, sig: density per metre, eps: size of the emitter in frames, no: [noise along the birth frame, across, contrast, life], th: [holes young, old, unevenness of the jets, fill inside the sheet], tk: [fingers, contrast, thinning with age, shade]
 // body: 1 makes the torn body: E as uE there, no: [noise along the birth frame, across, up, life], th: [holes young, old, reach of the shade, share of the height that is full], tk: [growth of the lumps, contrast, thinning, shade]; sg: how much the crest rises and falls; eps: metres behind the emitter until it is full; its height by age is c.hh
 constructor(o){this.o=o;this.p=DuskVol.p=DuskVol.p||new Prog('dvol',FS_DVOL);this.cp=DuskVol.cp=DuskVol.cp||new Prog('dvolc',`in vec2 uv;uniform sampler2D uC;out vec4 o;void main(){vec2 p=1./vec2(textureSize(uC,0));o=vec4(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++)o+=texture(uC,uv+p*vec2(i,j))*(i==0?2.:1.)*(j==0?2.:1.)*.0625;if(o.a<.002)discard;}`);}
 // c: {at:[x,y,z], k: size, hd:[hx,hz], V, s(age): strength, part: 1 behind the split, 2 in front of it, z0, cv: bend of the course (its half curvature, 1 / m)}
 draw(f,cam,U,c,rt){const o=c.o?{...this.o,...c.o}:this.o,S=[],Ht=[];let any=0;for(let i=0;i<33;i++){const v=c.s(i);S.push(v);Ht.push(c.hh?c.hh(i):1);if(i<o.no[3]*1.6)any=max(any,v);}if(any<.01)return;const k=c.k||1,h=c.hd,r=[-h[1],h[0]],b=o.box;
  // only the part of the picture that the box can cover
  let x0=1,x1=-1,y0=1,y1=-1,cut=false;for(let i=0;i<8;i++){const q=(i&1?b[1]:b[0])*k,l=(i&2?b[3]:b[2])*k,y=(i&4?b[4]:0)*k,X=[c.at[0]-h[0]*q+r[0]*l,c.at[1]+y,c.at[2]-h[1]*q+r[1]*l],m=cam.vp,w=m[3]*X[0]+m[7]*X[1]+m[11]*X[2]+m[15];if(w<.25){cut=true;continue;}const px=(m[0]*X[0]+m[4]*X[1]+m[8]*X[2]+m[12])/w,py=(m[1]*X[0]+m[5]*X[1]+m[9]*X[2]+m[13])/w;x0=min(x0,px);x1=max(x1,px);y0=min(y0,py);y1=max(y1,py);}
  if(cut){x0=min(x0,-1);x1=max(x1,1);y0=-1;}x0=clamp(x0,-1,1);x1=clamp(x1,-1,1);y0=clamp(y0,-1,1);y1=clamp(y1,-1,1);if(x1<=x0||y1<=y0)return;
  // marched on a smaller picture: the splash is soft
  const w2=floor(W*(H>900?.5:.75)),h2=floor(H*(H>900?.5:.75)),sc=(w,h)=>gl.scissor(floor((x0*.5+.5)*w)-2,floor((y0*.5+.5)*h)-2,Math.ceil((x1-x0)*.5*w)+5,Math.ceil((y1-y0)*.5*h)+5);const T=DUSK.vrt||(DUSK.vrt=new RT(w2,h2));if(T.w!==w2||T.h!==h2)T.alloc(w2,h2);   // three quarters of the picture is no size that resizeAll follows
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);T.bind([0,0,0,0]);gl.enable(gl.SCISSOR_TEST);sc(w2,h2);const qm=b[1]*1.02;if(!this.at||this.at.V!==c.V){this.at=dAgeTab(o.mo,c.V,qm);this.at.V=c.V;}
  fsq(this.p,{...U,uNoise:NOISE3,uO:[...c.at,k],uAx:[h[0],h[1],c.V,f%4096],uMo:o.mo,uAgT:this.at,uQm:qm,uB0:[b[0],b[1],b[2],b[3]],uB1:[b[4],o.n||56,o.sig,o.eps||.35],uTk:o.tk,uE:new Float32Array([...o.E,...Array(11).fill(0)].slice(0,11)),uS:new Float32Array(S),uHt:new Float32Array(Ht),uNo:o.no,uTh:o.th,uZ:[c.z0||0,c.part===2?1:c.part===1?-1:0,o.sg||0,o.seed||.1],uMode:o.body?2:o.mist?1:0,uCv:(c.cv||0)*k,uSun:c.sun,uLa:c.amb,uLb:c.lit,uLs:c.shade});rt.bind();sc(W,H);blendPre();fsq(this.cp,{uC:T.tex[0]});gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);}
}
const DUSK={
 init(){if(this.brd)return;this.dsky=new Prog('dskyD',FS_DSKY);this.brd=new Prog('board',FS_BOARD,VS_BOARD);this.fo=seaFoam();this.sky=skyPic('dusk_sky.webp');this.tx=assetTex('dusk_rocks.webp');const e=gl.getExtension('EXT_texture_filter_anisotropic');gl.bindTexture(gl.TEXTURE_2D,this.tx);if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);},
 // sky for a shot whose azimuth a sits at a*k+o in the picture, and the reflections it makes
 skyFor(name,k,o,e0,e1,gl4){const s={uSk:this.sky,uSkB:[(-64-o)/k,(84-o)/k,e0,e1]};s.env=seaEnv(name,G_DUSKENV,{...s,uAJ:[k,o],uGl:gl4});return s;},
 // sheet with the picture of a rock, D metres in front of the camera of its frame; bulges by dz of its half width and leans back.
 // o.ext: [width, height of the slope at the left edge, its fall] in parts of the sheet: there the slope runs on to the left, as its mirror image pressed down towards the water
 board(name,cam,D,o={}){const r=DUSKROCK[name],[x0,x1,y0,y1]=r.box,nx=o.nx||36,ny=o.ny||24,ne=o.ext?8:0,nc=nx+1+ne,v=[],ix=[],R=r.rows,pm=D/(cam.F*360);
  const cd=M.dir(cam.w,[((R[13][1]+R[13][2])/2/640-1)*ASP/cam.F,0,-1]),cl=Math.hypot(cd[0],cd[2]),C=[cam.pos[0]+cd[0]/cl*D,cam.pos[2]+cd[2]/cl*D];
  for(let j=0;j<=ny;j++)for(let i=-ne;i<=nx;i++){const e=i<0?-i/ne*o.ext[0]:i/nx,x=i<0?x0-e*(x1-x0):mix(x0,x1,e),yy=mix(y0,y1,j/ny),y=i<0?r.base-(r.base-yy)*(o.ext[1]-o.ext[2]*e)/(o.ext[1]+.98*e):yy;let k=0;while(k<R.length-2&&R[k+1][0]<y)k++;const a=R[k],b=R[k+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),l=mix(a[1],b[1],t),q=mix(a[2],b[2],t),m=(l+q)/2,h=max(2,(q-l)/2),u=(x-m)/h;
   const d=M.dir(cam.w,[(x/640-1)*ASP/cam.F,(1-y/360)/cam.F,-1]),z=D-(o.dz||0)*h*pm*(sqrt(max(0,1-u*u))-.5)+(o.lean||0)*(r.base-y)*pm,s=z/Math.hypot(d[0],d[2]);v.push(cam.pos[0]+d[0]*s-C[0],cam.pos[1]+d[1]*s,cam.pos[2]+d[2]*s-C[1],mix(r.at[0],r.at[2],e),mix(r.at[1],r.at[3],j/ny));}
  for(let j=0;j<ny;j++)for(let i=0;i<nc-1;i++){const a=j*nc+i,b=a+1,c=a+nc,d=c+1;ix.push(a,c,b,b,c,d);}const g=new Mesh(v,[3,2],ix);g.o=o;g.C=C;g.D=D;g.az=Math.atan2(cd[0],-cd[2])*180/PI;return g;},
 // place at frame f. o.tk: rows [frame, bearing against its own frame (deg), size against its own frame] for rocks that drift on the screen in the clip as no solid rock would
 place(b,f,cam){if(!b.o.tk)return[...b.C,1,0];const[a,k]=spline(b.o.tk,f),q=rad(b.az+a),e=rad(a)*(b.o.turn==null?1:b.o.turn);return[cam.pos[0]+sin(q)*b.D/k,cam.pos[2]-cos(q)*b.D/k,cos(e),sin(e)];},
 // rocks from far to near, into the picture or (mirrored) into the reflections
 boards(S,f,cam,pc,U,mirror){const sun=S.sunG,glow=S.glow;gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  for(const b of JOURNEY||JX?[]:S.rock/* the one flight: nothing but water under the storm */)if(!mirror||!b.o.nomir){this.brd.use({...U,uB:this.place(b,f,cam),uPB:this.place(b,f-1,pc),uTx:this.tx,uSn:sun,uGw:b.o.gw||glow,uFgC:b.o.fg||[0,0,0,0],uFt:b.o.ft||[0,0,0,0],uTi:b.o.ti||[1,1,1]});b.draw();}gl.disable(gl.BLEND);},
 // no texture of the last frame may stay bound while it becomes a target again
 clean(){for(let i=0;i<16;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,null);}gl.activeTexture(gl.TEXTURE0);},
 path(cam,v,f0,f1,x=0,z=0){const P=[];for(let f=f0;f<=f1;f++){P.push([x,z]);const q=v(f),y=rad(q[1]);x+=sin(y)*q[0];z-=cos(y)*q[0];}return f=>{const u=clamp(f-f0,0,P.length-1.001),i=floor(u),t=u-i;return[mix(P[i][0],P[i+1][0],t),mix(P[i][1],P[i+1][1],t)];};},
 // the rider upside down below the water line, for the reflection next to her
 mirror(items,cam,pc,L,t){const w=W*5/8|0,h=H*5/8|0;if(!this.mr)this.mr=new RT(w,h,1,{mips:true,depth:true});this.mr.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.frontFace(gl.CW);drawObjects(items,{...cam,vp:mirrorVP(cam)},{...pc,vp:mirrorVP(pc)},L,t);gl.frontFace(gl.CCW);gl.bindTexture(gl.TEXTURE_2D,this.mr.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);return this.mr.tex[0];},
 // sky, rocks, their mirror image; leaves the env target bound for the water
 back(S,f,cam,pc,U){const P=POST;P.env.bind([0,0,0,1]);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(this.dsky,{uZen:JX?1:0,...U,...S.sk});gl.depthFunc(gl.LESS);this.boards(S,f,cam,pc,U);
  if(!S.mir)S.mir=new RT(W>>1,H>>1,1,{mips:true,depth:true});S.mir.bind([0,0,0,0]);const mv=mirrorVP(cam);this.boards(S,f,cam,pc,{...U,uVP:mv,uPVP:mv},true);gl.bindTexture(gl.TEXTURE_2D,S.mir.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);P.env.bind();gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);},
 // the ground under her course, from 26 frames ahead to 6 behind, as uniform uWay
 wayOf(pos,f){const o=new Float32Array(DTN*4);for(let i=0;i<DTN;i++)o.set(pos(f+26-2*i),i*4);return o;},
 // course of an emitter over the water from f0 to f1. at(f): where it touches the water. line(f, w): its places 0, 2, 4 .. frames ago with the two values w(frame) as uniform for the shader,
 // dir(f): [x, z, heading x, z, bend] of what it has left behind
 course(at,f0,f1,s=2){const K=[];for(let f=f0;f<=f1;f++)K.push([f,...at(f)]);const C=calmKeys(K,s,2),p=f=>spline(C,f);return{p,line(f,w=()=>[0,0]){const o=new Float32Array(DTN*4);for(let i=0;i<DTN;i++)o.set([...p(f-2*i),...w(f-2*i)],i*4);return o;},
  dir(f){const a=p(f),b=p(f-3),c=p(f-10),l=Math.hypot(a[0]-b[0],a[1]-b[1])||1,h=[(a[0]-b[0])/l,(a[1]-b[1])/l],q=-((c[0]-a[0])*h[0]+(c[1]-a[1])*h[1]),r=-(c[0]-a[0])*h[1]+(c[1]-a[1])*h[0];
   // the chord over three frames is turned by the bend itself: straight part and bend from both points
   const q1=l,k=r/max(q*q-q*q1,.01),t=-k*q1,n=Math.hypot(1,t);return[a[0],a[1],(h[0]+h[1]*t)/n,(h[1]-h[0]*t)/n,k];}};},
 // look of the water that both shots share
 sea:{uCalm:[0,0,1,0],uHs:.13,uNr:[1.2,4.5,.35,.40],uStk:[.8,2,7,1],uNe:[.48,.72,1],uDeep:D(5,12,66),uDeepB:D(15,30,104),uScat:D(20,48,124),uReC:[1.05,1.12,1.42],uRg:[1.0,1.0],uGlint:[.22,.17,.16,.004],uFoL:[...D(226,216,240),.90],uFoS:D(116,136,204),uTro:D(24,46,118),uCon:[.84,1.12],uFr:.005,uLk:[9,1.2,.6,.5],uFp:.75,uSl:[.75,1,1],uHz:[...D(112,122,186),.0016]}
};
SCENES.M={
 V:.55,H0:.80,
 init(){DUSK.init();const S=this,B=(n,f,D,o)=>DUSK.board(n,S.camAt(f),D,o);this.sunD=skyDir(25.6,10);this.sunG=skyDir(25.2,8);this.glow=[.30,.155,.060,5.5];
  this.sea=new Prog('duskSeaM',FS_DUSKSEA.replace('//<wake>',()=>G_WAKEM),VS_SEAG);this.sk=DUSK.skyFor('envDM',.9117,23.7,-2.56,61.9,[1.6,.35,.8,.9]);
  this.wave=new Sea({wind:4.6,fetch:1.3e4,dir:1.95,L:[61,11.9,2.3],chop:[1,1.05,.95],spread:1.6,far:60,seed:21});
  this.pos=DUSK.path(0,f=>[S.V,spline(TRACKS.cam.M,f)[2]],3030,3260);this.way=f=>DUSK.wayOf(S.pos,f);
  this.rock=[B('islet',3216,84,{dz:.4}),B('head',3075,120,{lean:.7,nomir:true}),B('needle',3092,69,{dz:.75,lean:.10,fg:[...D(150,128,166),.0032]}),B('tower',3172,43.5,{dz:.85,lean:.06,fg:[...D(140,116,156),.0020]})];
  // strength of the hand in the water, read off the clip
  this.WS=[[3060,0],[3072.5,0],[3074.5,.8],[3077,1],[3094,1],[3097,.45],[3100,.04],[3106,0],[3114,0],[3116.5,.75],[3124,.7],[3127,.18],[3130,.12],[3132.5,.8],[3135,1],[3157.5,1],[3160,.5],[3162,.03],[3174.5,0],[3176.5,.8],[3179,1],[3185,1],[3189,.45],[3193,.03],[3199,.03],[3202,.7],[3205,1],[3236,1]];
  // where her hand touches the water: on the ray through it, but calmly, because the hand rises and dips while the water stays level (when she lifts it high, the place stays 7 m ahead at most)
  const hl=[];for(let f=3030;f<=3236;f++){const c=this.camAt(f),p=this.hand(f,c),y=rad(spline(TRACKS.cam.M,f)[2]),dx=p[0]-c.pos[0],dz=p[1]-c.pos[2],a=dx*sin(y)-dz*cos(y),k=1/Math.pow(1+(a/7)**4,.25);hl.push([f,Math.log(a*k),(dx*cos(y)+dz*sin(y))*k]);}const hc=calmKeys(hl,6,3),at=f=>{const c=this.pos(f),y=rad(spline(TRACKS.cam.M,f)[2]),q=spline(hc,f),a=Math.exp(q[0]);return[c[0]+sin(y)*a+cos(y)*q[1],c[1]-cos(y)*a+sin(y)*q[1]];};
  this.kap=f=>max(.8,Math.exp(spline(hc,f)[0])/2.9);this.cH=DUSK.course(at,3032,3236);this.wH=f=>[f<3060?0:spline(S.WS,f)[0]*TOUCH2.wet(f),S.kap(f)];
  const ws=f=>spline(S.WS,f)[0],dir=f=>{const y=rad(spline(TRACKS.cam.M,f)[2]);return[sin(y),-cos(y)];},V=this.V,kp=f=>this.kap(f);
  // the splash: a torn ridge of white water along the right bank of the trough, highest just behind the hand
  this.vol=new DuskVol({body:1,E:[.04,.13,.03,.12,.07,.045,.15,1.6,.035,.6,1.7],mo:[.70,.10,.10,1],box:[-.05,2.2,-.30,1.5,1.05],n:64,eps:.02,sig:11,sg:2,no:[.19,2.4,.9,6],th:[1.2,2.05,.06,.25],tk:[.22,2.7,.06,2.6],seed:.13});
  // height of its crest by the frame at which the water left the hand, read off the clip
  this.HT=[[3060,.5],[3074,.5],[3076,.68],[3079,.52],[3083,.55],[3090,.70],[3094,.74],[3097,.4],[3116,.32],[3121,.2],[3132,.2],[3136,.55],[3140,.85],[3144,.30],[3147,.45],[3150,.65],[3153,.25],[3156,.60],[3158,.85],[3161,.2],[3176,.3],[3179,.4],[3182,.65],[3186,.4],[3190,.4],[3200,.45],[3203,.90],[3205,.92],[3208,.75],[3212,.36],[3217,.64],[3222,.54],[3236,.5]];
  // soft mist that drifts off to the right of it, now thick, now gone
  this.mst=new DuskVol({mist:1,E:[.11,.035,.12,.085,.110],mo:[.70,.10,.10,1],box:[-.05,2.4,-.35,1.7,1.15],n:36,sig:3.5,no:[.06,.55,.60,7],th:[.60,1.20,.20,.1],tk:[.5,1.6,.02,1.1],seed:.57});
  // how much of it there is, read off the clip
  this.PU=[[3060,1],[3076,1.1],[3094,1.1],[3100,.7],[3112,.1],[3130,.1],[3136,.6],[3144,.55],[3150,.18],[3160,.45],[3174,1.2],[3179,1.2],[3183,.5],[3188,1.3],[3194,.7],[3198,.8],[3203,1.8],[3210,1.2],[3216,1.4],[3236,1.5]];this.puls=f=>spline(this.PU,f)[0];
  // drops: share of the flight speed, angle and speed of the throw
  const jet=(fa,fb,pa,pb,ua,ub,pw=1.5)=>(R,f)=>{const h=dir(f),k=mix(fa,fb,R())*V*kp(f),p=rad(mix(pa,pb,R())),u=mix(ua,ub,Math.pow(R(),pw))*kp(f),l=cos(p)*u;return[h[0]*k-h[1]*l,sin(p)*u,h[1]*k+h[0]*l];};
  const off=(a,b)=>(f,R)=>{const p=at(f),h=dir(f),l=mix(a,b,R())*kp(f);return[p[0]-h[1]*l,.02*kp(f)*R(),p[1]+h[0]*l];},em=[],E=o=>em.push({f0:3060,f1:3232,s:ws,at:off(-.03,.05),...o});
  E({n:34,v:jet(.60,.95,40,125,.05,.20),life:7,drag:.10,cl:5,cw:.5,size:R=>.0012+.0034*Math.pow(R(),4),a:.6});E({n:9,v:jet(.75,.95,95,170,.04,.11),life:7,drag:.08,cl:4,cw:.4,size:R=>.0014+.0034*Math.pow(R(),4),a:.55});
  E({n:9,s:f=>max(.12,ws(f)*.5),v:jet(.80,1.0,60,120,.0,.05),life:9,drag:.03,size:R=>.0014+.0022*R(),a:.7});             // single drops falling off the fingers
  this.spray=new DuskSpray(em,17);},
 // the one flight: ships far out on the evening sea, hazed to shapes on the horizon. [bearing from the way she heads at picture 3150 (degrees), distance, kind, heading, size]
 SEASHIPS:[[-34,2100,'white',60,1.2],[-22,2700,'box',100,1.4],[-16,1500,'box',80,1.3],[-7,2400,'classic',-95,1.5]],
 farShips(f,cam,pc,t){SHIPS.init();if(!this.fleet){const c=this.camAt(3150),y=rad(spline(TRACKS.cam.M,3150)[2]);this.fleet=this.SEASHIPS.map(([b,d,k,h,z])=>({k,z,p:[c.pos[0]+sin(y+rad(b))*d,c.pos[2]-cos(y+rad(b))*d],d:[sin(y+rad(h)),-cos(y+rad(h))]}));}
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);SHIPS.p.use({...camU(cam,pc,t),uFogC:D(150,150,196),uFogL:D(104,120,172),uFogD:.00042,uSun:this.sunD,uNames:SHIPS.names,uGirl:[0,-1000,0]});
  for(const o of this.fleet){const K=SHIPS.K[o.k],[x,z]=o.p,[a,b]=o.d,m=o.z;SHIPS.p.set('uM',new Float32Array([a*m,0,b*m,0, 0,m,0,0, -b*m,0,a*m,0, x,0,z,1]));SHIPS.p.set('uShift',[0,0,0]);SHIPS.p.set('uTopH',K.S.H);SHIPS.p.set('uKind',o.k==='white'?0:o.k==='box'?2:1);K.m.draw();}},
 camAt(f){const[v,r,y]=spline(TRACKS.cam.M,f),F=focal('M'),p=this.pos(f);return mkCam(camRot(F,v,r,rad(y)),[p[0],this.H0,p[1]],F);},
 // where the ray through the hand meets the water
 hand(f,c){const[u,v]=spline(TRACKS.hand.M,f),d=M.dir(c.w,[(2*u-1)*ASP/c.F,(1-2*v)/c.F,-1]),s=-c.pos[1]/min(d[1],-.05);return[c.pos[0]+d[0]*s,c.pos[2]+d[2]*s];},
 frame(f,t){const P=POST,cam=this.camAt(f),pc=this.camAt(f-1),U=camU(cam,pc,t),sk=this.sk,D3=DUSK;
  const it=riderItem(f,cam,pc,t,{uDressT:[.62,.66,.95],uMod:[.75,1,.35,0],uPackT:[1.0,.82,.74],uBowP:.7,uStrawT:[1.0,.78,.58],uHairD:.6});
  D3.clean();this.wave.update(t*.55);D3.clean();D3.back(this,f,cam,pc,U);
  const h=this.cH.dir(f),y=rad(spline(TRACKS.cam.M,f)[2]),kp=this.kap(f),sa=a=>spline(this.WS,clamp(f-a,3060,3236))[0]*TOUCH2.wet(f-a)*(typeof QOV!=='undefined'&&QOV&&f>3226?1-sstep(3227,3243,f):1); /* the joined film's last pictures: her hand leaves the water and the splash dies */ let chn=0;for(let i=-8;i<=8;i++)chn+=sa(i)/17;
  // while the big rock stands before the sun its light lies on the water as a golden column
  const bg=sstep(3194,3200,f),tw=mix(1,1.45,bg),gd=(JX||JOURNEY)?0:sstep(3137,3146,f)*(1-sstep(3164,3174,f));
  const az=seaView(cam);az[2]=min(1.566,az[2]+.25);this.sea.use({uJy:JX?STORMSEA.over():0,...U,...this.wave.uni(),...D3.sea,...(JX?{uCalm:[cam.pos[0],cam.pos[2],.35,1.8]}:{})/* no crest reaches the lens */,uGlint:[mix(.90,2.3,gd),mix(.65,.84,gd),mix(.60,.11,gd),mix(.007,.010,gd)],uStk:[.8,2,7,1-.8*gd],uSeaA:[1.5,1.5,.70],uReC:[1.18,1.64,1.70],uAz:az,uMir:this.mir.tex[0],uMirD:40,uSkyR:sk.env,uMirL:Math.log2(512/(H/4*cam.F)),uFo:D3.fo,uSunD:this.sunD,uDm:[cos(y),sin(y),1.9,2.5],uDk:[.25,.95*(1-.55*chn),.74,this.V*(f+26)],uLat:this.V,uWay:this.way(f),uMirR:D3.fo,uMrK:[0,1],
   uHnd:this.cH.line(typeof QOV!=='undefined'&&QOV?min(f,3226):f,this.wH),uAx:[sin(y),-cos(y),this.V,f%4096],uMo:this.vol.o.mo,uAgT:this.agM||(this.agM=dAgeTab(this.vol.o.mo,this.V,8)),uQm:8,uTw:tw,...(this.dW||{})});seaGrid().draw();
  const L={uPano:sk.uSk,uPanoR:[rad(88),rad(-2),rad(54)],uSun:V.norm(skyDir(27,14)),uSunC:[4.6,3.2,2.3],uSky:[.34,.44,.86],uHor:[.44,.38,.62],uGnd:[.09,.10,.30],uL2:V.norm([-.5,.5,.6]),uL2C:[.42,.44,.72],uEnvI:.4};
  L.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,L);P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);drawObjects([it],cam,pc,L,t);TOUCH2.dolphin(f,cam,pc,L);
  const sp={sun:this.sunD,amb:D(234,226,246),lit:[.42,.34,.30],shade:D(128,142,200),shut:.2,...(this.dP||{})};FRONT.spray(sp);
  const zc=(h[0]-cam.pos[0])*-cam.w[8]+cam.pos[1]*cam.w[9]+(h[1]-cam.pos[2])*-cam.w[10]-.22*kp,vc={...sp,at:[h[0],0,h[1]],k:kp,hd:[h[2],h[3]],cv:h[4],V:this.V/kp,s:sa,z0:zc,hh:a=>spline(this.HT,clamp(f-a,3060,3236))[0],...(this.dV||{})},spl=(part,r)=>{if(this.dS)return;this.mst.draw(f,cam,U,{...vc,part,s:a=>sa(a)*this.puls(f-a)},r);this.vol.draw(f,cam,U,{...vc,part,o:{E:this.vol.o.E.map((v,i)=>i<3||i===5?v*tw:v),tk:[.22,2.7,mix(.06,.02,bg),2.6],no:[.19,2.4,.9,mix(6,8,bg)]}},r);r.bind();TOUCH2.drops(this.spray).draw(f,cam,pc,{...sp,part,z0:zc});TOUCH2.dolphinSpray(f,cam,pc,part,sp);};
  return{rt:composite(P.env,P.fg,{dot:1,k:this.dK!=null?this.dK:mix(.30,.42,chn),seed:floor(f),n:32,fuzz:2.4,over:r=>spl(1,r),post:r=>spl(2,r)}),grade:{bloom:.06,th:.95,vig:.40,con:.06,sat:1.0}};}
};
// wake of the hand in shot M: a dark trough between torn edges, foam carpets that are drawn out into rays beside it
const G_WAKEM=G_DAGE+`uniform vec4 uHnd[${DTN}];uniform float uTw;TRAIL(handAt,uHnd)
Wk wake(vec2 p,vec2 x,float t){Wk w=Wk(0.,0.,0.,0.,0.,vec2(0.));if(t>16.)return w;vec2 wm;vec4 r=handAt(p,wm);vec2 rt=vec2(-r.w,r.z);float q=r.x*uAx.z,l=r.y/max(wm.y,.5);
 // f0: frame at which this strip of water passed the hand
 float f0=uAx.w-max(q,0.)/uAx.z,al=(uAx.w-q/uAx.z)*uAx.z;
 // how deep the hand was in the water when it passed this strip: the water itself stays where it is, so the foam ends where the splash began
 float on=wm.x*smoothstep(-.06,.03,q);
 if(q>-.3&&q<8.&&abs(l)<3.){float a=dAge(max(q,0.));if(on>.004){
  float E=(1.-exp(-uMo.z*a))/uMo.z+.42,n1=texture(uFo,vec2(f0*.045,.37)).a-.45,n2=texture(uFo,vec2(f0*.045,.71)).a-.45,j=texture(uFo,vec2(f0*.11,l*.23)).a-.45;
  float wr=(.040*E*(1.+1.3*n1)+.030)*uTw,wl=.017*E*(1.+1.3*n2)+.015,e=l>0.?l/wr:-l/wl;e+=j*.9;
  float g=l>0.?(l-wr)/(.14+.26*max(q,0.)):(-l-wl)/(.08+.30*max(q,0.));
  vec4 A=texture(uFo,vec2(f0*.075,l*.11+.2)),B=texture(uFo,vec2(f0*.17,l*.31+.6)),C=texture(uFo,vec2(f0*.028+.3,l*.95));
  float ed=exp(-pow((e-1.10)/(l>0.?.34:.22),2.))*mix(.12,1.,smoothstep(.40,.56,texture(uFo,vec2(f0*.095+(l>0.?.3:.8),.23)).a)),car=smoothstep(-.02,.12,g)*smoothstep(1.,.2,g)*mix(.12,1.,smoothstep(.43,.58,texture(uFo,vec2(f0*.060+.15,l*.035+.4)).a));
  w.f=on*(ed*(l>0.?1.:.72)*(.18+.95*smoothstep(.34,.58,B.a*.6+A.a*.4))+car*.55*smoothstep(.46,.64,A.a*.55+B.a*.45)*(l>0.?1.:.45));w.u=on*clamp(e,-1.,1.)*sign(l);w.m=on*(car*(.06+.55*smoothstep(.42,.62,A.a))*(l>0.?1.:.6)+.5*exp(-pow((e-.86)/.20,2.))*smoothstep(.40,.60,C.a)*(l>0.?1.:.5));
  w.t=on*smoothstep(1.12,.80,e)*smoothstep(-.04,.05,q);w.k=on*smoothstep(1.3,.7,e)*.7;w.s=rt*on*(sign(l)*(-.45*exp(-pow((e-.7)/.3,2.))+.40*exp(-pow((e-1.5)/.4,2.)))+(C.a-.45)*1.1*w.t+(B.a-.45)*.8*car);}}
 // churned water further out: broken pale streaks with dark water between them
 if(on>.004){float r1=texture(uFo,vec2(al*.11,l*.11+.1)).a,r2=texture(uFo,vec2(al*.26+.4,l*.34)).a,n=on*smoothstep(7.,2.,t)*smoothstep(.12,.45,abs(l))*smoothstep(1.9,.7,abs(l+.1))*mix(.08,1.,smoothstep(.45,.60,texture(uFo,vec2(al*.09+.2,l*.022+.7)).a));
  w.m+=n*smoothstep(.50,.62,r1*.6+r2*.4)*.55;w.f+=n*smoothstep(.55,.68,r1*.5+r2*.5)*.45;}
 return w;}
`;
