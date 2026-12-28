// ---------- the living sky of the one flight: fair weather cumulus as bodies in the wind ----------
// One field of clouds stands over all daytime legs (farm, train, treetops, green field, flower hill, cliff, sea). It is a pure function of the picture number n and goes in three steps:
// 1. The bodies. A plan of clouds of all sizes (plan) drifts with the wind. Every cloud is a heap of turrets, each with a life of its own: it rises out of the flat base, swells, is eaten away from outside and dissolves, and another takes its place. The smallest are scraps that form and go as thin wisps.
//    For every picture they are cut into a block of small cells (volume): how deep a place lies inside a cloud, how much light of the sun and of the sky still comes through to it, how dense the cloud is there.
// 2. The billows. A tile of round bulges with sharp creases (bulges) lies over them in two sizes and climbs with the rising air. It carries its own slope, so every bulge has a light and a dark side; where a cloud is thin the same tile frays it.
// 3. The picture. Both are marched once a picture as each leg sees them; the sky programs put that over the clear blue of their painted panorama (plates of 6 x 12 colours, measured in the pictures between the clouds).
// The film with cuts keeps its painted skies: there uLvK is 0. Lengths in kilometres. Axes: those of the land (38m_lay.js); farm, train and treetops, which the wood parts from the rest, have their own.
// Farm and railway share the same clear sky, including its image in puddles.
// A pale warm horizon, turquoise through the haze, deeper blue overhead.
const G_RAIL_SKY=`vec3 railSky(float e){
 vec3 c=mix(D(227.,232.,221.),D(161.,218.,231.),smoothstep(-1.,4.5,e));
 c=mix(c,D(85.,186.,220.),smoothstep(3.,10.,e));
 return mix(c,D(49.,148.,207.),smoothstep(7.,21.,e));
}
`;
const G_LIVE=`uniform sampler2D uLvT,uLvP;uniform mat4 uLvM;uniform vec4 uLvK,uLvB,uLvG,uLvH;uniform vec3 uLvS;   // uLvK: scale of the picture of the clouds, amount | uLvB: azimuths and elevations of the plate | uLvG, uLvS: glow round the sun | uLvH: bright haze in another part of the sky, its strength
vec3 lvClear(float az,float el,vec3 d){vec2 n=vec2(textureSize(uLvP,0)),p=clamp((vec2(az,el)-uLvB.xz)/(uLvB.yw-uLvB.xz),0.,1.)*(n-1.),i=floor(p),f=p-i;vec2 a=(1.-f)*(1.-f)*(1.-f)/6.,b=(3.*f*f*f-6.*f*f+4.)/6.,e=f*f*f/6.,c=1.-a-b-e,g0=a+b,g1=c+e;vec2 h0=(i-1.+b/g0+.5)/n,h1=(i+1.+e/g1+.5)/n;
 vec3 t=(textureLod(uLvP,h0,0.).rgb*g0.x+textureLod(uLvP,vec2(h1.x,h0.y),0.).rgb*g1.x)*g0.y+(textureLod(uLvP,vec2(h0.x,h1.y),0.).rgb*g0.x+textureLod(uLvP,h1,0.).rgb*g1.x)*g1.y;
 // Blue glaze on the palette before we lay in the sun and its halo.
 vec3 wash=mix(vec3(207.,228.,223.),vec3(76.,182.,213.),smoothstep(0.,11.,el));
 wash=mix(wash,vec3(43.,131.,194.),smoothstep(8.,33.,el));
 t=mix(t,wash,.38);
 float s=acos(clamp(dot(d,uLvS),-1.,1.)),k=uLvG.x*exp(-s*s/(uLvG.y*uLvG.y))+uLvG.z*exp(-s/uLvG.w)+(uLvH.w>0.?uLvH.w*exp(-acos(clamp(dot(d,uLvH.xyz),-1.,1.))/.24):0.);return t+(vec3(255.,250.,244.)-t)*k/pow(1.+k*k*k*k,.25);}   // the glow runs out softly: no disc with an edge
vec4 lvCloud(vec3 d){vec3 q=mat3(uLvM)*d;if(q.z>-.05)return vec4(0.);return textureLod(uLvT,q.xy/-q.z*uLvK.xy*.5+.5,0.)*uLvK.z;}
vec3 lvAll(vec3 d){vec3 s=lvClear(degrees(atan(d.x,-d.z)),max(degrees(asin(clamp(d.y,-1.,1.))),0.),d);vec4 k=lvCloud(d);return D(s.r,s.g,s.b)*(1.-k.a)+k.rgb;}
`;
// the same clouds over the land: lvSun(p): share of the sun (0 to 1) at the point p of the ground (metres, axes of the leg). uLvR, uLvW: turn, shift and scale from there to the picture of the shadows, their strength (0: none, the film with cuts)
const G_LVSUN=`uniform sampler2D uLvD;uniform vec4 uLvW,uLvR;float lvSun(vec2 p){return uLvW.w>0.?1.-uLvW.w*textureLod(uLvD,vec2(dot(uLvR.xy,p),dot(uLvR.zw,p))*uLvW.z+uLvW.xy,0.).r:1.;}
`;
// the same sky as rippled water sees it (needs both blocks above): r: mirrored direction, k: how far the ripples smear it. What stands over there is looked up in the plan of the clouds seen from above, so it drifts with them and is there wherever the eye looks. uLvC: turn (sin, cos) and place of the plan
const G_LVMIR=`uniform vec4 uLvC;vec3 lvMirror(vec3 r,float k){vec3 s=lvClear(degrees(atan(r.x,-r.z)),degrees(asin(clamp(r.y,0.,1.))),r);vec2 q=vec2(uLvC.y*r.x-uLvC.x*r.z,uLvC.x*r.x+uLvC.y*r.z);float c=0.,w=0.;
 for(int i=0;i<5;i++){float a=float(i)-2.,t=1.25/max(r.y*exp2(a*.42*k),.045),m=exp(-pow(t/22.,1.7));vec2 e=normalize(q+1e-5);c+=m*textureLod(uLvD,(q*t+vec2(-e.y,e.x)*a*.10*t*k)/25.6-uLvC.zw,0.).r;w+=1.;}
 c/=w;return mix(D(s.r,s.g,s.b),mix(D(240.,243.,246.),D(142.,162.,190.),smoothstep(.15,.95,c)),smoothstep(.02,.75,c)*.94);}
`;
const LIVESKY=(()=>{const L_={};
 // the look of a leg: y: turn of its axes against those of the clouds (degrees), sun [azimuth right of -z, elevation] in its own axes, colours as in the picture: lit crowns, shaded sides, base; p: clear sky, g: glow
 const LOOK={A:{y:0,sun:[-38,50],lit:[247,247,245],mid:[192,210,234],low:[128,154,190],p:'c8e0edc8e0edc8e0edc8e0edc8e0edc8e0ed60bff660bff660bff660bff660bff660bff6309ce8309ce8309ce8309ce8309ce8309ce82290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e22290e2',b:[-112,112,0,74]},
  K:{y:0,sun:[-24,56],lit:[247,248,246],mid:[192,211,237],low:[130,156,196],p:'a4d6f4a5d6f4a5d7f4a5d7f4a6d7f5a6d8f599d1f39ad1f39ad1f39bd2f39cd2f39cd3f481c5f181c5f182c6f183c7f183c7f284c8f262b5ee63b6ee64b6ef65b7ef66b8ef66b8f051a8ea51a9ea52a9ea53aaeb54abeb54acec469ee7469fe7479fe748a0e849a1e84aa2e83d96e43e96e53f97e53f98e54099e6419ae6378ee3378fe33890e33991e43a92e43b93e4348ae2348ae2358be3368ce3378ee3388fe43288e13388e13489e2358be2368ce2378de33187e03287e03388e0348ae1358be1368ce23086df3087df3188df3289e0338ae0358ce0',b:[-72,84,0,38],s:[0,1,0],g:[0,1,0,1]},
  C:{y:11.8,sun:[53,24],lit:[248,243,235],mid:[202,212,232],low:[146,166,198],p:'98cde89ecee9a4d0e9a9d1e9acd2e9aed3e975c1e57bc3e681c5e686c7e68ac8e78cc8e74dafe052b1e057b3e15cb5e15fb6e161b6e12f9cd7339ed837a0d83aa1d93ca2d93ca2d8218ed02490d02691d12893d12993d12993d11b86c91c87ca1e88ca1f89cb1f8acb1f8acb177fc41880c51981c51982c61a83c61983c6167ac0177cc1177dc2187ec2187fc3187fc31577bd1679be177abf177bc0177cc0177cc11472b91474ba1575bb1576bc1676bc1677bd126eb6136fb61370b71371b81471b81471b8106ab2116bb3116cb4116db4126db5116db5',b:[-125,115,1,50],s:[53,21],g:[1.2,.035,1.0,.20],h:[-39,13,.45]},
  D:{m:1.02,sc:.60,y:3.7,sun:[-18,48],lit:[244,247,248],mid:[176,196,220],low:[96,124,158],p:'a2c7d8a2c7d8a2c7d8a2c7d8a2c7d8a2c7d890bcd190bcd190bcd091bcd091bcd091bcd16aaac96aa9c86ba9c76ba9c76caac76caac753a1c955a1c956a1c857a2c759a2c75aa3c73c93c53e93c44094c44294c44495c34595c32a86c02c87c02e88c03089c03289c03389bf2c86c12d87c22e88c22f89c23089c23189c24495c74495c84496c94496ca4496ca4496ca4396c94396ca4197cb4097cc4097cc4096cc2884c42784c52585c62484c72384c72284c71d7fc41c7fc51b7fc61a7fc6197ec7187ec71a7ec5197fc6197fc6177ec7167ec7157dc7197fc5187fc6187fc6177ec7157ec7147dc7187ec6177ec6177ec7167ec7147dc7137dc7',b:[-112,112,0,74],s:[0,1,0],g:[0,1,0,1]}};
 const lin=v=>D(v[0],v[1],v[2]),dir=(a,e)=>[sin(rad(a))*cos(rad(e)),sin(rad(e)),-cos(rad(a))*cos(rad(e))];
 // how much cloud there is, by picture of the flight: goes on evenly over every joint. It only ever grows, and so slowly that a cloud takes half a minute to come up: a faster change makes them melt or swell on the spot
 const COVER=[[0,.34],[300,.36],[600,.38],[900,.40],[1200,.44],[1620,.51],[2040,.59],[2440,.66],[2760,.66]];
 const WIND=[.162,.041];   // km a second: from the left, a little towards the eye. Ten times as fast as fair wind: so it can be seen within three seconds that they move
 const OFF={A:[8.4,22.8],L:[14.6,13.2]};L_.OFF=OFF;L_.WIND=WIND;   // where the field of clouds lies over the land (km): farm to tree tops, green field to sea
 // before the storm the air streams towards it and the clouds come at her: km by picture n, and the direction (x, z of the sky: where the storm stands). So those before it pass over her and out of the picture; none dissolves
 const RUN=[.855,-.519],run=n=>{const u=n-2330;return u<=0?0:.012*(u<90?u*u/180:u-45);};L_.run=run;L_.RUN=RUN;
 // and there is clear air before it: none of them stands farther ahead than so many km. This strip comes about far off, over the horizon, where they are tiny; from picture 2500 on it only moves on with them
 const AHEAD=n=>n<2330?99:n<2500?28*Math.pow(7.5/28,(n-2330)/170):7.5-run(n)+run(2500)+(n-2500)/FPS*(WIND[0]*RUN[0]+WIND[1]*RUN[1]);
 // small clouds in her lane before the tower of the storm: white on white, they are only seen as they rise over its top, and seem to come out of nothing. They are taken out of the field while no sky is seen (the dive, 2130-2205)
 const lane=c=>{if(c.lane!=null)return c.lane;const T=2600/FPS+L_.t0,q=[c.x,c.z].map((v,i)=>near_(v+T*WIND[i]-w0(i)+OFF.L[i]-run(2600)*RUN[i])),a=q[0]*RUN[0]+q[1]*RUN[1],b=q[1]*RUN[0]-q[0]*RUN[1];return c.lane=+(c.D<.7&&a>.2&&a<4.6&&b>-1.6&&b<1.1);},near_=v=>v-SIZE*Math.round(v/SIZE);
 const HIGH=[[0,.14],[900,.14],[1200,.20],[1480,.26],[1660,.36],[1770,.36],[1840,.34],[2000,.32],[2330,.28],[2760,.22]],HWIND=.20,HAZ={A:28,L:118};   // feather clouds high above: how much, their wind (km a second) and the direction they draw in (degrees right of -z; farm to tree tops, green field to sea): slantwise to her way in every leg, for along her way they would fan out like rays
 L_.t0=996;   // which hour of the weather
 // ---- the block of cells: NX x NX over the plan (SIZE km a side, it repeats), NY upwards from the base
 const SIZE=25.6,NX=256,NY=32,TOP=1.92,DX=SIZE/NX,DY=TOP/NY,RNG=.30;   // RNG: depth is kept up to this far inside and outside (km)
 const BASE=1.10;   // height of the bases
 // ---- the plan: clouds of all sizes, each with its turrets
 const plan=()=>{if(L_.pl)return L_.pl;const R=rng(4711),P=[],near=(a,b)=>{let d=a-b;return d-SIZE*Math.round(d/SIZE);},free=(x,z,D)=>P.every(q=>Math.hypot(near(x,q.x),near(z,q.z))>.62*(D+q.D)*(q.D<.5||D<.5?.8:1));
  const kinds=[[46,1.7,3.2,.44,.54],[120,.80,1.6,.46,.62],[210,.42,.78,.40,.62],[230,.24,.50,.30,.50]];
  kinds.forEach(([n,a,b,h0,h1],k)=>{for(let i=0;i<n;i++){const D=a+(b-a)*R()*R();let x=0,z=0;for(let t=0;t<40;t++){x=R()*SIZE;z=R()*SIZE;if(free(x,z,D))break;}
   const H=min(1.62,D*mix(h0,h1,R())*(k?1:.96)),an=R()*PI,el=1+.55*R(),c={x,z,D,H,k,rank:(i+.5+(R()-.5)*.6)/n,T:[]},put=(e,r,h,p,s)=>c.T.push({e,r:max(.095,r),h,p,s,f:R(),q:R()*1e4|0});c.ax=[cos(an)*el,sin(an)*el,-sin(an)/el,cos(an)/el];
   const m=[5,3,2,0][k],sd=[17,9,4,3][k];
   for(let j=0;j<m;j++)for(let g=0;g<2;g++)put(j?.24*D:.08*D,D*mix(.19,.27,R()),H*(j?mix(.55,.92,R()):1),mix(46,78,R())*(k>1?.6:1),0);
   for(let j=0;j<sd;j++)put(D*mix(.22,.46,(j+.5)/sd),k>2?D*mix(.24,.34,R()):D*mix(.085,.16,R()),k>2?mix(.16,.46,R()):H*mix(.16,.56,R()),mix(17,30,R()),k>2?2:1);
   P.push(c);}});
  return L_.pl=P;};L_.plan=plan;
 const h1=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
 // ---- 1. the bodies at picture n: V.sd (km inside), V.wet (how dense: 0 a wisp that is just forming or almost gone, 1 thick cloud)
 // odd shapes, taken out from picture 1255 on: at 1252-1256 none of them stands in the picture (whoever adds one looks for a gap of its own), so none vanishes: a white ball before the shaded side of another cloud (two heads of 94, pictures 1361-1516), pebbles and a snowman (194, 406, 225: 1549-1565), a ring with a hole (224: 1978-2008), a net (484: 1960-1984), shreds with holes in a row like a comb (414: 1739-1751). By place in the plan; 1: the whole cloud, else its heads
 const ODD={94:[10,11],194:1,406:1,225:1,224:1,484:1,414:1};
 const knob=()=>plan()[17].T[19];   // a head on the edge of the great cloud, far off when it goes (2330 to 2380, nothing to be seen of it); overhead it hung as a loose white scrap between the storm's tower and its cloud
 const Q={n:null,sd:null,wet:null,light:{}},K1=4;
 const bodies=n=>{if(Q.n===n)return Q;const N2=NX*NX,NN=N2*NY,sd=Q.sd||=new Float32Array(NN),wet=Q.wet||=new Float32Array(NN);sd.fill(-RNG);wet.fill(.5);Q.n=n;Q.light={};Q.free=null;const T=min(n,1041)/FPS+max(0,min(n,2330)-1041)/FPS*.35+L_.t0/* from 2330 on no head is born and none goes: they only drift; the life of the turrets: from the wood on, where no sky is seen, it goes at a third of the pace; the small ones came and went on the spot within a second */,cov=spline(COVER,clamp(n,0,2330))[0]/* from there on not one cloud more: a puff that has not been seen from afar must not grow before the storm */,mk=NX-1,PAD=.26;let blobs=0;
  for(const[ci,c]of plan().entries()){const od=n>1254?ODD[ci]:0;if(od===1)continue;const w=sstep(c.rank-.07,c.rank+.07,cov*1.06)*(n>2130&&lane(c)?1-sstep(2130,2205,n):1);if(w<=0)continue;const gs=(.75+.25*w)*(1+.40*sstep(.5,.98,cov)),sm=c.k>1,foot=sm?.30:.12;
   for(const t of c.T){if(od&&od.includes(c.T.indexOf(t)))continue;const kn=n>2330&&t===knob()?1-sstep(2330,2380,n):1;if(kn<.04)continue;const v=T/t.p+t.f,i=floor(v),u=v-i,a=h1(t.q,i),b=h1(t.q+7,i),e=h1(t.q+13,i),fl=t.s>1,go=max(sstep(.56,1,u)*(sm?.6:1),1-w),we=sstep(0,sm||t.s?.24:.08,u)*sstep(1,.78,u)*(1-(sm?.55:.38)*go)*sstep(0,.14,w)*(fl?.38+.36*e:sm?.62+.24*e:1);if(we<.03)continue;
    const r=kn*t.r*gs*(.80+.40*e)*(.60+.40*sstep(0,.50,u)),th=TAU*a,ex=t.e*(t.s?1:sqrt(b)),ox=cos(th)*ex,oz=sin(th)*ex,h=fl?t.h*(.6+.8*b)+r*1.6:max(r*.8,t.h*gs*(.80+.30*b)*(.22+.78*sstep(0,.58,u))*(1-.22*sstep(.66,1,u))),lean=.18*h;
    const x=c.x+ox*c.ax[0]+oz*c.ax[2]+lean,z=c.z+ox*c.ax[1]+oz*c.ax[3]+lean*.25,y1=max(h-r,0),o_=min(PAD,RNG),less=(1-sstep(0,.5,we))*.09+go*(.04+.86*r);blobs++;   // it goes from outside inwards
    // a turret: a round head on a trunk that widens downwards; a scrap has no trunk
    const Rm=r*1.12+o_,Rx=fl?Rm*1.36:Rm,i0=Math.ceil((x-Rx)/DX-.5),i1=floor((x+Rx)/DX-.5),j0=Math.ceil((z-Rm)/DX-.5),j1=floor((z+Rm)/DX-.5),k1=min(NY-1,floor((h+o_)/DY-.5));
    for(let k=0;k<=k1;k++){const y=(k+.5)*DY,dy=fl?(y-y1)*1.45:max(0,y-y1),rr=fl?r:r*(1-foot*max(0,1-y/max(y1,.05))**2),dy2=dy*dy,lim=rr+o_,ok=k*N2;if(dy2>=lim*lim)continue;
     for(let j=j0;j<=j1;j++){const dz=(j+.5)*DX-z,q=dz*dz+dy2;if(q>=lim*lim)continue;const oj=ok+(j&mk)*NX;for(let i=i0;i<=i1;i++){const dx=((i+.5)*DX-x)*(fl?.74:1),s=rr-less-sqrt(dx*dx+q);if(s<=-RNG)continue;const o=oj+(i&mk),m=s-sd[o];if(m>-.08)wet[o]=m>.08?we:mix(wet[o],we,.5+m*6.25);if(m>0)sd[o]=s;}}}}}
  Q.blobs=blobs;return Q;};L_.bodies=bodies;
 // ---- light: what is left of it at every cell, along the way to the sun and up to the sky; and the block as textures
 const volume=(n,id,sun)=>{const v=bodies(n);if(v.light[id])return v.light[id];const N2=NX*NX,NN=N2*NY,sd=v.sd,mk=NX-1,A=L_.tA||=new Float32Array(N2),B_=L_.tB||=new Float32Array(N2),C_=L_.tC||=new Float32Array(N2),E_=L_.tE||=new Float32Array(N2),px=L_.px||=new Uint8Array(NN*4);A.fill(0);C_.fill(0);
  const sx=sun[0]/sun[1]*DY/DX,sz=sun[2]/sun[1]*DY/DX,ds=DY/sun[1],ix=floor(sx),iz=floor(sz),fx=sx-ix,fz=sz-iz;let a=A,b=B_,c=C_,e=E_;const g=q=>{if(q<=-.15)return 0;if(q>=.11)return 1;q=(q+.15)/.26;return q*q*(3-2*q);},X=L_.ex||=Uint8Array.from({length:2048},(_,i)=>exp(-K1*i/512)*255+.5);
  for(let k=NY-1;k>=0;k--){const ok=k*N2;for(let j=0;j<NX;j++){const j0=((j+iz)&mk)*NX,j1=((j+iz+1)&mk)*NX,jm=((j-1)&mk)*NX,jp=((j+1)&mk)*NX,jo=j*NX;for(let i=0;i<NX;i++){const i0=(i+ix)&mk,i1=(i+ix+1)&mk,o=jo+i,d=g(sd[ok+o])*v.wet[ok+o],s=(a[j0+i0]*(1-fx)+a[j0+i1]*fx)*(1-fz)+(a[j1+i0]*(1-fx)+a[j1+i1]*fx)*fz,q=c[o]*.4+.15*(c[jo+((i-1)&mk)]+c[jo+((i+1)&mk)]+c[jm+i]+c[jp+i]);
     b[o]=s+d*ds;e[o]=q+d*DY;const p=(ok+o)*4;px[p]=(min(sd[ok+o],RNG)/RNG*.5+.5)*255+.5;px[p+1]=X[min(2047,(s+d*ds*.5)*512|0)];px[p+2]=X[min(2047,(q+d*DY*.5)*512|0)];px[p+3]=v.wet[ok+o]*255+.5;}}
   let t=a;a=b;b=t;t=c;c=e;e=t;}
  // what is left out of the sunlight below all of it: the shadow on the land, soft at the edge
  const sh=b,s8=L_.s8||=new Uint8Array(N2);for(let o=0;o<N2;o++)sh[o]=1-exp(-3.4*a[o]);for(let j=0;j<NX;j++){const u=((j-1)&mk)*NX,m=j*NX,d=((j+1)&mk)*NX;for(let i=0;i<NX;i++){const l=(i-1)&mk,r=(i+1)&mk;s8[m+i]=((sh[m+i]*4+2*(sh[m+l]+sh[m+r]+sh[u+i]+sh[d+i])+sh[u+l]+sh[u+r]+sh[d+l]+sh[d+r])/16)*255+.5;}}
  const G=gl,map=()=>{const t=G.createTexture();G.bindTexture(G.TEXTURE_2D,t);G.texStorage2D(G.TEXTURE_2D,1,G.R8,NX,NX);for(const[p,q]of[[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.REPEAT],[G.TEXTURE_WRAP_T,G.REPEAT]])G.texParameteri(G.TEXTURE_2D,p,q);return t;},fill=(t,d)=>{G.pixelStorei(G.UNPACK_ALIGNMENT,1);G.bindTexture(G.TEXTURE_2D,t);G.texSubImage2D(G.TEXTURE_2D,0,0,0,NX,NX,G.RED,G.UNSIGNED_BYTE,d);G.pixelStorei(G.UNPACK_ALIGNMENT,4);return t;},T=L_.vt||={},t=T[id]||=(()=>{const t=G.createTexture();G.bindTexture(G.TEXTURE_3D,t);G.texStorage3D(G.TEXTURE_3D,1,G.RGBA8,NX,NX,NY);for(const[p,q]of[[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.REPEAT],[G.TEXTURE_WRAP_T,G.REPEAT],[G.TEXTURE_WRAP_R,G.CLAMP_TO_EDGE]])G.texParameteri(G.TEXTURE_3D,p,q);return t;})();
  G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,false);G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);G.bindTexture(G.TEXTURE_3D,t);G.texSubImage3D(G.TEXTURE_3D,0,0,0,0,NX,NX,NY,G.RGBA,G.UNSIGNED_BYTE,px);
  // how far it is to the next cloud, over the plan
  if(!v.free){const F=L_.fr||=new Float32Array(N2);F.fill(9);let top=0;for(let k=0;k<NY;k++){const ok=k*N2;for(let o=0;o<N2;o++)if(sd[ok+o]>-.16){F[o]=0;top=k;}}const D1=DX,D2=DX*1.4142;for(let r=0;r<2;r++){for(let j=0;j<NX;j++)for(let i=0;i<NX;i++){const o=j*NX+i,l=(i-1)&mk,q=(i+1)&mk,u=((j-1)&mk)*NX;F[o]=min(F[o],F[j*NX+l]+D1,F[u+i]+D1,F[u+l]+D2,F[u+q]+D2);}for(let j=NX-1;j>=0;j--)for(let i=NX-1;i>=0;i--){const o=j*NX+i,l=(i-1)&mk,q=(i+1)&mk,u=((j+1)&mk)*NX;F[o]=min(F[o],F[j*NX+q]+D1,F[u+i]+D1,F[u+l]+D2,F[u+q]+D2);}}
   const f8=L_.f8||=new Uint8Array(N2);for(let o=0;o<N2;o++)f8[o]=clamp((F[o]-.12)/2.55)*255;v.free=fill(L_.ft||=map(),f8);v.top=(top+2)*DY;}
  fill((L_.st||={})[id]||=map(),s8);return v.light[id]=t;};L_.volume=volume;
 // ---- 2. the billows: tile of 128 cells a side, R: height of the bulges (mean .5), GBA: their slope. Four sizes of round bulges, the larger ones carry the smaller ones
 const BN=128,BSL=16;const bulges=()=>{if(L_.bt)return L_.bt;const N=BN,N2=N*N,NN=N2*N,S=new Float32Array(NN),W_=[.50,.27,.15,.08];
  [4,8,16,32].forEach((c,q)=>{const R=rng(900+q*17),F=new Float32Array(NN),z=N/c,mk=N-1;for(let k=0;k<c;k++)for(let j=0;j<c;j++)for(let i=0;i<c;i++){const x=(i+.5+(R()-.5)*.86)*z,y=(j+.5+(R()-.5)*.86)*z,w=(k+.5+(R()-.5)*.86)*z,r=z*mix(.80,1.12,R()),am=mix(.78,1,R()),r2=r*r;
    for(let c=Math.ceil(w-r);c<=w+r;c++)for(let b=Math.ceil(y-r);b<=y+r;b++){const e=(c-w)**2+(b-y)**2;if(e>=r2)continue;const o=(c&mk)*N2+(b&mk)*N;for(let a=Math.ceil(x-r);a<=x+r;a++){const v=am*(1-(e+(a-x)**2)/r2),p=o+(a&mk);if(v>F[p])F[p]=v;}}}
   for(let o=0;o<NN;o++)S[o]+=W_[q]*F[o];});
  let m=0,s=0;for(const v of S)m+=v;m/=NN;for(const v of S)s+=(v-m)**2;s=sqrt(s/NN);const g=.17/s,d=new Uint8Array(NN*4),mk=N-1;for(let o=0;o<NN;o++)S[o]=clamp(.5+(S[o]-m)*g);
  for(let k=0,p=0;k<N;k++)for(let j=0;j<N;j++)for(let i=0;i<N;i++,p+=4){const at=(a,b,c)=>S[(c&mk)*N2+(b&mk)*N+(a&mk)],e=v=>clamp(.5+v*N*.5/BSL)*255+.5;d[p]=at(i,j,k)*255+.5;d[p+1]=e(at(i+1,j,k)-at(i-1,j,k));d[p+2]=e(at(i,j+1,k)-at(i,j-1,k));d[p+3]=e(at(i,j,k+1)-at(i,j,k-1));}
  const G=gl,t=G.createTexture();G.bindTexture(G.TEXTURE_3D,t);G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,false);G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);G.texImage3D(G.TEXTURE_3D,0,G.RGBA8,N,N,N,0,G.RGBA,G.UNSIGNED_BYTE,d);G.generateMipmap(G.TEXTURE_3D);G.texParameteri(G.TEXTURE_3D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);G.texParameteri(G.TEXTURE_3D,G.TEXTURE_MAG_FILTER,G.LINEAR);for(const w of[G.TEXTURE_WRAP_S,G.TEXTURE_WRAP_T,G.TEXTURE_WRAP_R])G.texParameteri(G.TEXTURE_3D,w,G.REPEAT);return L_.bt=t;};L_.bulges=bulges;
 // ---- the feather clouds: tile of plumes; every plume is a tuft from which fine fibres of ice trail behind in the wind (x), bent at the head
 const HN=512;const feathers=()=>{if(L_.ht)return L_.ht;const N=HN,A=new Float32Array(N*N),R=rng(7321),mk=N-1,G3=()=>(R()+R()+R()-1.5)*1.15;
  const dab=(x,y,w,a)=>{const r=w*1.6,q=1/(w*w*2.56);for(let j=Math.ceil(y-r);j<=y+r;j++)for(let i=Math.ceil(x-r);i<=x+r;i++){const e=1-((i-x)**2+(j-y)**2)*q;if(e>0)A[(j&mk)*N+(i&mk)]+=a*e*e;}};
  const plume=(hx,hy,th,L,W,n,hook,k)=>{const wv=R()*9,wl=mix(60,130,R());for(let f=0;f<n;f++){const u=G3(),m=L*mix(.35,1,R()**.7)/1.6|0,am=k*mix(.25,1,R()*R()),hk=hook*mix(.7,1.3,R()),w0=mix(.8,1.5,R());let x=hx-sin(th)*u*W+cos(th)*G3()*W*.6,y=hy+cos(th)*u*W+sin(th)*G3()*W*.6;
   for(let i=0;i<m;i++){const s=i/m,a=th+hk*exp(-s*4.2)+.10*sin(wv+(i*1.6+u*W*.3)/wl*TAU)+.05*u*s;x+=cos(a)*1.6;y+=sin(a)*1.6;dab(x,y,w0*(1+1.3*s),am*min(1,s*9)*(1-s)**1.25);}}};
  for(let b=0;b<9;b++){const y=(b+.5+G3()*.35)/9*N,x=R()*N,m=3+R()*4|0;for(let i=0;i<m;i++)plume(x+i*mix(40,84,R()),y+G3()*15,G3()*.10,mix(90,230,R()),mix(6,22,R()),mix(28,80,R())|0,mix(.5,1.25,R())*(R()<.86?1:-.6),.10);}
  for(let i=0;i<30;i++)plume(R()*N,R()*N,G3()*.06,mix(140,300,R()),mix(4,14,R()),mix(6,18,R())|0,.15,.055);
  const G=gl,t=G.createTexture(),d=new Uint8Array(N*N);for(let i=0;i<N*N;i++)d[i]=(1-exp(-A[i]))*255+.5;G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,false);G.pixelStorei(G.UNPACK_ALIGNMENT,1);G.bindTexture(G.TEXTURE_2D,t);G.texImage2D(G.TEXTURE_2D,0,G.R8,N,N,0,G.RED,G.UNSIGNED_BYTE,d);G.pixelStorei(G.UNPACK_ALIGNMENT,4);G.generateMipmap(G.TEXTURE_2D);
  for(const[p,q]of[[G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.REPEAT],[G.TEXTURE_WRAP_T,G.REPEAT]])G.texParameteri(G.TEXTURE_2D,p,q);return L_.ht=t;};L_.feathers=feathers;
 const plate=l=>{if(!l.p)return POST.black;if(l.t)return l.t;const h=l.p.length/36,t=tex2D(6,h,gl.RGBA16F),d=new Float32Array(6*h*4);for(let i=0;i<6*h;i++){for(let c=0;c<3;c++)d[i*4+c]=parseInt(l.p.substr(i*6+c*2,2),16);d[i*4+3]=1;}gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,6,h,gl.RGBA,gl.FLOAT,d);return l.t=t;};
 // ---- 3. the picture
 const FS=G_D+`in vec2 uv;uniform highp sampler3D uVol,uBil;uniform sampler2D uFree,uHi;uniform vec4 uHk;uniform mat4 uW;uniform vec2 uK,uOf;uniform vec3 uSn,uLit,uMid,uLow;uniform float uUp,uPx,uTop;uniform vec3 uSt;uniform mat4 uSm;uniform float uDk,uMt,uPh,uGr;uniform vec3 uAir;uniform vec3 uRn;out vec4 o;
// the storm that comes up (68d_storm_front.js; uSt: 1, her place across, km to its edge | uSm: from these axes to its own): the air before it is clear (uRn: the way to it, km from which on there is no cloud). uDk: how far the light has gone
float gone(vec3 p){vec3 q=mat3(uSm)*p;q.x+=uSt.y;return smoothstep(-3.,-9.,q.z-uSt.z-.020*q.x*q.x);}

float haze(float t){return exp(-pow(t/22.,1.7))*smoothstep(44.,33.,t);}   // what is left of a cloud t km away; behind it no ray has to go on
const float RE=2600.,B=${BASE.toFixed(2)},HH=${TOP.toFixed(2)},S=${SIZE.toFixed(1)},RNG=${RNG.toFixed(2)},SL=${BSL.toFixed(1)};
const float T1=1.70,T2=.46,A1=.34,A2=.115,DS=.15,SH=34.,HN=${HN}.;   // the two sizes of the billows: side of the tile and height of the bulges | DS: how far off the shadow of the neighbour is looked for | SH: side of the tile of feather clouds
const mat3 R1=mat3(.80,.36,-.48,-.48,.877,0.,.36,.31,.877);
vec4 vol(vec3 w){return textureLod(uVol,vec3(w.xz/S,w.y/HH),0.);}
float foot(float h){return smoothstep(0.,.22,h);}   // the flat base is smooth
float crease(float h){return smoothstep(.20,.60,h);}
// Three overlapping washes on the billows. The boundary of each wash
// follows the cloud itself, from the still-blue base to the butter-lit rim.
// A distant brush edge covers more of the field and so is softened.
vec3 cloudPaint(float v,float bristle,float px){
 float w=.022+min(.068,px*1.7);
 float t=v+bristle*(1.-smoothstep(.01,.04,px))*.075;
 float b=smoothstep(.22-w,.22+w,t),m=smoothstep(.44-w,.44+w,t);
 float h=smoothstep(.64-w,.64+w,t),rim=smoothstep(.847-w,.847+w,t);
 float light=mix(v,.088+.217*b+.213*m+.221*h+.23*rim,.76-.32*uGr);
 vec3 shade=mix(uLow,vec3(133.,155.,199.),.43);
 vec3 side=mix(uMid,vec3(192.,214.,228.),.46);
 vec3 sun=mix(uLit,vec3(254.,249.,226.),.64);
 vec3 c=mix(shade,side,smoothstep(.05,.51,light));
 c=mix(c,sun,smoothstep(.35,1.02,light));
 return c+vec3(3.,1.,4.)*rim;
}
void main(){vec3 d=normalize(mat3(uW)*vec3((uv*2.-1.)*uK,-1.));o=vec4(0.);if(d.y<-.02)return;float y=d.y,t0=RE*(-y+sqrt(y*y+2.*(B-.035)/RE)),t1=min(RE*(-y+sqrt(y*y+2.*(B+uTop*(1.+.45*uGr))/RE)),44.),t=t0,al=0.,s0=-1.,ta=0.,sa=0.,tb=0.,sb=0.,la=1e9;int rf=0;if(t0>44.)return;vec4 C=vec4(0.);vec3 L2=R1*uSn,kl=vec3(0.);
 float cs=dot(d,uSn),bl=smoothstep(.55,.97,cs),fw=.55*pow(max(cs,0.),24.)+.25*pow(max(cs,0.),5.);
 for(int i=0;i<210;i++){if(t>t1)break;if(al>.95){C/=al;al=1.;break;}vec3 p=d*t;float h=p.y+t*t*(1.-y*y)/(2.*RE)-B,px=t*uPx;vec3 w=vec3(p.x-uOf.x,h,p.z-uOf.y);float gr=0.;if(uGr>0.){vec3 q=mat3(uSm)*p;q.x+=uSt.y;gr=uGr*smoothstep(15.,2.,uSt.z+.008*q.x*q.x-q.z);w.y=h/(1.+.45*gr);}/* before the storm they stand taller */vec4 m=vol(w);w.y=h;float sd=(m.r-.5)*2.*RNG+.05*gr*smoothstep(-.2,.05,(m.r-.5)*2.*RNG),amp=.14;
  if(sd<-amp&&rf==0){float f=textureLod(uFree,w.xz/S,0.).r*2.55;s0=sd+amp-.01;la=t;t+=max(max(-sd-amp,f)*.92,.02+px*1.5);continue;}
  float in_=smoothstep(.0,.13,sd),fb=mix(1.,foot(h),in_),f2=mix(1.,smoothstep(.05,.40,h),in_),ft=mix(.35,1.,fb)*mix(.55,1.,smoothstep(.30,.65,m.a)),l1=max(0.,log2(px*128./T1*.8));vec3 g=vec3(w.x,h-uUp,w.z);vec4 n1=textureLod(uBil,g/T1,l1),n2=vec4(.5);float s=sd+A1*(n1.r-.5)*ft;
  float ff=smoothstep(.034,.020,px);bool fine=s>-.055&&ff>0.;if(fine){n2=textureLod(uBil,(R1*vec3(w.x,h-uUp*1.35,w.z))/T2+.37,max(0.,log2(px*128./T2*.8))+1.2*(1.-f2));s+=ff*A2*mix(.12,1.,f2)*mix((.16-abs(n2.r-.5))*4.,(n2.r-.5)*mix(.5,1.25,smoothstep(.35,.75,n1.r)),smoothstep(.50,.98,m.a))*mix(1.45,1.,smoothstep(.55,.95,m.a));}   // a thin cloud frays instead of billowing
  s=min(s-.12*smoothstep(7.,26.,t),(h-.02+.09*(n1.r-.5))*.62);if(uRn.z<90.){float k=dot(p.xz,uRn.xy)-uRn.z;if(k>2.6&&dot(d.xz,uRn.xy)>0.)break;s-=smoothstep(-1.6,1.7,k+1.5*(n1.r-.5))*.6;}
  float fs=max(.016,px*2.2),wd=max(mix(.15,.034,smoothstep(.35,.98,m.a)),px*2.6),sg=min(62.,.46/px)*mix(.10,1.,pow(m.a,3.5));   // the small ones are thin: the blue shines through their rims
  // the skin is looked for closely (between ta outside and tb inside) and the places where light is taken are counted from there: so they move with the cloud and nothing glitters
  if(rf>0){if(s>0.){tb=t;sb=s;}else{ta=t;sa=s;}rf--;float q=tb-(tb-ta)*(rf==2?clamp(sb/(sb-sa),.25,.75):sb/(sb-sa));if(rf>0)t=q;else{la=q;s0=0.;t=q+.5*fs;}continue;}
  if(s<=0.){if(s0>0.){float q=s0<wd?s0*s0/(2.*wd):s0-wd*.5,a=1.-exp(-q/(s0-s)*(t-la)*sg);C+=(1.-al)*a*haze(t)*vec4(kl,1.);al+=(1.-al)*a;}s0=s;la=t;t+=clamp(-s*mix(.42,.66,smoothstep(.02,.07,-s)),fs*.75,.30);continue;}
  if(s0<=0.&&s0>-.9&&t-la>.55*fs){ta=la;sa=min(s0,-1e-4);tb=t;sb=s;rf=4;t=tb-(tb-ta)*clamp(sb/(sb-sa),.2,.8);continue;}
  float a0=max(s0,0.),F1=s<wd?s*s/(2.*wd):s-wd*.5,F0=a0<wd?a0*a0/(2.*wd):a0-wd*.5,den=s0<-.9?0.:abs(s-a0)<1e-4?clamp(s/wd,0.,1.):(F1-F0)/(s-a0),a=1.-exp(-den*(t-la)*sg);
  if((1.-al)*a>.006){vec3 ws=w+uSn*DS;ws.y/=1.+.45*gr;vec4 m2=vol(ws);float s2=(m2.r-.5)*2.*RNG+A1*(textureLod(uBil,(g+uSn*DS)/T1,l1+.7).r-.5)*mix(.35,1.,foot(h+uSn.y*DS)),g1=-A1/T1*SL*dot(n1.gba-.5,uSn),g2=fine?-ff*A2/T2*SL*dot(n2.gba-.5,L2):0.;
   float nl=(s-s2)/DS*.62+(g1*.45+g2*.75)*f2,lam=mix(.7,mix(.30,smoothstep(-.95,1.05,nl),mix(.15,1.,f2)),smoothstep(.1,.7,m.a)),E=mix(m.g,m2.g,.5),cr=mix(.80,mix(.45,1.,crease(n1.r))*(fine?mix(.94,mix(.72,1.,crease(n2.r)),ff):.94),f2);
   float v=.50*E*E*lam+.30*sqrt(E)*mix(.45,1.,lam)*mix(.6,1.,cr)+.28*mix(.25,1.,m.b)*cr,bw=1.-smoothstep(.02,.34,h),bm=0.;if(gr>0.)v-=gr*.16*(1.-smoothstep(.05,1.3,h));v+=uPh*(.36*smoothstep(.26,.90,h)*mix(.45,1.,sqrt(E))*mix(.6,1.,cr)-.10*(1.-smoothstep(.10,.42,h)));   // uPh: bright, hard crowns over a grey base, as in photographs
   // the base seen from below: softly mottled, lighter where the cloud over it is thinner, darker under its heavy parts
   if(bw>0.){float mo=textureLod(uBil,vec3(w.x,uUp*.45,w.z)/5.3+.21,max(0.,log2(px*24.))).r*.60+n1.r*.40;if(uMt>0.)mo+=uMt*.55*(textureLod(uBil,vec3(w.x,uUp*.45,w.z)/3.4+.63,max(0.,log2(px*24.))).g-.5);v+=bw*(.24+.26*uMt)*smoothstep(.42,.80,mo);bm=bw*(.13+.30*uMt)*smoothstep(.56,.22,mo);}   // uMt: straight from below, on the flower hill, the great ones were flat grey discs: there more of it
   v-=bl*(.15*smoothstep(.22,.50,v)*(1.-smoothstep(.58,.92,v))+.16*(1.-cr)*smoothstep(.15,.45,v));
   vec3 q=cloudPaint(v,n1.r-.5+(n2.r-.5)*.45,px);if(uPh>0.)q=mix(q,uAir,uPh*.80*(1.-exp(-pow(t/17.,2.6))));/* the air before far clouds is bright: their shaded sides turn pale, never darker than the sky behind them */kl=D(q.r,q.g,q.b)*(1.+fw*E*1.6)*(1.-bm);
   C+=(1.-al)*a*haze(t)*vec4(kl,1.);al+=(1.-al)*a;}else{C+=(1.-al)*a*haze(t)*vec4(kl,1.);al+=(1.-al)*a;}
  s0=s;la=t;t+=fs;}
 // the feather clouds behind them, 8.5 km high: two sizes of the same tile that move a little against each other, and a veil
 if(uHk.w>0.&&y>.03){float T=RE*(-y+sqrt(y*y+17./RE)),l=max(0.,log2(T*uPx*HN/SH/sqrt(y)*.9));if(uMt>0.){float a=dot(d.xz,vec2(uHk.y,-uHk.x))/max(length(d.xz),1e-4);l=mix(l,max(l,log2(T*uPx*HN/SH*sqrt(a*a/(y*y)+1.-a*a))+.35),uMt);}/* the width of a point across the fibres: where they lie across the line of sight, they broke into rows of dots */vec2 q=d.xz*T,e=vec2(-uHk.x*q.x-uHk.y*q.y,uHk.y*q.x-uHk.x*q.y)/SH;
  // the wind up there is not even: it bends the fibres, and it carries them in fields with clear sky between them
  vec3 bw=textureLod(uBil,vec3(e*vec2(.34,.62)+vec2(uHk.z*.34,0.),.37),3.6).rgb-.5;e+=vec2(bw.g*.04,bw.r*.26+bw.b*.05);
  float c1=textureLod(uHi,e+vec2(uHk.z,0.),l).r,c2=textureLod(uHi,e*vec2(2.3,2.9)+vec2(uHk.z*2.15+.31,.17),l+1.).r,mk=textureLod(uHi,e*.43+vec2(uHk.z*.43+.6,.4),4.6).r*.6+textureLod(uHi,e+vec2(uHk.z,0.),5.6).r*.4;
  float fd=smoothstep(-.10,.16,bw.g*.6+bw.b*.5+(mk-.10)*1.2),f=max(c1*.85+c2*.60*(.35+c1*2.)-.03,0.)*mix(.06,1.25,smoothstep(.045,.13,mk))*mix(.10,1.15,fd)+mk*.40*fd,a=(1.-al)*clamp(f*uHk.w*(1.+1.5*fw),0.,.85)*smoothstep(.03,.20,y)*(uSt.x>0.?gone(d*T):1.);a*=.84+.54*smoothstep(.10,.36,f);
  C+=min(a,1.-al)*vec4(D(248.,247.,237.)*(1.+1.6*fw),1.);}
 if(uDk>0.)C.rgb=mix(C.rgb,mix(vec3(dot(C.rgb,vec3(.3,.55,.15))),C.rgb,.4)*vec3(.30,.335,.39),uDk);
 o=C;}`;
 Object.defineProperty(L_,'off',{get:()=>({uLvT:POST.black,uLvP:POST.black,uLvK:[0,0,0,0]})});
 const rts={};let prog=null;L_.SC=.75;L_.FS=FS;L_.drop=()=>{prog=null;for(const k in rts)rts[k].key=null;Q.n=null;};
 // the clouds as camera c sees them at picture n of the flight, and all the sky program of that leg needs to know. Drawn once a picture for every look; whatever is bound stays bound
 L_.uni=(id,c,n)=>{if(!(JOURNEY||LAY.now)||n==null)return L_.off;const l=LOOK[id],R=rts[id]||={key:null,rt:null},sc=id==='D'&&n<2100?L_.SC:l.sc||L_.SC/* over the cliff the rims of the clouds had little steps at .60; at 2100 she dives past the rock and no sky is in view */,w=Math.round(W*sc),h=Math.round(H*sc),MG=l.m||1.10,key=n+'|'+w+'|'+c.F.toFixed(4);if(Object.prototype.hasOwnProperty.call(gl,'drawArrays'))return L_.off;/* a peek at her pose draws nothing */
  if(R.key!==key){const g=gl,fb=g.getParameter(g.FRAMEBUFFER_BINDING),vp=g.getParameter(g.VIEWPORT),on=[g.DEPTH_TEST,g.BLEND,g.CULL_FACE,g.SCISSOR_TEST].map(k=>[k,g.isEnabled(k)]),dm=g.getParameter(g.DEPTH_WRITEMASK),T=n/FPS+L_.t0,sn=dir(l.sun[0]+l.y,l.sun[1]),bil=bulges(),vol=volume(n,id,sn);plate(l);prog||=new Prog('livesky',L_.FS);
   if(!R.rt)R.rt=new RT(w,h);else if(R.rt.w!==w||R.rt.h!==h)R.rt.alloc(w,h);R.rt.bind();for(const[k]of on)g.disable(k);g.depthMask(false);
   const vi=id==='D'&&n>=2330&&typeof FRONT!=='undefined'&&FRONT.come?sstep(2440,2600,n):0,tn=(v,a,b,d)=>vi?[v[0]*(1-a*vi),v[1]*(1+b*vi),v[2]*(1-d*vi)]:v;/* the finish of the picture turns violet towards the evening behind the storm: the clouds stay as they were */R.view=c.view;R.sc=[c.F/ASP/MG,c.F/MG,1,0];fsq(prog,{uVol:vol,uBil:bil,uFree:Q.free,uTop:Q.top,uMt:sstep(1660,1705,n)*(1-sstep(1840,1900,n)),uW:M.mul(M.ry(-rad(l.y)),[...c.w.slice(0,12),0,0,0,1]),uK:[ASP/c.F*MG,MG/c.F],uSn:sn,uLit:tn(l.lit,.03,.0,0),uMid:tn(l.mid,.02,.03,0),...(ph=>({uPh:ph,uAir:l.air||=[0,2,4].map(i=>mix(parseInt(l.p.slice(i,i+2),16),252,.55)),uLow:vi?tn(l.low,.02,.035,0):ph?l.low.map((v,i)=>mix(v,V.dot(l.low,[.3,.55,.15])*[.91,.95,1.01][i],.55)):l.low}))(n<2100?1:0)/* at 2100 no sky is in view */,uOf:[0,1].map(i=>T*WIND[i]-w0(i)+(OFF[id]||OFF.L)[i]-run(n)*RUN[i]),uUp:T*.030,uHi:feathers(),uHk:[sin(rad(HAZ[id]??HAZ.L)),-cos(rad(HAZ[id]??HAZ.L)),T*HWIND/34,spline(HIGH,clamp(n,0,2760))[0]],uPx:2*MG/(c.F*h),uRn:id==='D'?[...RUN,AHEAD(n)]:[0,1,99],...L_.storm(id,n,c,l)});if((id==='D'||id==='C')&&typeof STORMCOME!=='undefined')STORMCOME.sky(n,R.rt,M.mul(M.ry(-rad(l.y)),[...c.w.slice(0,12),0,0,0,1]),c.F/MG);
   g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(...vp);for(const[k,v]of on)if(v)g.enable(k);g.depthMask(dm);R.key=key;}
  const at_=i=>{const v=(n/FPS+L_.t0)*WIND[i]-w0(i)+(OFF[id]||OFF.L)[i]-run(n)*RUN[i];return v/SIZE;};return{uLvC:[sin(rad(l.y)),cos(rad(l.y)),at_(0),at_(1)],uLvT:R.rt.tex[0],uLvP:plate(l),uLvM:R.view,uLvK:R.sc,uLvB:l.b||[0,1,0,1],uLvS:l.s?dir(...l.s):[0,1,0],uLvG:l.g||[0,1,0,1],uLvH:l.h?[...dir(l.h[0],l.h[1]),l.h[2]]:[0,1,0,0]};};
 // the storm in the axes of this sky, and for the storm (68d) the picture of the clouds that are nearer than it
 L_.storm=(id,n,c,l)=>{const none={uSt:[0,0,0],uSm:M.ry(0),uDk:0,uGr:0,...(id==='D'||id==='C')&&n<2330&&typeof STORMCOME!=='undefined'?{uRn:[...RUN,STORMCOME.clear(STORMCOME.x(n),99)]}:{}};if(id!=='D'||n<2330||typeof FRONT==='undefined')return none;const P=LINKS.find(q=>q.front),x=n-JT().cut[P.j];if(x<-460||x>60)return none;const q=VEILS.rain.see(x,P),a=M.mul([...q.m.slice(0,12),0,0,0,1],M.invRigid(M.mul(M.ry(-rad(l.y)),[...c.w.slice(0,12),0,0,0,1])));
  const cm=FRONT.come;return{...(cm?{uRn:[...RUN,cm.clear(x,AHEAD(n))],uGr:cm.grow(x)}:{uGr:0}),uDk:cm?cm.veil(x):sstep(-190,-62,x),uSt:[1,q.pos[0]*.0024,FRONT.dist(x)],uSm:[a[0],a[1],-a[2],0,a[4],a[5],-a[6],0,a[8],a[9],-a[10],0,0,0,0,1]};};
 L_.before=x=>{const R=rts.D,P=LINKS.find(q=>q.front);return x==null||!R||!R.rt||!R.key||Math.abs(+R.key.split('|')[0]-JT().cut[P.j]-x)>.01?{uLc:POST.black,uLk:[1,1,0]}:{uLc:R.rt.tex[0],uLk:[1/(LOOK.D.m||1.1),1/(LOOK.D.m||1.1),1]};};
 // the shadows of the clouds for the land of a leg, seen from straight above; k: how dark, m: matrix from the axes of the ground to those of the leg (if they differ). Every leg takes its own stretch of the field (SHO), chosen so that her way lies in the sun and the shade wanders over the land ahead.
 // On the ground everything is SHD times smaller than in the sky: so more than one of them fits into a valley, and they pass at the pace of a car, not of a plane
 // SHO: where they fall. Found by trying: along her way it stays sunny (her own light knows no clouds), and to the left and right of it sun and shadow take turns
 const SHD=4.6,SHO={A:[.604,.573],K:[.557,.005],C:[.807,.786],D:[.651,.958]};L_.SHO=SHO;
 const w0=i=>SIZE*floor(L_.t0*WIND[i]/SIZE),none=()=>({uLvD:POST.black,uLvW:[0,0,0,0],uLvR:[1,0,0,1]});
 L_.shade=(id,n,k=1,mt=null)=>{if(!(JOURNEY||LAY.now)||n==null||k<=0||Object.prototype.hasOwnProperty.call(gl,'drawArrays'))return none();const l=LOOK[id],T=n/FPS+L_.t0,s=dir(l.sun[0]+l.y,l.sun[1]),pl=id!=='A'&&LAY.on()?LAY.place(id==='D'?'D0':id):null,m=mt||M.mul(M.tr(...(pl?HILLSKIP.shadeAt(id,pl.o):[0,0,0])),M.ry(-rad(l.y))),q=.001*SHD/SIZE,h=SHO[id],tx=gl.getParameter(gl.ACTIVE_TEXTURE);volume(n,id,s);gl.activeTexture(tx);
  return{uLvD:L_.st[id],uLvW:[h[0]+m[12]*q+(s[0]/s[1]*BASE-T*WIND[0]+w0(0))/SIZE,h[1]+m[14]*q+(s[2]/s[1]*BASE-T*WIND[1]+w0(1))/SIZE,q,k],uLvR:[m[0],m[8],m[2],m[10]]};};
 // the picture of the flight that is being drawn
 L_.n=()=>LAY.now?LAY.now.at:JNOW;
 return L_;})();
let JNOW=null;
