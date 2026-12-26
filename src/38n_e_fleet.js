// ---------- the new ships of the one flight: which there are, how they are lit and drawn (shapes: 38n_d_*.js, parts: 38n_c_ship_kit.js) ----------
const FLEET={B:{},at:{},
 KINDS:{white:()=>SHIPKIT.liner(),box:()=>SHIPKIT.boxship(),tanker:()=>SHIPKIT.tanker(),tug:()=>SHIPKIT.tugboat(),sail:()=>SHIPKIT.yacht(1),fisher:()=>SHIPKIT.trawler()},
 // smoke: [kind, x, height, size]
 funnels:[['new:white',-41,46,1.9],['new:box',-55,36.4,2.2]],
 // the ship of row i of the table; its shadow is drawn once for its own heading (far ships with a coarser one)
 kit(kind,i,P){if(!this.KINDS[kind])return null;const R=i===10&&(JX||JOURNEY);/* reefed before the storm, 68h_storm_boats.js */if(R)i='reefed';const T=kind==='fisher'&&(JX||JOURNEY);if(T)i='low'+i;if(this.at[i])return this.at[i];const b=R||T?STORMBOAT.kit(T?'fisher':'sail'):this.B[kind]||=this.KINDS[kind](),K=Object.create(b),{d,r}=P;K.fl='new:'+kind;SHIPKIT.seen(K,V.norm([SUN_D[0]*d[0]+SUN_D[2]*d[2],SUN_D[1],SUN_D[0]*r[0]+SUN_D[2]*r[2]]),!(i<3)||R?.25:1);return this.at[i]=K;},
 // the sun grows weaker towards the storm
 sun:f=>1-.85*OSEA.state(f).grey,
 draw(list,f,base,mirr){if(!this.p){this.p=new Prog('fleet',FS_FLEET,VS_FLEET);this.pl=new Prog('fleetl',FS_FLINE,VS_FLINE);}
  const g=gl,L=list.filter(o=>o.K.fl),U={...base,...LIVESKY.shade('D',LIVESKY.n()),uEnv:OSEA.env.tex[0],uEr:OSEA.Er,uEw:OSEA.Ew,uSunK:this.sun(f),uMirr:mirr,uThin:+(JX||JOURNEY?1:0),uTxt:SHIPKIT.text()},far=o=>Math.hypot(o.P.p[0]-U.uEye[0],o.P.p[2]-U.uEye[2])-o.K.L/2;
  L.sort((a,b)=>far(a)-far(b));const M4=o=>{const sb=STORMBOAT.mat(o,f);if(sb)return sb;// place and heading; the swell lifts, pitches and rolls the small ones, hardly the great ones
   const{p,d,r}=o.P,l=o.K.L,s=min(1,18/l),k=OSEA.state(f).A[0],t=f/30,q=p[0]*.05+l,w=.95*Math.pow(18/max(l,9),.3),a=k*s*s*.040*(sin(t*w+q)+.5*sin(t*w*1.63+q*2)),b=k*s*s*.055*(sin(t*w*.83+q*3)+.4*sin(t*w*1.37+q)),y=k*s*s*.10*sin(t*w+q-1.2);return M.mul(new Float32Array([d[0],0,d[2],0, 0,1,0,0, r[0],0,r[2],0, p[0],y,p[2],1]),M.mul(M.rz(a),M.rx(b)));},way=o=>mirr?[0,0,0]:[-o.P.d[0]*o.P.v,0,-o.P.d[2]*o.P.v];
  g.disable(g.CULL_FACE);this.p.use(U);for(const o of L){const K=o.K;this.p.use({uChn:STORMBOAT.chain(o,f),uM:M4(o),uShift:way(o),uSm:K.Sm,uShd:K.sh,uTop:K.tp.tex[0],uTb:K.Tb,uHb:K.hb,uKd:K.kd,uLn:K.L});K.b.draw();if(K.f&&far(o)<(mirr?60:900))K.f.draw();if(K.mv&&!mirr)K.mv.draw();}
  if(mirr)return;g.enable(g.BLEND);blendPre();g.depthMask(false);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(-2,-4);for(const o of L)if(o.K.l&&far(o)<600){const K=o.K;this.p.use({uChn:STORMBOAT.chain(o,f),uM:M4(o),uShift:way(o),uSm:K.Sm,uShd:K.sh,uTop:K.tp.tex[0],uTb:K.Tb,uHb:K.hb,uKd:K.kd,uLn:K.L});K.l.draw();}g.disable(g.POLYGON_OFFSET_FILL);this.pl.use(U);for(const o of L)if(o.K.w&&far(o)<500){this.pl.use({uM:M4(o),uShift:way(o),uChn:STORMBOAT.chain(o,f)});o.K.w.draw();}BOWSP.draw(L.filter(o=>!STORMBOAT.dry(o,f)),f,U,M4,far);g.depthMask(true);g.disable(g.BLEND);},
};
