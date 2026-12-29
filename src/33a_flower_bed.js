// ---------- the flower bed of the one flight: one plan of flowers for the pasture (33b_j_field.js) and the flower hill (33b_k_slope.js) ----------
// Everything goes by place. Out of the wood single daisies and buttercups stand in the grass; along her way they draw together to patches, then to drifts, and close to a sea of cosmos, daisies and buttercups; before the edge above the cliff they thin out into short grass.
// The drifts follow the lie of the land (the height is one of the directions of the noise, so they lie along the slopes), each has one flower that leads, one that goes with it and strays of all the others.
const BED=(()=>{const B_={},I_=M.id(),nz=(X,y,Z,s,o)=>noise3(X*s+o,y+o*.37+.3,Z*s+o)*.65+noise3(X*s*2.3+o+9,y*1.6+3.1,Z*s*2.3)*.35,one=(X,y,Z,s,o)=>noise3(X*s+o,y+o*.71,Z*s-o);
 // the flowers: [kinds near by, strip far off, colour from afar, how much of the land it wants, more of it in the pasture]
 const SP=B_.SP=[
  [['cosmos0','cosmos5','cosmos0','cosmos1','cosmos6'],['far9'],[238,136,190],.075,0],
  [['cosmos1','cosmos2','cosmos5','cosmos2'],['far8','far9'],[248,214,230],.030,0],
  [['cosmos3','cosmos6','cosmos3','cosmos0'],['far9','far9','far8'],[214,66,142],.020,-.05],
  [['daisy0','daisy1','daisy2','daisy0','daisy2','mix0'],['far4'],[246,246,238],.010,.16],
  [['butter1','butter0','butter1','mix0'],['far5'],[244,214,62],.010,.14],
  [['cosmos4','cosmos4','knap','redclover','cosmos1'],['far8','far6'],[186,128,212],-.055,-.02]],
  STRAY=['daisy1','butter0','corn0','corn1','poppy','cosmos1','cosmos0','redclover','knap','cosmos2'],STRAYP=['daisy0','butter0','butter1','daisy1','mix0','clover0','redclover','corn1'];
 // place (x, z) of scene id with the ground at height h: how much of the bed there is (g), share of plants that bloom (am), the flowers that lead there (a, b), light and dark grass, single ones between (si)
 B_.at=(id,x,z,h)=>{const p=LAY.toLand(id,I_,[x,h,z]).p,X=p[0],Z=p[2],y=p[1]*.085,s=MELD.s(id,x,z)+(nz(X,y,Z,.030,83)-.5)*76,o=id==='C'&&LAY.over?LAY.over(x,z)+(nz(X,y,Z,.05,31)-.5)*46:-99;
  const end=sstep(-13,-74,o),g=sstep(4,104,s)*end,v=nz(X,y,Z,.030,3)*.50+nz(X,y,Z,.085,11)*.32+one(X,y,Z,.23,29)*.18,t=mix(.67,.20,Math.pow(g,.75)),am=sstep(t,t+mix(.10,.16,g),v)*mix(.55,.96,g);
  let a=0,b=1,m=-9,n=-9;SP.forEach((q,i)=>{const e=one(X,y*1.3,Z,.036,40+i*17)*.7+one(X,y,Z,.10,47+i*13)*.3+q[3]+q[4]*(1-sstep(.15,.8,g));if(e>m){n=m;b=a;m=e;a=i;}else if(e>n){n=e;b=i;}});
  return{g,am,a,b,k:sstep(0,.12,m-n),si:mix(.15,.22,sstep(-70,30,s))*(o>-60?end*.9+.0:1),sh:clamp(.5+2.2*(nz(X,y,Z,.09,120)-.5)),tall:sstep(.52,.68,nz(X,y,Z,.045,140))*(1-g)};};
 // which plant: null: grass
 B_.kind=(q,R,far)=>{const I=FLORA.ID,pick=a=>I[a[R()*a.length|0]],r=R();if(r<q.am){const u=R(),i=u<mix(.50,.74,q.k)?q.a:u<.90?q.b:-1;return i<0?far?I.far6:pick(STRAY):pick(SP[i][far?1:0]);}
  if(r<q.am+q.si*(1-q.am))return far?R()<.5?I.far3:I.far4:pick(STRAYP);return null;};
 // the same from afar as a picture of the ground: colour of the blossoms, how many there are. F: the ground, one point a metre
 B_.cover=(id,F,x0,z0,x1,z1,skip)=>{const w=Math.ceil(x1-x0),h=Math.ceil(z1-z0),d=new Uint8Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i+.5,z=z0+j+.5,o=(j*w+i)*4;if(skip&&skip(x,z))continue;const q=B_.at(id,x,z,F.at(x,z)),A=SP[q.a][2],B=SP[q.b][2],k=mix(.58,.80,q.k);for(let c=0;c<3;c++)d[o+c]=mix(B[c],A[c],k);d[o+3]=clamp(q.am+q.si*.4)*255;}
  const t=tex2D(w,h,gl.RGBA8,{mips:true});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);return{uBedT:t,uBedR:[x0,z0,1/w,1/h]};};
 return B_;})();
// the ground of both lands under the flowers. bed(): over the grass (c) the blossoms one does not see singly any more: tufts of them on green, closer the flatter one looks over them. gr: grain of the turf, up: how steeply one looks onto it
const G_BED=`uniform sampler2D uBedT;uniform vec4 uBedR;
float bspk(vec2 g,float d,float l){float o=log2(max(d,4.)/4.),i=floor(o),f=o-i,s=.21*exp2(-i);l+=log2(s);vec2 r=vec2(.8*g.x+.6*g.y,-.6*g.x+.8*g.y);return mix(textureLod(uNz,r*s,l).a+textureLod(uNz,g*s*.37+.3,l-1.43).g,textureLod(uNz,r*s*.5,l-1.).a+textureLod(uNz,g*s*.185+.3,l-2.43).g,f)-1.;}
// Bent bands of grass across the rolling ground. Use the same land coordinates
// and mip levels for the two pasture meshes. The bands end under the flowers.
vec3 furrows(vec3 c,vec2 g,float l,float gr){
 vec2 q=vec2(.84*g.x-.54*g.y,.54*g.x+.84*g.y);
 vec2 broad=textureLod(uNz,g*.0037+.3,l-8.).rg-.5;
 vec2 field=textureLod(uNz,(q+broad*3.)*vec2(.005,.015),l-6.).gb-.5;
 float swath=field.x+.60*broad.y+.30*field.y+.18*gr;
 float planes=smoothstep(-.20,-.135,swath)+smoothstep(.10,.17,swath)-1.;
 float brush=smoothstep(.075,.14,gr+.29*field.y);
 float grass=smoothstep(.02,.28,(c.g-max(c.r,c.b))/max(c.g,.01));
 vec3 load=vec3(1.)+planes*vec3(.20,.135,.075)+(brush-.48)*vec3(.15,.095,.02);
 return c*mix(vec3(1.),load,grass);
}
// single blossoms on the middle ground: a point in every square of size s, a share am of them in bloom; they stand up, so seen flat they are as high as they are wide. x: cover, y: which of its colours
vec4 bh4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
vec2 bdot(vec2 g,float s,float am,vec2 v,float up,float px){vec2 p=g/s,c=floor(p),o=vec2(0.);float w=.6*px/s+.03,z=mix(1.,up,.85);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=c+vec2(i,j);vec4 h=bh4(q+413.);if(h.z>am)continue;vec2 e=q+.12+.76*h.xy-p;e-=v*dot(e,v)*(1.-z);float r=.21+.13*h.w,k=smoothstep(r+w,r-w,length(e))*min(1.,r/w);if(k>o.x)o=vec2(k,fract(h.w*7.3+h.x));}return o;}
vec3 bed(vec3 c,vec2 g,float d,float gr,float up,float l0,vec3 li){vec4 cv=texture(uBedT,(g-uBedR.xy)*uBedR.zw);vec2 e=abs((g-uBedR.xy)*uBedR.zw-.5);float am=cv.a*smoothstep(.5,.49,max(e.x,e.y))*(1.-.97*bfar(d)),st=smoothstep(.16,.50,up)*smoothstep(8.,15.,d),nr=max(smoothstep(9.,34.,d),st);l0-=.9*st;float px=min(length(dFdx(g)),length(dFdy(g)));c=furrows(c,g,l0,gr);if(am<.02||nr<=0.)return c;
 float fd=bspk(g*2.3+7.,d*.8,l0+1.2)+.5,dn=bspk(g*1.7+31.,d*1.25,l0+.77)+.5,t=mix(1.04-.88*am,1.10-.69*am,smoothstep(.10,.6,up)),w=mix(.075,.20,smoothstep(60.,200.,d)),k=smoothstep(t-w,t+w,fd*.60+dn*.40+.10)*smoothstep(.02,.20,am);
 vec3 P=pow(cv.rgb,vec3(2.2));float hue=bspk(g*.9+3.,d*.6,l0+.2);P=mix(P,mix(P*vec3(.92,.62,.80),vec3(.86,.80,.82),step(0.,hue)),clamp(abs(hue)*1.1,0.,.38));
 float nd=1.-smoothstep(85.,190.,d);vec3 G=c*mix(vec3(1.),vec3(.86,.90,.80),am),B=mix(G,li*P*(.86+.62*clamp(gr+.35,0.,1.)),k*max(mix(.50,.94,smoothstep(18.,90.,d)),.92*st)*nr*(1.-.52*nd));if(nd<=0.)return B;
 float o=log2(max(d,20.)/20.),i=floor(o),f=smoothstep(.25,.75,o-i),s=.21*exp2(i);vec2 v=normalize(g-uEye.xz),a=bdot(g,s,am*.92,v,max(up,.34),px),b=f>0.?bdot(g+31.7,s*2.,am*.92,v,max(up,.34),px):a;
 vec3 A=P*(a.y<.30?vec3(1.02,.62,.86):a.y<.62?vec3(1.12):vec3(1.)),C=P*(b.y<.30?vec3(1.02,.62,.86):b.y<.62?vec3(1.12):vec3(1.));A=mix(A,vec3(.94,.88,.90),step(.80,a.y)*.8);C=mix(C,vec3(.94,.88,.90),step(.80,b.y)*.8);
 return mix(mix(B,li*A*1.12,a.x*.95*nd*nr),mix(B,li*C*1.12,b.x*.95*nd*nr),f);}
`;
