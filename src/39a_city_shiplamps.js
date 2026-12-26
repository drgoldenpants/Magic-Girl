// ---------- the city: lamps of the cruise ship on the roads, one flight only: chains of bulbs from the stem over mast and funnel to the stern, lamps along the promenade under the boats and round the open deck; the light on the two towers of the harbour mouth ----------
// Every bulb is a soft disc of at least two pixels (program clamp0 of 39a_city_sea.js): far away it grows dimmer, not smaller, and does not blink. The water mirrors them with everything else.
CITY.part.shiplamps={
 build(){const L=[],W_=[1,.66,.34],c=cos(-.25),s=sin(-.25),put=(x,y,z,r,q,col=W_)=>L.push(760+c*x+s*z,y,330-s*x+c*z,r,col[0]*q,col[1]*q,col[2]*q,0);
  // [across, up, along] of the points a chain hangs between, how deep it sags
  const P=[[0,14.6,112],[0,50,17.6],[0,49.2,-25],[0,24,-103]];for(let i=0;i<3;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[1]-a[1],b[2]-a[2]),n=Math.round(l/6.4);for(let k=i?1:0;k<=n;k++){const t=k/n;put(0,mix(a[1],b[1],t)-l*.16*t*(1-t),mix(a[2],b[2],t),.34,5.2);}}
  for(const e of[-1,1]){for(let z=-96;z<=62;z+=9.6)put(e*17.2,13.9,z,.30,4);for(let z=-60;z<=26;z+=8.6)put(e*11.4,36.4,z,.30,4);}
  for(let x=-9;x<=9;x+=4.5){put(x,36.4,-66,.30,4);put(x,17.4,-104,.30,4);}
  for(const z of[418,522])for(let k=0;k<4;k++){const a=k*PI/2+.6;L.push(440+cos(a)*2.9,4.9,z+sin(a)*2.9,.30,...[1,.76,.48].map(v=>v*5),0);}
  return new Mesh(new Float32Array([-1,-1,1,-1,1,1,-1,1]),[2],[0,1,2,0,2,3],new Float32Array(L),[4,4]);},
 draw(){},
 glow(X){if(!JOURNEY||X.pass!=='main'&&X.pass!=='mirror')return;const S=CITY.part.sea;if(!S.pl)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);S.pl.use(X.u);(this.m||=this.build()).draw();}};
CITY.order.push('shiplamps');
