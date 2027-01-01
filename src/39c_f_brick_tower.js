// ---------- the city: the little brick tower on the low roof beside the screen (39c_e_billboard.js), in all its parts ----------
// She flies close past it. Called by belv() of 39c_c_towers.js for this one house, after the plain tower stands: patterned brickwork, arches of bricks over the windows, flower boxes on iron brackets, wall lamps,
// a moulded cornice with a copper gutter, a roof of single tiles with ridges, dormers and a weather vane, ivy at one corner. Nothing here draws from the chances of the houses, so nothing else in the city moves
const BRICKTOWER={is:q=>Math.hypot(q.x-82.7,q.z-922.45)<1,wall:[226,152,122],
 // x, y, z: middle of its foot, a: how wide, h: how high up to the cornice, t: how high the roof
 dress(K,beam,x,y,z,a,h,t){const STONE_=[226,214,194],EDGE=[240,230,212],PALEB=[232,196,150],DARKB=[132,74,66],IRON=[58,70,66],COP=[112,168,150],H=(i,j)=>{const v=Math.sin(i*12.9898+j*78.233+4.1)*43758.5453;return v-Math.floor(v);},ww=a*.60,v0=h-2.75,wt=v0+2.05;
  for(const s of[0,1,2,3]){const g=s*PI/2,C=cos(g),S=sin(g),at=(u,o)=>[x+C*u+S*(a/2+o),z-S*u+C*(a/2+o)],box=(u,v,o,w,hh_,d,col,m=1)=>{const p=at(u,o);K.box(p[0],y+v,p[1],w,hh_,d,col,m,g);},P=(u,v,o)=>{const p=at(u,o);return[p[0],y+v,p[1]];},inner=a/2-.64;
   // a frame of stone under the window, in it a net of pale and dark bricks
   const f0=.62,f1=v0-.62,fw=inner-.10;if(f1-f0>.7){for(const k of[-1,1])box(k*fw,f0,.035,.11,f1-f0,.09,STONE_);box(0,f0-.02,.045,fw*2+.16,.11,.11,STONE_);box(0,f1-.09,.045,fw*2+.16,.11,.11,STONE_);
    const bw=.25,bh=.0833,n=Math.floor((fw-.12)/bw),m=Math.floor((f1-f0-.26)/bh);for(let j=0;j<m;j++)for(let i=-n;i<=n;i++){const o=(j%2)*.5,q=((i+o)*2+j+400)%10,r=((i+o)*2-j+400)%10,on=q<1||r<1,mid=Math.abs(q-5)<1&&Math.abs(r-5)<1;if(!on&&!mid||Math.abs((i+o)*bw)>fw-.18)continue;box((i+o)*bw,f0+.13+j*bh,.012,bw-.016,bh-.014,.034,mid?DARKB:PALEB.map(c=>c*(.90+.18*H(i,j))));}}
   // a course of bricks set on edge, one in, one out, under the sill
   box(0,v0-.40,.03,inner*2,.05,.09,STONE_);for(let i=0,m=Math.floor(inner*2/.17);i<m;i++)box(-inner+(i+.5)*inner*2/m,v0-.35,i%2?.03:.055,.085,.17,i%2?.06:.11,i%2?DARKB:[204,132,104]);
   // the arch of the window: bricks on end that lean outwards from the middle, a key stone
   for(let i=0,m=22;i<m;i++){const u=((i+.5)/m*2-1)*(ww/2+.22);if(Math.abs(u)<.16)continue;box(u,wt+.17,.03,(ww+.44)/m-.016,.27+.02*(i%2),.085,(i%3?[214,138,110]:PALEB).map(c=>c*(.90+.16*H(i,s))));}box(0,wt+.13,.06,.27,.40,.15,EDGE);box(0,wt+.47,.05,.36,.06,.14,EDGE);
   // the panes in a frame of wood, a sash in the middle
   for(const k of[-1,1])box(k*ww/6,v0+.02,-.02,.035,2.0,.05,EDGE);box(0,v0+1.32,-.015,ww,.06,.06,EDGE);
   // flowers before the window on brackets of iron
   box(0,v0-.09,.33,ww*.94,.24,.27,[122,84,62]);box(0,v0+.13,.33,ww*.98,.035,.31,[150,106,78]);for(const k of[-1,0,1]){const u=k*ww*.40;beam(P(u,v0-.11,.02),P(u,v0-.11,.46),.035,IRON);beam(P(u,v0-.45,.03),P(u,v0-.13,.40),.030,IRON);}
   K.lit(20);for(let i=0;i<9;i++){const p=at((i/8-.5)*ww*.86,.34+.03*(i%2)),r=.16+.07*H(i,s+7);K.foliage(p[0],y+v0+.20,p[1],r,{tall:1.1,bloom:[[226,60,86],[246,150,170],[250,226,180],[232,104,60]][(i+s)%4]});if(i%2){const q=at((i/8-.5)*ww*.86,.49);K.foliage(q[0],y+v0-.12,q[1],r*.8,{kind:0,tall:1.5});}}K.lit(0);
   // a lamp on each side, its light on the bricks
   for(const k of[-1,1]){const u=k*(inner-.03),v=v0+.92;beam(P(u,v+.42,.04),P(u,v+.42,.27),.030,IRON);beam(P(u,v+.24,.04),P(u,v+.40,.24),.022,IRON);const p=at(u,.27);K.turned(p[0],y+v,p[1],[[.02,-.02],[.085,.02],[.07,.06]],IRON,9,8);K.box(p[0],y+v+.06,p[1],.125,.21,.125,[255,204,128],6,g);K.turned(p[0],y+v,p[1],[[.13,.27],[.03,.39],[.015,.44]],IRON,9,8);K.light(p[0],y+v+.16,p[1],.10,[1,.66,.34],5.5,.4);}
   // the cornice in steps, with small teeth of stone; copper gutter
   box(0,h-.52,.10,a+.10,.07,.20,EDGE);for(let i=0,m=26;i<m;i++)box(((i+.5)/m-.5)*(a+.2),h-.45,.13,.085,.10,.14,STONE_);box(0,h+.06,.44,a+.96,.10,.12,EDGE);box(0,h+.30,.47,a+1.06,.12,.17,COP,9);box(0,h+.40,.53,a+1.10,.035,.06,[150,196,176],9);}
  // rain pipe
  {const u=a/2+.02;for(const[X,Z]of[[x-u+.30,z+u+.14]]){K.turned(X,y+.05,Z,[[.055,0],[.055,h-.05]],COP,9,8);for(let v=.5;v<h-.6;v+=1.3)K.turned(X,y+v,Z,[[.08,0],[.08,.07]],IRON,9,8);K.box(X,y+h-.12,Z,.24,.26,.22,COP,9);}}
  // ---- the roof: every tile for itself, course over course, each a little over the one below
  {const y0=y+h+.40,E=a/2+.36,L=Math.hypot(E,t),m=Math.round(L/.27),RED=[[206,96,66],[186,80,58],[216,116,78],[170,72,56],[198,104,84]];
   for(const s of[0,1,2,3]){const g=s*PI/2,C=cos(g),S=sin(g),q=(u,o,v)=>[x+C*u+S*o,v,z-S*u+C*o],N=V.norm([S*t,E,C*t]),up=.035;
    for(let j=0;j<m;j++){const k0=j/m,k1=min(1,(j+1.25)/m),e0=E*(1-k0),e1=E*(1-k1),w0=t*k0,w1=t*k1,c=Math.max(1,Math.round(2*e0/.25)),of=(j%2)*.5;
     for(let i=-1;i<=c;i++){const ua=max(-1,((i+of)/c)*2-1+.03/c),ub=min(1,((i+1+of)/c)*2-1-.03/c);if(ub-ua<.15/c)continue;const r=H(i+j*31,s),l=up*(.75+.7*H(i*3+j,s+2)),col=RED[Math.floor(r*5)].map(v=>v*(.88+.22*H(i,j+s*9))),dn=.10/m*H(j,i+5),D_=(u,e,w,k)=>q(u*e+0,e+N_o*k,y0+w+N_y*k),N_o=t/L,N_y=E/L,ea=E*(1-k0+dn),wa=t*(k0-dn);
      const A=D_(ua,ea,wa,up+l),B_=D_(ub,ea,wa,up+l),B1=D_(ub,min(e1,ea),w1,up*.4),A1=D_(ua,min(e1,ea),w1,up*.4);K.quad([A,B_,B1,A1],N,[[ua*ea,0],[ub*ea,0],[ub*ea,.3],[ua*ea,.3]],col,1);K.quad([D_(ua,ea,wa,0),D_(ub,ea,wa,0),B_,A],V.norm([S,-.3,C]),[[0,0],[.25,0],[.25,.05],[0,.05]],col.map(v=>v*.55),1);}}
    // the ridge at its corner: capping tiles one over the other
    for(let j=0,n=Math.round(L/.36);j<n;j++){const p=k=>q(E*(1-k),E*(1-k),y0+t*k+.07),A=p(j/n),B_=p((j+1.12)/n);if((j+1.12)/n>1)break;beam([A[0],A[1]+.035,A[2]],B_,.15,RED[(j*2+s)%5].map(v=>v*.92),1);}
    // a dormer with a light in it
    if(t>2.6){const k=.20,p=q(0,E*(1-k)-.10,y0+t*k);K.dormer(p[0],p[1],p[2],g,.62,.78,1.15,EDGE,[186,80,58],1,1,3);}}
   // the top: a cap of copper, a ball, a vane that points into the wind
   const yt=y0+t;K.turned(x,yt-.34,z,[[.30,0],[.17,.22],[.10,.42],[.13,.50],[.07,.60]],COP,9,10);K.turned(x,yt+.62,z,[[.02,0],[.12,.07],[.15,.17],[.11,.27],[.03,.33]],[226,180,104],9,10);
   const V_=yt+1.35,W=(u,v)=>[x+u*.94,V_+v,z+u*.34];beam(W(-.72,0),W(.72,0),.045,IRON);beam(W(.72,0),W(.48,.14),.05,IRON);beam(W(.72,0),W(.48,-.14),.05,IRON);for(const v of[-.13,0,.13])beam(W(-.74,v),W(-.46,v*.55),.045,IRON);beam([x-.34,V_-.34,z],[x+.34,V_-.34,z],.03,IRON);beam([x,V_-.34,z-.34],[x,V_-.34,z+.34],.03,IRON);}
  // ivy climbs up the corner towards the street and along the foot
  K.lit(20);for(let i=0;i<34;i++){const v=Math.pow(H(i,60),1.5)*(h-1.4),w=(1-v/h)*1.5+.25,side=i%2,u=(a/2-.10)-H(i,61)*w,o=a/2+.10,p=side?[x-u,z+o]:[x-o,z+u];K.foliage(p[0],y+.15+v,p[1],.17+.12*H(i,62),{kind:0,tall:1.25,col:[[62,92,46],[78,104,50],[50,80,52]][i%3]});}K.lit(0);
 }};
