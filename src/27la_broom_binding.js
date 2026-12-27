// ---------- the one flight: how the straw is bound to the stick ----------
// Since the broom lies farther back (BROOMBACK, 27q_lining.js) the place where the straw comes together is seen large. The short film has one ring there, a nearly black core and 400 blunt ends of straw, made to be half hidden behind her;
// here a cord is wound three times round the bundle, before it the stalks run up onto the stick, side by side, and grow thin until they lie on it, and the inside of the bundle is straw as well, only deeper in the shade.
// Everything is in the space of the broom (z along the stick, + to the straws). Measures for whatever lies on it (metres): BIND.collar(z) radius of the collar, BIND.CORD radius of the cord with the straw under it.
const BIND=(()=>{
 const Z=[.497,.509,.521],RC=.0060,RM=.0452,CORD=RM+RC+.0009,Z1=.500,Z0=.384,RS=.0128,RB=.0436,N=40,hs=(i,s=0)=>{const q=Math.sin(i*127.1+s*311.7+9.1)*43758.5453;return q-Math.floor(q);};
 // outline of the collar: hollow like a bell, from the cord down to the stick
 const shape=u=>{u=clamp(u);return .35*u+.65*u*u*(3-2*u);},collar=z=>RS+(RB-RS)*shape((z-Z0)/(Z1-Z0));
 const mid=z=>{const w=1-sstep(.40,.48,z);return[-.0030*Math.sin(z*5.1+1)*w,-.0035*Math.sin(z*3.7+.6)*w];};   // the stick is not quite straight there
 let S=null;
 const make=()=>{const V_=[],X=[],add=(p,n,c,m,b)=>{V_.push({p,n,c,m,b});return V_.length-1;},grid=(o,a,b,wrap)=>{for(let i=0;i<a-(wrap?0:1);i++)for(let k=0;k<b-1;k++){const p=o+i*b+k,q=o+((i+1)%a)*b+k;X.push(p,q,q+1,p,q+1,p+1);}};
  // the collar: every stalk is a rounded rib with a colour and an end of its own
  {const w=Array.from({length:N},(_,i)=>.75+.5*hs(i,1)),sum=w.reduce((a,b)=>a+b),A=8,K=30,o=V_.length;let a0=0,cols=0;
   for(let i=0;i<N;i++){const a1=a0+w[i]/sum*TAU,h=(a1-a0)/2,end=Z0+.012*hs(i,2);for(let j=0;j<A;j++){const x=-1+2*(j+.5)/A,an=(a0+a1)/2+h*x;for(let k=0;k<K;k++){const z=mix(Z0-.004,.514,(k/(K-1))**.9),R=collar(z),u=sstep(end-.002,end+.030,z),rib=min(.0021,R*h*.62)*(Math.sqrt(1-x*x*.94)-.55)*u,r=z<end?RS-.0016:R+rib,m=mid(z),s=.55*x*u,c=cos(an+s),q=sin(an+s),e=.004,sl=(collar(z+e)-collar(z-e))/(2*e);
     // a: how deep between two stalks; and darker where the cord lies on it
     const groove=mix(1,.42+.58*Math.sqrt(1-x*x*.96),u);add([m[0]+cos(an)*r,m[1]+sin(an)*r,z],V.norm([c,q,-sl]),[hs(i,3),hs(i,4),x*.5+.5,groove*mix(.45,1,sstep(.500,.478,z))],[1,0,0,0],1);}cols++;}a0=a1;}
   grid(o,cols,K,true);}
  // the cord: one piece, three times round, twisted of three strands; its two ends are tucked in under the turns
  {const T=3.12,G=620,B=13,o=V_.length;for(let i=0;i<=G;i++){const t=i/G*T,a=t*TAU+.9,tuck=sstep(0,.07,t)*sstep(T,T-.07,t),z=Z[0]+(Z[2]-Z[0])*(t-.06)/(T-1.12)*.985,zz=clamp(z,Z[0]-.0005,Z[2]+.0125),R=RM+.0007*sin(PI*clamp(t/T))-.012*(1-tuck)+.0004*sin(a*3+2),tw=a*13;
    for(let k=0;k<B;k++){const b=k/(B-1)*TAU,f=3*(b)+tw*3,l=Math.sqrt(.5+.5*cos(f)),r=RC*(.80+.24*l)*mix(.35,1,tuck),cb=cos(b),sb=sin(b),d=-.36*sin(f),nb=b+d;add([cos(a)*(R+r*cb),sin(a)*(R+r*cb),zz+r*sb],V.norm([cos(a)*cos(nb),sin(a)*cos(nb),sin(nb)]),[a*3%1,(f/TAU%1+1)%1,l,.40+.60*l*mix(.55,1,sstep(-.6,.5,cb))],[0,1,0,0],1);}}
   grid(o,G+1,B,false);}
  // the inside of the bundle
  {const A=30,K=16,o=V_.length,Rb=t=>.040+.135*t**.85+.02*Math.sin(PI*t);for(let i=0;i<A;i++)for(let k=0;k<K;k++){const a=i/A*TAU,t=.07+.55*k/(K-1),r=min(Rb(t)*.52,.0285+.125*max(0,t-.118))*clamp((.62-t)*6,.02,1);add([cos(a)*r,sin(a)*r,.41+.86*t],[cos(a),sin(a),-.12],[i/A,t,0,1],[0,0,1,0],2);}
   grid(o,A,K,true);}
  const n=V_.length,D=new Float32Array(15*n),st=new Float32Array(11*n);V_.forEach((v,i)=>{const b=18/255;D.set([...v.p,...v.n,b,v.b===1?b:0,v.b===2?b:0,0,1,0,0,0,0],15*i);st.set([...v.p,...v.c,...v.m],11*i);});
  const sk=vbuf(D),tf=vbuf(n*36,gl.DYNAMIC_COPY),sb=vbuf(st),ix=new Uint32Array(X),lo=coarse(new Float32Array(V_.flatMap(v=>v.p)),ix,.012,i=>V_[i].b),fo=gl.createTransformFeedback();gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,fo);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,tf);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);
  const own={bind:1,n,sk,fo,vs:vao([[sk,15,[[0,3,0],[1,3,3],[2,4,6],[3,4,10],[4,1,14]]]]),vd:vao([[tf,9,[[0,3,0],[1,3,3],[2,3,6]]],[sb,11,[[3,3,0],[4,4,3],[5,4,7]]]],ibuf(ix)),vl:vao([[tf,9,[[0,3,0]]]],ibuf(lo)),ni:ix.length,nl:lo.length};gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);/* made between two steps of the skinning, which writes into such buffers */return own;};
 return{CORD,Z,Z0,Z1,collar,mesh:()=>S||=make(),
  // the same outline for the shaders: the straws under the collar stay inside it
  GLSL:`float collar_(float z){float u=clamp((z-${Z0})/${(Z1-Z0).toFixed(4)},0.,1.);return ${RS}+${(RB-RS).toFixed(4)}*(.35*u+.65*u*u*(3.-2.*u));}\n`,
  draw(R,U,SU,wet){const m=R.parts.find(p=>p.bind);if(!m)return;(R.p.bind||=new Prog('gbind',FS_BIND,RAIR.vs(VS_RMESH))).use({...U,uUnder:0,uHide:0,uThin:0,uShoe:0,uStrawA:SU.uStrawA,uStrawB:SU.uStrawB,uRace:SU.uRace,uWetS:wet||0});gl.bindVertexArray(m.vd);gl.drawElements(gl.TRIANGLES,m.ni,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);}};})();
// vM: 1 0 0 collar (vC: chance, chance, across the stalk, shade), 0 1 0 cord (.., .., height of the strand, shade), 0 0 1 inside of the bundle (vC: angle, length)
const FS_BIND=G_NOISE+G_PANO+G_LIGHT+G_RLIT+`uniform vec3 uStrawA,uStrawB;uniform float uPxS,uWetS,uRace;uniform vec2 uJx;
void main(){vec3 V=normalize(uEyeO-vP),N=normalize(vN);if(dot(N,V)<0.)N=normalize(N-V*(dot(N,V)-.02));gNg=N;float px=uPxS*length(uEyeO-vP),near=1.-smoothstep(.0008,.0030,px);vec4 c_=clamp(vC,0.,1.);vec3 r=vR,alb;float ao=c_.a,ro=.62,tr=0.,an=atan(r.y,r.x);
 const vec3 gold=vec3(1.,.54,.22);const float glum=.3+.324+.022;
 if(vM.y>.5){float h=c_.b,f=n3(vec3(c_.g*9.+an*30.,an*90.,r.z*900.));alb=mix(vec3(.115,.055,.022),vec3(.30,.165,.070),mix(.62,.25+.75*h,near))*mix(1.,.78+.44*f,near);ro=.80;ao=mix(.78,ao,.35+.65*near);}
 else if(vM.x>.5){float k=c_.r,g=n3(vec3(an*150.,r.z*16.,k*40.)),e=n3(vec3(an*520.,r.z*40.,k*9.));alb=mix(uStrawA,uStrawB,.30+.62*k);alb=mix(alb,gold*dot(alb,vec3(.3,.6,.1))/glum,.6);alb*=(.74+.34*(c_.g-.5))*mix(1.,(.80+.40*g)*(.90+.20*e),near);ao=mix(.86,ao,.4+.6*near);tr=.15;}
 else{float a=c_.r*6.2831853,g=n3(vec3(cos(a)*26.,sin(a)*26.,r.z*7.)),e=n3(vec3(cos(a)*80.,sin(a)*80.,r.z*11.));alb=mix(uStrawA,uStrawB,.25+.5*g);alb=mix(alb,gold*dot(alb,vec3(.3,.6,.1))/glum,.6)*(.40+.55*e);ao=.75;tr=.2;ro=.8;}
 if(uWetS>0.)alb*=mix(vec3(1.),vM.y>.5?vec3(.55,.52,.50):vec3(.42,.36,.31),uWetS);
 vec3 c=surf(alb,N,V,mix(ro,.42,.6*uWetS),.04,.10,tr,0.,0.,ao,max(vE,vec3(0.)),vB);
 if(vM.y<.5){vec3 own=vec3(1.,.55,.25);c=mix(c,own*dot(c,vec3(.3,.6,.1))/dot(own,vec3(.3,.6,.1)),.50);}outp(c,0.);}`;
// Where the hem lies on the straw (DRESSSEAT.line) is measured behind her; the straw asks for it in the space of the broom. Since the broom lies farther back, straw up to 42 cm behind the hem counted as covered: pressed flat and nearly
// black, with a hard edge. And where no cloth reaches the straw behind the cord there is nothing to shade or to press, and no single straws spring up over a hem (they would stand off in front of the cord and hide it)
{const own=DRESSSEAT.line;DRESSSEAT.line=function(D,X,it,n){own.call(this,D,X,it,n);const s=BROOMBACK.at(it);if(!(s>0)||!(this.live>0))return;const H=this.H;let h=0;for(let k=0;k<32;k++){H[k]=H[k]>.1?max(0,H[k]-s):0;h=max(h,H[k]);}
 this.live*=sstep(.50,.60,h);if(!(this.live>0))return;const f=this.alive(STRAWLIFE.now,it.broom||BROOM0),at=z=>{let a=.41,b=1.27;for(let i=0;i<14;i++){const c=(a+b)/2;if(f(c).p[2]<z)a=c;else b=c;}const q=f(a);return[q.p[0],q.p[1],q.R+this.GAP,q.H+this.GAP];};this.C=at(.66);this.A_=at(.56);this.B_=at(.80);};}
