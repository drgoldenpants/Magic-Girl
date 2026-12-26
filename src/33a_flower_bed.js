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
vec3 bed(vec3 c,vec2 g,float d,float gr,float up,float l0,vec3 li){vec4 cv=texture(uBedT,(g-uBedR.xy)*uBedR.zw);vec2 e=abs((g-uBedR.xy)*uBedR.zw-.5);float am=cv.a*smoothstep(.5,.49,max(e.x,e.y)),st=smoothstep(.16,.50,up)*smoothstep(8.,15.,d),nr=max(smoothstep(9.,34.,d),st);l0-=.9*st;if(am<.02||nr<=0.)return c;
 float fd=bspk(g*2.3+7.,d*.8,l0+1.2)+.5,dn=bspk(g*1.7+31.,d*1.25,l0+.77)+.5,t=mix(1.04-.86*am,1.10-.66*am,smoothstep(.10,.6,up)),w=mix(.10,.20,smoothstep(60.,200.,d)),k=smoothstep(t-w,t+w,fd*.60+dn*.40+.10)*smoothstep(.02,.20,am);
 vec3 P=pow(cv.rgb,vec3(2.2));float hue=bspk(g*.9+3.,d*.6,l0+.2);P=mix(P,mix(P*vec3(.92,.62,.80),vec3(.86,.80,.82),step(0.,hue)),clamp(abs(hue)*1.1,0.,.38));
 return mix(c*mix(vec3(1.),vec3(.86,.90,.80),am),li*P*(.86+.62*clamp(gr+.35,0.,1.)),k*max(mix(.50,.94,smoothstep(18.,90.,d)),.92*st)*nr);}
`;
