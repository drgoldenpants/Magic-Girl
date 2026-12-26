// ---------- the city: calm lights. What several parts of the city need so that no light goes on and off from one picture to the next (scene E) ----------
const CITYCALM={
 // glowing shapes (neon tubes, lit signs, lamps, the rim of the big wheel): where they would look thinner than about a pixel and a half they are drawn wider, and most of their light is spread over that width. For that the normals, which
 // glowing things do not need, tell each corner which way to move, and their length how wide the shape is in metres (+10: small in both directions, so its light spreads both ways)
 sized(g){const v=g.v,I=g.I;if(g.calm)return g;g.calm=1;const P=i=>[v[i*10],v[i*10+1],v[i*10+2]],N=i=>[v[i*10+3],v[i*10+4],v[i*10+5]],unit=a=>V.mul(a,1/(V.len(a)||1)),put=(i,d,w)=>{const u=unit(d);for(let k=0;k<3;k++)v[i*10+3+k]=u[k]*w;},T=[],up=[],key=new Map(),of=new Map(),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;};
  const id=i=>{let k=of.get(i);if(k===undefined){const q=P(i).map(a=>Math.round(a*500)).join();k=key.get(q);if(k===undefined){k=up.length;up.push(k);key.set(q,k);}of.set(i,k);}return k;};
  for(let t=0;t<I.length;t+=3)if(v[I[t]*10+9]===2){const a=id(I[t]),b=id(I[t+1]),c=id(I[t+2]);T.push(t);up[root(a)]=root(b);up[root(b)]=root(c);}
  const same=(a,b)=>V.dot(a,b)>.9995*(V.len(a)*V.len(b)),C=new Map(),done=new Set(),mid=(a,b)=>V.mul(V.add(a,b),.5);
  // flat four-cornered faces, one by one
  for(const t of T){const[a,b,c,a2,c2,d]=I.slice(t,t+6);if(done.has(a)||a!==a2||c!==c2||v[d*10+9]!==2)continue;const n=N(a);if(![b,c,d].every(i=>same(n,N(i))))continue;const p=[a,b,c,d].map(P),x=V.sub(mid(p[0],p[1]),mid(p[2],p[3])),y=V.sub(mid(p[1],p[2]),mid(p[3],p[0])),lx=V.len(x),ly=V.len(y),X=unit(x),Y=unit(y),long=max(lx,ly)>2.5*min(lx,ly),w=max(min(lx,ly),.002);
   [[1,-1],[1,1],[-1,1],[-1,-1]].forEach(([sx,sy],k)=>{const i=[a,b,c,d][k];done.add(i);put(i,long?(lx<ly?V.mul(X,sx):V.mul(Y,sy)):V.add(V.mul(X,sx),V.mul(Y,sy)),long?w:w+10);});}
  // round ones and all the rest: outwards from their middle or along their own normals
  for(const t of T){const k=root(id(I[t]));let c=C.get(k);if(!c)C.set(k,c={A:0,V:0,lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],flat:1,n:null,t:[]});c.t.push(t);const[a,b,d]=[0,1,2].map(j=>P(I[t+j])),x=V.cross(V.sub(b,a),V.sub(d,a));c.A+=V.len(x)/2;c.V+=V.dot(a,V.cross(b,d))/6;if(V.len(x)>1e-9){if(!c.n)c.n=unit(x);else if(abs(V.dot(c.n,unit(x)))<.999)c.flat=0;}for(const q of[a,b,d])for(let j=0;j<3;j++){c.lo[j]=min(c.lo[j],q[j]);c.hi[j]=max(c.hi[j],q[j]);}}
  for(const c of C.values()){const e=V.sub(c.hi,c.lo).sort((a,b)=>a-b),m=mid(c.hi,c.lo),w=max(.002,c.flat?c.A/(e[2]||1):4.5*abs(c.V)/max(c.A,1e-9)),long=c.flat?c.A<.3*e[2]*e[2]:w*4<e[2];for(const t of c.t)for(let j=0;j<3;j++){const i=I[t+j];if(done.has(i))continue;done.add(i);const q=V.sub(P(i),m),n=N(i);put(i,c.flat?(V.len(q)>1e-4?q:n):n,long?w:w+10);}}
  return g;},
 // the same in the shader: p: the corner, n: its normal as told above, turned with the thing, m: its scale. Gives the width in metres, and in k what is left of the brightness
 WIDER:`float wider(inout vec3 p,vec3 n,float m,out float k){float L=length(n),q=step(10.,L),w=(L-10.*q)*m,g=max(0.,uPx*distance(uEye,p)*.8-w*.5);p+=n/max(L,1e-5)*g*(1.+.41*q);k=pow(w/(w+2.*g),mix(.65,1.3,q));return w+2.*g;}
`,
 // a lit box of the houses: its middle measure, if it is a strip or a small lamp
 thin(w,h,d){const m=[w,h,d].sort((a,b)=>a-b)[1];return m<1.4?[max(m,.011),3.2,3,0,0]:[0,3.2,3,0,0];},
 lensS:.75,lensD:.03,sharp:.15,   // how wide the lens spreads a point (in pixels), how much finer contrast it leaves as it is, and the sharpening at the end
 // how far the city is on: it comes and goes softly at both ends of its way, so that no step in sharpness is seen
 on(f){return sstep(CITY.E0,CITY.E0+40,f)*(1-sstep(5056,5098,f));},
 // the glass of the lens: hard contrasts from one pixel to the next become as soft as in a photograph, fine texture stays as it is. Without it every light, bar and boat smaller than a pixel goes on and off as it moves.
 // It works on a scale close to that of the finished picture (y=c/(c+.15)), so that a dark point counts as much as a bright one. The rider lies in a layer of her own and stays sharp
 lens(env,k){if(!(k>0))return env;const P=POST;let m=P.calm;if(!m||m.w!==W||m.h!==H){if(m)m.alloc(W,H);else m=P.calm=new RT(W,H,1);}
  this.pl||=new Prog('ccalm',`in vec2 uv;uniform sampler2D uC;uniform vec3 uS;out vec4 o;vec3 y(ivec2 q,ivec2 z){vec3 c=max(texelFetch(uC,clamp(q,ivec2(0),z),0).rgb,0.);return c/(c+.15);}
   void main(){ivec2 q=ivec2(gl_FragCoord.xy),z=textureSize(uC,0)-1;float a=exp(-.5/(uS.x*uS.x)),b=exp(-2./(uS.x*uS.x));vec3 s=vec3(0.),e=y(q,z);float w=0.;
    for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){float k=(i==0?1.:abs(i)==1?a:b)*(j==0?1.:abs(j)==1?a:b);s+=k*y(q+ivec2(i,j),z);w+=k;}s/=w;
    e=mix(e,s+clamp(e-s,-uS.y,uS.y),uS.z);e=min(e,.997);o=vec4(.15*e/(1.-e),texelFetch(uC,q,0).a);}`);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);m.bind();fsq(this.pl,{uC:env.tex[0],uS:[this.lensS,this.lensD,k]});return{...env,tex:[m.tex[0],env.tex[1]],dep:env.dep};},
 // stars that stay calm while the eye turns: each is a soft disc of at least 1.4 pixels across, one star at most in a cell of a cube round the eye, and never cut by the edge of its cell
 STARS:`vec3 calmstars(vec3 d){vec3 a=abs(d);vec2 q;int fc;if(a.y>a.x&&a.y>a.z){q=d.xz/a.y;fc=0;}else if(a.x>a.z){q=d.yz/a.x;fc=d.x>0.?1:2;}else{q=d.xy/a.z;fc=d.z>0.?3:4;}q*=62.;
   ivec2 b=ivec2(floor(q-.5));float s=max(uPx*.66,.0008),pk=pow(.0029/s,1.3)*.11;vec3 c=vec3(0.);
   for(int k=0;k<4;k++){ivec2 i=b+ivec2(k&1,k>>1);float r=h12(i+ivec2(fc*517+300,900));if(r<.90)continue;vec2 p=(vec2(i)+.5+(h22(i+ivec2(77+fc*131,40))-.5)*.5)/62.;vec3 e=normalize(fc==0?vec3(p.x,1.,p.y):fc<3?vec3(fc==1?1.:-1.,p):vec3(p,fc==3?1.:-1.))-d;
    float u=(r-.90)/.10;c+=mix(vec3(1.,.90,.78),vec3(.78,.86,1.),fract(r*771.))*exp(-dot(e,e)/(2.*s*s))*u*u*u*pk;}return c;}
`,
 // what is narrower than about two pixels (w: its width in pixels) must not be much brighter than its surroundings: one of the four samples of a pixel more or less would be a flash. Its light is in the soft discs round the lamps
 GLSL:`vec3 calmed(vec3 c,float w){float m=max(c.r,max(c.g,c.b)),a=.14+1.05*smoothstep(.5,2.4,w)+9.*smoothstep(5.,14.,w);return c*min(1.,a/max(m,1e-3));}
`
};
