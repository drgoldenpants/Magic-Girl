// ---------- the rain of the storm (one flight only): what falls between the eye and the sea ----------
// Drops fall on straight lines, slanting by the wind and by her own speed. Seen from her they all come along one axis (RAINX.axis), so the rain is laid on seven tubes round that axis: near ones with a few broad soft streaks,
// far ones with many short fine ones. On each tube a drop runs evenly and keeps its length, strength and place: nothing is drawn anew from picture to picture. Behind the last tube only curtains are left that move with the gusts.
// A drop has no colour of its own: it shows the light of the whole sky. Before the bright horizon it is lost, before dark rock it is seen, and a flash lights it up.
const G_RAINX=`precision highp sampler3D;uniform sampler3D uNoi;
float rnz(vec3 p){return textureLod(uNoi,p,0.).r;}
vec4 rh4(vec2 p,float s){return fract(sin(vec4(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9)),dot(p,vec2(77.3,157.1)))+s)*43758.5453);}
`;
const FS_RAINX=G_RAINX+`in vec2 uv;out vec4 o;uniform mat4 uFl;uniform float uF,uAsp,uN,uAm,uPx,uEh,uWet;uniform vec2 uGo;uniform vec3 uAx,uCol,uLi;uniform sampler2D uHer,uStSea;uniform float uOwn;uniform vec4 uDr[18],uDe[18],uMe;uniform float uSo;
// radius of the tube, streaks round it, length of a cell along it, half width of a streak | share of cells with a drop, strength
const vec4 TU[7]=vec4[7](vec4(1.15,11.,11.,.030),vec4(2.4,41.,6.,.0135),vec4(4.1,83.,4.6,.0125),vec4(7.2,163.,4.0,.0135),vec4(12.,271.,3.7,.017),vec4(20.,401.,3.6,.023),vec4(34.,601.,4.4,.034));
const vec2 TS[7]=vec2[7](vec2(.62,.26),vec2(.56,.44),vec2(.60,.56),vec2(.68,.60),vec2(.74,.54),vec2(.80,.46),vec2(.88,.40));
void main(){vec2 sc=(uv*2.-1.)*vec2(uAsp,1.);vec3 rd=normalize(mat3(uFl)*vec3(sc/uF,-1.));rd.z=-rd.z;
 vec3 e1=normalize(cross(uAx,vec3(0.,0.,1.))),e2=cross(uAx,e1);float c0=dot(rd,uAx),s0=max(sqrt(max(1.-c0*c0,0.)),.03),ct=c0/s0,ph=atan(dot(rd,e2),dot(rd,e1))/6.2831853+.5;
 float her=texture(uHer,uv).a,fr=0.,bk=0.;
 // gusts: sheets of denser rain that drive past
 float gs=rnz(vec3(ph*2.+uN*.0015,ct*.10+uN*.013,.31));
 for(int k=0;k<7;k++){vec4 T=TU[k];float fk=float(k),t=T.x/s0,gy=ph*T.y+fk*.37,cl=mod(floor(gy),T.y);vec4 q=rh4(vec2(cl,fk*7.),3.1);
  float gx=(T.x*ct+1.9*uN*(.84+.32*q.x))/T.z+q.y*17.,id=floor(gx);vec4 h=rh4(vec2(id,cl),fk*5.3+1.7);if(h.x>TS[k].x*uAm*1.75)continue;
  float sh=rnz(vec3(cl/T.y*5.+fk*.21,id*T.z*.021,.13+fk*.11)),de=TS[k].x*uAm*(.25+1.5*smoothstep(.34,.66,sh)),on=smoothstep(0.,.10,de-h.x);if(on<=0.)continue;
  float ln=min(.95*(.45+1.15*h.y)/T.z,.9),x=(fract(gx)-h.z*(1.-ln))/ln;if(x<0.||x>1.)continue;
  float y=(fract(gy)-.5-(h.w-.5)*.62)*6.2831853*T.x/T.y,w0=T.w*(.6+.9*h.y*h.w),w=max(w0,.80*uPx*t),st=.30+.70*pow(fract(h.w*7.31+h.z*3.7),2.2);
  float ll=.95*(.45+1.15*h.y)*s0*s0/T.x,lw=w/t;   // seen head-on a drop is hardly longer than wide
  float v=on*st*TS[k].y*min(1.,w0/w)*ll/(ll+1.5*lw)*exp(-y*y/(w*w))*smoothstep(0.,.30,x)*smoothstep(1.,.55,x)*(.82+.18*sin(x*(9.+14.*h.z)+h.x*40.));
  if(k<3)fr+=v;else bk+=v;}
 bk*=1.-her;   // she hides what falls behind her
 // the far rain: grey curtains and shafts (times ph only whole numbers: the tile must meet itself where the turn closes)
 float n1=rnz(vec3(ph*5.+uN*.0011,ct*.16+uN*.0050,.57)),n2=rnz(vec3(ph*19.-uN*.0016,ct*.42+uN*.018,.83)),cu=smoothstep(.40,.68,n1*.68+n2*.32)*smoothstep(-.05,.05,rd.y)*smoothstep(.62,.08,rd.y)*smoothstep(110.,40.,uEh)*uAm*(1.-her);   // under the cloud only
 // where the rain strikes her: a thin mist of burst drops over every upper edge
 float up=0.;{vec2 d=vec2(uAx.x*-.004,.011);float hh=rh4(floor(gl_FragCoord.xy*.5),1.).x;for(int i=0;i<6;i++){float k=(float(i)+.3+.4*hh)/6.;up+=texture(uHer,uv-d*1.7*k+vec2((fract(float(i)*.618)-.5)*.006,0.)).a*(1.-k)*.36;}up*=(1.-her)*(.35+.65*smoothstep(.35,.65,rnz(vec3(uv*vec2(9.,5.),uN*.031))))*uAm;}
 // she is wet through: cloth, straw and hair darker and fuller, what is lit on them shines. Drops burst on her upper edges: small broken rings, each at a place of its own that moves with her
 float dk=0.,gl0=0.,bu=0.;if(uSo>0.){vec4 c=texture(uHer,uv);if(her>.02){vec2 g=vec2(.010/uAsp,.010)*max(.35,uMe.z*.9);vec3 K=vec3(.3,.55,.15);
   float l=dot(c.rgb,K)/her,m=0.,w=0.;for(int i=0;i<6;i++){float a=float(i)*1.0472+.3;vec4 s=texture(uHer,uv+g*1.5*vec2(cos(a),sin(a)));m+=dot(s.rgb,K);w+=s.a;}m=(m+l)/(w+1.);   // the shine lies on whole folds, never on single straws
   dk=uSo*her*(.46-.10*smoothstep(.3,.8,l));gl0=uSo*her*.085*smoothstep(.20,.46,m)*smoothstep(4.5,6.,w);}
  float sm=smoothstep(.10,.28,uMe.z);if(sm>0.&&uAm>0.){vec2 q=(sc-uMe.xy)/uMe.z/.13,id=floor(q);vec4 h=rh4(id,2.3);float T=4.+3.*h.x,z=uN/T+h.y,ep=floor(z),a=z-ep;vec4 k=rh4(id+ep*3.7,5.9);if(k.w<.75*uAm){vec2 d=q-id-.36-.28*k.xy;d.y-=.05*a;float R=.08+.26*a,w=max(.055,.8*uPx*uF/(uMe.z*.13)),L=length(d),an=atan(d.y,d.x);
    float ab=texture(uHer,uv+vec2(0.,.06*uMe.z*.5)).a,be=max(her,texture(uHer,uv-vec2(0.,.035*uMe.z*.5)).a);
    bu=sm*be*(1.-.65*ab)*(1.-a)*(1.-a)*exp(-(L-R)*(L-R)/(w*w))*(.35+.65*smoothstep(-.2,.7,sin(an*5.+k.z*9.)))*smoothstep(-.9,.3,sin(an))*smoothstep(.0,.08,a)*uSo;}}}
 // water that runs off her
 float dr=0.;for(int i=0;i<18;i++){if(uDe[i].x<=0.)continue;vec2 a=uDr[i].xy,b=uDr[i].zw-a,p=sc-a;float l=clamp(dot(p,b)/max(dot(b,b),1e-7),0.,1.);p-=b*l;dr=max(dr,uDe[i].x*exp(-dot(p,p)/(uDe[i].y*uDe[i].y))*(.35+.65*l));}
 // what the striking drops leave over the sea: mist in wide swaths. Inside the cloud: fine wet mist all round, that drives past
 float mi=0.;if(rd.y<.24&&uAm>0.){float t=min(uEh/max(-rd.y,.0008),420.),hy=max(rd.y,0.)*1.7;vec2 M=uGo+rd.xz*min(t,150.);float g=smoothstep(.36,.64,.72*rnz(vec3(M*vec2(.0024,.0015)+vec2(-uN*.0009,uN*.0014),.41+hy))+.28*rnz(vec3(M*vec2(.0080,.0045)+vec2(-uN*.003,uN*.004),.77+hy)));
  mi=min((1.-exp(-t*.0095))*(.22+.78*g)*exp(-max(rd.y,0.)*mix(34.,15.,g))*smoothstep(5.,20.,t)*1.05,.62)*smoothstep(70.,14.,uEh)*uAm*(1.-her);}
 if(uOwn>0.)mi*=1.-texture(uStSea,uv).a;   // the storm sea draws the mist over its waves itself, by their true distance: here it is only left before the sky
 if(uWet>0.){float m1=rnz(vec3(ph*3.,ct*.35+uN*.045,.19)),m2=rnz(vec3(ph*9.+.3,ct*1.1+uN*.10,.67));mi=max(mi,uWet*(.10+.42*smoothstep(.34,.70,m1*.65+m2*.35))*(1.-.55*her));}
 float e=rd.x/max(rd.z,.15)-uLi.x,fl=uLi.y*(.35+.65*exp(-e*e*1.1));vec3 col=mix(uCol,vec3(.86,.90,1.),min(1.,fl*.9));
 float dn=.62+.76*smoothstep(.32,.68,gs),A=(fr+bk)*dn*(1.+1.1*fl)+dr*.95+up*.30+bu*1.25+gl0*(1.+.8*fl),B=cu*.46;A=min(A,.66);
 B=1.-(1.-B)*(1.-mi);float a=A+B*(1.-A);o=vec4(col*A+col*(.80+.25*fl)*B*(1.-A),a);o.a+=(1.-a)*dk;}`;
// on the water, which rises and falls (68g_storm_sea.js): small upright pictures that stand on it. aK.z 0: crown of a drop, 1: the ring round it. The spray off the crests is in 68g_storm_sea.js
const VS_RAINX_SEA=`#version 300 es
precision highp float;layout(location=0)in vec2 aP;layout(location=1)in vec4 aK;uniform mat4 uFl;uniform vec3 uPos;uniform vec4 uMid;uniform float uF,uAsp,uN,uAm,uSea,uPx,uFi;out vec2 vQ;flat out vec4 vK;flat out float vA;
${G_STORMSEA}
vec4 h4(vec2 p,float s){return fract(sin(vec4(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9)),dot(p,vec2(77.3,157.1)))+s)*43758.5453);}
void main(){vQ=aP;vA=0.;vK=vec4(0.);gl_Position=vec4(2.,2.,2.,1.);float cs=aK.w,ut=uN/30.;vec2 id=floor(uMid.xy/cs+uMid.zw*19.)+aK.xy;vec4 h=h4(id,cs*3.);vec3 c,X,Y;float al;
 {float far=step(2.,cs),T=3.+3.*h.w,p=uN/T+h.z,ep=floor(p),a=p-ep;vec4 k=h4(id+ep*7.13,cs);if(k.z>uAm*1.15)return;vec2 q=(id+k.xy)*cs;float E=stormE(q);vec3 d=stormD(q,ut,E,2.);c=vec3(q.x+d.x,d.y-uSea,q.y+d.z);if(uBr.x>0.){float bx=barAt(q).x,bd=barDip(q);c.y+=(bd-min(bd,1.)*(1.-smoothstep(12.,20.,bx)))*smoothstep(9.,13.,bx);}/* before the great breaker its foot is the water they fall on */vec3 e=c-uPos;float t=length(e),px=t*uPx,sz=mix(.8,1.8,far)*(.55+.9*k.w);
  al=smoothstep(6.,13.,t)*smoothstep(mix(34.,96.,far),mix(20.,55.,far),t)*mix(1.,smoothstep(16.,30.,t),far)*(.35+.65*k.w)*max(uAm,uFi);vec3 rt=normalize(vec3(e.z,0.,-e.x));
  if(aK.z<.5){float w=max(.075*sz*(.6+.9*k.y),px*1.5);X=rt*w+vec3(0.,1.,0.)*w*(k.x-.5)*.9;Y=vec3(0.,1.,0.)*max(.24*sz*(.5+k.x)*sin(3.1416*min(a*1.35,1.)),px*1.6);c+=Y*.5;Y*=.5;al*=smoothstep(1.,.6,a);}
  else{float R=(.10+.42*a)*sz;if(R<px*2.5||t>40.)return;X=vec3(R,0.,0.);Y=vec3(0.,0.,R);c.y+=.03;al*=(1.-a)*(1.-a)*.8;}
  vK=vec4(aK.z,a,k.y*2.-1.,k.x);}
 if(al<.004)return;vA=al;vec3 v=c+X*aP.x+Y*aP.y-uPos;v=transpose(mat3(uFl))*vec3(v.xy,-v.z);float w=-v.z;gl_Position=vec4(v.x*uF/uAsp,v.y*uF,w*1.00002-.6-.02*w,w);}`;
const FS_RAINX_SEA=G_RAINX+`in vec2 vQ;flat in vec4 vK;flat in float vA;layout(location=0)out vec4 o;uniform vec3 uCol,uLi;
void main(){float a;if(vK.x<.5){float y=vQ.y*.5+.5,x=vQ.x,wl=abs(x+.25*vK.z*y)-(.15+.50*y);a=(exp(-pow(x+vK.z*.35*y,2.)*8.)*pow(1.-y,.9)+.38*vK.w*exp(-wl*wl*20.)*(1.-y))*smoothstep(1.,.7,abs(x))*smoothstep(0.,.12,y);a=min(a,1.)*.85;}
 else{float r=length(vQ);a=exp(-pow((r-.72)/.15,2.))*.55;}
 a*=vA;if(a<.003)discard;vec3 c=mix(uCol,vec3(.86,.89,.92),.30);c=mix(c,vec3(.84,.89,1.),min(1.,uLi.y*.6));o=vec4(c*a,a);}`;
const RAINX={
 // how hard it rains at picture x of the storm (68d): from about 2700 on, at first single drops, to the cloud she climbs into. There (BASE: metres over the sea) it turns into fine wet mist
 BASE:[150,215],amt(x){return Math.pow(sstep(-72,2,x),1.4)*sstep(238,214,x)*(1-sstep(...this.BASE,this.high(x)));},
 wet(x){const h=this.high(x);return sstep(this.BASE[0]-20,this.BASE[1]+10,h)*sstep(700,480,h);},
 n:x=>x+JT().cut[(RAINX.P||=LINKS.find(l=>l.front)).j],high:x=>x<150?3.3:STORMSEA.raw(RAINX.n(x)).pos[1]+3.3,
 // how wet she is: it takes a while till she is soaked, and it stays
 soak(x){return sstep(-45,60,x)*sstep(246,214,x);},
 less:(a,e)=>max(0,a-e)/(1-e),   // the very last of it is not worth drawing
 // where the drops come from, in the axes of the flight (right, up, ahead): the wind blows from the left, in gusts; and she flies towards them: when she climbs, they come straight at her
 axis(x){const n=this.n(x),a=STORMSEA.raw(n-3).pos,b=STORMSEA.raw(n+3).pos,v=b.map((q,i)=>(q-a[i])/6*.22);return V.norm([-.62-.13*sin(x*.047+1)-.07*sin(x*.113)+v[0]*.5,2.0+v[1],v[2]+.08*sin(x*.071)]);},
 X:(x,L)=>L.front?x:x+JT().cut[L.j]-JT().cut[L.j-1],
 light(X){return FRONT.light(X).reduce((m,v)=>v[3]>m[1]?[v[4],v[3],0]:m,[0,0,0]);},
 col(X){return V.mix(V.mix([.60,.66,.73],[.55,.60,.66],sstep(-60,20,X)),[.68,.63,.68],FRONT.lit(X));},
 noted(it){if(JX&&!JX.peek)this.me={n:JX.n,rel:M.mul(M.invRigid(it.cam.w),it.m),F:it.cam.F};},
 // places of her that the water drips from (her own axes: right, up, behind), and how many pictures lie between two drops
 DRIP:[[0,-.05,-.62,9],[.01,-.05,-.30,13],[0,-.06,.02,17],[.10,-.10,.86,8],[-.10,-.12,.98,7],[.03,-.14,1.12,6],[-.05,-.08,1.20,9],[.16,.10,.34,11],[-.16,.10,.36,12],[.0,.08,.42,14],[.12,.62,-.10,15],[-.12,.60,-.10,16],[.07,.12,.74,12],[-.08,.10,.78,13],[.22,.02,.12,14],[-.22,.02,.14,13],[.05,-.12,1.05,8],[-.12,-.09,1.10,10]],
 drips(n,a){const o=new Float32Array(72),e=new Float32Array(72),m=this.me;if(!m||m.n!==n||a<.05)return[o,e];this.DRIP.forEach(([x,y,z,T],i)=>{const q=n/T+i*.618,j=floor(q),g=(q-j)*T,R=k=>{const s=sin(i*12.9898+j*78.233+k*37.719)*43758.5453;return s-floor(s);};if(R(0)>a*.95)return;
   const p=[x+(R(1)-.5)*.12,y,z+(R(2)-.5)*.14],P=u=>{const w=M.pt(m.rel,p),k=max(-(w[2]+.045*u+.006*u*u),.3);return[(w[0]+.012*u+(R(3)-.5)*.012*u)/k*m.F,(w[1]-.0065*u*u-.006*u)/k*m.F,k];},A=P(g),B=P(g+.55);o.set([A[0],A[1],B[0],B[1]],i*4);e.set([.80*min(1,g/1.2)*sstep(min(T,9),min(T,9)*.45,g),max(.0050*m.F/A[2]*(.6+.7*R(4)),1.7/H)],i*4);});return[o,e];},
 // where she is in the picture (x, y, size of a metre), for what the rain does to her
 her(n,so){const m=this.me;if(!m||m.n!==n)return{uMe:[0,0,.01,0],uSo:0};const w=M.pt(m.rel,[0,.3,.1]),k=max(-w[2],.3);return{uMe:[w[0]/k*m.F,w[1]/k*m.F,m.F/k,0],uSo:so};},
 // before the lens. While both changes of the worlds are in sight the first one draws the rain for both: it is one storm
 front(x,L,J){const X=this.X(x,L),rt=this.f||=new RT(W,H,1);if(L.storm&&J&&J.seen.some(s=>s.L.front))return null;const a=this.less(this.amt(X),.012),wt=X>150?this.wet(X):0;if(a<=0&&wt<=0)return null;const n=this.n(X);this.paint(rt,{X,n:J?J.n:-1,q:STORMSEA.view(n),a,wt,so:this.soak(X),ax:this.axis(X),col:this.col(X),li:this.light(X)});FRONT.late(rt);return{tex:rt.tex};},
 // the layer itself. q: the eye in the axes of the storm sea, a: how hard it rains, wt: wet mist, so: how wet she is, ax: where the drops come from
 paint(rt,{X,n,q,a,wt,so,ax,col,li}){const[d,e]=this.drips(n,a);rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  fsq(this.p||=new Prog('rainx',FS_RAINX),{uNoi:cloudTile(),uFl:q.m,uF:q.F,uAsp:ASP,uN:X+400,uAm:a,uWet:wt,uEh:max(.4,q.pos[1]+STORMSEA.SEA),uGo:[q.pos[0],q.pos[2]],uPx:2/(q.F*H),uAx:ax,uCol:col,uLi:li,uHer:POST.fg?POST.fg.tex[0]:POST.black,uDr:d,uDe:e,...(own=>({uOwn:own?1:0,uStSea:own?STORMSEA.rt.tex[0]:POST.black}))(STORMSEA.MIST&&STORMSEA.rt&&STORMSEA.on(X+JT().cut[this.P.j])),...this.her(n,so)});},
 // crowns and rings: fields round the place before her, fixed to the water; drawn into the picture of the storm sea, so that the waves hide what lies behind them
 mesh(){if(this.M)return this.M;const I=[],f=(N,k,cs)=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++)I.push(i-N/2,j-N/2,k,cs);};f(42,0,1.35);f(42,1,1.35);f(44,0,3.7);return this.M=new Mesh([-1,-1,1,-1,1,1,-1,1],[2],[0,1,2,0,2,3],I,[4]);},
 sea({n,q,x,uni}){const fi=sstep(2684,2700,n)*(1-sstep(2716,2740,n)),a=max(this.less(this.amt(x),.02),.14*fi);   // fi: the very first drops, single and heavy, are seen on the water before the rain is seen in the air
  if(a<=0)return;const f=[-q.m[8],q.m[10]],l=Math.hypot(...f)||1,A=this.axis(x);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  (this.sp||=new Prog('rainxsea',FS_RAINX_SEA,VS_RAINX_SEA)).use({...uni,uNoi:cloudTile(),uFl:q.m,uPos:q.pos,uMid:[q.pos[0],q.pos[2],f[0]/l,f[1]/l],uF:q.F,uAsp:ASP,uN:n,uAm:a,uFi:.62*fi,uSea:STORMSEA.SEA,uPx:2/(q.F*H),uCol:this.col(x),uLi:this.light(x)});this.mesh().draw();gl.depthMask(true);gl.disable(gl.BLEND);},
};
// the threads of wind that show her speed in dry air (41_speed.js) lie level and would cross the falling rain: they go as it sets in
for(const k of['D','J','M']){const own=AIRJ[k];AIRJ[k]=f=>{const r=own(f),P=JX&&LINKS.find(l=>l.front),a=P?RAINX.amt(JX.n-JT().cut[P.j]):0;return a>0?{...r,streak:r.streak*(1-sstep(0,.5,a))}:r;};}
{const own=journeyRider;journeyRider=function(it){own(it);RAINX.noted(it);};}
STORMSEA.THINGS.push(o=>RAINX.sea(o));
