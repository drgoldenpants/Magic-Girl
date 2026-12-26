// ---------- Lightning in the storm of the first film (shots H and N) ----------
// How a real strike looks to a camera with 30 pictures a second, and what is computed here:
// (1) The way of the discharge bends at every size (a long stretch as much as a short one), runs from the dark cloud to its goal, and thin side branches leave it in the direction it runs. They are much thinner and darker than the main channel and fade out to their tips.
// (2) For two pictures a faint leader feels its way down. Then the return stroke: the whole tree at full light for one picture. The branches are gone at once, the main channel glows on and is struck again two or three times, weaker each time; at the end it breaks into beads and is gone.
// (3) The channel lights the clouds around it (light of a line, falling off with the distance) and shows the billows of the storm cloud it comes from, which are dark before and after. Where it enters the cloud it is hidden, there the cloud glows.
// (4) She gets the light, too: on the side towards the strike.
// Places are given with the horizon level, in px (1280 x 720) from the point she flies to: right, towards the sea. A strike is far away: it keeps its direction and grows only slowly.
const LIGHTN=(()=>{let S=null;const trees=new Map(),N=24;
 // light of the main channel and of the branches k pictures after the return stroke
 const RE=[[0,1],[3.3,.62],[6.2,.80],[10.1,.38]],mainAt=(k,q)=>{let l=0;for(const[d,s]of q)if(k>=d-.01)l+=s*exp(-(k-d)/1.25);return k<-.01?0:min(1.15,l+.16*exp(-k/5))*sstep(q[q.length-1][0]+7,q[q.length-1][0]+3,k);},
  branchAt=k=>k<-.01?0:exp(-k/1.15),
  // the light on the clouds follows more slowly: clouds scatter it over a longer way
  glowAt=(k,q)=>{let l=0;for(const[d,s]of q)if(k>=d-.01)l+=s*exp(-(k-d)/2.6)*(d?.45:1);return k<-.01?.05*sstep(-3,0,k):min(1,l)*sstep(q[q.length-1][0]+9,q[q.length-1][0]+2,k);};
 function tree(sd,P,fork){const key=sd+':'+P.join();if(trees.has(key))return trees.get(key);const R=rng(sd*977+13),g=()=>clamp(sqrt(-2*Math.log(1-R()*.9999))*cos(TAU*R()),-2.2,2.2),L=[];
  // a stretch from a to b, broken again and again: the bend is the same share of the length at every size
  const bend=(a,b,am)=>{let p=[a,b];for(let n=0;n<10&&Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])>4.6;n++){const q=[p[0]];for(let i=1;i<p.length;i++){const[x,y]=p[i-1],[u,v]=p[i],o=g()*am,s=.5+.12*g()*.6;q.push([mix(x,u,s)-(v-y)*o,mix(y,v,s)+(u-x)*o],p[i]);}p=q;}return p;};
  // order o: 0 main channel, 1 branch, 2 twig. t0, t1: how far the leader has come at both ends
  const run=(p,o,t0,t1,w,l)=>{const n=p.length-1;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n;L.push([...p[i],...p[i+1],mix(t0,t1,v),o,w*(o?1-.55*u:1-.12*u),l*(o?Math.pow(1-u,.75):1),R()]);
    if(o>1||u<.05||u>.93)continue;const len=Math.hypot(p[n][0]-p[0][0],p[n][1]-p[0][1]);if(R()<fork*(o?.55:1)*(1-.45*u)*Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])/19){
     const j=min(n,i+6),a=Math.atan2(p[j][1]-p[i][1],p[j][0]-p[i][0]),z=Math.atan2(p[n][1]-p[i][1],p[n][0]-p[i][0]),tn=(R()<.5?-1:1)*rad(mix(22,58,R())),m=len*(o?.34:.36)*mix(.22,1,R()*R())*(1-.35*u),q=p[i+1],h=[q[0]+cos(a+tn)*m*.45,q[1]+sin(a+tn)*m*.45],e=[h[0]+cos(z+tn*.45)*m*.55,h[1]+sin(z+tn*.45)*m*.55],tt=mix(t0,t1,v);
     run([...bend(q,h,.13),...bend(h,e,.13).slice(1)],o+1,tt,min(1,tt+m/len*(t1-t0)*.9),w*(o?.62:.46),l*(o?.55:mix(.42,.8,R())));}}};
  let p=[P[0]];for(let i=1;i<P.length;i++)p.push(...bend(P[i-1],P[i],.115).slice(1));run(p,0,0,1,1,1);
  // the main channel in a few straight pieces, for the light on the clouds
  const line=[];for(let i=0;i<=10;i++)line.push(p[Math.round(i/10*(p.length-1))]);const T={L,line};trees.set(key,T);return T;}
 const VS=`#version 300 es
layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;uniform float uPx;out vec2 vQ;flat out vec4 v1;flat out float vL;void main(){int k=int[6](0,1,2,2,1,3)[gl_VertexID%6];vec2 a=a0.xy,b=a0.zw,d=b-a;float l=max(length(d),.01);d/=l;vec2 n=vec2(-d.y,d.x);float r=a1.x+uPx*1.5+a1.z;float s=(k&1)==0?-r:l+r,t=(k&2)==0?-r:r;vQ=vec2(s,t);vL=l;v1=a1;vec2 p=a+d*s+n*t;gl_Position=vec4(p.x/640.-1.,1.-p.y/360.,0.,1.);}`,
 // a: half width (px), light, reach of the soft edge, 0 main .. 1 branch. Drawn with MAX, so that the joints of the pieces do not show as beads
 FS=`in vec2 vQ;flat in vec4 v1;flat in float vL;uniform float uPx;out vec4 o;void main(){float x=max(abs(vQ.x-vL*.5)-vL*.5,0.),r=length(vec2(x,vQ.y)),w=max(v1.x,uPx*.5),k=v1.x/w,c=k*smoothstep(w+uPx*.6,w-uPx*.6,r),s=v1.z>0.?exp(-r*r/(v1.z*v1.z*.18)):0.;
 o=vec4(mix(vec3(1.,.97,1.10),vec3(.66,.60,1.16),v1.w)*c*v1.y+vec3(.40,.34,1.)*s*v1.y*.10,0.);}`,
 // the light of the channels on the clouds: uS ends of the pieces (px), uK [light, depth of the piece behind the clouds, reach of the haze]
 GS=G_PUFF+`in vec2 uv;layout(location=0)out vec4 o;layout(location=1)out vec4 v;uniform sampler2D uC;uniform vec4 uS[${N}],uK[${N}];uniform int uN;uniform vec4 uA,uB[3],uBc[3];uniform float uPx;
 void main(){vec2 P=vec2(uv.x*1280.,720.-uv.y*720.);vec3 c=texture(uC,uv).rgb;float l=dot(c,vec3(.3,.55,.15));vec2 G=vec2(0.);float E=0.,H=0.;
 for(int i=0;i<uN;i++){vec2 d=uS[i].zw-uS[i].xy,q=P-uS[i].xy;float L=max(length(d),.1);d/=L;float t=dot(q,d),e=abs(q.x*d.y-q.y*d.x),r=sqrt(e*e+uK[i].y*uK[i].y),I=uK[i].x*uK[i].y*(atan((L-t)/r)+atan(t/r))/r;E+=I;vec2 m=uS[i].xy+d*clamp(t,0.,L)-P;G+=I*m/(length(m)+uK[i].y);
  float z=sqrt(e*e+uK[i].z*uK[i].z);H+=uK[i].x*uK[i].z*(atan((L-t)/z)+atan(t/z))/z;}
 // the storm cloud: billows that only show in this light
 vec2 y=P-uA.xy,g=vec2(y.x*uA.z-y.y*uA.w,-(y.x*uA.w+y.y*uA.z));float K=0.,rel=0.,kw=0.;
 for(int i=0;i<3;i++)if(uB[i].w>0.){vec2 h=(g-uB[i].xy)/uB[i].z,a=normalize(uB[i].xy),e=vec2(h.x*a.y-h.y*a.x,dot(h,a));float S=uBc[i].y/uB[i].z,q=uPx/uB[i].z;vec2 n=puff(e*.42+.23*float(i)+.11,S*.42,q*.42,0.),k=puff(e*1.27+.61,S*1.27,q*1.27,0.),j=puff(e*3.9+.17,S*3.9,q*3.9,0.)*smoothstep(.5,.1,S);float R=length(h*vec2(1.,uBc[i].x))+.24*n.x+.09*k.x+.025*j.x,b=smoothstep(1.12,.35,R)*uB[i].w;b*=.35+.65*b;
  K=1.-(1.-K)*(1.-min(b,1.));rel+=b*(n.x*.42+n.y*.35+k.x*.30+k.y*.34+j.y*.20+j.x*.12);kw+=b;}rel/=max(kw,1e-3);
 float cl=smoothstep(.03,.34,l),lit=max(1.+.55*rel,.12),W=max(K*lit*.85,cl*(.55+.9*l));
 vec3 L=vec3(.56,.47,1.)*E*(.08+W)+vec3(.80,.76,1.05)*E*E*W*.62;o=vec4(L+vec3(.42,.36,1.)*H*.16,0.);v=vec4(0.);}`;
 const init=()=>S||(S={p:new Prog('stroke',FS,VS),g:new Prog('strokeg',GS),rt:new RT(W,H,1),cp:new RT(W,H,1),add:new Prog('strokea','in vec2 uv;uniform sampler2D uC;out vec4 o;void main(){o=vec4(texture(uC,uv).rgb,0.);}'),vao:null,n:4000,buf:new Float32Array(4000*8)});
 const mesh=()=>{if(S.vao)return;S.vao=gl.createVertexArray();S.vb=gl.createBuffer();gl.bindVertexArray(S.vao);gl.bindBuffer(gl.ARRAY_BUFFER,S.vb);gl.bufferData(gl.ARRAY_BUFFER,S.buf.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);};
 return{init(){init();mesh();},mainAt,glowAt,RE,
  // what burns in picture f: Q the strikes of a scene {at, p, seed, w half width, I light, fork, re, cell:[[x,y,size,strength,flat]..]}
  at(Q,f,toS,ang){const s=[],sg=[],kk=[],cell=[];let glow=0,dir=[0,0],wt=0;
   for(const q of Q){const re=q.re||RE,k=f-q.at;if(k<(q.slow?-1.01:-2.01)/* the storm of the one flight: no short stub alone in the sky */||k>re[re.length-1][0]+9)continue;const T=tree(q.seed,q.p,q.fork??1),z=1+.0035*k,G=glowAt(k,re)*q.I,m=mainAt(k,re)*q.I,b=branchAt(q.slow?k/q.slow:k)*q.I,reach=k<0?(k<-1?.42:.86):2,O=([x,y])=>toS(x*z,y*z),end=re[re.length-1][0]+1.5;
    for(const[a,c,d,e,t,o,w,l,r]of T.L){let i;if(t>reach)continue;if(k<0)i=.05*l*(t>reach-.12?2.6:1);else i=o?b*l*(o>1?.7:1):m*(1+.35*(r-.5))*mix(1,sstep(.25,.75,r+.35),sstep(end-3,end+1,k));
     // where it comes out of the cloud it is still veiled
     i*=(q.veil?mix(.04,1,sstep(0,q.veil,t)):1)*mix(1,sstep(1.01,.86,t),o?0:q.haze||0);if(q.gap)i*=mix(.03,1,sstep(.22,.55,.5+.5*sin(t*q.gap+q.seed)));/* it dips into the cloud and comes out again */if(i<.004)continue;const[x0,y0]=O([a,c]),[x1,y1]=O([d,e]);if(max(x0,x1)<-60||min(x0,x1)>1340||max(y0,y1)<-60||min(y0,y1)>780)continue;s.push([x0,y0,x1,y1,q.w*w*(o?1:.62+.38*min(1,i)),i*(o?3.4:7.5),o?0:q.w*9,o?min(1,.45+.3*o):.0]);}
    if(k>=-.01||G>.01){for(let i=0;i<10;i++){const[x0,y0]=O(T.line[i]),[x1,y1]=O(T.line[i+1]);sg.push([x0,y0,x1,y1]);kk.push([G*(i<2&&q.veil?1.25:.8)*.5,q.deep||70,k<0?6:9,0]);}for(const c of q.cell||[])cell.push([c[0]*z,c[1]*z,c[2]*z,c[3],c[4]||1,q.drawn||0]);}
    const M=O(T.line[4]);glow+=G;dir=[dir[0]+M[0]*G,dir[1]+M[1]*G];wt+=G;}
   if(!s.length&&!sg.length)return null;return{s,sg,kk,cell,glow,dir:wt?[dir[0]/wt,dir[1]/wt]:null,ang};},
  // light on the clouds: added to the finished sky E
  clouds(B,E,o){if(!B||!B.sg.length)return;init();const U=(a,n,m)=>{const f=new Float32Array(n*m);a.slice(0,n).forEach((q,i)=>f.set(q,i*m));return f;};S.cp.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(S.add,{uC:E.tex[0]});E.bind();blendAdd();
   const p=S.g.use({uC:S.cp.tex[0],uS:U(B.sg,N,4),uK:U(B.kk,N,4),uN:min(N,B.sg.length),uA:[...o,cos(rad(B.ang)),sin(rad(B.ang))],uB:U(B.cell.map(c=>c.slice(0,4)),3,4),uBc:U(B.cell.map(c=>[c[4],c[5],0,0]),3,4),uPx:1280/W});
   gl.activeTexture(gl.TEXTURE0+12);gl.bindTexture(gl.TEXTURE_2D_ARRAY,StormLayers.T);gl.uniform1i(p.u.uTile.l,12);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(FSQ);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.disable(gl.BLEND);},
  // the channels, into a picture of their own (call before composite); add() lays it over the sky
  draw(B){if(!B||!B.s.length)return false;this.init();const L=B.s.slice(0,S.n);L.forEach((q,i)=>S.buf.set(q,i*8));S.rt.bind([0,0,0,0]);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);S.p.use({uPx:720/H});gl.bindVertexArray(S.vao);gl.bindBuffer(gl.ARRAY_BUFFER,S.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,S.buf,0,L.length*8);gl.drawArraysInstanced(gl.TRIANGLES,0,6,L.length);gl.bindVertexArray(null);gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);return true;},
  tex:()=>S.rt.tex[0],
  add(){blendAdd();fsq(S.add,{uC:S.rt.tex[0]});gl.disable(gl.BLEND);}};})();
