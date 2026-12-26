// ---------- two places of the one flight that lie open beside each other: the green hills (K) go over into the flower hill (C) while she flies straight on (38m_lay.js) ----------
// Both scenes stand on the SAME ground here: one height for every place, worked out from both measured lands, and led along under her way. Both draw their plants into one picture (33b_l_photo.js);
// to which of the two a plant and a piece of ground belongs is decided by where it stands: single blossoms first, then drifts of them, then the whole hill.
// Nothing changes with time but the weather: the sky of the place ahead comes up from the horizon. The pastures and woods sink behind the near ground as she leaves them. On the way between them lies the shadow of a cloud: in it she has no shadow of her own, and behind it the light falls as in the flower hill.
const MELD=(()=>{const M_={},I_=M.id();let g=null;
 const link=()=>{const D=LAY.IDS;for(let j=0;j<D.length-1;j++)if(LINKDEF[D[j]+'>'+D[j+1]].lay.meld)return j;return -1;},J=()=>M_.j??=link(),def=()=>LINKDEF[LAY.IDS[J()]+'>'+LAY.IDS[J()+1]].lay.meld;
 // height of the scenes in their own axes; the hills beyond their map as in HillField.wide
 const own={C:(x,z)=>SLOPE.fair(SCENES.C).at(x,z),K:(x,z)=>{const F=SCENES.K.fd,x1=F.x0+(F.nx-1)*F.s,z1=F.z0+(F.nz-1)*F.s,a=max(F.x0-x,x-x1,0),b=max(z-z1,F.z0-z,0);return F.at(x<F.x0?2*F.x0-x:x>x1?2*x1-x:x,z>z1?2*z1-z:z<F.z0?2*F.z0-z:z)-(a*a+b*b)/220;}};
 const high=(id,x,z)=>{const p=LAY.toOwn(id,I_,[x,0,z]).p;return own[id](p[0],p[2])+LAY.place(id).o[1];};
 // the way between them: from P0 straight to P1 (length L); along it, and on both sides of it over E0 and E1 pictures of the two clips, for every metre: where her eye passes
 const E0=30,E1=56,geo=()=>{if(g&&g.R===LAY.range())return g;const j=J(),R=LAY.range(),n0=R[j].to,N=R[j+1].from-n0,P=[];for(let i=-E0;i<=N+E1;i++)P.push(LAY.eye(n0+i).p);const a=P[E0],b=P[E0+N],L=Math.hypot(b[0]-a[0],b[2]-a[2]),d=[(b[0]-a[0])/L,(b[2]-a[2])/L];
  g={R,n0,N,L,a,d,A:LAY.IDS[j],B:LAY.IDS[j+1]};g.lo=Math.ceil(g_s(P[0]));g.hi=floor(g_s(P.at(-1)));const X=g.X=[];let i=0;for(let q=g.lo;q<=g.hi;q++){while(i<P.length-2&&g_s(P[i+1])<q)i++;const s0=g_s(P[i]),s1=g_s(P[i+1]),t=clamp((q-s0)/max(s1-s0,1e-3),0,1),p=[0,1,2].map(k=>mix(P[i][k],P[i+1][k],t));X.push([p[0],p[1],p[2],across(p)]);}
  // how far the ground has to give way so that under her way the clips keep their own ground, and she her height over it between them
  const c0=a[1]-high(g.A,a[0],a[2]),c1=b[1]-high(g.B,b[0],b[2]),raw=X.map((p,m)=>{const q=g.lo+m;return(q<=0?high(g.A,p[0],p[2]):q>=L?high(g.B,p[0],p[2]):p[1]-mix(c0,c1,glide5(0,L,q)))-base(p[0],p[2]);}),n=raw.length;
  g.fix=raw.map((_,m)=>{let v=0,w=0;for(let j=-9;j<=9;j++){const e=exp(-j*j/28);v+=e*raw[clamp(m+j,0,n-1)];w+=e;}return v/w*glide5(0,16,m)*glide5(0,16,n-1-m);});return g;};
 const g_s=p=>(p[0]-g.a[0])*g.d[0]+(p[2]-g.a[2])*g.d[1],across=p=>(p[2]-g.a[2])*g.d[0]-(p[0]-g.a[0])*g.d[1];
 const base=(x,z,ha,hb)=>{const q=glide5(-24,g.L+46,g_s([x,0,z]));return(q<1?(ha??high(g.A,x,z))*(1-q):0)+(q>0?(hb??high(g.B,x,z))*q:0);};
 // the one ground, in the axes of the land. ha, hb: heights already known there
 const H=(x,z,ha,hb)=>{geo();const p=[x,0,z],s=g_s(p),h=base(x,z,ha,hb);if(s<=g.lo||s>=g.hi)return h;const i=min(floor(s)-g.lo,g.fix.length-2),t=s-g.lo-i,l=across(p)-mix(g.X[i][3],g.X[i+1][3],t);return h+mix(g.fix[i],g.fix[i+1],t)*exp(-l*l/900);};M_.H=H;
 // the same in the axes of scene id: (x, z, its own height there)
 M_.own=id=>(x,z,h)=>{geo();const p=LAY.toLand(id,I_,[x,0,z]).p,o=LAY.place(id).o[1];return H(p[0],p[2],id===g.A?h+o:null,id===g.B?h+o:null)-o;};
 // how far along the way a place lies; to both sides of it the second scene begins sooner, in a wide bow round the end of the first
 const bow=p=>g_s(p)+.8*max(0,abs(across(p))-46);M_.s=(id,x,z)=>{geo();return bow(LAY.toLand(id,I_,[x,0,z]).p);};
 // how much of the second scene there is at a place (without the drifts)
 const share=s=>{const w=def().w;return sstep(w[0],w[1],s);};M_.share=share;
 // the shadow of the cloud: where it begins, is full, thins and ends (parts of the way); how strong her own shadow is
 const CL=[.10,.36,.66,.92];M_.sunny=(n=LAY.now.n)=>{if(J()<0)return 1;geo();const s=g_s(LAY.eye(n).p)/g.L;return 1-sstep(CL[0],CL[1],s)*sstep(CL[3],CL[2],s);};
 // the far flanks of the flower hill at picture n: how deep they still lie (m) beyond the stretch where the two lands mix; seen from the green hills they would stand there as a bare slab
 M_.deep=n=>0;   // now she comes over the hills straight towards them: they lie there from the first moment, their flowers seen from afar
 M_.far=n=>{const h=M_.deep(n);if(J()<0)return{uFz:[0,0,1,0],uFy:[0,0,1],uGf:0};const a=LAY.toOwn('C',I_,[g.a[0],0,g.a[2]]).p,b=LAY.toOwn('C',I_,[g.a[0]+g.d[0],0,g.a[2]+g.d[1]]).p;return{uFz:[a[0],a[2],b[0]-a[0],b[2]-a[2]],uFy:[h,112,230],uGf:1};};
 // where the way from the green hills begins and its direction, in the axes of scene id: [x, z, dx, dz]; over how many metres the flowers take over, whether both lands are drawn, how long the way is; over: how far she has come into the second (0..1)
 M_.from=(id='K')=>{if(J()<0)return[0,1e9,0,1];geo();const a=LAY.toOwn(id,I_,[g.a[0],0,g.a[2]]).p,b=LAY.toOwn(id,I_,[g.a[0]+g.d[0],0,g.a[2]+g.d[1]]).p;return[a[0],a[2],b[0]-a[0],b[2]-a[2]];};
 M_.width=me=>{if(J()<0)return[0,1,0,0];geo();return[...def().w,me?1:0,g.L];};M_.over=n=>J()<0?0:(geo(),share(g_s(LAY.eye(n).p)+4));M_.both=false;
 // a blossom of the flower hill that does not stand yet, r: its rank
 M_.gone=(x,z,r)=>{const s=M_.s('C',x,z);return s<g.L+40&&r>.05+1.7*share(s+(noise3(x*.09,4.4,z*.09)-.5)*34);};
 // where the ground can be seen at picture n: [least, greatest share]
 const seen=n=>{geo();const e=LAY.eye(n),[a,b]=LAY.seen(n),w=def().n;let lo=1,hi=0;for(let i=0;i<=16;i++){const y=rad(mix(a-3,b+3,i/16));for(const r of[1,3,8,18,30,45,65,90,120,160,220,300,400]){const s=bow([e.p[0]+sin(y)*r,0,e.p[2]-cos(y)*r]);lo=min(lo,share(s-w));hi=max(hi,share(s+w));}}return[lo,hi];};
 // the sky from place IDS[j] to the next: how far that of the next has come up (degrees over the horizon), how deep the painted land of the first already lies behind the near ground (degrees)
 const skyAt=(j,n)=>{const l=LINKDEF[LAY.IDS[j]+'>'+LAY.IDS[j+1]].lay,S=(l.meld||l).sky,i=n-LAY.range()[j].to,o=S.open,w=S.low;return{first:i<=(w?min(o[0],w[0]):o[0]),last:i>=(w?max(o[1],w[1]):o[1]),el:mix(-24,98,sstep(o[0],o[1],i)),low:w?w[2]*glide5(w[0],w[1],i):null,la:w?1-glide5(w[1]-40,w[1]+6,i):0};};   // la: how much of it still stands there; at the end it goes into the haze of the mountains behind it
 const dome=(j,n,q)=>{const e=LAY.eye(n),y=LAY.ypr(e.w)[0],a=LAY.IDS[j],b=LAY.IDS[j+1],m=y-LAY.place(a).y-100;LAY.world(b,n,{sky:1,clean:1,name:'skB',girl:false});LAY.world(a,n,{sky:1,clean:1,name:'skA',girl:false,...(q.low!=null?{sink:[m-5,m+5,-1,max(q.low,.001)]}:{})});
  const r=LAY.RTT('dome');r.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(M_.pd||=new Prog('melddome',G_NOISE+`in vec2 uv;uniform sampler2D uA,uB,uL;uniform mat4 uM;uniform vec2 uK;uniform float uEl,uLa;out vec4 o;
void main(){vec3 d=mat3(uM)*normalize(vec3((uv*2.-1.)*uK,-1.));float el=degrees(asin(clamp(d.y,-1.,1.)));vec2 q=d.xz/max(d.y+.22,.12);float n=(fbm2(q*.9+3.,4)-.5)*52.+(fbm2(q*3.1+7.,3)-.5)*16.,w=smoothstep(uEl+20.,uEl-20.,el+n)*(1.-uLa*smoothstep(.88,1.,texture(uL,uv).a));
 vec3 g=vec3(2.2);o=vec4(pow(mix(pow(max(texture(uA,uv).rgb,0.),g),pow(max(texture(uB,uv).rgb,0.),g),w),1./g),1.);}`),{uA:LAY.RTT('skA').tex[0],uB:LAY.RTT('skB').tex[0],uL:LAY.RTT('raw',W,H_()).tex[0],uLa:q.la,uM:e.w,uK:[ASP/e.F,1/e.F],uEl:q.el});return r.tex[0];},H_=()=>POST.env.h/* the height of the ground: at fg 2 her layer is twice as high, and "raw" was made anew while it was read (black sky) */;
 M_.opens=(j,n)=>{const q=skyAt(j,n);return q.first||q.last?null:dome(j,n,q);};
 // picture n; false: only one of the two is to be seen, it is drawn as always. Else both lands are drawn into one picture (33b_l_photo.js) before one sky
 M_.two=n=>{geo();return seen(n)[1]>0;};
 M_.draw=(n,target,seed)=>{geo();const i=n-g.n0,q=skyAt(J(),n),[lo,hi]=seen(n);if(q.first&&hi<=0||q.last&&lo>=1)return false;
  let back;if(q.first||q.last){LAY.world(q.first?g.A:g.B,n,{sky:1,clean:1,name:'skA',girl:false});back=LAY.RTT('skA').tex[0];}else back=dome(J(),n,q);
  M_.both=true;try{LAY.world(i<g.N?g.A:g.B,n,{back,target,seed});}finally{M_.both=false;}return true;};
 M_.geo=geo;return M_;})();
