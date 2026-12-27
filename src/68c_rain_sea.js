// ---------- the sea round a change of world: one piece of water with rocks, buoys, kelp and gulls that belongs to neither world and is seen from both ----------
// Same axes as 68b_veil_rain.js: z along her way (0 where the worlds change, 2.3 a picture), y up from the eye at the change, the water at -L.sea. The water of this piece begins at L.water[0] and ends at L.water[1]:
// it lies there from afar, she flies over its edge on to it and over the other edge off it again. So the change itself is never seen: both pictures show this same water at that moment.
const G_RSEA=`precision highp sampler3D;uniform sampler3D uNoi;uniform vec3 uPos,uLo,uHi,uDeep,uTeal,uGlow;uniform float uSea,uT,uGl,uGx;
float nz(vec2 p){return textureLod(uNoi,vec3(p,.31),0.).r;}
vec3 skyc(vec3 r){vec3 c=mix(uLo*1.05,uHi,smoothstep(-.02,.50,r.y));c*=.90+.28*smoothstep(.35,.68,nz(r.xz/(.25+abs(r.y))*.05+uT*.0006));float gx=r.x-uGx;return mix(c,uGlow,uGl*exp(-gx*gx*4.-r.y*r.y*26.));}
`;
const FS_RSEA=G_RSEA+`in vec2 uv;layout(location=0)out vec4 o;uniform mat4 uFl;uniform float uF,uAsp,uScn,uSd,uFoam,uSm;uniform vec4 uWt,uRk[14];uniform int uRn;uniform sampler2D uWv,uDt,uDep,uHer;
const mat2 Q=mat2(.8,.6,-.6,.8);
// height and slope: a long swell, the sea of the wind, chop, ripples; x,y slope, z height, w what is lost to the distance
vec4 sea(vec2 p,vec2 dx,vec2 dy){vec2 q=p*.72+uSd*37.;dx*=.72;dy*=.72;vec4 s=textureGrad(uWv,q*.0046+uT*vec2(.0040,.0022),dx*.0046,dy*.0046),a=textureGrad(uWv,Q*q*.0125+uT*vec2(-.009,.006),Q*dx*.0125,Q*dy*.0125),b=textureGrad(uWv,(Q*Q*q).yx*.043+uT*vec2(.024,.017),(Q*Q*dx).yx*.043,(Q*Q*dy).yx*.043),c=textureGrad(uWv,q.yx*.151+uT*vec2(-.05,.06),dx.yx*.151,dy.yx*.151);
 return vec4(s.xy*.085+(a.xy*Q)*.105+((b.yx*Q)*Q)*.085+c.yx*.060,s.z*.46+a.z*.34+b.z*.15,clamp((c.w-dot(c.xy,c.xy))*.006+(b.w-dot(b.xy,b.xy))*.007,0.,.2));}
// what the rocks do to the water: ring of surf, lee, dark reflection; once for a point of the picture
float ring=0.,lee=0.,dk=0.;void rocks(vec2 P,vec3 rd,vec4 w){vec3 r=reflect(rd,normalize(vec3(-w.x,1.,-w.y)));r.y=abs(r.y)+.03;
 // the rocks stand in the water upside down, broken by the waves
 float n9=nz(P*.09)-.5;for(int i=0;i<uRn;i++){vec4 k=uRk[i];vec2 e=k.xy-P;float l=length(e),b=max(0.,dot(e,normalize(r.xz))),s=abs(dot(e,normalize(vec2(-r.z,r.x)))+n9*k.z*.7+w.x*k.z*1.4),y=b*r.y/max(length(r.xz),.05);dk=max(dk,smoothstep(k.z*1.05,k.z*.45,s)*smoothstep(k.w,k.w*.7,y)*step(.1,b)*step(dot(r.xz,e),l*l));if(l>k.z*2.6+9.)continue;float a=nz(P*.021+float(i)*.3)-.5,ed=l-k.z*(1.04+.35*a);ring=max(ring,smoothstep(7.+9.*a,0.,ed)*smoothstep(-3.,-.5,ed));lee=max(lee,smoothstep(k.z*2.6,k.z*.9,l+9.*a));}
}
// height alone, of the two long waves: enough for the relief
float seaH(vec2 p,vec2 dx,vec2 dy){vec2 q=p*.72+uSd*37.;dx*=.72;dy*=.72;return textureGrad(uWv,q*.0046+uT*vec2(.0040,.0022),dx*.0046,dy*.0046).z*.46+textureGrad(uWv,Q*q*.0125+uT*vec2(-.009,.006),Q*dx*.0125,Q*dy*.0125).z*.34;}
vec3 shade(vec2 P,vec3 rd,float t,vec4 w,vec2 dx,vec2 dy){vec3 n=normalize(vec3(-w.x,1.,-w.y)),v=-rd;float nv=max(.03,dot(n,v)),F=.025+.95*pow(1.-nv,5.)/(1.+9.*sqrt(w.w)+.6);vec3 r=reflect(rd,n);r.y=abs(r.y)+.03;r=normalize(r);vec3 sk=skyc(r);
 sk=mix(sk,uHi*.42,dk);
 float c0,h=w.z,cr=smoothstep(.10,.95,h),big=nz(P*.0033),mid=nz(P*.011+.4);vec3 body=mix(uDeep,uTeal,clamp(.30+.8*(big-.5)+.55*cr+.35*lee,0.,1.));body*=1.+mix(2.1,.8,smoothstep(34.,13.,t))*dot(w.xy,-normalize(rd.xz+1e-4));
 {float k=smoothstep(130.,20.,t);vec2 q2=P*.72;c0=k*(textureGrad(uDt,q2.yx*1.15,dx.yx*.83,dy.yx*.83).r-.5)+k*.7*(textureGrad(uDt,Q*q2*2.7,Q*dx*1.94,Q*dy*1.94).r-.5);}
 vec3 c=mix(body,sk,clamp(F+c0*.75,0.,1.))*(1.+c0*.8);c+=uTeal*.55*smoothstep(.45,1.25,h)*max(0.,.4+dot(w.xy,-normalize(rd.xz)))*(1.-F);
 // currents: smooth lanes and rough ones
 float lane=smoothstep(.44,.56,nz(vec2(P.x*.0052+P.y*.0013,P.y*.0016)+.2));c*=mix(1.09,.93,lane);
 // light on the water below the glowing horizon
 {float gx=rd.x-uGx;float gl=uGl*exp(-gx*gx*14.)*smoothstep(.10,.34,-dot(w.xy,normalize(rd.xz)+vec2(.35,.0))+.12*nz(P*.13))*smoothstep(8.,40.,t);c=mix(c,uGlow*1.15,gl*.75);}
 // foam: caps on the highest crests, lace that is left behind them, long threads combed by the wind, surf round the rocks
 vec2 q=P*.72;float d0=textureGrad(uDt,Q*q*.050,Q*dx*.036,Q*dy*.036).r,d1=textureGrad(uDt,q.yx*.142+.3,dx.yx*.102,dy.yx*.102).r,d2=textureGrad(uDt,q*.41,dx*.295,dy*.295).r,lace=d0*.5+d1*.32+d2*.18;
 vec2 u=vec2(dot(q,vec2(.82,.57)),dot(q,vec2(-.57,.82)))+2.*w.xy;float th=textureGrad(uDt,u*vec2(.010,.085),dx*vec2(.007,.06),dy*vec2(.007,.06)).r;
 float cap=smoothstep(.62,1.15,h+.55*(mid-.5)+.30*(d0-.5)),f=cap*smoothstep(.30,.62,lace)*.95;f=max(f,smoothstep(.12,.7,h+.6*(mid-.45))*smoothstep(.47,.66,lace)*.72);f=max(f,smoothstep(.56,.80,th)*smoothstep(.36,.62,d1*.6+d2*.4)*.62*(.4+.6*lane));
 f=max(f,ring*smoothstep(.70-.62*ring,.98-.5*ring,lace+.18)*.95);f*=uFoam;{float nr=smoothstep(36.,14.,t);f=mix(f,f*.45+.50*smoothstep(.42,.72,d1*.30+d2*.70)*smoothstep(.44,.72,th*.62+d0*.20+.24*h+.10*mid),nr);}
 vec3 fc=mix(uLo*.80+.10,min(uLo*1.16+.12,vec3(.97)),smoothstep(.35,.8,lace))*(.82+.35*clamp(dot(n,normalize(vec3(-.4,.8,-.3))),0.,1.));c=mix(c,mix(body*1.5+.05,fc,.35),clamp(f*1.7,0.,1.)*.30);f*=mix(1.,smoothstep(.30,.62,d2*.6+d1*.4)*1.25,smoothstep(40.,8.,t));{vec2 g=floor(P*5.);float z=fract(sin(dot(g,vec2(12.99,78.23)))*43758.5);f=max(f,step(.985,z)*smoothstep(.45,.1,length(fract(P*5.)-.5))*smoothstep(26.,9.,t)*smoothstep(.2,.8,h)*.8);}return mix(c,fc,clamp(f,0.,.92));}
void main(){vec3 rd=normalize(mat3(uFl)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));rd.z=-rd.z;o=vec4(0.);float eh=max(.7,uPos.y+uSea);if(rd.y>-.0012)return;float ts=eh/-rd.y,t=ts;
 if(uScn>0.){float z=texture(uDep,uv).z;if(z>0.&&z<2e4&&z*uScn<ts*.90)return;}
 vec2 P=uPos.xz+rd.xz*t,dx=dFdx(P),dy=dFdy(P);float L=length(dx)+length(dy);if(L>1e4||isnan(L))return;
 if(uWt.w<.5&&(P.y<uWt.x-uWt.z*1.75-4.||P.y>uWt.y+uWt.z*1.75+4.))return;   // far from this water
 // relief: the ray meets the crest before the plain. Not for the far water, there the slopes do it alone
 float am=min(.62,eh*.20)*smoothstep(260.,60.,t);if(am>.01)for(int i=0;i<3;i++){float h=seaH(P,dx,dy);t=mix(t,(eh-am*h)/-rd.y,.72);P=uPos.xz+rd.xz*t;}
 // where this water lies; its edges are wide and torn, like the edge of a shower
 float e=(nz(P*.006)-.5)*uWt.z*1.4,a=smoothstep(uWt.x-uWt.z,uWt.x+uWt.z,P.y+e)*(1.-smoothstep(uWt.y-uWt.z,uWt.y+uWt.z,P.y+e));a=max(a,uWt.w);if(a<.004)return;
 // her way within the open shutter: short, so that the waves keep their shape
 vec3 c=vec3(0.);int ns=texture(uHer,uv).a>.98?1:t<13.?4:t<26.?2:1;vec2 dw=dy;if(ns>1)dw+=vec2(0.,(dy.y<0.?-1.:1.)*uSm*2.3*smoothstep(26.,17.,t)/float(ns)*.35);float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int k=0;k<ns;k++){vec2 p=P+vec2(0.,ns>1?((float(k)+jt)/float(ns)-.5)*uSm*2.3*smoothstep(26.,17.,t):0.);vec4 w=sea(p,dx,dw);if(k==0)rocks(P,rd,w);c+=shade(p,rd,t,w,dx,dw);}c/=float(ns);
 float hz=1.-exp(-pow(ts/520.,1.35));c=mix(c,uLo*.96,hz*.86);o=vec4(c*a,a);}`;
// the solid things. aM.x: 0 plain, 20 rock, 21 floats (aU: its middle), 22 kelp, 23 gull (aN: its place, aU: phase, span)
const VS_RTHG=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aM;uniform mat4 uFl;uniform vec3 uPos;uniform float uF,uAsp,uT,uSea;centroid out vec3 vP,vN;flat out float vM;out vec3 vC;out vec2 vU;
void main(){vec3 p=aP,n=aN;int m=int(aM.x+.5);vU=aU;
 if(m==21||m==22){vec2 c=m==21?aU:p.xz;float b=.30*sin(uT*1.3+c.x*.13+c.y*.09)+.14*sin(uT*2.3+c.y*.31);if(m==21){float tl=.10*sin(uT*1.7+c.x),tk=.08*sin(uT*1.25+c.y);p.x+=p.y*tl;p.z+=p.y*tk;p.y+=b;}else p.y+=b+.10*sin(uT*2.1+p.x*.7+p.z*.5);}
 if(m==23){float a=uT*(5.4+aU.x)+aU.x*9.,s=abs(p.x),fl=sin(a)*step(.0,sin(uT*.5+aU.x*4.)+.45)+.25;vec3 c=aN+vec3(3.*sin(uT*.35+aU.x*5.),1.2*sin(uT*.6+aU.x*3.),2.*cos(uT*.35+aU.x*5.));p.y+=s*(.30+.42*fl)-s*s*.10;p+=c;n=vec3(0.,1.,0.);}
 p.y-=m==23?0.:uSea;vP=p;vN=n;vM=aM.x;vC=aM.yzw;vec3 e=p-uPos,c=transpose(mat3(uFl))*vec3(e.xy,-e.z);float w=-c.z;gl_Position=vec4(c.x*uF/uAsp,c.y*uF,w*1.0008-.9,w);}`;
const FS_RTHG=G_RSEA+`centroid in vec3 vP,vN;flat in float vM;in vec3 vC;in vec2 vU;layout(location=0)out vec4 o;uniform sampler2D uDep;uniform float uScn,uSt;
void main(){int m=int(vM+.5);vec3 n=normalize(vN),V=normalize(uPos-vP),c=vC;float t=length(uPos-vP);
 // a ship of the world that is nearer hides it
 if(uScn>0.){vec2 z=texelFetch(uDep,ivec2(gl_FragCoord.xy),0).zw;if(z.x>0.&&z.x<2e4&&z.x*uScn<t*.88)discard;}
 float y=vP.y+uSea,wet=0.;if(dot(n,V)<0.)n=-n;
 if(m==20){vec2 s=vec2(atan(vN.z,vN.x)*3.,y);float a=nz(vec2(vP.x+vP.z,y*2.2)*.020),b=nz(vec2(vP.x-vP.z*.7,y*.55)*.052),d=nz(vec2(vP.x*.8+vP.z,y)*.17),g=nz(vec2(vP.x+vP.z*.6,y*5.)*.055);
  float fp=length(fwidth(vP));d=mix(d,.5,smoothstep(.10,.55,fp));b=mix(b,.5,smoothstep(.35,1.8,fp));g=mix(g,.5,smoothstep(.20,1.,fp));n=normalize(mix(n,normalize(vec3(V.x,.25,V.z)),.94*smoothstep(.22,1.05,fp)));   // far off the grain is finer than a point of the picture: it would only show as loose dots
  float f0=nz(vec2(vP.x*.6+vP.z,y*.8)*.012+.3),st=smoothstep(.25,.75,nz(vec2(a*.8+b*.15,y*.045+a*.25))),ck=smoothstep(.40,.30,b);c=mix(vec3(.25,.22,.24),vec3(.50,.43,.39),clamp(f0*1.5-.3+.30*(st-.5),0.,1.));c*=.66+.62*d;c*=1.-.50*ck;c*=.93+.14*smoothstep(.4,.6,g);{float v=nz(vec2((vP.x+vP.z*.8)*.11,y*.012));c*=1.-.42*smoothstep(.42,.30,v);c=mix(c,vec3(.62,.60,.58),.35*smoothstep(.62,.75,v)*smoothstep(10.,22.,y));}
  n=normalize(n+vec3((b-.5)*1.5,(g-.5)*.9+(st-.5)*.3,(d-.5)*1.5));wet=smoothstep(7.5+5.*(b-.5),1.5,y);c=mix(c,vec3(.11,.12,.11),wet*.75);c=mix(c,vec3(.24,.29,.16)*(.7+.8*d),smoothstep(.35,.75,vN.y+.5*(b-.5)-.8*smoothstep(.3,1.2,fp))*smoothstep(8.,14.,y));c=mix(c,vec3(.80,.80,.80),.55*smoothstep(.60,.72,d)*smoothstep(.2,.6,vN.y)*step(9.,y));}
 else if(m==22){c*=.75+.6*nz(vP.xz*.21);wet=.8;}
 else if(m==21)wet=smoothstep(1.2,.2,y)*.7;
 float up=.5+.5*n.y;vec3 li=mix(uLo*.62,uHi*.55+uLo*.85,up)*1.30+uLo*.55*max(0.,dot(n,normalize(vec3(-.45,.55,-.55))));vec3 g=vec3(0.);
 float rim=pow(1.-max(0.,dot(n,V)),3.);li+=uGlow*uGl*(1.3*max(0.,dot(n,normalize(vec3(uGx*2.,.12,1.))))+.9*rim);c*=li;if(m==21)c=min(c,vec3(.78));c=mix(c,skyc(reflect(-V,n)),(wet*.30+.05)*(.15+.85*rim));
 vec3 c0=c;float hz=1.-exp(-pow(t/430.,1.3));c=mix(c,mix(uLo,uHi,.30+.35*smoothstep(0.,60.,y)),hz*.75);c=mix(c,uLo*1.02,.55*exp(-max(y,0.)*.35)*smoothstep(20.,160.,t));float al=(1.-.93*smoothstep(110.,560.,t))*uSt;
 // a stack far off is solid and darker than the bright rain behind it; it only pales a little, nothing shows through it; it comes out of the haze as haze, before that it is not there
 if(m==20){c=mix(c0,mix(uLo,uHi,.66)*(1.-.20*smoothstep(8.,60.,y)*smoothstep(200.,480.,t)),.74*smoothstep(60.,460.,t)+.23*smoothstep(330.,590.,t));c=mix(c,uLo*.90,.40*exp(-max(y,0.)*.30)*smoothstep(40.,220.,t));al=(1.-smoothstep(570.,690.,t))*uSt;}
 o=vec4(c*al,al);}`;
const RAINSEA={
 h(a,b,s){let h=(a*374761393+b*668265263+s*974711)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;},
 n(x,y,s){const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(p,q)=>this.h(p,q,s);return mix(mix(h(i,j),h(i+1,j),a),mix(h(i,j+1),h(i+1,j+1),a),b);},
 // a stack of rock: ribs and ledges, broken top. r at the water, H high
 rock(G,x,z,r,H,s,lean=0){const A=72,B=46,id=[],P=(i,j)=>{const k=j/B,a=(i%A)/A*TAU,ca=cos(a),sa=sin(a),n1=this.n(ca*1.4+9,sa*1.4+k*1.2+9,s),n2=this.n(ca*4+20,sa*4+k*3+20,s+1),n3=this.n(ca*11+40,sa*11+k*9+40,s+2),top=H*(.72+.42*this.n(ca*1.1+3,sa*1.1+3,s+5)),led=.055*(Math.abs(((k*7+n1*2)%1)-.5)*2-.5),
    w=k>.88?Math.sqrt(max(0,1-((k-.88)/.12)**2)):1,q=r*w*(1.12-.46*Math.pow(k,1.25)+(n1-.5)*.62+(n2-.5)*.34+(n3-.5)*.13+led+.20*Math.pow(1-k,9));return[x+ca*q+lean*k*r,-2+(top+2)*Math.pow(k,.94)+(k>.6?(n3-.5)*H*.05:0),z+sa*q*.86];};
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const p=P(i,j),n=V.norm(V.add(V.cross(V.sub(P(i,min(B,j+1)),P(i,max(0,j-1))),V.sub(P(i+1,j),P(i+A-1,j))),[1e-5,1e-4,0]));id.push(G.v(p,n[0]*(p[0]-x-lean*j/B*r)+n[2]*(p[2]-z)<0&&n[1]<.6?V.mul(n,-1):n,0,0,20,[255,255,255]));}
  for(let j=0;j<B;j++)for(let i=0;i<A;i++){const k=j*(A+1)+i;G.I.push(id[k],id[k+1],id[k+A+2],id[k],id[k+A+2],id[k+A+1]);}},
 buoy(G,x,z,c,kind){const s=G.V.length/12,U=()=>{for(let i=s;i<G.V.length/12;i++){G.V[i*12+6]=x;G.V[i*12+7]=z;G.V[i*12+8]=21;}};
  if(kind){G.cyl(x,z,-.4,.75,1.5,1.5,0,c,0,18,V.mul(c,.8));G.cyl(x,z,.75,1.0,1.25,1.1,0,[60,58,58],0,18,[80,78,76]);for(let k=0;k<4;k++){const a=k/4*TAU+.4;G.tube([[x+cos(a)*1.05,.9,z+sin(a)*1.05],[x+cos(a)*.35,4.6,z+sin(a)*.35]],.07,0,c,5);}for(const y of[2,3.2]){const q=1.05-.19*(y-.9);for(let k=0;k<4;k++){const a=k/4*TAU+.4,b=a+TAU/4;G.tube([[x+cos(a)*q,y,z+sin(a)*q],[x+cos(b)*q,y,z+sin(b)*q]],.045,0,c,4);}}
   G.cyl(x,z,4.55,4.75,.55,.55,0,c,0,12,c);G.cyl(x,z,4.75,5.25,.24,.24,0,[250,236,190],0,10,[70,70,70]);G.dome(x,5.25,z,.3,.2,.3,0,c);G.box(x-.5,x+.5,5.6,5.68,z-.03,z+.03,0,c);G.box(x-.03,x+.03,5.3,6.1,z-.03,z+.03,0,c);}
  else{G.dome(x,.0,z,.62,.6,.62,0,c);G.cyl(x,z,-.4,.02,.35,.62,0,V.mul(c,.7),0,12);G.cyl(x,z,.5,1.9,.05,.04,0,[190,180,160],0,5);G.quad([x,1.35,z],[x+.75,1.5,z+.1],[x+.75,1.6,z+.1],[x,1.9,z],0,[236,90,50]);}U();},
 kelp(G,x,z,s){const R=rng(700+s);for(let k=0;k<11;k++){let a=(R()-.5)*1.5+.4,px=x+(R()-.5)*2.6,pz=z+(R()-.5)*2.6;const n=9,c=V.mix([44,40,22],[84,66,30],R()),w=.10+.13*R();let q=null;for(let i=0;i<=n;i++){const b=w*sin((i+.4)/(n+.8)*PI)*(1+.5*sin(i*2.1+k)),l=[px-sin(a)*b,.13,pz+cos(a)*b],r=[px+sin(a)*b,.10,pz-cos(a)*b];if(q)G.quad(q[0],q[1],r,l,22,c);q=[l,r];px+=cos(a)*.55;pz+=sin(a)*.55;a+=(R()-.5)*.8;}if(R()<.7)G.dome(px,.05,pz,.16,.17,.16,22,[104,80,36]);}},
 gull(G,x,y,z,ph){const c=[238,240,244],g=[150,158,172],k=[46,46,52],T=(a,b,d,col)=>{const id=[a,b,d].map(p=>G.v(p,[x,y,z],ph,1,23,col));G.I.push(...id);},Q=(a,b,d,e,col)=>{T(a,b,d,col);T(a,d,e,col);};
  for(const s of[1,-1]){Q([s*.06,0,.22],[s*.72,0,.30],[s*.72,0,-.02],[s*.06,0,-.16],g);Q([s*.72,0,.30],[s*1.30,0,.02],[s*1.24,0,-.10],[s*.72,0,-.02],c);T([s*1.30,0,.02],[s*1.58,0,-.20],[s*1.24,0,-.10],k);}
  Q([0,.10,.34],[.11,.02,.05],[0,-.09,.1],[-.11,.02,.05],c);Q([.11,.02,.05],[0,.05,-.42],[-.11,.02,.05],[0,-.08,.0],c);T([-.14,.03,-.55],[.14,.03,-.55],[0,.02,-.36],c);T([.03,.06,.33],[-.03,.06,.33],[0,.03,.45],[236,176,50]);},
 set(L){if(L.things)return L.things;const G=SHIPS.geo(),R=rng(400+L.seed);for(const[x,z,r,H,l]of L.rocks)this.rock(G,x,z,r,H,L.seed*10+floor(abs(x)+z*3),l||0);
  for(const[x,z,k,c]of L.buoys)this.buoy(G,x,z,c||[214,70,44],k);for(const[x,z]of L.kelp)this.kelp(G,x,z,floor(x*7+z));for(let i=0;i<(L.front?0:L.gulls||0)/* under the storm no gull flies */;i++)this.gull(G,(R()-.5)*70,4+R()*16,-60+R()*200,R()*3);return L.things=new Mesh(new Float32Array(G.V),[3,3,2,4],G.I);},
 uni(x,L,q){const m=sstep(-24,24,x),b=L.front?FRONT.best(x):[0,0],s=b[1]>.01/* lightning glitters on the waves under it and on the edges of the rocks */;return{uNoi:cloudTile(),uFl:q.m,uPos:q.pos,uF:q.F,uAsp:ASP,uT:(x+600)/30,uSea:L.sea,uLo:V.mix(L.lo[0],L.lo[1],m),uHi:V.mix(L.hi[0],L.hi[1],m),uDeep:V.mix(L.deepc[0],L.deepc[1],m),uTeal:V.mix(L.tealc[0],L.tealc[1],m),uGlow:s?[.84,.90,1]:L.glowC||[1,.8,.6],uGl:s?.75*min(1,b[1]):L.light?L.light(x):0,uGx:s?b[0]/Math.hypot(1,b[0]):L.glowX||0};},
 // the things of two pieces of water at once: one depth, so the nearer hides the farther whichever piece it belongs to
 solids(list,J){const b=this.b||=new RT(W,H,1,{depth:1,ms:2}),p=this.s||=new Prog('rainthings',FS_RTHG,VS_RTHG);b.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  for(const{x,L,q:own,on}of list){const q=own||VEILS.rain.see(x,L),U=this.uni(x,L,q);if(on){/* the next front is in sight: its light takes over, little by little */const N=this.uni(on.x,on.L,q),w=sstep(-100,-30,on.x);for(const k of['uLo','uHi','uGlow'])U[k]=V.mix(U[k],N[k],w);for(const k of['uGl','uGx'])U[k]=mix(U[k],N[k],w);}p.use({...U,uSt:L.stand?L.stand(x):1,uDep:POST.dep||POST.env.tex[1],uScn:J&&LEGS[J.leg].k==='D'?q.k:0});this.set(L).draw();}
  b.resolve();gl.disable(gl.DEPTH_TEST);return{tex:b.tex};},
 water(x,L,J,q){this.wv||=seaTile(256,60,4.5,5);this.dt||=detailTile(512);const U=this.uni(x,L,q),w=this.w||=new RT(W,H,1);w.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const rk=new Float32Array(56),rocks=[...L.rocks,...VEILS.rain.left(L)].slice(0,14);rocks.forEach((r,i)=>rk.set([r[0],r[1],r[2],r[3]],i*4));
  const h=L.hold/2+(L.cross??6);fsq(this.p||=new Prog('rainsea',FS_RSEA),{...U,uWv:this.wv,uDt:this.dt,uDep:POST.dep||POST.env.tex[1],uScn:J&&LEGS[J.leg].k==='D'?q.k:0,uSd:0,uFoam:1+.35*sstep(10,-30,x)*(L.seed===3?1:0),uSm:.42,uWt:[...L.water,0],uHer:POST.fg?POST.fg.tex[0]:POST.black,uRk:rk,uRn:rocks.length});return{tex:w.tex};},
 solid(x,L,J,q){const m=this.set(L),b=this.b||=new RT(W,H,1,{depth:1,ms:2});b.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);(this.s||=new Prog('rainthings',FS_RTHG,VS_RTHG)).use({...this.uni(x,L,q),uSt:1,uDep:POST.dep||POST.env.tex[1],uScn:J&&LEGS[J.leg].k==='D'?q.k:0});m.draw();b.resolve();gl.disable(gl.DEPTH_TEST);
  const k=L.stand?L.stand(x):1;if(k<1){const f=this.f||=new RT(W,H,1);f.bind([0,0,0,0]);gl.enable(gl.BLEND);gl.blendColor(k,k,k,k);gl.blendFunc(gl.CONSTANT_COLOR,gl.ZERO);fsq(POST.copy,{uC:b.tex[0]});gl.disable(gl.BLEND);return{tex:f.tex};}return{tex:b.tex};},
};
