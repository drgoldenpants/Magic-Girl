// ---------- the city: the cables of the big wheel. From afar a cable is much thinner than a pixel; drawn solid at a pixel's width they close up to a grey disc.
// Here each is a line about a pixel and a half wide that covers only as much of what is behind it as the real cable does. (The rim, its lamps and the cabins are in 39b_city_street.js)
const CWHEEL=(()=>{let R=null;
const VS=`layout(location=0)in vec4 aA;layout(location=1)in vec4 aB;out float vE,vK;out vec3 vP,vC;uniform vec4 uAt;
void main(){float a=uT*.15708;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 p=aA.xyz,q=aB.xyz;p.xy=r*p.xy;q.xy=r*q.xy;p+=uAt.xyz;q+=uAt.xyz;
 vec3 d=normalize(q-p),v=p-uEye;float l=length(v),w=abs(aB.w),px=uPx*l,h=max(w*.5+px*.5,px*1.05);vec3 s=normalize(cross(d,v));vE=sign(aA.w);p+=s*vE*h;vP=p;vK=min(1.,w/h);vC=aB.w<0.?vec3(.30,.23,.15):vec3(.27,.28,.35);gl_Position=uVP*vec4(p,1.);}`;
const FS=()=>`in float vE,vK;in vec3 vP,vC;
void main(){if(vP.y<uClip)discard;float a=vK*(vK>.9?1.-smoothstep(.75,1.,abs(vE)):1.-abs(vE));o=vec4(cair(vC*(.82+.36*smoothstep(-9.,9.,vP.y-20.)),vP)*a,a);vel=vec4(0.);}`;
const res=()=>R||(R=(()=>{const v=[],I=[],n=16,line=(p,q,w)=>{const o=v.length/8;for(const[e,s]of[[p,-1],[p,1],[q,-1],[q,1]])v.push(...e,s,...(e===p?q:V.sub(V.mul(q,2),p)),w);I.push(o,o+1,o+3,o,o+3,o+2);};
 for(const z of[-1,1])for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,P=(t,r,k)=>[cos(t)*r,sin(t)*r,z*k];
  // a cable from the hub's plate to the rim, a ring that ties them, and the edge of the plate
  line(P(a+.5,.75,.50),P(a,10.8,.70),.09);line(P(a,7.2,.64),P(b,7.2,.64),.10);line(P(a,.75,.50),P(b,.75,.50),-.22);}
 const m=new Mesh(new Float32Array(v),[4,4],I);return{m,p:new Prog('cwheel',CITYFS+FS(),CITYVS+VS)};})());
return{glow(X,at){const e=X.cam.pos;if(Math.hypot(e[0]-at[0],e[1]-at[1],e[2]-at[2])>1600||!X.vis(at,16))return;const r=res();gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);r.p.use({...X.u,uAt:[...at,1]});r.m.draw();gl.blendFunc(gl.ONE,gl.ONE);}};})();
