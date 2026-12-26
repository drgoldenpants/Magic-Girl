// ---------- the city: a small screen on a low roof beside the walking street (the one flight only) ----------
// It stands at the street corner behind the crossing, on the free strip beside the little brick tower, and is turned a little towards the street. She flies past it at its own height.
// The picture comes in two square layers: assets/judy_art.webp and the lettering with its own alpha, assets/judy_words.webp. All that moves in it runs in closed rounds of ten seconds on the clock of the city.
// Frame and stand are built with the tools of the houses (stand(), called where the top of this roof is made), so they lie in the same light and air: a plinth and two piers of stone, a lattice of green iron,
// a cornice with bulbs of the street under it, plants between the piers, a string of lights over to the tower. The light of the screen on its surroundings: 39_a_screen_light.js
//
// bbPic(p, t): the picture at p (0..1024, y down) at second t, as colours of the finished screen (0..1). bbX, bbY: how p / 1024 changes from one pixel to the next
const G_BBOARD=`uniform sampler2D uArt,uWords;vec2 bbX,bbY;
vec3 bbT(vec2 p){return textureGrad(uArt,p/1024.,bbX,bbY).rgb;}
vec3 bbSoft(vec2 p){return textureGrad(uArt,p/1024.,vec2(.014,0.),vec2(0.,.014)).rgb;}
const float BB=.62831853;   // one round in ten seconds
// the art with her hair in the wind, slow clouds and the sea in lines
vec3 bbBase(vec2 p,float t){float w=BB*t,
  top=smoothstep(275.,190.,p.y)*smoothstep(440.,320.,p.x),body=smoothstep(320.,170.,p.x)*smoothstep(880.,680.,p.y),h=max(top*13.,body*8.);
 vec2 q=p+h*vec2(sin(p.y*.021+p.x*.009-4.*w)+.4*sin(p.y*.043-7.*w+1.),.55*sin(p.x*.019-4.*w+1.3));
 // the sea: from the edge of her sleeve to the right
 float xs=658.+max(0.,p.y-850.)*.42,m=smoothstep(820.,834.,p.y)*smoothstep(xs,xs+28.,p.x),a=sin(p.y*.24+8.*w+2.4*sin(p.x*.017+2.*w)+.9*sin(p.x*.047)),b=sin(p.y*.39-5.*w+1.7+1.8*sin(p.x*.029-3.*w));q.x+=8.*b*m;
 // clouds: two stretches of the same drift, one fading in while the other goes
 float k=smoothstep(806.,880.,p.x)*smoothstep(600.,530.,p.y)*smoothstep(235.,300.,p.y)+smoothstep(865.,920.,p.x)*smoothstep(40.,80.,p.y)*smoothstep(300.,235.,p.y)+smoothstep(150.,90.,p.x)*smoothstep(150.,90.,p.y);
 vec3 c;if(k>.001){float f=fract(t*.2),g=fract(t*.2+.5);vec2 d=vec2(58.,5.)*k;c=mix(bbT(q-d*(f-.5)),bbT(q-d*(g-.5)),abs(2.*f-1.));}else c=bbT(q);
 return c*(1.+m*.62*a*b);}
// the bars of the sun: they lie on an even beat and grow wider downwards; whatever stands before the sun (its colour is none of the two) stays
vec3 bbSun(vec3 c,vec2 p,float t){float r=length(p-vec2(815.,707.)),y=p.y;if(r>161.||y<655.||y>818.)return c;
 vec3 g=mix(vec3(.985,.52,.375),vec3(.99,.42,.43),smoothstep(664.,690.,y));g=mix(g,vec3(.985,.31,.485),smoothstep(690.,738.,y));g=mix(g,vec3(.945,.22,.53),smoothstep(745.,800.,y));
 vec3 l=mix(vec3(1.,.83,.50),vec3(.99,.72,.48),smoothstep(706.,754.,y));l=mix(l,vec3(.985,.54,.63),smoothstep(757.,790.,y));
 vec3 e=l-g;float on=smoothstep(.20,.10,length(c-g-e*clamp(dot(c-g,e)/dot(e,e),0.,1.)))*smoothstep(161.,157.,r)*smoothstep(656.,668.,y)*smoothstep(818.,814.,y);
 float s=27.5*(fract((y-673.5)/27.5-t*.5+.5)-.5),v=mix(.6,8.6,clamp((y-664.)/145.,0.,1.)),px=max(1.2,length(bbY)*700.);return mix(c,mix(g,l,smoothstep(v+px,v-px,abs(s))*smoothstep(660.,680.,y)),on);}
vec3 bbPic(vec2 p,float t){float w=BB*t;vec3 c=bbSun(bbBase(p,t),p,t);
 // the world on its chain. The sky behind it is closed from the left and the right first, so that nothing of it stays behind; then it hangs there again, swung about her fingers
 {vec2 C=vec2(740.,428.);float y=p.y,z=smoothstep(232.,250.,y),L=mix(727.,709.,z),R=mix(760.,773.,z),b=sqrt(max(0.,82.*82.-(y-C.y)*(y-C.y)));L=min(L,C.x-b);R=max(R,C.x+b);
  float in_=smoothstep(194.,202.,y)*smoothstep(511.,498.,y);if(in_>0.&&p.x>L&&p.x<R){float u=(p.x-L)/(R-L),e=min(p.x-L,R-p.x);c=mix(c,mix(bbSoft(vec2(L-3.,y)),bbSoft(vec2(R+3.,y)),smoothstep(0.,1.,u)),in_*smoothstep(0.,11.,e));}
  vec2 P=vec2(742.,168.),d=p-P;float n=length(d);if(n<330.&&d.y>10.){float a=.157*sin(4.*w)*smoothstep(24.,70.,n),s=sin(a),o=cos(a);vec2 q=P+vec2(o*d.x-s*d.y,s*d.x+o*d.y),e=(q-C)/51.5;float f=length(e);
   float v=smoothstep(194.,201.,q.y),x=abs(q.x-mix(745.,742.,smoothstep(200.,310.,q.y))),k=v*smoothstep(314.,308.,q.y)*smoothstep(mix(18.,13.,smoothstep(200.,310.,q.y)),mix(14.,9.,smoothstep(200.,310.,q.y)),x);
   k=max(k,smoothstep(7.,4.,abs(length(q-vec2(741.5,331.))-20.)));k=max(k,smoothstep(10.,6.,abs(q.x-741.5))*smoothstep(348.,353.,q.y)*step(q.y,390.));
   c=mix(c,bbT(q),k);
   if(f<1.06){float h=sqrt(max(1e-3,1.-min(e.y*e.y,.998))),u=asin(clamp(e.x/h,-1.,1.)),l=1.02;u=abs(mod(u+l+4.*l*t*.1,4.*l)-2.*l)-l;vec3 g=mix(bbT(C+51.5*vec2(sin(u)*h*.9,e.y)),bbT(q),smoothstep(.76,.95,f));c=mix(c,g,smoothstep(1.03,.96,f));}}}
 // the lettering: the script breathes, a narrow gleam runs over the chrome
 vec4 W_=textureGrad(uWords,p/1024.,bbX*.85,bbY*.85);float ch=smoothstep(796.,812.,p.y),k=smoothstep(.93,1.,W_.a)*smoothstep(.25,.55,max(W_.r,max(W_.g,W_.b)))*ch,g=(p.x+.5*(p.y-900.)-mix(-260.,1290.,fract(t*.5)))/44.;
 W_.rgb*=1.+(1.-ch)*(.06*sin(3.*w)-.04);
 W_.rgb+=1.0*ch*smoothstep(.93,1.,W_.a)*smoothstep(.12,.34,max(W_.r,max(W_.g,W_.b)))*W_.rgb*(1.-W_.rgb);   // the dark band in the chrome a little lighter: the letters stay whole when they are small
 return clamp(c*(1.-W_.a)+W_.rgb+k*vec3(.46,.45,.42)*exp(-g*g),0.,1.);}
`;
const BBOARD={w:BBLIT.w,at:BBLIT.at,yaw:BBLIT.yaw,up:BBLIT.up,
 // y: the roof; u metres along the board, o out of the picture, all in the axes of the house
 stand(q,y,{K,beam,bulbs,WARM}){const S=sin(this.yaw),C=cos(this.yaw),a=this.yaw+PI/2,[X,Z]=this.at,at=(u,o)=>[Z-q.z-S*u+C*o,q.x-X-C*u-S*o],box=(u,h0,o,w,h,d,col,m=1)=>{const p=at(u,o);K.box(p[0],y+h0,p[1],w,h,d,col,m,a);},P=(u,h,o)=>{const p=at(u,o);return[p[0],y+h,p[1]];},
   w=this.w,b=this.up,t=b+w,IRON=[104,150,126],EDGE=[146,186,158],BRASS=[226,180,104],STONE_=[214,200,178],x=w/2;
  // plinth and piers
  box(0,0,-.62,w+.9,.20,1.55,STONE_);for(const s of[-1,1]){const u=s*(x-.42);box(u,.20,-.50,.92,.18,.98,STONE_);box(u,.38,-.50,.78,1.02,.84,[204,150,116]);for(const k of[-1,1])box(u+k*.32,.38,-.10,.16,1.02,.08,STONE_);box(u,1.40,-.50,.98,.10,1.04,STONE_);box(u,1.50,-.50,.84,.10,.90,STONE_);
   // struts back to the roof on blocks of their own
   beam(P(u,b+w*.72,-.55),P(u,.34,-2.75),.13,IRON);beam(P(u,1.62,-.70),P(u,1.05,-2.0),.08,IRON);box(u,0,-2.78,.62,.34,.62,STONE_);}
  // the lattice between the piers and the frame
  for(const h of[1.66,b-.30])beam(P(-x-.05,h,-.38),P(x+.05,h,-.38),.12,IRON);{const n=10,e=(2*x-.1)/n;for(let i=0;i<n;i++){const u=-x+.05+i*e,up=i%2;beam(P(u,up?b-.30:1.66,-.38),P(u+e,up?1.66:b-.30,-.38),.065,EDGE);}for(let i=0;i<=n;i+=2)beam(P(-x+.05+i*e,1.60,-.38),P(-x+.05+i*e,b-.24,-.38),.075,IRON);}
  // the case: closed back, posts, moulded edge, a line of brass round the picture
  box(0,b-.02,-.33,w+.10,w+.04,.42,[44,56,52],9);for(const h of[.24,.5,.76])box(0,b+w*h,-.57,w,.10,.08,IRON);
  for(const s of[-1,1]){box(s*(x+.14),b-.26,-.24,.26,w+.46,.52,IRON);box(s*(x+.14),b-.10,.05,.14,w+.14,.07,EDGE);box(s*(x+.025),b-.02,.035,.04,w+.04,.05,BRASS,9);}
  box(0,b-.26,-.24,w+.10,.24,.52,IRON);box(0,b-.20,.05,w+.10,.10,.07,EDGE);box(0,b-.045,.035,w+.06,.04,.05,BRASS,9);box(0,t,.035,w+.06,.04,.05,BRASS,9);
  // the cornice, stepped outwards, with a low crest and two balls
  box(0,t+.04,-.22,w+.60,.16,.60,IRON);box(0,t+.20,-.20,w+.78,.09,.80,EDGE);box(0,t+.29,-.20,w+.94,.07,.94,IRON);box(0,t+.36,-.22,w*.46,.17,.34,IRON);box(0,t+.53,-.22,w*.28,.13,.28,EDGE);
  for(const s of[-1,1]){const p=at(s*(x+.16),-.22);K.turned(p[0],y+t+.36,p[1],[[.10,0],[.10,.06],[.05,.10],[.13,.20],[.16,.31],[.13,.42],[.05,.49],[.02,.62]],EDGE,9,10);}
  // bulbs of the street under the cornice, and a string over to the tower
  for(let i=0;i<9;i++){const p=P((i/8-.5)*(w+.2),t+.12,.16);K.light(p[0],p[1],p[2],.05,[1,.66,.34],3.2,.25);}
  {const p=P(-x-.2,t+.25,-.1);bulbs([p[0],p[1],p[2]],[935.2-q.z-.1,y+4.3,q.x-75.7],.35,WARM);}
  // plants between the piers and at their feet
  K.lit(20);for(let i=0;i<9;i++){const p=at((i/8-.5)*(w-2.2),.02-.16*(i%2)),r=.24+.08*((i*7%5)/4);K.foliage(p[0],y+.62,p[1],r,{tall:1.2,bloom:[[226,72,120],[244,150,176],[206,92,190]][i%3]});}
  for(const[u,o,r,h]of[[-x+.02,.10,.28,.30],[-x-.04,.02,.24,.80],[-x-.02,-.02,.19,1.24],[x+.02,.12,.26,.34]]){const p=at(u,o);K.foliage(p[0],y+h,p[1],r,{tall:1.3,kind:0,bloom:h>.8?[226,72,120]:null});}K.lit(0);
  {const p=at(0,-.10);K.box(p[0],y+.20,p[1],w-2.0,.36,.50,[168,110,80],1,a);}},
 init(){const q=CITY.plan().lots.find(l=>Math.hypot(l.x-82.7,l.z-922.45)<1);if(!q)return;const w=this.w,x=w/2,b=this.up,C=cos(this.yaw),S=sin(this.yaw),y0=q.y+q.h,[X,Z]=this.at,v=[];
  for(const[u,h,s,t]of[[-x,b,0,1],[x,b,1,1],[x,b+w,1,0],[-x,b+w,0,0]])v.push(X+C*u,y0+h,Z-S*u,S,0,C,s,t);
  this.c=[X,y0+b+w/2,Z];this.m=new Mesh(new Float32Array(v),[3,3,2],[0,1,2,0,2,3]);this.art=assetTex('judy_art.webp',{mips:true,aniso:8});
  // the lettering with its colours already weighed by their alpha, so that it keeps clean edges when it is small
  {const im=ASSET['judy_words.webp'],k=document.createElement('canvas'),n=k.width=im.width,o=k.height=im.height,g=k.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=new Uint8Array(g.getImageData(0,0,n,o).data);for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)d[i+j]=Math.round(d[i+j]*d[i+3]/255);
   this.words=tex2D(n,o,gl.RGBA8,{mips:true});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,o,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);}
  // as bright as the lit windows round about, a little calmer in colour than the file, its black lifted by the night air and by the sky in the glass; the small lamps show only from very near
  this.p=new Prog('cbillb',CITYFS+G_BBOARD+`in vec3 vP,vN;in vec2 vU;in vec4 vA,vB;void main(){if(vP.y<uClip)discard;vec3 n=normalize(vN),e=normalize(uEye-vP);if(dot(n,e)<0.)discard;vec2 u=clamp(vU,0.,1.);bbX=dFdx(vU)*.8;bbY=dFdy(vU)*.8;
   vec3 c=bbPic(u*1024.,mod(uT,10.));c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.86)*250.;c=D(c.r,c.g,c.b)*.64;
   vec2 f=(fract(u*96.)-.5)*2.;float px=.8/(96.*max(length(bbX),length(bbY)));c*=mix(1.,1.30*smoothstep(1.35,.35,length(f)),.5*smoothstep(4.,7.5,px));
   vec2 q=min(u,1.-u);c*=.80+.20*smoothstep(0.,.02,min(q.x,q.y));c+=csky(reflect(-e,n))*(.035+.4*pow(1.-dot(n,e),5.))+vec3(.0045,.0050,.0095);
   o=vec4(cair0(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;out vec3 vP,vN;out vec2 vU;out vec4 vA,vB;void main(){vP=aP;vN=aN;vU=aU;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`);},
 draw(X){if(!JOURNEY||!this.m||X.pass==='pano'||GRID.baking||!X.vis(this.c,6))return;this.p.use({...X.u,uArt:this.art,uWords:this.words});this.m.draw();}};
CITY.part.billboard=BBOARD;CITY.order.splice(CITY.order.indexOf('houses')+1,0,'billboard');
