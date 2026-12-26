// ---------- the black cat on the stick in front of her hands (tools/rider/parts_cat.py): pose, fur, drawing ----------
// RCAT.on switches it off everywhere, RCAT.shots[<shot>] = false in one shot. Otherwise per shot: rows [frame, looks (degrees to the side of straight ahead, + to its right), up (degrees), share of looking at the camera],
// yaw: its sign says to which side the tail goes, tilt: leans out to that side (radians). k: size (1 = in proportion to the girl of the figure), back: rump behind the neck, gap: rump to the front hand, foot: neck down to the stick, rod: radius of the stick, neck: height of the head on the neck
const RCAT={on:true,k:.76,back:.155,gap:.088,foot:.2645,rod:.0165,neck:0,shots:{
 _:{yaw:14,look:[[0,10,4,0]]},
 A:{yaw:-22,look:[[0,-8,4,0],[40,-6,4,0],[52,-62,2,0],[74,-60,2,0],[86,0,6,0]]},
 B:{yaw:24,look:[[102,8,0,0],[150,14,0,0],[165,58,-4,0],[207,50,0,0]]},
 C:{yaw:-24,look:[[208,-6,4,0],[300,-10,4,0],[318,-52,-4,0],[360,-48,-4,0],[376,0,6,0]]},
 D:{yaw:26,look:[[409,10,-4,0],[440,12,-6,0],[452,60,-16,0],[478,56,-14,0],[492,6,0,0]]},D2:{yaw:26,look:[[509,6,-6,0],[640,10,-8,0],[660,52,-10,0],[720,8,2,0]]},
 F:{yaw:30,look:[[784,62,-10,0],[850,56,-10,0],[870,8,2,0],[980,12,2,0],[1000,66,-12,0],[1078,60,-10,0]]},
 G:{yaw:-28,tilt:-.40,look:[[1079,-10,4,.75],[1100,-10,4,.7],[1116,-4,6,0],[1190,-6,6,0],[1206,-58,-2,0],[1250,-52,-2,0],[1270,0,4,0]]},
 H:{yaw:16,look:[[2000,8,8,0],[2060,40,14,0],[2100,4,4,0]]},I:{yaw:-26,look:[[2208,-58,0,0],[2262,-50,2,0],[2280,-4,4,0],[2312,6,4,0],[2326,-54,4,0]]},
 J:{yaw:28,look:[[2407,12,-4,0],[2440,34,-14,0],[2462,30,-6,.6],[2500,26,-4,.7]]},K:{yaw:-18,look:[[2513,-6,2,0],[2620,-44,0,0],[2660,0,4,0]]},
 L:{yaw:24,look:[[2821,10,4,0],[2880,58,8,0],[2920,-20,10,0],[2960,46,6,0],[3010,6,4,0]]},M:{yaw:34,look:[[3071,14,2,0],[3110,20,2,0],[3126,66,-10,0],[3180,60,-8,0],[3200,16,2,0]]},
 N:{yaw:-24,tilt:-.40,look:[[3227,-14,4,.6],[3262,-10,4,.5],[3285,-4,4,0],[3373,-8,4,0]]}}};
const catShot=it=>(it.look&&it.look.cat)||(it.q&&(RCAT.shots[it.q.k]||RCAT.shots[shotAt(it.f)[0]]))||RCAT.shots._;
const catShown=it=>RCAT.on&&!(it.look&&it.look.cat===false)&&!(it.q&&RCAT.shots[it.q.k]===false);
// place of the cat's neck on the stick, and how far the stick has to reach for its paws
// (CATSIDE: asked for the one or the other, 0 behind her, 1 in front; else from picture CATCLIMB.N1 on it is in front, 28c)
let CATSIDE=null;const catFront=()=>typeof CATCLIMB!=='undefined'&&CATCLIMB.front(),catBack=()=>CATSIDE!=null?CATSIDE===0:RCAT.behind&&!catFront()&&!!(JOURNEY||JX||LAY.now)&&!(PRE&&JLIGHT.k==='A'),catZ=P=>catBack()?catSeat().z:min(P.gripL[2],P.gripR[2])-RCAT.gap-RCAT.back*RCAT.k,catTip=P=>-catZ(P)+.075;
// the picture of the one flight the cat is drawn for, and how near a change of world it is: 1 at the change, 0 from 44 pictures away.
// Towards a change it settles into one and the same riding pose, seat, size and tail on both sides, and out of it again, so nothing of it jumps
// (a world may come twice in the story: then the stretch nearest the picture being drawn is meant)
let CATNOW=0;{const d=drawJourney;drawJourney=(n,opt)=>{CATNOW=n;return d(n,opt);};}
const catN=(it,f)=>{const g=(it.air??it.f)+f-it.f;let best=g,far=1e9;if(typeof JLIGHT!=='undefined'&&JLIGHT.k)LEGS.forEach((l,i)=>{if(l.k!==JLIGHT.k)return;const n=JT().leg[i].from+g-l.a,d=abs(n-CATNOW);if(d<far){far=d;best=n;}});return best;};
const catCut=(it,f)=>{if(LAY.now&&catFront())return 1-sstep(8,44,JT().leg[LEGS.findIndex(l=>l.id==='D0')].to-LAY.now.n-f+it.f);if(!(JOURNEY||JX)||typeof JLIGHT==='undefined'||!JLIGHT.k)return 0;const n=catN(it,f);let d=1e9;for(const c of JT().cut)d=min(d,abs(n-c));return 1-sstep(8,44,d);};
// on the journey: where on the brush it sits and how large it is seen, per world. Close behind her over the sea it sits nearer to her and takes less of the picture
const catSeat=(u=0)=>{const s={M:{z:.67,k:.84}}[typeof JLIGHT!=='undefined'&&JLIGHT.k]||{z:.73,k:1};return{z:mix(s.z,.73,u),k:mix(s.k,1,u)};};
// the point of the brush it sits on, as the straws are bent (26_rider_gpu.js, core()): place and axes in broom space
const catOnBrush=(b,z)=>{const[len,rad,yaw,pit]=b.br,q=b.bq,bs=b.bs||BROOM0.bs,t=(z-.41)/.86,w=sstep(.10,.75,t)*t,lq=(len-.1)/.9,
 at=(x,y)=>{let px=x,py=y*mix(1,rad*(1+q[3]*t),sstep(.12,.40,t))*mix(1,bs[0],sstep(.10,.45,t)),pz=.41+.86*(t*lq+.1*(1-lq)*(1-exp(-10*t)));py+=q[1]*w-.013*w*w;const d=pz-.46,o=[px*cos(yaw)+d*sin(yaw),py,d*cos(yaw)-px*sin(yaw)];return STRAWLIFE.seat([o[0],o[1]*cos(pit)+o[2]*sin(pit),o[2]*cos(pit)-o[1]*sin(pit)+.46],z);},
 p=at(0,.07),x=V.norm(V.sub(at(.02,.07),p)),u=V.sub(at(0,.09),p),y=V.norm(V.mad(u,x,-V.dot(u,x)));
 return{p:V.add(p,[0,0,0]),x,y,z:V.cross(x,y)};};
// the movement eased towards the riding pose by u
const catRide=(mv,u,t)=>{if(u<=0)return mv;const o={...mv},to={cr:.3,tx:.35*sin(t*1.3),tz:.25*sin(t*.9+1)};for(const k of['lx','lz','sq','cr','hy','hp','ex','ey','eR','eL','pR','pL','sw','tx','tz','pup'])o[k]=mix(o[k]||0,to[k]||0,u);o.puff=mix(o.puff||1,1,u);o.bl=(o.bl||0)*(1-u);
 if(u>.15){o.paw=null;o.arm=o.aL=o.aR=undefined;}return o;};
// baked movement (28a_cat_motion.js) at any frame
const catMove=(q,f)=>{if(q&&q.catAt)return q.catAt(f);const o={},k=q&&CATM.d[q.k]?q.k:shotAt(f)[0],d=CATM.d[k]||CATM.d.A;if(!d.a)d.a=Int8Array.from(atob(d[2]),c=>c.charCodeAt(0));const n=d[1],x=clamp(f-d[0],0,n-1.001),i=x|0,w=x-i;CATM.k.forEach((c,j)=>o[c]=((1-w)*d.a[j*n+i]+w*d.a[j*n+i+1])/127*CATM.s[j]);if(JX||JOURNEY)for(const h in CATX)CATX[h](o,f,k);return o;};
// what single moments of the journey add to this movement (27c_touch_second.js): (movement, frame, item) -> movement; puff: how far the hairs stand off (1 = as always)
const catAct=(mv,f,it)=>{for(const a of CATACT)mv=a(mv,f,it);return mv;};
const VS_RCAT=VS_RMESH.replace('uniform mat4 uM,','uniform float uSh,uHT;uniform vec2 uPuf;uniform vec3 uFlow;out float vSh;uniform mat4 uM,')
 // shells: the skin moved outwards; the hairs lie down along the air stream towards their tips
 .replace('void main(){vec4 w=uM*vec4(aP,1.);','void main(){vec3 fl=uFlow-aN*dot(uFlow,aN),of=(aN*uSh+fl*uSh*uSh*.95*uPuf.y)*aC.y*.0056*uPuf.x*(1.+.30*sin(aP.z*95.-uHT*24.+aP.x*50.+2.*sin(aP.y*60.)));vSh=uSh;vec4 w=uM*vec4(aP+of,1.);').replace('vec4(aQ,1.)','vec4(aQ+of,1.)');
const FS_RCAT=G_NOISE+G_PANO+G_LIGHT+G_RLIT+`uniform vec3 uFlow,uEyeL,uGz;uniform float uCell,uBlink,uPup,uDimL,uPxS;uniform vec2 uJx;uniform vec4 uEdge;in float vSh;uniform mat4 uM;
float h31(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}
void main(){float part=floor(vC.x*10.+.5),fur=vC.y,ao=vC.w;vec3 V=normalize(uEyeO-vP),N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 r=vR;float fw=length(fwidth(r));vec3 E=vE;
 if(part==3.){if(vSh>0.)discard;   // eye: white, a round black pupil that turns with the glance, a light spot
  float s=sign(r.x);vec2 q=(vC.yz-.5)*2.2;vec2 g=q-vec2(uGz.x*.30-s*.24,uGz.y*.28);float px=fw/.021,p=smoothstep(.50+uPup+min(px,.22),.50+uPup-min(px,.22),length(g*vec2(1.,.74))),lid=smoothstep(1.02-uBlink*1.9-px,1.02-uBlink*1.9+px,q.y+.10*q.x*q.x);
  vec3 a=mix(vec3(.96,.95,.92)*(1.-min(uDimL,1.)*.45),vec3(.006),p);a*=mix(1.,.55,smoothstep(.86,1.05,length(q)));lid=max(lid,smoothstep(.985-px*.7,.985+px*.7,length(q)));a=mix(a,vec3(.010,.010,.013),lid);vec3 c2=surf(a,N,V,mix(.16,.7,lid),.04,0.,.0,.35,0.,1.,mix(E,vec3(dot(E,vec3(.3,.5,.2)))*1.12,.6*(1.-lid)),vB);
  float hl=smoothstep(.13+px,.13-min(px,.12),length(g-vec2(-.18,.26)))*smoothstep(.40,.10,px);c2*=mix(1.,.22,p*(1.-lid));c2+=hl*(1.-lid)*(E*.7+uSunC*.10)*(uJx.x>0.?1.7:1.);outp(c2,0.);return;}
 if(part==4.){if(vSh>0.)discard;outp(surf(vec3(.80,.76,.74),N,V,.40,.04,.0,.0,.3,0.,ao,E,vB),0.);return;}
 if(part==5.){if(vSh>0.)discard;float th=sin(atan(r.x,-r.z)*150.)*.5+.5;outp(surf(vec3(.42,.022,.020)*(.86+.2*th),N,V,.55,.04,.3,.0,0.,0.,ao,E,vB),0.);return;}
 // the whiskers. In the one flight they go once a pixel is wider than they are: broken into white dots, others in each picture, they flickered beside cheek and backpack
 if(part==8.){if(vSh>0.||uJx.x>0.&&h31(floor(r*1500.))<smoothstep(.0009,.0018,uPxS*length(uEyeO-vP)))discard;vec3 L=E*.9+uSunC*.15;outp(vec3(.30)*L,0.);return;}
 // fur: each small cell of the skin carries one hair that gets thinner towards its tip. Seen from far the cells grow, so that a hair is never much finer than a pixel
 if(part>0.&&vC.z>.5&&vSh>0.)discard;float J=uJx.x>0.?1.:0.;float cs=max(uCell,fw*mix(1.05,.72,J)),bs=mix(.0011,.0007,J),lv=exp2(ceil(log2(cs/bs)))*bs;
 float fine=1.;if(uJx.y<0.){lv=exp2(ceil(log2(max(uCell,fw*.55)/bs)))*bs;fine=smoothstep(.45,1.9,lv/fw)*.55;}   // the one flight: never coarser than about a pixel, as the coat looks in the short film; the finer, the calmer
 vec3 g=r*mix(vec3(1.),vec3(1.,1.,.28),J)/lv,ci=floor(g),cf=g-ci-.5;float rn=h31(ci+part*7.),ln=.45+.55*rn;
 if(vSh>0.){if(fur<.06)discard;float w=length(cf-(vec3(h31(ci+3.),h31(ci+5.),h31(ci+9.))-.5)*.35),th=.74*(1.-pow(vSh/ln,1.6));if(vSh>ln||w>th)discard;}
 rn=mix(rn,.5,vC.z);if(uJx.y<0.)rn=mix(.5,rn,fine);vec3 T=normalize(mat3(uM)*uFlow+N*.55);T=normalize(T+(vec3(rn,h31(ci+1.),h31(ci+2.))-.5)*mix(.5,.13,J)*(1.-vC.z)*fine);
 float inner=part==0.?0.:vC.z;vec3 alb=mix(vec3(.0125,.0122,.0150),vec3(.020,.018,.021),mix(rn,.5,J*.8));alb=mix(alb,vec3(.62,.50,.50)*(1.-min(uDimL,1.)*.85),inner*.95);
 float dp=mix(mix(.30,.80,J),1.,fur>.06?smoothstep(-.05,.75,vSh):1.),a2=ao*mix(1.,dp,.8);vec3 c=alb*E*a2*1.05;
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*shadowAt(vP,normalize(vN)),uL2C*vF.x,uL3C*vF.y);
 for(int i=0;i<3;i++){vec3 L=Ls[i],H=normalize(L+V);float nl=dot(N,L),d=sat(nl*.8+.2),th=dot(T,H),s1=pow(sqrt(max(0.,1.-th*th)),42.),s2=pow(sqrt(max(0.,1.-th*th)),9.),bk=pow(sat(dot(-L,V)),3.)*pow(1.-sat(dot(N,V)),2.);
  c+=Lc[i]*dp*(alb*.318*d+(vec3(.015,.0155,.019)*s1*(1.-.6*J)+vec3(.0032,.0033,.0043)*s2)*sat(nl*.9+.12)*mix(ao,1.,.4)+vec3(.050,.045,.048)*bk*(nl*.5+.5));}
 // the sky in the coat: a soft cool sheen, brighter at the edge
 float nv=clamp(dot(N,V),0.,1.);c+=E*a2*(vec3(.0085,.0088,.0110)+vec3(.030,.031,.038)*pow(1.-nv,2.6))*(1.-inner*.4);
 if(uJx.x>0.){float rm=pow(1.-nv,3.4)*(1.-inner);c+=E*(vec3(.20,.205,.25)*rm*smoothstep(.35,.95,vSh)+vec3(.017,.0175,.022)*mix(1.,ao,.5)*(1.-inner)*mix(1.3,.8,vSh));for(int i=0;i<3;i++){vec3 L=Ls[i],H=normalize(L+V);float th=dot(T,H);c+=Lc[i]*dp*vec3(.050,.051,.060)*mix(1.4,.8,vSh)*pow(sqrt(max(0.,1.-th*th)),24.)*sat(dot(N,L)*.9+.15)*ao*(1.-inner);}}   // journey: sheen along the back, light in the fine fur of the outline
 if(J>0.){float near=(1.-smoothstep(.0018,.0042,fw))*(1.-inner),st=n3(r*vec3(520.,85.,140.)+vec3(n3(r*55.)*2.5,0.,0.));c*=1.+near*(st-.5)*(.55+.9*pow(1.-nv,1.5));}   // locks of fine hair along the body, only where the eye is near enough to see them
 if(inner>.3)c+=uSunC*shadowAt(vP+uSun*.012,vec3(0.))*sat(-dot(N,uSun))*vec3(.05,.012,.03)*inner;
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float k=dot(d,d);c+=uPtC[i]/(k+uPt[i].w)*(alb*.318+.004)*sat(dot(N,d/sqrt(k))*.7+.3);}
 if(uJx.y<0.&&inner>0.){vec3 w=vec3(.3,.5,.2),d=vec3(c.r,min(c.g,c.r*.51),min(c.b,c.r*.73));c=mix(c,d*.82*dot(d,w)/max(dot(c,w),1e-5),sat(inner*1.05));}   // the one flight: the inside of the ear is the dusty pink of the short film also where the light is not pink; the further from it, the darker
 if(uJx.y<0.){float hi=max(c.r,max(c.g,c.b)),lm=mix(.0135,.10,pow(1.-nv,4.))+clamp(inner,0.,1.)*2.;c*=hi>lm*.5?(lm*.5+lm*.5*(1.-exp(-(hi-lm*.5)/(lm*.5))))/hi:1.;}   // the one flight: black stays black in a flash of light, only the edge may glow
 if(uDimL>1.5)c+=vec3(.026,.034,.056)*(.06+1.9*pow(1.-nv,2.2))*mix(1.,ao,.6);   // in the glass wall: the evening sky lies on its coat
 if(uEdge.w>0.)c+=(uEdge.rgb*pow(1.-nv,2.4)*smoothstep(-.55,.55,dot(N,uL2))*mix(.6,1.,smoothstep(.2,.9,vSh))+uEdge.w*vec3(1.,.80,.58)*sat(dot(N,uSun)*.8+.2)*(.55+.45*vSh))*mix(1.,ao,.7)*(1.-.6*inner);   // alone in the dark at the end of the film (69f): the moon draws its outline, a breath of warm light lies on its front
 outp(c,0.);}`;
// a foreleg taken off the stick (only the journey asks for it: o.arm={L:0..1,R:0..1} of catMove): the baked one is drawn up under the chest, T1.foreleg (27b) draws the reaching one
const catArm=(A,x,y,z)=>{const a=(x<0?A.L:A.R)||0,w=a*sstep(-.155,-.20,y)*sstep(.012,-.004,z)*sstep(.058,.046,abs(x));return w>0?[mix(x,(x<0?-1:1)*.020,w*.8),mix(y,-.160+(y+.16)*.12,w),mix(z,-.012,w*.8)]:[x,y,z];};
// what it does with something that comes by. it.cat(f): values added to the baked movement at picture f, and paw: {to: place in her space, s: share 0..1, g: 1 right -1 left foreleg}.
// The baked forelegs are one with the belly: the one that reaches out sinks into it, and a leg of its own (CatArm) takes its place
const catAdd=(it,mv,f)=>{const a=it.cat&&it.cat(f);if(a)for(const k in a)mv[k]=k==='paw'?a.paw:(mv[k]||0)+a[k];return mv;};
class CatArm{constructor(){const N=this.N=16,H=this.H=26,R=[],c=[],I=[];for(let j=0;j<=H;j++)for(let i=0;i<=N;i++){const v=j/H,a=i/N*TAU,r=this.rad(v);R.push(cos(a)*r,-.155*v,sin(a)*r);c.push(0,mix(.55,.35,v),0,mix(.8,1,v));if(i<N&&j<H){const o=j*(N+1)+i,q=o+N+1;I.push(o,q,o+1,o+1,q,q+1);}}this.n=R.length/3;this.sh=new Sheet(this.n,new Uint32Array(I),new Float32Array(R),new Float32Array(c),.013);}
 rad(v){return v>.80?.0150*sqrt(max(0,1-((v-.875)/.127)**2))+.0004:mix(.021,.0118,sstep(0,.62,v))+.0008*sstep(.62,.8,v);}
 pose(s,out){const{N,H}=this,k=s.k,p=s.paw,g=p.g,at=(x,y,z)=>{const q=clamp((y*k-s.y0)/s.dy,0,s.C.length-1.001),l=q|0,w=q-l,a=s.C[l],b=s.C[l+1]||a;return[0,1,2].map(i=>mix(a[0][i],b[0][i],w)+a[3][i]*x*k+a[2][i]*z*k);};
  const S=at(g*.020,-.100,-.024),R0=at(g*.020,-.243,-.030),L=.155*k,u=p.s,l1=L*.47,l2=L*.53;let d=V.sub(p.to,S),l=V.len(d);d=V.mul(d,min(1,L*.985/l));const r0=V.sub(R0,S),e=V.add(V.mix(r0,d,u),V.mul(V.add(V.mul(s.X,g),V.mul(s.Z,-.6)),.020*k*sin(PI*u)));let le=V.len(e);const Lm=L*.985,Lr=clamp(le,L*.35,Lm),dn=V.mul(e,1/le),a=(l1*l1-l2*l2+Lr*Lr)/(2*Lr),h=sqrt(max(0,l1*l1-a*a)),pole=V.add(V.mul(s.Y,-.8),V.mul(s.Z,.7)),pn=V.norm(V.mad(pole,dn,-V.dot(pole,dn))),E=V.mad(V.mad(S,dn,a),pn,h),W=V.mad(S,dn,Lr);
  // the leg as a smooth bow through shoulder, elbow and paw; the paw bends a little further
  const P=v=>{const B=v<.5?V.mix(S,E,v*2):V.mix(E,W,v*2-1),q=V.add(V.add(V.mul(S,(1-v)*(1-v)),V.mul(E,2*v*(1-v))),V.mul(W,v*v));return V.mix(B,q,.55);};let up=s.X;
  for(let j=0,o=0;j<=H;j++){const v=j/H,c=P(v),t=V.norm(V.sub(P(min(1,v+.03)),P(max(0,v-.03)))),x=V.norm(V.mad(up,t,-V.dot(up,t))),y=V.cross(t,x),r=this.rad(v)*k;for(let i=0;i<=N;i++,o+=3){const a=i/N*TAU,ca=cos(a)*r,sa=sin(a)*r*(v>.8?.86:1);for(let m=0;m<3;m++)out[o+m]=c[m]+x[m]*ca+y[m]*sa;}}}
 update(s,s0){this.pose(s,this.sh.P);this.pose(s0.paw?s0:{...s0,paw:s.paw},this.sh.Q);this.sh.finish(1);}}
class Cat{constructor(){const m=this.legs(parseMesh('rider_cat.bm')),n=this.n=m.n,R=this.R=m.attr.pos,c=this.c=m.attr.cd;this.part=Uint8Array.from({length:n},(_,i)=>Math.round(c[4*i]*10));this.sh=new Sheet(n,m.idx,R,c,.013);this.p=new Prog('rcat',FS_RCAT,RAIR.vs(VS_RCAT));}
 // where it looks and how it sits at frame f; all in rider space
 state(it,O,f){const s=catShot(it),D=PI/180,P=it.P,T=O[BONE.broom],back=catBack(),cut=back||catFront()?catCut(it,f):0,st_=back?catSeat(cut):null,k=RCAT.k*(st_?st_.k:1),seat=back?catOnBrush(it.broom||BROOM0,st_.z):null,o=M.pt(T,seat?V.add(seat.p,[0,RCAT.rod-.005+RCAT.foot*k,0]):[0,RCAT.rod-.005+RCAT.foot*k,catZ(P)]),X=V.norm(M.dir(T,seat?seat.x:[1,0,0])),Y=V.norm(M.dir(T,seat?seat.y:[0,1,0])),Z=V.norm(M.dir(T,seat?seat.z:[0,0,1])),m=it.m,up=V.norm([m[1],m[5],m[9]]);if(JOURNEY&&T1.perch&&!back){const w=T1.perch();if(w>0){const q=V.add(M.pt(O[1],RIGDATA.shR),[.015,.030+RCAT.foot*k,.012]);for(let i=0;i<3;i++)o[i]=mix(o[i],q[i],w);o[1]+=.13*sin(PI*w);}}   // it jumps up on her shoulder to see the gull
  let[lk,el,cm]=spline(s.look,f),tilt=s.tilt||0;const wd=it.takeoff<7773&&(JOURNEY||JX)?it.mix:null,g=wd?wd.b+f-it.f:0;   // after the blast cloth and movement pass over from one recording to another (27d): the cat's as well, else its head would jump
  if(wd){const q=catShot({...it,f:wd.b}),L=spline(q.look,g);lk=mix(lk,L[0],wd.t);el=mix(el,L[1],wd.t);cm=mix(cm,L[2],wd.t);tilt=mix(tilt,q.tilt||0,wd.t);}
  const calm=d=>{const a=catCalm(it.q,f-d);if(!wd)return a;const b=catCalm(it.q,g-d);for(const k in a)if(typeof a[k]==='number'&&typeof b[k]==='number')a[k]=mix(a[k],b[k],wd.t);return a;};
  const t=catClock(it,f);lk+=2.2*sin(t*1.9)+1.3*sin(t*4.3+1);el+=1.2*sin(t*2.7+2);lk*=1-cut;el=mix(el,3,cut);cm*=1-cut;tilt*=1-cut;
  // the feet hold the stick; from there upwards the body swings, crouches, and the shoulders turn with the glance
  const spd=(JOURNEY||JX)&&typeof TEMPO!=='undefined'?TEMPO.rate:1,mv=catRide(catAdd(it,catAct(calm(0),f,it),f),cut,t),mt=[2,4,6].map(d=>catRide(catAct(calm(d*spd),f-d*spd,it),cut,catClock(it,f-d*spd))),lx=mv.lx+tilt*(1-.4*mv.cr),lz=mv.lz-.30*mv.cr;lk+=mv.hy/D;el+=mv.hp/D;const tw=clamp(lk*D,-1.4,1.4)*.30;
  // middle line from the feet to the neck
  const N=27,C=[],y0=-RCAT.foot*k,dy=.0142*k,st=1+mv.sq-.15*mv.cr;let p=V.mad(o,Y,y0);for(let i=0;i<N;i++){const y=y0+i*dy,g=sstep(y0*.9,.03,y),h=sstep(y0*.62,-.01,y),d=V.norm(V.mad(V.mad(Y,X,lx*g+.10*mv.sw*g),Z,lz*g)),z0=V.norm(V.mad(Z,d,-V.dot(Z,d))),x0=V.cross(d,z0),z=V.mad(V.mul(z0,cos(tw*h)),x0,-sin(tw*h));C.push([p,d,z,V.cross(d,z)]);p=V.mad(p,d,dy*mix(1,st,sstep(0,4,i)));}
  const neck=RCAT.neck*k,j=(neck-y0)/dy,j0=min(N-2,floor(j)),hp=V.mix(C[j0][0],C[j0+1][0],j-j0);
  // head: upright in the world as far as the neck allows, looking ahead, aside or at the camera
  const fwd=[0,0,-1],hu=V.norm(V.add(V.mul(up,.72),V.mul(C[j0][1],.55)));let a=V.norm(V.sub(fwd,V.mul(hu,V.dot(fwd,hu)))),rt=V.cross(a,hu),yaw=lk*D;if(cm>0&&it.cw){const q=V.sub(M.pt(M.invRigid(m),[it.cw[12],it.cw[13],it.cw[14]]),hp),w=clamp(Math.atan2(V.dot(q,rt),V.dot(q,a)),-1.7,1.7);yaw=mix(yaw,w,cm);}
  const e=el*D,h=V.add(V.mul(a,cos(yaw)),V.mul(rt,sin(yaw))),F=V.add(V.mul(h,cos(e)),V.mul(hu,sin(e))),hx=V.norm(V.cross(F,hu)),hy=V.cross(hx,F);
  return{o,k,X,Y,Z,C,y0,dy,hp,H:[hx,hy,V.mul(F,-1)],eR:mv.eR,eL:mv.eL,br:1+.014*sin(t*7.5),t,gz:[clamp(mv.ex+.15*yaw,-.8,.8),clamp(mv.ey,-.7,.7)],bk:mv.bl,pR:mv.pR,pL:mv.pL,arm:mv.arm,sw:mv.sw,aR:mv.aR,aL:mv.aL,puff:mv.puff||1,pup:mv.pup||0,paw:mv.paw&&mv.paw.s>.001?mv.paw:null,mv,cut,tl:[mv,...mt].map(m=>[m.tx,m.tz])};}
 // two more front legs (part 9, left then right) that stay folded up inside the body until s.aL / s.aR = [x,y,z of the paw, w] (space of the cat, from its shoulder; w 0..1) lets one reach out
 legs(m){const S=10,T=15,n0=m.n,n1=2*(S*T+2),P=new Float32Array((n0+n1)*3),C=new Float32Array((n0+n1)*4),I=[];P.set(m.attr.pos);C.set(m.attr.cd);this.n0=n0;this.lg=[S,T];for(let g=0;g<2;g++){const o=n0+g*(S*T+2);for(let t=0;t<T;t++)for(let i=0;i<S;i++){const a=i/S*TAU,v=o+t*S+i;P.set([g*.5+1+.016*cos(a),t/(T-1)*.15,1+.016*sin(a)],v*3);if(t<T-1){const b=o+t*S+(i+1)%S;I.push(v,b,v+S,b,b+S,v+S);}}
   P.set([g*.5+1,-.01,1],(o+S*T)*3);P.set([g*.5+1,.16,1],(o+S*T+1)*3);for(let i=0;i<S;i++){I.push(o+S*T,o+(i+1)%S,o+i,o+S*T+1,o+(T-1)*S+i,o+(T-1)*S+(i+1)%S);}for(let v=o;v<o+S*T+2;v++)C.set([.9,.55,0,1],v*4);}
  const X=new Uint32Array(m.idx.length+I.length);X.set(m.idx);X.set(I,m.idx.length);return{...m,n:n0+n1,attr:{...m.attr,pos:P,cd:C},idx:X};}
 reach(s,out){const{C,k}=s,[S,T]=this.lg,j=clamp((-.080*k-s.y0)/s.dy,0,C.length-2)|0,[q,B,D,A]=C[j],at=(x,y,z)=>[0,1,2].map(i=>q[i]+k*(A[i]*x+B[i]*y+D[i]*z));[s.aL,s.aR].forEach((r,h)=>{const g=h?1:-1,o=this.n0+h*(S*T+2),put=(v,p)=>{out[3*v]=p[0];out[3*v+1]=p[1];out[3*v+2]=p[2];};if(!r||r[3]<.01){const p=at(g*.02,-.03,.02);for(let v=o;v<o+S*T+2;v++)put(v,p);return;}
   // shoulder, elbow (bends down and back), paw; at rest straight down beside the other leg
   const w=r[3],a=[g*.024,-.012,-.012],c=V.mix([g*.022,-.155,-.022],r,w),d=V.sub(c,a),L=V.len(d),h_=sqrt(max(0,.0072-L*L*.25))*.8,b=V.add(V.mad(a,d,.48),V.mul(V.norm([g*.35,-.8,.55]),h_)),pt=u=>{const e=1-u;return[0,1,2].map(i=>e*e*a[i]+2*e*u*(2*b[i]-.5*(a[i]+c[i]))+u*u*c[i]);};
   for(let t=0;t<T;t++){const u=t/(T-1),p=pt(u),n=V.norm(V.sub(pt(min(1,u+.05)),pt(max(0,u-.05)))),x=V.norm(V.cross(n,[0,.3,1])),y=V.cross(x,n),R=(.0205-.0095*sstep(0,.55,u)+.0065*sstep(.72,.90,u))*(t===T-1?.62:1);for(let i=0;i<S;i++){const e=i/S*TAU;put(o+t*S+i,at(...[0,1,2].map(m=>p[m]+R*(x[m]*cos(e)+y[m]*sin(e)))));}}
   put(o+S*T,at(...a));put(o+S*T+1,at(...V.mad(c,V.norm(V.sub(c,pt(.95))),.006)));});}
 pose(s,out){this.reach(s,out);const{R,part,n}=this,{o,k,X,Y,Z,C,H,hp}=s,ce=[cos(s.eL),cos(s.eR)],se=[sin(s.eL),sin(s.eR)],c4=this.c;for(let i=0,j=0;i<this.n0;i++,j+=3){let x=R[j],y=R[j+1],z=R[j+2],p=part[i],q,A,B,D;
   if(p>0&&p<5||p===8){if(p===2){const g=sstep(.122,.150,y),e=x>0?1:0,c=mix(1,ce[e],g),w=se[e]*g,dy=y-.122,dz=z-.010;y=.122+dy*c-dz*w;z=.010+dz*c+dy*w;}x*=k;y*=k;z*=k;q=hp;[A,B,D]=H;}
   else{if(p===0){const l=c4[4*i+2]/.45;if(l>0){const u=min(2.99,l*3),i0=u|0,w=u-i0,T0=s.tl[i0],T1=s.tl[i0+1],w2=l*l;   // the tail: its end follows later than its root
      x+=w2*(.150*mix(T0[0],T1[0],w)+.022*sin(s.t*3.1-l*3.4)+.010*sin(s.t*8.3-l*6));z+=w2*.085*mix(T0[1],T1[1],w);y+=w2*(.018*sin(s.t*2.3-l*4)-.05*abs(mix(T0[0],T1[0],w)));}
     else if(z<-.004&&y<-.13){const ax=abs(x),q=sstep(.0265,.0205,ax)*sstep(-.13,-.235,y),v=(x>0?s.pR:s.pL)*q;   // front paws
      if(v>0){const a=x>0?s.sw:0;y+=v*mix(.030,.075,a);z-=v*mix(.010,.062,a);x+=(x>0?1:-1)*v*mix(.002,.034,a);}if(s.paw&&s.paw.g*x>-.002){const v=sstep(0,.12,s.paw.s)*sstep(.036,.030,ax)*sstep(-.120,-.150,y);z=mix(z,.004,v);x=mix(x,s.paw.g*max(.012,ax),v*.3);y=mix(y,max(y,-.236),v);}}if(s.arm)[x,y,z]=catArm(s.arm,x,y,z);const g=1+(s.br-1)*sstep(-.2,-.05,y);x*=g;z*=g;}x*=k;y*=k;z*=k;const g=clamp((y-s.y0)/s.dy,0,C.length-1.001),l=g|0,w=g-l,a=C[l],b=C[l+1],ex=max(0,y-(s.y0+(C.length-1)*s.dy))+min(0,y-s.y0),m=e=>[a[e][0]+(b[e][0]-a[e][0])*w,a[e][1]+(b[e][1]-a[e][1])*w,a[e][2]+(b[e][2]-a[e][2])*w];q=m(0);B=m(1);D=m(2);A=m(3);y=ex;}
   out[j]=q[0]+A[0]*x+B[0]*y+D[0]*z;out[j+1]=q[1]+A[1]*x+B[1]*y+D[1]*z;out[j+2]=q[2]+A[2]*x+B[2]*y+D[2]*z;}}
 update(it,O,O0){if(typeof CATR!=='undefined'&&CATR.update(this,it,O,O0))return;if(typeof TAKECAT!=='undefined'&&TAKECAT.update(this,it,O,O0))return;const s=this.s=this.state(it,O,it.f);this.pose(s,this.sh.P);this.pose(this.state({...it,P:it.P0||it.P},O0,it.f0),this.sh.Q);this.sh.finish(1);this.fl=null;if(s.paw){(this.fa||=new CatArm()).update(s,this.state({...it,P:it.P0||it.P},O0,it.f0));this.fl=this.fa.sh;}}
 draw(U,k,eye){if(typeof CATR!=='undefined'&&CATR.on())return CATR.draw(this,U,k,eye);const d=V.len(V.sub(this.s.hp,eye)),px=U.uPxS*d,J=JOURNEY||JX,ns=px>.004?(J?8:6):J&&px<.0016?24:12;for(const h of this.fl?[this.sh,this.fl]:[this.sh])RAIR.run(VS_RCAT,h,U);this.p.use({...U,uCell:J?max(.0007,px*.62):max(.0011,px*.85),uFlow:V.norm([.16*sin(this.s.t*2.9)+.08*sin(this.s.t*7.7),-.22+.12*sin(this.s.t*4.1),1]),uGz:[...this.s.gz,0],uBlink:this.s.bk,uPup:this.s.pup||0,uPuf:[this.s.puff*(J?1.3:1),1/this.s.puff],uSh:0});gl.bindVertexArray(this.sh.vd);for(let i=0;i<=ns;i++){this.p.set('uSh',i/ns*.98);gl.drawElements(gl.TRIANGLES,this.sh.ni,gl.UNSIGNED_INT,0);}if(this.fl){gl.bindVertexArray(this.fl.vd);for(let i=0;i<=ns;i++){this.p.set('uSh',i/ns*.98);gl.drawElements(gl.TRIANGLES,this.fl.ni,gl.UNSIGNED_INT,0);}}}}
