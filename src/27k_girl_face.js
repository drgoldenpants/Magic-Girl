// ---------- her face in the one flight: a smooth, round head (assets/rider_girl.bm.gz, tools/rider/girl_head.py) on which the shader draws eyes, brows, blush and mouth as clean curves ----------
// All places are in the coordinates of her head at rest, millimetres. The mouth is a real opening: the skin inside its outline is pushed back (faceMove), and what lies behind it (teeth, tongue, throat) is worked out along the line of sight.
// it.face = {open 0..1 closed smile .. open laugh, smile 0..1, brow 0..1 raised, blush}; blinks and gaze come from it.look as everywhere else
const GHAIRC=[.043,.0178,.0140];   // warm dark brown shared by scalp and locks
const GFACE={eye:[41.5,732.5,15.0,18.0],mouth:681.5};
const G_GFACE=`uniform vec4 uFc;   // open, smile, brows raised, share of blush
float sm(float a,float b,float x){return smoothstep(a,b,x);}
const float MY=${GFACE.mouth.toFixed(1)};
// half width of the mouth
float mW(){return mix(mix(13.5,20.,uFc.y),29.5,sm(0.,1.,uFc.x)*.75+.25*uFc.x);}
// distance to its outline, + outside (mm); p: across, up. The corners stand higher than the middle as long as it is closed
float mouthD(vec2 p){float w=mW(),x=p.x/w,o=uFc.x,sag=(1.-o*.85)*mix(1.2,5.,uFc.y);float y=p.y-MY-1.-sag*(min(x*x,1.6)-1.)+.6*o,h=y>0.?.05+3.4*o:.05+20.*o,a=y>0.?4.2:2.3,b=y>0.?2.:1.75;float X=abs(x)+1e-4,Yv=abs(y)/h+1e-4;float g=pow(X,a)+pow(Yv,b)-1.;vec2 q=vec2(a*pow(X,a-1.)/w,b*pow(Yv,b-1.)/h);return max(g/max(length(q),.02),(abs(x)-1.)*w);/* beside the corners never nearer than they are: hardly open, a red line ran over both cheeks */}
// how the skin moves (mm): the jaw drops, the cheeks rise, inside the outline of the mouth the skin gives way
vec3 faceAt(vec3 q){float o=uFc.x,f=sm(-45.,-88.,q.z),j=sm(690.,660.,q.y)*f*o;q.y-=7.5*j;q.z+=2.5*j;float c=exp(-dot(vec2((abs(q.x)-46.)/20.,(q.y-703.)/15.),vec2((abs(q.x)-46.)/20.,(q.y-703.)/15.)))*f*(.35*uFc.y+.65*o);q+=c*vec3(sign(q.x)*1.6,1.6,-1.2);return q;}
vec3 faceMove(vec3 r){vec3 q=r*1000.;if(q.y<640.-20.||q.z>-40.)return r;vec3 k=faceAt(q);if(uFc.x>.001&&q.z<-80.&&abs(q.x)<34.&&q.y<700.){float d=mouthD(q.xy);k.z+=26.*sm(-1.5,-4.6,d)*sm(0.,.25,uFc.x);}return k*.001;}
`;
const VS_GSKIN=VS_SKIN.replace('void main(){',G_GFACE+`void main(){`).replace('vec3 r=aP,nn=aN;',`vec3 r=aP,nn=aN;{vec3 q=r*1000.;if(q.y>620.&&q.z<-40.){vec3 u=normalize(cross(nn,abs(nn.y)<.8?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(nn,u),a=faceAt(q),b=faceAt(q+u*.5),c=faceAt(q+v*.5);nn=normalize(cross(b-a,c-a));}r=faceMove(r);}`);
const VS_GFACE=VS_RHEAD.replace('out float vTx;','out float vTx;out vec3 vH;'+G_GFACE.replace('uniform vec4 uFc;','uniform vec4 uFc;')).replace('vR=aR;','vR=aR;vH=faceMove(aR)*1000.;').replace('gOff=aR.y>.63&&aR.y<.80&&aR.z<-.06?.024:.012;','gOff=.020;');
const FS_GFACE=G_NOISE+G_PANO+G_LIGHT+G_RLIT+G_GFACE+`uniform vec3 uSkinT,uFace,uEyeH;uniform vec2 uGaze;uniform float uClose;in vec3 vSn;in float vTx;in vec3 vH;
float softSh(vec3 p,float rad){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float k=.5*length(vec3(uSM[0][0],uSM[1][0],uSM[2][0]))*rad,a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),r=0.;for(int i=0;i<32;i++){float t=a+float(i)*2.39996,d=sqrt((float(i)+.5)/32.);r+=texture(uShadow,vec3(s.xy+vec2(cos(t),sin(t))*d*k,s.z-.0012));}return r/32.;}
float seg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h)-mix(ra,rb,h);}
float smi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// quadratic curve: distance and place on it
vec2 bez(vec2 p,vec2 A,vec2 B,vec2 C){float bd=1e9,bt=0.;for(int i=0;i<=8;i++){float t=float(i)/8.;vec2 q=mix(mix(A,B,t),mix(B,C,t),t)-p;float d=dot(q,q);if(d<bd){bd=d;bt=t;}}
 for(int i=0;i<4;i++){vec2 q=mix(mix(A,B,bt),mix(B,C,bt),bt)-p,e=2.*mix(B-A,C-B,bt),f=2.*(A-2.*B+C);bt=clamp(bt-dot(q,e)/max(dot(e,e)+dot(q,f),1e-3),0.,1.);}return vec2(length(mix(mix(A,B,bt),mix(B,C,bt),bt)-p),bt);}
// how far the two side lights reach her: known only roughly from point to point, its steps stood on the smooth cheek like the seam of a second skin. On the front of the face they are even: the one from the side full, the one from behind not at all
vec2 gVis;
// soft skin: light reaches far round the form and shadows are filled with warm light
uniform float uArm;   // 1: skin in the light rule of her arms
vec3 skin(vec3 alb,vec3 N,vec3 S,vec3 V,float ao,vec3 E){float s=softSh(vP+S*.012+uSun*.006,.024);s=mix(s,1.,.5);s=mix(1.,s,sm(.05,.45,dot(S,uSun)));/* where the light only grazes her the skin darkens by itself: the edge of the shadow map would show as a ragged line */vec3 sh=pow(vec3(s),vec3(.62,.95,1.08)),Nr=normalize(mix(N,S,.75)),Ng=normalize(mix(N,S,.5)),Nb=normalize(mix(N,S,.35)),a3=pow(vec3(max(ao,.02)),vec3(.70,1.,1.10)),c=alb*E*a3;float nv=clamp(dot(N,V),.03,1.);
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*sh,uL2C*gVis.x,uL3C*gVis.y);const vec3 W=vec3(.62,.52,.46);
 for(int i=0;i<3;i++){vec3 L=Ls[i],nl=vec3(dot(Nr,L),dot(Ng,L),dot(Nb,L)),w=clamp((nl+W)/(1.+W),0.,1.);w*=mix(vec3(1.),w,.30);c+=Lc[i]*.318*alb*w*mix(vec3(1.),a3,.5);
  vec3 H=normalize(L+V),M=normalize(mix(N,S,.4));float nh=sat(dot(M,H)),vh=sat(dot(V,H)),d=sat(dot(M,L))*(i==1?.3:1.),F=.028+.972*pow(1.-vh,5.);c+=Lc[i]*F*ggx(nh,.36)*.55*d*.25/max(.35,nv+d*.5);}
 vec3 en=pano(reflect(-V,N),4.5)*uEnvI;c+=en*sat(ao*ao)*sat(dot(E,vec3(.6)))*(.012+.20*pow(1.-nv,5.));c+=alb*E*pow(1.-nv,2.5)*.18*a3;c+=(E*.55+uL3C*.10*gVis.y)*pow(1.-nv,4.)*.55*vec3(1.,.96,.93);/* a light rim */
 // as her arms and neck do (26_rider_gpu.js): in yellow or green light the skin does not turn yellow, it stays peach
 {float l=dot(c,vec3(.3,.6,.1)),y=smoothstep(.72,.56,c.b/max(c.g,1e-5));vec3 n=vec3(1.,.600,.425);
  // uArm: right beside her own bare arms (the letter, 39p_letter.js) their peach, as warm and as bright
  l*=1.+.38*uArm;n=mix(n,mix(vec3(1.,.41,.235),vec3(1.,.535,.405),smoothstep(.10,.55,l)),uArm);y=max(y,.92*uArm);
  c=mix(c,n*l/dot(n,vec3(.3,.6,.1)),.9*y);}
 // A single broad cheek shadow. Preserve the peach bounce and the moving
 // reflected light from the envelope during the close-up.
 vec3 painted=celLight(alb,S,E,s,gVis,ao,1.,.077);
 painted*=mix(vec3(1.),vec3(1.24,1.07,1.0),uArm);
 return celTurn(celFromLight(c,painted,.73-.17*uArm),dot(N,V),.41);}
// ---- inside the mouth, mm in the space of her head
float jaw(){return 7.5*uFc.x;}
float upT(vec3 p){vec2 e=p.xz-vec2(0.,-98.);float R=length(e/vec2(25.,27.5)),d=abs((R-1.)*24.)-2.;float an=atan(e.x,-e.y),lx=min(abs(p.x)/mW(),1.),lo=MY+mix(2.-(1.-uFc.x*.85)*mix(1.2,5.,uFc.y)*(1.-lx*lx)+3.4*uFc.x*sqrt(max(0.,1.-lx*lx*lx*lx)),-4.2,sm(.12,.9,uFc.x));/* their edge follows the lip and comes out from behind it only when she laughs */vec2 q=vec2(d,max(lo-p.y,p.y-(MY+9.)))+1.4;return length(max(q,0.))+min(max(q.x,q.y),0.)-1.4;}
float loT(vec3 p){p.y+=jaw();vec2 e=p.xz-vec2(0.,-97.);float R=length(e/vec2(23.,25.)),d=abs((R-1.)*21.)-2.;float an=atan(e.x,-e.y),hi=MY-31.+15.5*sm(.60,1.2,abs(an))+.5*cos(an*11.);vec2 q=vec2(d,max(p.y-hi,(MY-40.)-p.y))+1.4;return length(max(q,0.))+min(max(q.x,q.y),0.)-1.4;}
float tong(vec3 p){p.y+=jaw();vec3 q=p-vec3(0.,MY-21.5,-95.);q.y+=q.z*.10-.012*q.z*q.z*.35;q.y+=1.1*exp(-q.x*q.x/9.);vec3 r=vec3(20.5,12.5,30.);float a=length(q/r);return a*(a-1.)/max(length(q/(r*r)),1e-3);}
float inn(vec3 p,out int id){float a=upT(p),b=loT(p),c=tong(p);id=0;float d=a;if(b<d){d=b;id=1;}if(c<d){d=c;id=2;}return d;}
vec3 mouthCol(vec3 L,vec3 vh){vec3 rd=normalize(vh-uEyeH*1000.),C=vec3(0.,MY-9.-jaw()*.5,-88.),R=vec3(31.,21.+jaw()*.5,35.);vec3 o=vh-rd*46.;
 // the wall of the hollow behind everything
 vec3 a=(o-C)/R,b=rd/R;float B=dot(a,b),A=dot(b,b),D=B*B-A*(dot(a,a)-1.),far=D>0.?(-B+sqrt(D))/A:60.;float t=20.;int id=3;for(int i=0;i<56;i++){float d=inn(o+rd*t,id);if(d<.025||t>far)break;t+=max(d*.75,.02);}
 vec3 c;vec3 p;if(t>=far){p=o+rd*far;float dp=sm(-128.,-78.,p.z);c=mix(vec3(.62,.115,.080),vec3(.20,.018,.016),dp);return c*L*.9;}
 p=o+rd*t;int k;vec2 e=vec2(.25,0.);vec3 n=normalize(vec3(inn(p+e.xyy,k)-inn(p-e.xyy,k),inn(p+e.yxy,k)-inn(p-e.yxy,k),inn(p+e.yyx,k)-inn(p-e.yyx,k)));
 float dp=sm(-126.,-84.,p.z),up=n.y*.5+.5,fr=sat(-n.z);inn(p,id);
 if(id<2){c=vec3(1.62,1.40,1.18)*mix(1.,.34,dp)*(.92+.08*fr)*(id==0?mix(.80,1.,sm(MY+4.,MY-2.,p.y)):.80);}
 else c=mix(vec3(.80,.27,.25),vec3(.86,.42,.40),up*fr)*mix(1.,.34,dp)*(.45+.55*up+.18*fr);return mix(vec3(.30,.055,.042),c,id<2?sm(.12,.36,uFc.x):1.)*L;}
void main(){vec3 V=normalize(uEyeO-vP),N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 r=vR,q=r*1000.,S=normalize(vSn);{float b=sm(-.030,.012,r.z);gVis=vec2(mix(.45,vF.x,b),vF.y*b);}float front=step(r.z,-.045)*sm(.35,.55,dot(vec3(0.,0.,1.),vec3(1.))),px=max(length(fwidth(q))*.75,.05),ao=1.;
 vec3 alb=pow(vec3(.965,.883,.778),vec3(2.2))*vC.rgb,Ein=vE*uFace;{/* hair throws only a soft, even shade on her: the small maps of the surroundings would make spots of it */vec3 am=ambient(S)*uFace;Ein=mix(Ein,am*clamp(dot(Ein,vec3(1.))/max(dot(am,vec3(1.)),1e-4),.70,1.1),.9);}float ear=vM.z;
 // the warm places: a breath of peach under the outer corners of the eyes, nose, ears
 {vec2 b=vec2(abs(q.x)-57.,q.y-713.);b=vec2(b.x*.97+b.y*.24,b.y*.97-b.x*.24);alb*=mix(vec3(1.),vec3(1.,.80,.72),.75*uFc.w*front*exp(-dot(b/vec2(10.5,5.8),b/vec2(10.5,5.8))));{vec2 u=vec2((abs(q.x)-1.)/6.5,(q.y-706.3)/2.4);alb*=mix(vec3(1.),vec3(.94,.80,.73),.65*front*exp(-dot(u,u)));/* the soft shade under the nose */}vec2 n=vec2(q.x,q.y-713.);alb*=mix(vec3(1.),vec3(1.,.94,.91),front*exp(-dot(n/vec2(8.,6.5),n/vec2(8.,6.5))));alb*=mix(vec3(1.),vec3(1.,.90,.84),ear*.8);}
 // the roots of the hair
 {float ha=degrees(atan(abs(r.x),-(r.z+.036))),hl=ha<62.?mix(.826,.803,sm(15.,62.,ha)):ha<104.?mix(.803,.745,sm(62.,95.,ha)):mix(.745,.655,sm(104.,165.,ha)),sc=sm(-.002,.007,r.y-hl)*(1.-ear)*step(r.y+abs(r.x)*0.,2.);alb=mix(alb,vec3(${GHAIRC})*.45,sc);ao*=1.-.42*sm(-.034,.0,r.y-hl)*sm(70.,50.,ha);}
 vec3 c;float cov=0.;vec3 ink=vec3(0.);bool done=false;
 vec3 L=vec3(0.);   // light on what is drawn flat
 if(front>.5){float md=mouthD(q.xy);
  // Three tiny freckles on each cheek. Mirror the placement loosely so
  // they read as specks of ink when the head turns toward the spectator.
  vec2 freckle=vec2(abs(q.x)-47.,q.y-712.+sign(q.x)*1.2);
  float speck=min(length(freckle)-1.07,min(length(freckle-vec2(7.,2.4))-.87,length(freckle-vec2(4.,-3.))-.80));
  alb=mix(alb,vec3(.31,.087,.046),.74*(1.-sm(-px*.55,px*.55,speck))*(1.-sm(1.5,4.,px)));
  float nose=seg(q.xy,vec2(-1.6,705.3),vec2(2.8,706.6),.34,.71);
  alb=mix(alb,vec3(.42,.158,.084),.69*(1.-sm(-px*.55,px*.55,nose)));
  float line=0.;
  if(uFc.x<.999){float x=q.x/mW(),th=mix(.75,.50,x*x)*(1.-sm(.92,1.06,abs(x)));line=sm(th+px*.7,th-px*.7,abs(md))*mix(1.,.55,sm(.10,.45,uFc.x))*(1.-sm(.45,.80,uFc.x))*step(.02,th);}
  // lips: hardly darker and a little warmer than the skin, the rim turns in
  float in_=sm(3.5,.5,abs(q.x)-mW()),lip=sm(3.4,.4,md)*sm(-1.,.2,md)*in_;alb=mix(alb,alb*vec3(.98,.78,.72),lip*mix(.35,.55,uFc.x));if(uFc.x>.01){vec3 g=normalize(vec3(dFdx(md),dFdy(md),0.)+1e-6);}
  alb=mix(alb,vec3(.20,.062,.045),line);
  if(uFc.x>.01&&md<px){float sun=softSh(vP+uSun*.004,.010);L=Ein*.95+uSunC*.318*(.35+.40*sun)*sat(dot(S,uSun)*.6+.4)+uL2C*.318*gVis.x*sat(dot(S,uL2)*.6+.4)+uL3C*.318*gVis.y*sat(dot(S,uL3)*.6+.4);L=mix(L,vec3(1.12,1.,.86)*dot(L,vec3(.33)),.85);/* the moon does not turn her teeth blue */{/* from afar a tooth is hardly a pixel high: several looks into every pixel, or the band of teeth gets steps */vec3 a=dFdx(vH),b=dFdy(vH);int n=px>1.?6:px>.35?3:1;ink=vec3(0.);for(int i=0;i<n;i++){float t=float(i);vec2 j=n==1?vec2(0.):fract(vec2(.5+t*.7549,.5+t*.5698))-.5;ink+=min(mouthCol(L,vH+a*j.x*1.2+b*j.y*1.2),vec3(1.2));}ink/=float(n);}cov=sm(px,-px,md);}
  // ---- eye: e = place from its middle (mm), x outwards
  float sd=sign(q.x);vec2 e=vec2(abs(q.x)-${GFACE.eye[0].toFixed(1)},q.y-${GFACE.eye[1].toFixed(1)});const vec2 H_=vec2(${GFACE.eye[2].toFixed(2)},${GFACE.eye[3].toFixed(2)});
  if(max(abs(e.x),abs(e.y))<30.){
   #define ELL(p,h) ((dot((p)/(h),(p)/(h))-1.)/max(2.*length((p)/((h)*(h))),1e-3))
   float hl=mix(H_.y,-H_.y*.62,uClose);if(abs(hl)<.6)hl=hl<0.?-.6:.6;
   float white=ELL(e,H_);vec2 hv=vec2(H_.x,abs(hl));float lidD=e.y*sign(hl)>0.||hl<0.?0.:0.;
   // under the upper lid: below its curve
   float un;if(hl>0.)un=e.y<0.?white:ELL(e,hv);else un=max(white,-ELL(e,hv));if(hl<0.&&e.y>0.)un=max(un,e.y+.5);
   float eye=max(white+7.*sm(.55,.97,uClose),un)/* the lower rim comes up to the lid: shut, there is only the line */,on=sm(px*.6,-px*.6,eye);
   // the ball
   float gx=uGaze.x*sd,gy=uGaze.y;vec2 ic=e-vec2(-1.0+gx*13.,-.8+gy*13.);float ir=ELL(ic,vec2(10.6,15.0));vec3 wh=vec3(.90,.885,.80);wh*=mix(1.,.80,sm(-3.,-13.,-abs(e.x)+4.))*mix(.70,1.,sm(.2,3.4,-un));
   vec3 iris=mix(vec3(.018,.009,.007),vec3(.052,.026,.020),sm(-6.,10.,ic.y));
   float amber=sm(.18,.85,-ic.y/15.0)*sm(-.35,-2.6,ir)*sm(-6.,-3.,ir);
   iris=mix(iris,vec3(.135,.058,.030),amber*.75);
   vec3 bc=mix(wh,iris,sm(px*.6,-px*.6,ir));
   vec2 hc=ic-vec2(3.8*sd,6.4);float hi=min(ELL(hc,vec2(3.1,3.9)),length(ic-vec2(-4.2*sd,-6.6))-1.35);/* a large light above, a small one below */float sun=softSh(vP+S*.006+uSun*.004,.010);vec3 Se=normalize(S+normalize(V)*.35);
   vec3 Le=Ein*.95+uSunC*.318*(.30+.70*sun)*sat((dot(Se,uSun)+.5)/1.5)+uL2C*.318*gVis.x*sat(dot(Se,uL2)*.7+.3)+uL3C*.318*gVis.y*sat(dot(Se,uL3)*.7+.3);
   vec3 ec=bc*Le;ec=mix(ec,vec3(1.,.974,.91)*max(Le,vec3(dot(Le,vec3(.33))+.034)),sm(px*.6,-px*.6,hi));
   if(on>0.){ink=mix(ink,ec,on);cov=max(cov,on);}
   // a soft shade where the lid turns to the ball
   alb*=mix(vec3(1.),vec3(.93,.82,.76),sm(3.2,0.,white)*(1.-on)*.55*(1.-uClose));
   // upper lid: a thick clean line, thin at both ends, with one long and one short lash at the outer side
   vec2 en=e/vec2(H_.x,hl);float ph=atan(en.y,en.x),ld=abs(ELL(e,hv)+.35);if(en.y<0.&&(ph<-.30&&ph>-2.84))ld=99.;float T=1.8*sm(-.30,.55,ph)*sm(3.35,1.25,ph<-1.57?ph+6.2832:ph);ld-=T;if(T<.03)ld=99.;
   vec2 A=vec2(cos(.80)*H_.x,sin(.80)*hl),A2=vec2(cos(.42)*H_.x,sin(.42)*hl);vec2 up=vec2(1.,mix(1.,.25,uClose));float f1=min(seg(e,A+vec2(-.6,-.3),A+vec2(2.2,2.0)*up,1.25,.75),seg(e,A+vec2(2.2,2.0)*up,A+vec2(3.7,5.0)*up,.75,.06)),f2=seg(e,A2,A2+vec2(3.4,2.3)*up,.95,.06);
   float lk=smi(ld,smi(f1,f2,1.2),2.6),k=sm(px*.6,-px*.6,lk);ink=mix(ink,vec3(.017,.010,.009)*Le,k);cov=max(cov,k);
   // the fold of the closing lid is left plain
  }
  // brows: long thin arches, blunt inside, pointed outside
  {vec2 b=vec2(abs(q.x)-${GFACE.eye[0].toFixed(1)},q.y-${GFACE.eye[1].toFixed(1)}-3.*(uFc.z-1.));vec2 t=bez(b,vec2(-15.5,38.5),vec2(5.,48.),vec2(24.,28.5));float w=1.75*sm(0.,.16,t.y+.06)*(1.-.90*sm(.55,1.,t.y)),k=sm(px*.6,-px*.6,t.x-w);alb=mix(alb,vec3(.020,.011,.010),k*.96);}
 }
 c=skin(alb*uSkinT,N,S,V,ao,Ein);
 // the edge of the ear lets light through
 {float s2=shadowAt(vP+uSun*.013,uSun);c+=uSunC*s2*sat(-dot(N,uSun)*.8+.25)*ear*vec3(.15,.040,.022);}
 c=mix(c,ink,cov);outp(c,0.);}`;
// the mesh and its programs; in the long film they take the place of RID.head
const GIRLFACE={init(R){if(this.R===R)return this;this.R=R;this.mesh=skinMesh('rider_girl');const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,VS_GSKIN,'gskin.vs'));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,FS_HEAD+'void main(){}','gskin.fs'));gl.transformFeedbackVaryings(p,['oP','oN','oQ'],gl.INTERLEAVED_ATTRIBS);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('gskin link: '+gl.getProgramInfoLog(p));const u=n=>gl.getUniformLocation(p,n);this.sk={p,b:u('uB[0]'),q:u('uBp[0]'),fc:u('uFc')};this.p=R.p.headF;gl.bindBuffer(gl.ARRAY_BUFFER,null);/* else the buffer the skinning writes to is still bound for reading, and her head is missing in the first picture */return this;},
 // what her face does: [open, smile, brows, blush]
 fc(it){const f=it.face||{};return[f.open||0,f.smile??.55,f.brow??1,f.blush??1];},
 // how far the lids are shut: what is a resting lid elsewhere is an open eye here
 shut:it=>clamp((lidOf(it)-.21)/.75,0,1),
 skin(it,B,B0){const S=this.sk,m=this.mesh;gl.useProgram(S.p);gl.uniformMatrix4fv(S.b,false,B);gl.uniformMatrix4fv(S.q,false,B0);gl.uniform4fv(S.fc,this.fc(it));gl.enable(gl.RASTERIZER_DISCARD);gl.bindVertexArray(m.vs);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,m.fo);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,m.n);gl.endTransformFeedback();gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);gl.disable(gl.RASTERIZER_DISCARD);}};
