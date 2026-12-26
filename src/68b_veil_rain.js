// ---------- a front of rain over the sea: the link between two worlds that both lie close above the water ----------
// It stands still on the sea and she flies into it: a dark deck of cloud whose edge passes over her, below it the grey curtain of rain, its shadow on the water, drops that rush past.
// All lengths in the axes of the flight (VEILS.cloud.see): z along her way, 0 where the worlds change, 2.3 a picture; the sea lies L.sea below the eye at the change, on both sides.
const FS_VRAIN=`precision highp sampler3D;in vec2 uv;out vec4 o;uniform mat4 uFl;uniform vec3 uPos,uLoA,uLoB,uHiA,uHiB,uGlow;uniform vec4 uBk,uDk;uniform float uF,uAsp,uT,uSea,uMin,uThin,uSeed,uGl,uGx,uLine,uScn,uFar,uPs,uSky;uniform vec3 uLi;uniform sampler3D uNoi;uniform sampler2D uDep;
// uBk: the curtain from, to, softness, density | uDk: the deck from, to, height, cover | uMin: least cover, uThin: thin rain everywhere
float nz(vec2 p,float s){return textureLod(uNoi,vec3(p*s,.31+uSeed),0.).r;}
// billows of the underside, heavy bellies and gaps between them; the difference to the place a little towards the light gives them relief
const mat2 Q=mat2(.8,.6,-.6,.8);vec2 bend(vec2 P){vec2 q=P+46.*(vec2(nz(P,.0061),nz(Q*P+91.,.0061))-.5);q+=15.*(vec2(nz(Q*q,.019),nz(q+57.,.019))-.5);return q;}
float bil(vec2 q){return nz(Q*q,.0062)*.50+nz(Q*Q*q+31.,.0135)*.28+nz(Q*Q*Q*q,.031)*.15+nz(q+13.,.066)*.07;}
void main(){vec3 rd=normalize(mat3(uFl)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));rd.z=-rd.z;float eh=max(.4,uPos.y+uSea),H=uDk.z,ts=rd.y<-1e-4?eh/-rd.y:1e5,td=rd.y>1e-4?(H-eh)/rd.y:1e5;
 if(uScn>0.){float z=texture(uDep,uv).z;if(z>0.&&z<2e4){ts=min(ts,z*uScn);td=max(td,1e5);}}   // ships and rocks stand in front of what lies behind them (uScn: units of the flight in one of the world)
 float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float mx=smoothstep(-70.,60.,uPos.z);vec3 lo=mix(uLoA,uLoB,mx),hi=mix(uHiA,uHiB,mx),c=vec3(0.);float a=0.;
 // the underside of the deck
 float bw=1.;if(rd.y>.02){vec2 P=(uPos.xz+rd.xz*(H-eh)/(rd.y+.30)*1.25+vec2(uT*2.2,0.))*(1.-uPs);P=bend(P);float b0=bil(P),b1=bil(P+vec2(7.,-12.));bw=1.+smoothstep(.02,.20,rd.y)*(clamp((b0-b1)*2.6,-.20,.24)+1.05*(smoothstep(.30,.70,b0)-.5)*.55);}   // seen as a vault, so that the billows do not run together into rays at the horizon
 float fk=smoothstep(0.,600.,uFar);   // the front still far off: its billows are smaller than the eye can tell apart and would boil as dark spots over the far coast, so it is one even bank there
 if(td<mix(6e3,2e4,fk)&&uDk.w>0.){vec2 P=uPos.xz+rd.xz*td;float even=fk*smoothstep(900.,2600.,td),n=mix(nz(P+vec2(uT*3.,0.),.0021)*.6+nz(P,.0075)*.28+nz(P,.023)*.12,.5,even),z=P.y+mix(nz(P,.0032)-.5,0.,even)*300.,k=smoothstep(uDk.x,uDk.x+90.,z)*(1.-smoothstep(uDk.y,uDk.y+160.,z));k=smoothstep(.0,.75,k*1.5-(1.-n)*.55*(1.-k*k));
  vec3 d=mix(hi*.72,mix(hi,lo,.35),smoothstep(.34,.66,n));d=mix(d,lo*1.08,exp(-pow((z-uDk.x-25.)/70.,2.))*.55);   // the edge still takes some light
  d=mix(d,lo,1.-exp(-td*.0011))*mix(bw,1.,even);a=k*uDk.w*(1.-.9*even)*(1.-fk*smoothstep(7e3,2e4,td));c=d*a;}
 // its shadow on the sea
 if(ts<4e3){vec2 P=uPos.xz+rd.xz*ts;float z=P.y+(nz(P,.0032)-.5)*160.*(1.-fk),k=smoothstep(uDk.x-60.,uDk.x+120.,z)*(1.-smoothstep(uDk.y-60.,uDk.y+160.,z))*.42*uDk.w*(1.-fk*smoothstep(700.,1800.,ts));c=hi*.30*k;a=k;}
 // the curtain: how much rain lies on the way of the eye, down to the water or up to the deck
 float T=min(min(ts,td),900.),od=0.,sh=0.,w=0.,pt=0.;
 for(int i=0;i<14;i++){float q=(float(i)+1.)/14.,t=q*q*T,m=mix(pt,t,jt);vec2 P=uPos.xz+rd.xz*m;float s=nz(vec2(P.x,P.y*.45),.0052),r=smoothstep(uBk.x-uBk.z,uBk.x+uBk.z,P.y+(s-.5)*70.)*(1.-smoothstep(uBk.y-uBk.z,uBk.y+uBk.z*2.,P.y+(s-.5)*50.)),e=(r*uBk.w*(.55+.9*smoothstep(.25,.75,s))+uThin)*(t-pt),v=e*exp(-od);od+=e;sh+=v*s;w+=v;pt=t;}
 float up=smoothstep(-.012,.03,rd.y),b=mix(1.-exp(-od),mix((1.-exp(-od))*.55*exp(-rd.y*3.),max(1.-exp(-od*4.),uMin),uSky),up);bw=mix(1.,bw,uSky);   // uSky 0: the sky belongs to the front of 68d, here only the rain close by dims itsh=w>1e-4?sh/w:.5;
 float az=atan(rd.x,max(rd.z,.05)),fall=textureLod(uNoi,vec3(az*1.5+rd.y*.35,rd.y*.25+uT*.05,.7),0.).r*.6+textureLod(uNoi,vec3(az*5.3+rd.y*1.2,rd.y*.5+uT*.11,.2),0.).r*.4;   // strands of falling rain, slanting a little
 vec3 g=mix(lo,hi,smoothstep(-.02,.42,rd.y));g*=mix(.90,1.08,smoothstep(.2,.8,sh))*mix(.86,1.13,smoothstep(.30,.70,fall))*mix(1.,.80+.42*smoothstep(.32,.62,textureLod(uNoi,vec3(az*.62+.2,rd.y*.10,.45),0.).r),up*smoothstep(.55,.05,rd.y));g*=mix(1.,bw,.72);g=mix(g,g*vec3(.80,.88,.95),smoothstep(0.,-.45,rd.y)*.8);
 float gx=rd.x-uGx;g=mix(g,uGlow,uGl*exp(-gx*gx*5.-rd.y*rd.y*30.));if(uLine>0.){float n1=textureLod(uNoi,vec3(rd.x*.9+.3,.37,.6),0.).r,n2=textureLod(uNoi,vec3(rd.x*2.7,rd.y*5.,.15),0.).r,hh=.009+.030*smoothstep(.3,.75,n1);g=mix(g,uGlow*vec3(1.04,1.,.90),uLine*exp(-gx*gx*3.4)*smoothstep(-.012,.006,rd.y)*exp(-max(rd.y,0.)/hh)*mix(.35,1.,smoothstep(.32,.62,n2))*mix(.7,1.,smoothstep(.3,.7,fall)));}   // the light on the horizon shows through the rain as a thin line first

 if(uPs>0.)g/=1.+max(dot(g,vec3(.3,.55,.15))-.50,0.)*2.2*up;   // no glaring gaps under the front
 if(uLi.y>0.){float e=rd.x/max(rd.z,.1)-uLi.x;g+=vec3(.26,.27,.36)*uLi.y*exp(-e*e*1.6-rd.y*rd.y*2.2);}   // lightning in the rain
 c=c*(1.-b)+g*b;a=a*(1.-b)+b;o=vec4(c,a);}`;
VEILS.rain={
 // like VEILS.cloud.see, but lying level: up is the true up of the two worlds, so that the sea stays the sea however she rises or sinks
 see(x,L){const q=journeyView(L.j,x),v=2.3,h=L.hold/2,up=V.norm(V.mix(q.a.up,q.b.up,q.m)),lv=(e)=>V.norm(V.mad(e.dir,e.up,-V.dot(e.dir,e.up))),d0=V.mix(lv(q.a),lv(q.b),q.m),d=V.norm(V.mad(d0,up,-V.dot(d0,up))),r=V.norm(V.cross(d,up)),k=v/(x<=0?q.a.step:q.b.step),t=[12,13,14].map(i=>q.rel[i]*k),Q=[0,1,2].map(i=>M.dir(q.rel,[+(i===0),+(i===1),+(i===2)])),z=x<-h?-v*h:x>h?v*h:v*x,m=[];
  for(const c of Q)m.push(V.dot(c,r),V.dot(c,up),-V.dot(c,d),0);return{m:[...m,0,0,0,1],pos:[V.dot(t,r),V.dot(t,up),V.dot(t,d)+z],F:this.lens(x,L,h)||q.F,k,q,r,up,d};},
 // the lens of this very picture: over the coast it changes on the way
 lens(x,L,h){const i=x<-h?L.j:x>h?L.j+1:-1;if(i<0)return 0;const l=LEGS[i];return CAMS[l.k](clamp(l.a+JT().cut[L.j]+x-JT().leg[i].from,l.a,l.b-.01)).F;},
 // the frame of the front before (P) in that of front L: one fixed turn and shift, read where one world sees both. to(p): a place of L in the frame of P, back(p): the other way
 join(P,L){return L.joined||=(()=>{const T=JT(),n=T.cut[L.j]-L.hold/2-2,a=this.see(n-T.cut[P.j],P),b=this.see(n-T.cut[L.j],L),s=a.k/b.k,S=[1,1,-1],col=(q,i)=>[0,1,2].map(c=>q.m[i*4+c]*S[c]),R=[0,1,2].map(r=>[0,1,2].map(c=>[0,1,2].reduce((t,i)=>t+col(a,i)[r]*col(b,i)[c],0)));
  const tu=v=>R.map(r=>V.dot(r,v)),un=v=>[0,1,2].map(c=>R[0][c]*v[0]+R[1][c]*v[1]+R[2][c]*v[2]);return{s,S,tu,un,to:p=>V.add(a.pos,V.mul(tu(V.sub(p,b.pos)),s)),back:p=>V.add(b.pos,V.mul(un(V.sub(p,a.pos)),1/s))};})();},
 // the rocks of the front before stand on when the worlds change: from the change on they are seen by way of the next front, whose way runs on
 before(L){const P=LINKS[L.j-1];return P&&P.type==='rain'&&P.stays?P:null;},
 past(J){const o=[];for(const{x,L}of J.seen){const P=L.type==='rain'&&this.before(L),y=P&&J.n-JT().cut[P.j];if(!P||x<-L.hold/2-1||y>P.out)continue;const q=this.see(x,L),g=this.join(P,L),m=[0,1,2].flatMap(i=>[...g.tu([0,1,2].map(c=>q.m[i*4+c]*g.S[c])).map((v,c)=>v*g.S[c]),0]);o.push({x:y,L:P,q:{...q,m:[...m,0,0,0,1],pos:g.to(q.pos),k:q.k*g.s},on:{x,L}});}
  // and those of the front that comes next stand there before the worlds change: she sees them come out of the rain from afar, by way of this one
  for(const{x,L}of J.seen){const N=L.type==='rain'&&L.stays&&LINKS[L.j+1];if(!N||N.type!=='rain'||x<-150||x>L.hold/2+1)continue;const q=this.see(x,L),g=this.join(L,N),m=[0,1,2].flatMap(i=>[...g.un([0,1,2].map(c=>q.m[i*4+c]*g.S[c])).map((v,c)=>v*g.S[c]),0]);o.push({x:J.n-JT().cut[N.j],L:N,q:{...q,m:[...m,0,0,0,1],pos:g.back(q.pos),k:q.k/g.s}});}return o;},
 left(L){const P=this.before(L);return P?L.lefts||=P.rocks.map(r=>[...this.join(P,L).back([r[0],0,r[1]]).filter((v,i)=>i!==1),r[2]/this.join(P,L).s,r[3]/this.join(P,L).s]).filter(r=>r[1]>-150&&Math.abs(r[0])<130).sort((a,b)=>a[1]-b[1]):[];},
 // how deep she is in the rain, 0..1
 deep(x,L){const v=2.3,z=x*v,b=L.bank;return sstep(b[0]-b[2],b[0]+b[2]*.8,z)*sstep(b[1]+b[2]*1.6,b[1]-b[2]*.5,z);},
 draw(x,L,J,later){const p=this.p||=new Prog('vrain',FS_VRAIN),rt=this.rt||=new RT(W>>1,H>>1,1),q=this.see(x,L),k=L.on?L.on(x):1,fr=L.front?FRONT.under(x,L,J,q):L.storm?FRONT.after(J,L):[];if(k<=.002&&!(L.stays&&x>0))return fr.length?[...fr,...FRONT.over(x,L,q,J)]:null;rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  const D=this.deep(x,L),far=L.far?L.far(x):0;fsq(p,{uNoi:cloudTile(),uFl:q.m,uPos:q.pos,uF:q.F,uAsp:ASP,uT:x/30,uFar:far,uSea:L.sea??3.3,uBk:[L.bank[0]+far,L.bank[1]+far,L.bank[2],L.bank[3]*k],uDk:[L.deck[0]+far,L.deck[1]+far,L.deck[2],L.deck[3]*k],uMin:(L.least??.5)*D*D,uThin:(L.thin?L.thin(x):0),uSeed:(L.seed||0)*.137,
   uLoA:L.lo[0],uLoB:L.lo[1],uHiA:L.hi[0],uHiB:L.hi[1],uPs:L.vault?1-L.deck[2]/L.vault:0,uLi:L.front?(l=>l?[l[4],l[3],0]:[0,0,0])(FRONT.light(x).sort((a,b)=>b[3]-a[3])[0]):[0,0,0],uGlow:L.glowC||[1,.8,.6],uGl:L.glow?L.glow(x):0,uGx:L.glowX||0,uLine:L.line?L.line(x):0,uDep:POST.dep||POST.env.tex[1],uSky:L.front||L.storm?0:1,uScn:J&&!'AGHN'.includes(LEGS[J.leg].k)?q.k:0});
  const so=this.so||=new RT(W>>1,H>>1,1);so.bind();fsq(this.sp||=new Prog('rsoft',FS_VSOFT),{uC:rt.tex[0]});const out=[...fr,{tex:so.tex},...(L.front?FRONT.over(x,L,q,J):[])];
  if(L.water&&!later)out.push(RAINSEA.solid(x,L,J,q));   // after the splashes: a rock hides what falls on the water behind it
  return out;},
 // drops between the lens and her: 68h_rain.js
 front(x,L,J){return RAINX.front(x,L,J);},
 haze(x,L){const d=this.deep(x,L);return d>.02?[(L.front?.05:.26)*d,V.mix(L.lo[0],L.lo[1],sstep(-20,20,x))]:null;},
 tint(x,L){const d=this.deep(x,L),t=V.mix([1,1,1],[.84,.87,.94],d);if(!L.front&&!L.storm)return t;/* one storm over all three worlds: X is its own count of pictures */const X=L.front?x:x+JT().cut[L.j]-JT().cut[L.j-1],s=FRONT.shade(X)*(1-FRONT.lit(X)),f=FRONT.light(X).reduce((m,v)=>max(m,v[3]),0),b=sstep(100,122,X),e=L.front?s*sstep(-150,-60,X)*(1-sstep(-26,4,X))*(1-.5*min(1,f)):0;/* her light is still that of the afternoon until the next world takes over: here it goes with the light of the sea */return t.map((v,i)=>v*mix(1,[.60,.66,.76][i],e)*mix(1,mix([.80,.86,.95][i],[.60,.66,.76][i],b),s)*(1+.16*f));}};
