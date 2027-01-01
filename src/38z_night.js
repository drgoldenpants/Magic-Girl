// ---------- the farm of the opening by night (world Z, leg Z, scene pictures 9000-9420): she comes home ----------
// The place, its meshes and its shadow map are the opening's (38d, 38f, 38h, 38i); here it has other light: the moon low over the hills ahead, the warm windows of the cottage, a lantern at its door.
// Every surface shader of the opening ends in haze(colour, place): G_ZLIT puts the night in there, and other light into SUNL and SKYL.
// NIGHT.moon direction to the moon   NIGHT.lit direction its light comes from (a little steeper than the moon itself stands, so that the shadows stay on the path)
// gal: the milky way is the great circle through two places of the sky, right of the moon, from the mountains up
const NIGHT=(()=>{const az=-3.6,el=17,dir=(a,e)=>[Math.sin(rad(a))*Math.cos(rad(e)),Math.sin(rad(e)),-Math.cos(rad(a))*Math.cos(rad(e))];return{dir,moon:dir(az,el),lit:dir(7.5,29),R:.085};})();
const zv=v=>'vec3('+v.map(x=>x.toFixed(5)).join(',')+')';
// what the eye makes of moonlight: little colour, more blue; the lamps keep theirs. uLamp: place and reach (m) of the warm lights, uLampC: their light
const G_ZTONE=`/* how high the eye is, 0 near the ground, 1 at seventy metres, even over the logarithm: the light over the land goes down with her slowly and without a step */float zUp(float y){float t=clamp((log(max(y,.01))-.875)/3.375,0.,1.);return t*t*(3.-2.*t);}
// the eye gets used to the dark as she comes down: from the bright open meadow (forty metres up) into the shade of the trees (ten) the picture may only grow darker slowly
float zEven(float y){float x=log(max(y,.01)),a=(x-2.25)/.65;return x<2.25?1.+.75*exp(-a*a)*smoothstep(.85,1.25,x):mix(1.75,.62,smoothstep(2.25,4.05,x))+.14*smoothstep(4.1,4.42,x);/* one curve: least light where the eye looks steeply down on the meadow (75 to 45 m), more and more as she comes down to the trees */}
vec3 night(vec3 c){float l=dot(c,vec3(.26,.56,.18));return mix(vec3(l),c,.52)*vec3(.250,.400,.690);}
vec3 nightAir(vec3 d){float g=max(dot(d,${zv(NIGHT.moon)}),0.);return mix(D(26.,44.,92.),D(78.,104.,158.),pow(g,5.)*.75+.10);}
`;
const G_ZLAMP=`uniform vec4 uLamp[6];uniform vec3 uLampC[6];
vec3 lamps(vec3 p){vec3 s=vec3(0.);for(int i=0;i<6;i++){vec3 q=p-uLamp[i].xyz;float r=uLamp[i].w,d=dot(q,q)/(r*r);s+=uLampC[i]*exp(-d*1.1)/(1.+7.*d);}return s;}
`;
// light of the ring on what it passes: uRl radius, half width, strength, length of the tail behind it; uRc its middle
const G_ZRING=`uniform vec4 uRl[2];uniform vec2 uRc;
vec3 ringLight(vec3 p){float d=length(p.xz-uRc),h=max(p.y,0.);vec3 s=vec3(0.);for(int i=0;i<2;i++){if(uRl[i].z<=0.)continue;float x=(d-uRl[i].x)/uRl[i].y,f=x<0.?exp(-x*x):.55*exp(-x*x)+.45*exp(-x*1.15),b=x<0.?(1.-f)*exp(x*uRl[i].y/uRl[i].w):0.;s+=uRl[i].z*(vec3(1.,.60,.30)*f+vec3(.52,.44,.24)*b*.42)*exp(-h*h*1.1-h*.5);}return s;}
`;
// the light of the far fireworks: seen in direction v, a narrow (a) and a wide (b) breath of it
const G_ZFAR=`uniform vec4 uFar[3];uniform vec3 uFarC[3];vec3 farGlow(vec3 v,float a,float b){vec3 s=vec3(0.);for(int i=0;i<3;i++){if(uFar[i].w<=0.)continue;float r=max(1.-dot(v,uFar[i].xyz),0.)*2.;s+=uFarC[i]*uFar[i].w*(exp(-r*a)+.30*exp(-r*b));}return s;}
`;
// what still water shows of this night in direction r: sky, the moon with its glow (drawn long by the ripples), the far fireworks
const G_ZMIR=`vec3 zmir(vec3 r){float a=acos(clamp(dot(r,${zv(NIGHT.moon)}),-1.,1.))/${NIGHT.R.toFixed(4)};vec3 c=mix(nightAir(r),D(22.,36.,92.),smoothstep(.04,.45,r.y))*.9;return c+vec3(1.,.93,.80)*(1.9*smoothstep(1.12,.86,a)+.26*exp(-max(a-1.,0.)*1.5)+.07*exp(-max(a-1.,0.)*.4))+farGlow(r,60.,12.)*.5;}
`;
const G_ZLIT=`uniform vec3 uFogSun;const vec3 SUNL=vec3(1.72,1.69,1.60),SKYL=vec3(.46,.59,.74);
`+G_ZTONE+G_ZLAMP+G_ZRING+G_ZFAR+G_ZMIR+`vec3 haze(vec3 c,vec3 p){vec3 q=p-uEye;float d=length(q);vec3 v=q/d;c=night(c)*zEven(uEye.y)+c*(lamps(p)+ringLight(p));
 float m=1.-exp(-d*.0016-.0000022*d*d);c=mix(c,nightAir(v),m);
 // mist that lies in the low places and over the far meadow
 float y=max(p.y,-6.)+.9*(n2(p.xz*.045+vec2(uT*.012,0.))-.5),k=smoothstep(9.,46.,d)*exp(-max(y+.2,0.)*.62)*(.35+.65*smoothstep(.35,.70,n2(p.xz*.024+vec2(-uT*.009,uT*.004))));
 // seen from high up it lies in patches in the hollows and along the water, and the land shows between them
 float hi=smoothstep(3.,28.,uEye.y);if(hi>0.){float h=n2(p.xz*.016+vec2(uT*.006,3.))*.55+n2(p.xz*.052+vec2(-uT*.012,7.))*.30+n2(p.xz*.17+vec2(uT*.02,1.))*.15;k=mix(k,.92*smoothstep(.46,.72,h)*(.22+.78*exp(-max(p.y+8.5,0.)*.20))*smoothstep(50.,170.,d)*exp(-max(p.y-6.,0.)*.12)*(.30+.70*smoothstep(16.,60.,length(p.xz-vec2(236.,-292.)))),hi);}
 // over the far meadow it lies in a low bank between the trunks, pale where the moon stands behind it; it drifts and tears slowly
 if(hi<1.&&d>16.){float w=n2(p.xz*.055+vec2(uT*.030,-uT*.011))*.6+n2(p.xz*.16+vec2(-uT*.045,uT*.02))*.4,b=smoothstep(18.,46.,d)*exp(-pow(max(p.y-.15-1.1*w,0.)*.85,1.5))*smoothstep(.22,.62,w)*(1.-hi);c=mix(c,vec3(.085,.115,.165)*(.75+.85*pow(max(dot(normalize(v.xz+1e-5),normalize(uSun.xz)),0.),4.)),b*.62);}
 return mix(c,nightAir(v)*1.32+vec3(.010,.013,.018)+farGlow(vec3(v.x,max(v.y,.16),v.z)/length(vec3(v.x,max(v.y,.16),v.z)),22.,5.)*.15,k*.80);}
`;
// in the shade of the trees some of the light still comes round and through the leaves; the ruts of the path are soft
const paren=s=>s.replace(/gsh\(((?:p|c\+vN\*\.18),\.\d+,\.\d+)\)/g,'mix(.27,1.,gsh($1))').replace('.22*rut','.08*rut');
// the path by night is the path of the opening (38da_path.js); by moonlight come the shadows and the shade of what stands on it, the dark floor of the far woods, and dew that shines towards the moon
const trail=s=>{const R=(a,b)=>{if(!s.includes(a))throw new Error('38z: path, '+a.slice(0,50));s=s.replace(a,b);};
 R('uniform vec3 uHer;uniform float uMagic;',G_ZOWN+'uniform vec3 uHer;uniform float uMagic;');R('float cs=uLvW.w','vec2 ow=own(p,n);float cs=uLvW.w');R('*gsh(p,.06,.02)*shd;','*min(gsh(p,.06,.02),ow.x)*shd;');
 // between the two tracks stands a strip of grass; the turf reaches unevenly into the bare earth
 R('c=mix(c,earth,path);}}','float mg=smoothstep(.27,.10,abs(g.x-pathX(g.y))+.22*(n2(g*vec2(4.1,2.3))-.5))*smoothstep(.30,.52,n2(g*vec2(1.3,.9)+4.)+.22*far_)*mix(.45,.92,far_);c=mix(c,earth*mix(1.,.80+.34*n2(g*vec2(5.,1.7)),far_),path*(1.-mg));}}');R('{vec2 q=vec2((g.x-pathX(g.y))/2.6','float far_=smoothstep(-3.,7.,g.y);{vec2 q=vec2((g.x-pathX(g.y))/2.6');
 // between the trees of the far slopes lies the dark floor of the wood; towards the moon the dewy ground shines
 // what one sees of the land from high up: fields, mowing lines, lane and brook from the map of the land (38zc_night_land.js); near her the meadow is as it was
 R('vec3 col=D(c.r,c.g,c.b)*lit;','float up_=smoothstep(24.,60.,ds);/* from above the patches of the turf are calm */c=mix(c,vec3(98.,138.,56.),.74*up_*(1.-path));vec3 col=D(c.r,c.g,c.b)*lit*ow.y;float fo=smoothstep(7.,24.,p.y)*smoothstep(80.,190.,ds);float brook=0.,zs_=0.,zm_=0.;vec3 zt_=vec3(1.);{vec2 q=(g-uLbox.xy)/uLbox.zw;vec4 t=texture(uLand,q);float k=up_*(1.-fo)*smoothstep(.0,.03,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));col*=mix(vec3(1.),pow(t.rgb*(255./128.),vec3(3.3)),k);brook=k*(1.-t.a);'
  +'float hi=k*smoothstep(4.,34.,uEye.y);if(hi>0.){col*=crops(g,n,uLand2,q,hi)*(1.+.85*k*zUp(uEye.y));zt_=cropTone(uLand2,q,hi);zs_=steadLight(g)*hi;zm_=fieldMist(g)*hi;}}'
  +'col=mix(col,vec3(.012,.030,.024),.9*fo);{vec3 v=(p-uEye)/ds;col*=1.+mix(.55,.95,path)*l*pow(clamp(1.+v.y*1.5,0.,1.),2.)*exp(-(1.-dot(normalize(v.xz),sd))*11.);}');
 R('oC=vec4(haze(col,p),1.);','vec3 hz_=haze(col,p)*zt_+dot(col,vec3(.3,.55,.15))*vec3(2.5,1.22,.36)*zs_;if(fo>0.){float w_=zUp(uEye.y);hz_=mix(hz_,mix(uHz*(1.-.22*w_),night(col)*(1.+.74*w_),exp((-ds*.00075-.0000016*ds*ds)*(1.-.52*w_))),fo);}if(wet>.02&&g.y>3.1){vec3 v=(p-uEye)/ds,r=normalize(vec3(v.x+.03*(n2(g*17.+uT)-.5),abs(v.y)+.004,v.z));vec3 mz_=zmir(r);float ml_=dot(mz_,vec3(.3,.5,.2));mz_=mix(mz_,ml_*vec3(.82,.98,1.30),smoothstep(.2,1.,ml_))/(1.+5.*ml_);/* the moon in it is a soft sheen, no hard white spot */hz_=mix(hz_,mz_,smoothstep(.02,.3,wet)*(.13+.87*pow(1.-clamp(-v.y,0.,1.),3.2)));}if(brook>.01){vec3 v=(p-uEye)/ds;hz_=mix(hz_,zmir(normalize(vec3(v.x+.05*(n2(g*.9+uT*.6)-.5),abs(v.y),v.z)))*mix(vec3(1.15),vec3(.74,1.02,.86),zUp(uEye.y)),brook*.85);/* from above: dark water between its banks, and the way of the moon glittering on it */float w_=zUp(uEye.y);if(w_>0.){vec3 r=normalize(vec3(v.x,abs(v.y),v.z));float px=max(length(dFdx(g)),length(dFdy(g))),glw=smoothstep(.50,.72,n2(g*vec2(1.3,2.1)+vec2(uT*.35,uT*.8))*.6+n2(g*.55-uT*.25)*.4),a_=pow(clamp(dot(normalize(r.xz),normalize(uSun.xz)),0.,1.),10.);vec3 wc=mix(D(17.,38.,46.),D(48.,88.,98.),n2(g*.33+uT*.1))+vec3(.44,.50,.56)*a_*mix(.36,glw,smoothstep(.6,.2,px));hz_=mix(hz_,wc,brook*.92*w_);}}hz_=mix(hz_,vec3(.135,.190,.275)*(1.+.5*pow(clamp(dot(normalize((p-uEye).xz),normalize(uSun.xz)),0.,1.),4.)),zm_*.52);oC=vec4(hz_,1.);');R('uniform vec3 uHer;uniform float uMagic;','uniform sampler2D uLand,uLand2;uniform vec4 uLbox;uniform vec3 uHz;'+G_ZCROP()+'uniform vec3 uHer;uniform float uMagic;');
 return s;};
// what stands on the path: round rods (from uCa.xyz to uCb.xyz, thickness uCa.w, share uCb.w). own().x the moon behind them, .y the shade where they touch the ground: the shadow map is too coarse for a shoe or the leg of a cat
const RODS=15,G_ZOWN=`float fine_(float S,vec2 g){return smoothstep(.50,.24,S*max(length(dFdx(g)),length(dFdy(g))));}
uniform vec4 uCa[${RODS}],uCb[${RODS}];
vec2 own(vec3 p,vec3 n){float s=1.,o=1.;if(length(p.xz-uCa[0].xz)>5.)return vec2(1.);for(int i=0;i<${RODS};i++){float w=uCb[i].w,r=uCa[i].w;if(w<=0.)continue;vec3 a=uCa[i].xyz,b=uCb[i].xyz-a,q=p-a;float bb=dot(b,b)+1e-6,h=clamp(dot(q,b)/bb,0.,1.);vec3 d=b*h-q;float l=max(length(d),r*1.02);o*=1.-w*.94*max(dot(d,n),0.)*r*r/(l*l*l);
  float e=dot(q,uSun),c=dot(uSun,b),k=dot(q,b);vec2 t=vec2(c*k-e*bb,k-e*c)/max(bb-c*c,1e-5);t.x=max(t.x,1e-3);t.y=clamp(t.y,0.,1.);float x=length(a+b*t.y-p-uSun*t.x)-r,u=smoothstep(-.5,.5,x/(.010+t.x*.075));s*=1.-w*(1.-u);}return vec2(s,o);}
`;
// what grows on the fields, seen from high up (kinds and the way of the rows: 38zc_night_land.js): every row stands up from the ground and has a side in the light of the moon. What would be narrower than two or three pixels goes over into its mean.
const G_ZCROP=()=>`float hill_(vec2 g){return 3.4*n2(g*.043+9.)+1.25*n2(g*.125+2.)+.34*n2(g*.41+5.);}
// ripe corn and stubble keep a breath of their gold by moonlight, ploughed land its brown: laid on after the night has taken the colours
vec3 cropTone(sampler2D S,vec2 q,float hi){vec4 b=textureLod(S,q,0.);int k=int(b.g*255./28.+.5)-1;vec3 c=k==5?vec3(1.98,1.24,.88):k==3?vec3(1.74,1.14,.80):k==4?vec3(1.34,.84,.84):k==1?vec3(1.24,1.05,.88):k==2?vec3(.84,1.0,.94):vec3(1.);return mix(vec3(1.),c,hi*smoothstep(.55,1.,b.b));}
// the light of the lonely farmsteads on their yards
const vec2 STEAD[${NIGHTLAND.STEADS.length}]=vec2[${NIGHTLAND.STEADS.length}](${NIGHTLAND.STEADS.map(([x,z,y])=>`vec2(${(x+5.2*Math.cos(y+.7)).toFixed(2)},${(z-5.2*Math.sin(y+.7)).toFixed(2)})`).join(',')});
float steadLight(vec2 g){float s=0.;for(int i=0;i<${NIGHTLAND.STEADS.length};i++){vec2 d=g-STEAD[i];float r=dot(d,d);s+=.75*exp(-r/26.)+.30*exp(-r/150.);}return s;}
// mist over the brook, the pond and in some of the hollows: thin and torn, it drifts slowly
const vec2 BRK[${NIGHTLAND.BROOK.length}]=vec2[${NIGHTLAND.BROOK.length}](${NIGHTLAND.BROOK.map(p=>`vec2(${p.map(v=>v.toFixed(1)).join(',')})`).join(',')});
float fieldMist(vec2 g){float m=1e5;for(int i=0;i<${NIGHTLAND.BROOK.length-1};i++){vec2 a=BRK[i],b=BRK[i+1]-a,q=g-a;q-=b*clamp(dot(q,b)/dot(b,b),0.,1.);m=min(m,dot(q,q));}vec2 w=vec2(uT*.35,-uT*.16);float n=n2((g+w)*.045)*.55+n2((g+w*1.6)*.12+3.)*.30+n2((g+w*2.)*.33+8.)*.15,o=dot(g-vec2(${NIGHTLAND.POND.join(',')}),g-vec2(${NIGHTLAND.POND.join(',')}));
 return clamp(max(max(exp(-m/190.),exp(-o/420.))*smoothstep(.22,.66,n)*.95,smoothstep(.56,.80,n2(g*.0165+13.)*.7+n*.3)*smoothstep(.30,.70,n)*.36),0.,1.);}
vec3 crops(vec2 g,vec3 n,sampler2D S,vec2 q,float hi){vec4 b=textureLod(S,q,0.);int kd=int(b.g*255./28.+.5)-1;float an=b.r*3.14159,sd=floor(b.r*255.)*1.7+float(kd)*3.;hi*=mix(.25,1.,b.b);vec2 gx=dFdx(g),gy=dFdy(g),al=vec2(cos(an),sin(an)),ac=vec2(-al.y,al.x);float px=max(length(gx),length(gy)),pc=abs(dot(gx,ac))+abs(dot(gy,ac)),pa=abs(dot(gx,al))+abs(dot(gy,al));
 // the ground rolls: hollows and rises of ten to forty metres in the low light
 float e=.9,h0=hill_(g);vec2 gr=(vec2(hill_(g+vec2(e,0.)),hill_(g+vec2(0.,e)))-h0)/e;vec3 sn=uSun,nn=normalize(n+vec3(-gr.x,0.,-gr.y)*1.15);float rel=clamp(max(dot(nn,sn),0.)/max(dot(n,sn),.22),.25,2.1);vec3 m=vec3(mix(.42,1.,.0+rel*.62));
 float u=dot(g,al),v=dot(g,ac)+1.5*sin(u*.047+sd)+.5*sin(u*.13+sd*2.),sl=dot(ac,normalize(sn.xz)),k,r;
 float bl=n2(g*vec2(.9,1.1)+sd),fi=smoothstep(.55,.18,px*1.1),cl=n2(g*3.3+sd),fc=smoothstep(.16,.05,px);
 m*=1.+.34*(bl-.5)*fi+.42*(cl-.5)*fc;
 if(kd==1){k=smoothstep(1.3,.6,pc);r=v/2.6;float t=fract(r)-.5,w=.5+.5*n2(vec2(u*.5,floor(r)*3.1));t+=.16*(n2(vec2(u*.8,floor(r)*5.))-.5);w*=smoothstep(.22,.42,n2(vec2(u*.17,floor(r)*2.3)+sd));m*=1.+k*(smoothstep(.26,.08,abs(t))*(.10+.42*w)*(1.+.9*sl*sign(t)*smoothstep(.0,.16,abs(t)))-.05-.20*w*smoothstep(.10,.0,abs(t+sign(sl)*.30)));m*=mix(vec3(1.),vec3(1.10,1.04,.90),k);}
 else if(kd==2){k=smoothstep(.46,.20,pc);r=v/.95;float t=fract(r)-.5,p=(.66+.30*sin(u*6.6+floor(r)*2.4+5.*n2(vec2(u*.8,floor(r)*7.3)))*smoothstep(.26,.10,pa))*(.72+.56*n2(vec2(u*.55,floor(r)*3.7)));m*=mix(vec3(.86,.95,.90),mix(vec3(.50,.47,.50),vec3(1.12,1.24,1.05)*(1.+.9*sl*t)*p*1.12,smoothstep(.36,.20,abs(t))),k);}
 else if(kd==3){float lg=smoothstep(.56,.72,n2(g*.085+sd)*.65+n2(g*.27+sd)*.35);k=smoothstep(.8,.3,pc);m*=1.+.22*(n2(vec2(u*.35,v*1.3))-.5)*k;m*=mix(1.,.74+.45*n2(g*.8),lg*fi);}
 else if(kd==4){k=smoothstep(.40,.17,pc);r=v/.85;float t=fract(r);m*=vec3(.70,.60,.58)*(1.+k*.85*sl*(t<.6?1.:-1.)+.3*k*(cl-.5));m*=1.+.22*smoothstep(1.6,.8,pc)*sign(fract(v/13.6)-.5)*sl;}
 else if(kd==5){k=smoothstep(1.2,.5,pc);r=v/3.;m*=vec3(1.10,1.05,.90)*(1.+k*.20*sign(fract(r*.5)-.5)+.16*smoothstep(.34,.14,pc)*sin(v*15.));}
 else{// grass that nobody has mown: tufts, paths of the cattle, drifts of white flowers
  float tu=smoothstep(.46,.72,n2(g*.62+sd)*.6+n2(g*1.9+sd)*.4),f=smoothstep(.75,.3,px),dr=smoothstep(.50,.74,n2(g*.058+sd+4.)*.6+n2(g*.19+4.)*.4);m*=1.+f*(.62*tu-.24);{float q0=n2(g*1.7+sd),fa=smoothstep(.40,.12,px);vec2 dq=vec2(n2(g*1.7+sd+vec2(.35,0.)),n2(g*1.7+sd+vec2(0.,.35)))-q0;m*=1.-clamp(dot(dq,normalize(sn.xz))*3.4,-.65,.65)*fa;float q1=n2(g*5.3);m*=1.+.55*(q1-.5)*fc;m+=vec3(.75,.74,.62)*smoothstep(.80,.88,n2(g*3.9+7.))*smoothstep(.45,.62,n2(g*.11+2.))*smoothstep(.13,.05,px);}m*=mix(vec3(1.),vec3(1.42,1.40,1.42),dr*(.35+.65*smoothstep(.45,.75,n2(g*2.6)))*f);m*=1.-.34*f*smoothstep(.055,.0,abs(n2(g*.052+21.)-.5))*smoothstep(.4,.6,n2(g*.021));m*=mix(vec3(1.),vec3(1.12,1.05,.88),smoothstep(.5,.7,n2(g*.031+sd)));}
 // where the cart goes: two tracks every fourteen metres
 if(kd==2||kd==3){float t=abs(fract(v/14.)-.5)*14.,w=max(.24,pc*.8);m*=1.-.48*min(1.,.24/w*1.3)*smoothstep(w+.22,w*.55,abs(t-.95))*smoothstep(1.1,.5,pc);}
 return mix(vec3(1.),m,hi);}
`;
// crowns of the farm's trees seen from high up: the sprays close to a crown with a light and a dark side (else each thins out to a veil)
const crowns=s=>{for(const[a,b]of[['if(al<.06)discard;','float up_=smoothstep(8.,34.,length(uEye-vP))*smoothstep(4.,15.,uEye.y);al=max(al,up_*smoothstep(mix(.10,.03,smoothstep(80.,220.,length(uEye-vP))),mix(.26,.13,smoothstep(80.,220.,length(uEye-vP))),s.a));if(al<.06)discard;'],[' if(tw>.5)c=D(92.',' c*=mix(vec3(1.),vec3(.80,.97,.84)*(.26+1.55*ao*ao)*(.42+5.2*pow(clamp(dot(vN,uSun)*.62+.40,0.,1.),2.1)),up_);if(tw>.5)c=D(92.']]){if(!s.includes(a))throw new Error('38z: crowns, '+a);s=s.replace(a,b);}return s;};
const nightly=s=>{const o=s.replace(G_TLIT,G_LVSUN+'float clsun(vec3 p){return 1.;}'+G_ZLIT);if(o===s)throw new Error('38z: no light to change');return o;};   // the map of the cloud shadows is known by night too, but never filled
// (the small puddle that lies beside her hand in the last picture mirrors only a pale moon: a white scrap would look as if she held it)
const nightWater=s=>{const R=(a,b)=>{if(!s.includes(a))throw new Error('38z: water, '+a.slice(0,50));s=s.replace(a,b);};R('in vec3 vP;in vec2 vU;',G_ZTONE+G_ZRING+G_ZFAR+G_ZMIR+'in vec3 vP;in vec2 vU;');
 // she and the broom in the puddle: water is never quite still, the further from its surface the softer
 R('vec4 f=texture(uFg,u);','vec4 f=vec4(0.);{float ra=(.020+.055*min(k,1.6))/a.w,wb=(n2(vec2(g.x*9.,g.y*34.+uT*.55))-.5)*ra*2.2;for(int i=0;i<20;i++){float fi=float(i)+.5,an=fi*2.39996,q=sqrt(fi/20.)*ra;f+=texture(uFg,u+vec2((cos(an)*q*.8+wb)*uRes.y/uRes.x,sin(an)*q*1.7));}f*=.72/20.;}');
 R('c=a.w>0.?texture(uCo,vec2(clamp(k.x,.004,.996),k.y>.985?.985-min(k.y-.985,.5)*.6:k.y)).rgb:tsky(r);','float in_=a.w>0.?smoothstep(0.,.04,k.x)*smoothstep(1.,.96,k.x)*smoothstep(1.,.92,k.y):0.;c=zmir(r);if(in_>0.){vec3 q=texture(uCo,clamp(k,.004,.996)).rgb;float m_=dot(q,vec3(.3,.5,.2));c=mix(c,q+max(c-q,0.)*smoothstep(.30,.60,m_),in_);}c*=mix(1.,.05,smoothstep(1.3,.7,length(vP.xz-vec2(.1,-2.2))));');
 R('vec3 hv=normalize(uSun-v);c+=vec3(2.6,2.4,2.)*pow(max(dot(n,hv),0.),900.)*.8;','c/=1.+3.4*smoothstep(3.,7.,d)*dot(c,vec3(.3,.5,.2));/* the moon in a far puddle is a soft sheen, no hard white spot */c+=ringLight(vP)*.35;');R('F=.13+.87*pow(1.-co,3.2)','F=.24+.76*pow(1.-co,2.6)');return s;};
// far land and forest: the train scene's own shaders, their haze(c, distance, mist) by night
const nightlyFar=s=>{const a=s.indexOf('vec3 haze(vec3 c,float d,float m){'),b=s.indexOf('\n',a);if(a<0)throw new Error('38z: no haze to change');return s.slice(0,a)+G_ZTONE+`uniform float uClr;/* 1: the eye is high up, the air between is clear and the moon lies on the crowns */vec3 haze(vec3 c,float d,float m){c=night(c)*(1.+.74*uClr);float q=1.-.52*uClr;c=mix(uHz*(1.-.22*uClr),c,exp((-d*.00075-.0000016*d*d)*q));float t=1.-exp(-m*(1.+.5*uClr));return mix(c,mix(uMv,uMs,smoothstep(.15,.85,t))*(1.+.18*uClr),t);}`+s.slice(b);};
// the flowers have shut for the night: the petals of daisy, poppy and cornflower fold up round the heart of the head, and light falls on the closed head as on a bud. Heads that would be smaller than two pixels grow a little and pale towards the grass: single points would sparkle
const G_ZPX='uniform float uF;uniform vec2 uRes;';
const closed=s=>{const R=(a,b,all)=>{if(!s.includes(a))throw new Error('38z: flowers, '+a.slice(0,50));s=all?s.split(a).join(b):s.replace(a,b);};R('aN.','n_.',1);R('uniform float uTop;','uniform float uTop;'+G_ZPX);
 R('vec3 p=aP*iP.w;','vec3 q=aP,n_=aN;float pale_=0.;if(aC.a<.5){if(uTop>.265&&uTop<.40){float r=length(q.xz),k=.62+.25*iQ.w;q.xz*=mix(1.,.34,k*smoothstep(.0,.02,r));q.y+=r*.62*k;n_=normalize(vec3(q.x,.012,q.z));}'
  +'if(uTop<.5){float px=2.*length(uEye-iP.xyz)/(uF*uRes.y),g=clamp(2.2*px/(.026*iP.w),1.,2.4);vec3 o=vec3(.02,uTop*.97,0.);q=o+(q-o)*g;pale_=.62*(1.-1./(g*g));}}vec3 p=q*iP.w*(1.-smoothstep(36.,74.,length(uEye-iP.xyz)));');R('vC=aC;','vC=vec4(mix(aC.rgb,vec3(.36,.50,.30),pale_),aC.a);');return s;};
// blades thinner than a pixel sparkle at the least movement: by night, when nearly everything stands still, each is at least one pixel wide, and where they are thin they take the light of the whole meadow instead of each its own
const calmGrass={v:s=>{const a='ds*.00052)*',b='float t=aB.y,H=iP.w*(',o=s.replace(a,'ds*1.15/(uF*uRes.y))*').replace(b,b.replace('iP.w','iP.w*(1.-.92*smoothstep(26.,58.,length(uEye-iP.xyz)))*step(fract(iQ.z*91.7+iQ.x*13.3),uRise)'))/* seen from far off it lies down into the land. uRise: the share of the blades that is there: from high up dozens lie in one pixel, so they become more, not longer */.replace('uniform vec3 uHer;','uniform vec3 uHer;uniform float uRise;'+G_ZPX).replace('gl_Position=uVP*vec4(p,1.);','gl_Position=H>0.?uVP*vec4(p,1.):vec4(2.,2.,2.,1.);')/* a blade of no height would still leave dots */;if(!s.includes(a)||!s.includes(b))throw new Error('38z: no blades');return o;},
 f:s=>{const a='if(dot(n,v)>0.)n=-n;float t=vK.x,k=vC.y;',b=' float ao=mix(.10,1.,';if(!s.includes(a)||!s.includes(b.trim()))throw new Error('38z: no light on the blades');return s.replace(a,a+'float thin=smoothstep(.10,.75,2.*length(vP-uEye)/(uF*uRes.y)/.012);n=normalize(mix(n,normalize(vec3(-v.x*.5,1.,-v.z*.5)),.8*thin));').replace(b.trim(),'a=mix(a,D(100.,140.,50.)*mix(.55,1.18,smoothstep(0.,.9,t)),.5*thin);'+b.trim());}};
// The heavens are those of the bay (39a_city_sky.js): the same moon, the same stars, the same milky way, the same clouds. NIGHTSKY turns them so that the moon stands over the hills of the farm;
// FS_ZSKY lays over them what belongs to this place: the breath of the mist over the ground, the light of the far fireworks and the mountains.
const NIGHTSKY=(()=>{let T=null,P=null;const EYE=[5200,60,-5200],WO=[.05,.01,.24,.88],ROUND=66;   // EYE: out over the sea, where no light of the town reaches the clouds; WO: which part of the weather stands there; ROUND: how far the stars and the milky way have gone round (degrees), so that it climbs out of the mountains right of the moon
 // farm -> bay: round the upright axis, then a little down, so that moon falls on moon
 const turn=()=>T||=(()=>{const a=NIGHT.moon,b=CITY.moon,az=v=>Math.atan2(v[0],-v[2]),el=v=>Math.asin(v[1]);return M.mul(M.ry(-az(b)),M.mul(M.rx(el(b)-el(a)),M.ry(az(a))));})();
 return{turn,wo:WO,round:ROUND,way:1.12,lum:.17,cam(c){const w=M.mul(turn(),[...c.w.slice(0,12),0,0,0,1]);w[12]=EYE[0];w[13]=EYE[1];w[14]=EYE[2];return mkCam(w,EYE,c.F,.12,9000);},
  // f: picture of the leg. The clock of the sky runs on from the bay
  draw(f,cam,pc){const q=CITY.part.sky;if(!q.on){q.on=1;q.init(CITY);}const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const a=this.cam(cam),b=this.cam(pc);[CAMX,CAMO,SWING]=keep;
   const st=M.ry(-rad(this.round)),k=(CUP.b+f-9000)/FPS+CSKY.late/FPS,X={f,cam:a,pcam:b,pass:'main'},U={...camU(a,b,k),uFr:f,uPx:2/(a.F*H),uNoise:NOISE3,uClip:-1e4,uPass:0,uAsp:ASP,uShy:0,uMoon:CITY.moon,...CSKY.disc(a,0),uSk:k,uJ:0,uGa:M.dir(st,CSKY.A),uGu:M.dir(st,CSKY.U),uGn:M.dir(st,CSKY.N),uWayK:this.way,uCalm:NIGHTFALL.g5(9024,9066,f),uSa:[0,0,0,0],uSb:[0,0,0,0],uFc:[0,0,1,0]};
   gl.depthMask(false);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);X.u=U;const wo=CSKY.wo;CSKY.wo=this.wo;const cl=q.clouds(X,U);CSKY.wo=wo;P||=new Prog('znsky',(t=>{const a='uniform vec3 uGa,uGu,uGn;',b='*.88*clr';if(!t.includes(a)||!t.includes(b))throw new Error('38z: no sky of the bay');const e=' o=vec4(c,1.);vec4 a=uVP';if(!t.includes(e))throw new Error('38z: no end of the sky');return t.replace(a,'uniform float uWayK,uCalm;'+a).replace(b,'*.88*uWayK*clr')
    // the last red over the bay goes out while she comes down: over the farm stands the blue of the moon
    .replace(e,' {float x=max(c.r-c.b*.66,0.)*uCalm*(1.-on_);c+=vec3(-x,-x*.10,x*.30);c*=1.-.35*uCalm*(1.-on_)*smoothstep(0.,.12,x);}'+e).replace('vec3 mq=moonAt(uv,d);float far=mq.z;','vec3 mq=moonAt(uv,d);float far=mq.z,on_=smoothstep(2.6,1.2,far);');})(FS_NSKY()));fsq(P,{...U,uCl:cl,uCd:q.rt.main.tex[1],uTear:1,uPx1:2/(a.F*gl.getParameter(gl.VIEWPORT)[3]),uFace:q.face,uWay:q.way});const vp=gl.getParameter(gl.VIEWPORT);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);q.ps.use({...U,uVP:M.mul(a.vp,st),uMoon:M.dir(M.invRigid(st),CITY.moon),uCl:cl,uS:max(.80,.80*vp[3]/1080),uLum:this.lum});q.sm.draw(gl.POINTS);gl.disable(gl.BLEND);gl.depthMask(true);}};})();
const FS_ZSKY=G_NOISE+G_D+G_CAM+G_ZTONE+G_ZFAR+`in vec2 uv;layout(location=0)out vec4 o;layout(location=1)out vec4 vel;const vec3 MO=${zv(NIGHT.moon)};
// the line of a far mountain range: how high it stands at azimuth a (0..1)
float ridge(float a,float f,float s){float h=0.,w=.5;a*=f;for(int i=0;i<6;i++){h+=w*(1.-abs(2.*n2(vec2(a+s*7.7,s*3.1+float(i)*1.7))-1.));a*=2.03;w*=.47;}return h;}
void main(){vec3 d=camRay(uv);float h=d.y;vec3 c=nightAir(d)*1.02;float A=.55*exp(-max(h,0.)*9.);   // near the ground the sky is seen through the air of the valley
 {vec3 g=farGlow(d,420.,40.)*.16;c=c*A+g;}
 // the far mountains, one line behind the other, each paler than the one before it, with mist between them; where the moon stands behind them their edge is lit
 {float az=atan(d.x,-d.z),er=asin(clamp(h,-1.,1.)),w=fwidth(er)*.75+1e-5,am=atan(MO.x,-MO.z),near=exp(-pow((az-am)*2.3,2.));
  for(int i=0;i<3;i++){float fi=float(i),H=(i==0?.058:i==1?.036:.016)+(i==0?.088:i==1?.070:.046)*ridge(az+.3,2.6+1.5*fi,fi),k=smoothstep(H+w,H-w,er);if(k<=0.)continue;float dp=(H-er)/.05,sl=ridge(az+.3+.012,2.6+1.5*fi,fi)-ridge(az+.3-.012,2.6+1.5*fi,fi),gu=n2(vec2(az*(38.+14.*fi)+er*30.,er*22.+fi*9.)),up_=zUp(uEye.y),sp=ridge(az+.3+(H-er)*(.55+.2*fi),11.+3.*fi,fi+3.);
   vec3 m=i==0?D(40.,60.,112.):i==1?D(31.,48.,94.):D(24.,38.,78.);m*=1.+.55*clamp(sl*2.2,-1.,1.)*exp(-dp*.6)+.22*(gu-.5);m+=(vec3(.62,.66,.80)*.040*exp(-dp*14.)+vec3(.9,.8,.62)*.016*exp(-dp*2.2))*near*(i==0?1.:i==1?.7:.45);
   float ms=smoothstep(.25,1.7,dp*(i==0?1.:1.2))*(.55+.35*n2(vec2(az*9.+uT*.004*(1.+fi),er*40.+fi*5.)));m=mix(m,mix(m*(.62+1.05*sp),nightAir(d)*1.15,.16+.05*float(2-i)),up_);k=mix(k,smoothstep(H+w*3.,H-w*3.,er),up_);m=mix(m,nightAir(d)*1.28+vec3(.012,.015,.022)+farGlow(normalize(vec3(d.x,.27,d.z)),30.,8.)*.16,ms*(i==2?.55:.8));c=mix(c,m,k);A=mix(A,1.,k);}}
 {float k=smoothstep(.012,-.02,h);c=mix(c,nightAir(d)*1.05,k);A=mix(A,1.,k);}o=vec4(c,A);vel=vec4(velDir(d)*A,9000.*A,A);}`;
SCENES.Z={
 init(){const T=SCENES.T;if(!T.ready){T.init(QUAL);T.ready=true;}const G=GLADE.src,F=FARM.src,I=SCENES.I;this.pano=T.pano;
  this.sky=new Prog('zsky',FS_ZSKY);this.ground=new Prog('zland',nightly(paren(trail(FS_TLAND()))),VS_TLAND);
  this.p={g:new Prog('zblade',nightly(calmGrass.f(G.FS_G())).replace('oC=vec4(haze(c,vP),1.);','c*=1.+.42*zUp(uEye.y)*smoothstep(24.,60.,length(uEye-vP));oC=vec4(haze(c,vP),1.);'),GUST.vs(calmGrass.v(paren(G.VS_G)))),f:new Prog('zflower',nightly(G.FS_F()),GUST.vs(closed(paren(G.VS_F)))),l:new Prog('zleaf',nightly(crowns(G.FS_L().replace('float out_=','float out_=0.*').replace('c*=mix(1.,vK.w,.7);','c*=mix(1.,vK.w,.7);/* right beside a lamp leaves are a calm deep green, not lime */{vec3 q_=lamps(vP);float k_=smoothstep(.30,1.0,max(q_.r,q_.g));c=mix(c,dot(c,vec3(.3,.55,.15))*vec3(.29,.60,.41),k_*.85);}'))),paren(G.VS_L)),w:new Prog('zwood',nightly(G.FS_W()),G.VS_W),
   // the panes: the lamp burns behind them
   farm:new Prog('zfarm',nightly(F.FS()).replace('oC=vec4(haze(col,vP),1.)','oC=vec4(m==3?(col*vec3(1.25,.95,.62)+vec3(1.,.55,.20)*.10)*1.5:haze(col,vP),1.)'),F.VS),smoke:new Prog('zsmoke',nightly(F.FS_S).replace('vec3 c=D(222.,230.,240.);','vec3 c=D(214.,212.,208.)*.46;'),F.VS_S)};
  this.gr=new Prog('zgr',nightlyFar(FS_IGR),VS_IGR);this.tr=new Prog('ztr',nightlyFar(FS_ITR),VS_ITR);this.br=new Prog('zbr',nightlyFar(FS_IBR),VS_IBR);
  // the shadow map in the light of the moon: 72 m, so that it holds the whole way she comes
  {const z=NIGHT.lit,x=V.norm(V.cross([0,1,0],z)),y=V.cross(z,x),c=[0,1.5,3],R=36,D_=70,r=[x[0]/R,y[0]/R,-z[0]/D_,0,x[1]/R,y[1]/R,-z[1]/D_,0,x[2]/R,y[2]/R,-z[2]/D_,0,0,0,0,1];r[12]=-V.dot(x,c)/R;r[13]=-V.dot(y,c)/R;r[14]=V.dot(z,c)/D_;this.M=r;}
  // the path by night: its sheets in the light of the moon, stones and litter, the water of the puddles
  {const s=PATHMAP.init(),q=PATHMAP.src;this.path={...s.lit(NIGHT.lit),p:{...s.p,s:new Prog('zstone',nightly(q.FS_ST()),q.VS_ST()),l:new Prog('zlitter',nightly(q.FS_LI()),q.VS_LI()),w:new Prog('zwater',nightWater(q.FS_WA()),q.VS_WA)}};}
  this.approach();NIGHTFAR.init(nightly,nightlyFar);this.dyn=FARM.buffer([3,3,3,1,3]);this.sm=FARM.buffer([3,2,3]);
  {const q=(x,y,z)=>FARM.cot(x,y,z);this.lamp=[[...q(-1.95,1.0,.85),2.1],[...q(-1.95,1.0,-.85),2.1],[...V.add(NIGHTAIR.door(),V.mul(V.sub(q(-2,0,0),q(-1,0,0)),.35)),4.3],[...V.add(NIGHTAIR.post(),[.16,.02,.10]),2.3],[0,-99,0,1],[0,-99,0,1]].flat();this.lampC=[[1.9,.98,.36],[1.9,.98,.36],[4.2,2.15,.74],[2.0,1.04,.37],[0,0,0],[0,0,0]].flat();}},
 // the way she comes, behind the eye of the opening: more of the fence, trees, grass and flowers
 approach(){const R=rng(9900),px=NIGHTFALL.pathX;
  this.more=FARM.withPrev(...(a=>[a,a])(FARM.make(b=>b.fences(7500,[[1.75,42,6.15],[-1.9,42,2.35]]))));
  this.fence=FARM.buffer([3,3,3,1,3]).set(this.more);
  this.lights=FARM.buffer([3,3,3,1,3]).set(FARM.withPrev(...(a=>[a,a])(FARM.make(b=>NIGHTAIR.lanterns(b)))));
  {const G=GLADE.grow(rng(9911));for(const[x,z,h,w]of[[-8.2,8.5,8.2,2.9],[9.6,10.5,7.8,2.8],[-10.8,15.5,8.8,3.1],[11.4,19,8.6,3.0],[-9.4,23.5,8.2,2.9],[10.2,28.5,8.4,3.0],[-12.2,31.5,9.,3.2]])GLADE.oak(G,x,z,h,w,.8);
   for(const[x,z,h,w]of[[-4.8,5.4,1.1,1.0],[5.2,7.8,1.0,.95],[-5.0,12.6,1.2,1.1],[5.4,15.4,1.1,1.0],[-4.7,19.8,1.0,.95],[5.0,24.2,1.2,1.1]])GLADE.bush(G,x,z,h,w,.8);
   // undergrowth along the foot of the far wood: the meadow does not end in one level line
   {const q=rng(9921);for(let a=-2.05;a<2.05;a+=.034){const n=noise3(a*9,2.7,5.1),r=53+7*noise3(a*4,8.1,1.3)+(q()-.5)*5,x=.3+sin(a)*r,z=2.4-cos(a)*r,t=q(),h=mix(.45,2.5,Math.pow(clamp(n*1.5-.25,0,1),1.4))*mix(.7,1.25,q());if(Math.abs(x-px(z))<3.4||t>.9)continue;GLADE.bush(G,x,z,h,h*mix(.9,1.6,q()),.13);}}
   this.leaves=new Mesh([-1,-1,1,-1,-1,1,1,1],[2],[0,1,2,2,1,3],G.L,[4,4,4,1]);this.Lv=G.L;this.wood=new Mesh(G.W_,[3,3,2],G.wi);}
  // the meadow of the opening ends in a fan behind the place where she sets out (fan(): how far outside of it, in radians): here it goes on, as thick as there, with the same drifts of flowers
  {const I=[],fan=(x,z)=>Math.abs(Math.atan2(x-.3,2.4-z))-1.34,put=(x,z,d)=>{if(fan(x,z)<0)return;const pd=Math.abs(x-px(z)),edge=PATHMAP.edge(x,z),mid=pd<.22&&noise3(x*3.1,8.,z*2.1)>mix(.60,.40,sstep(2,8,z));if(edge<0&&!mid)return;if(edge<.10&&!mid&&R()>.62)return;
     const cl=noise3(x*.55,3.3,z*.55)*.65+noise3(x*2.1,5.1,z*2.1)*.35,verge=mid?.22:sstep(-.10,.62,edge),fn=Math.min(Math.abs(pd-1.75),Math.abs(pd-1.9)),un=1+.75*Math.exp(-((fn/.16)**2)),u=R();let h=(.045+.20*Math.pow(cl,1.3)+.13*u*u)*mix(.36,1,verge)*un;h=max(h,.035+.045*u);const pat=noise3(x*.16+4,2.2,z*.16),kd=R(),kind=kd<.055?1:kd<.13?2:(kd<.142&&verge>.6)?3:0;if(kind===3)h=.30+.30*R();
     I.push(x,TAKEOFF.ground(x,z)+PATHMAP.y(x,z)-.004,z,h,R()*TAU,R(),clamp((pat-.25)*1.25+(R()-.5)*.42,0,1),kind,mix(.0022,.0034,R())*Math.sqrt(2300/d),R());};
   const dens=(x,z)=>{const r=Math.hypot(x-.3,z-2.4),e=sstep(18.5,8,Math.abs(x-px(z)))*sstep(44,24,z);return(.04+.96*e)*(r<5?1500:r<12?mix(1500,430,(r-5)/7):r<24?mix(430,150,(r-12)/12):mix(150,60,min(1,(r-24)/16)));};
   for(let z=-6;z<44;z+=1)for(let x=-18;x<18;x+=1){if(fan(x,z)<0&&fan(x+1,z)<0&&fan(x,z+1)<0&&fan(x+1,z+1)<0)continue;const X=x+px(z),d=dens(X+.5,z+.5)*(Math.abs(x+.5)>9?.62:1);for(let i=0,n=Math.round(d);i<n;i++)put(X+R(),z+R(),d);}
   // further out on both sides, where the fan of the opening would show as a straight edge: the blades grow fewer over a wide strip, not at a line
   {const q=rng(9931),D=r=>.6*(r<20?mix(430,230,clamp((r-12)/8,0,1)):mix(230,34,min(1,(r-20)/34)));for(let r=15;r<54;r+=1.2)for(const s of[-1,1]){const A=.95,n=Math.round(D(r)*A*.5*((r+1.2)**2-r*r));for(let i=0;i<n;i++){const b=q()*A,rr=r+q()*1.2,a=s*(1.34+b),x=.3+sin(a)*rr,z=2.4-cos(a)*rr;if(q()>sstep(A,.25,b))continue;if(z>-6&&q()<sstep(18.5,8,Math.abs(x-px(z))))continue;put(x,z,D(r));}}}
   {const L=GLADE.KINDS.map(()=>[]);for(let i=0;i<9000;i++){const z=-5+34*Math.pow(R(),1.25),x=px(z)+(R()*2-1)*17,k=[0,0,1,2,3,3,4,4][floor(R()*8)],n=noise3(x*.42+k*17,k*3.1,z*.42);if(fan(x,z)<-.04||n<[.58,.64,.62,.55,.52][k]||PATHMAP.edge(x,z)<.05)continue;const r=Math.hypot(x,z-2.4);L[k].push(x,TAKEOFF.ground(x,z)+PATHMAP.y(x,z)-.01,z,mix(.78,1.25,R())*(r>9?1.15:1),R()*TAU,R(),R(),R());}
    {const q=rng(9941);for(let i=0;i<5200;i++){const r=15+30*q(),b=.8*q(),a=(q()<.5?-1:1)*(1.34+b),x=.3+sin(a)*r,z=2.4-cos(a)*r,k=[0,0,1,2,3,3,4,4][floor(q()*8)],n=noise3(x*.42+k*17,k*3.1,z*.42);if(n<[.58,.64,.62,.55,.52][k]||q()>sstep(.8,.2,b)||PATHMAP.edge(x,z)<.05)continue;L[k].push(x,TAKEOFF.ground(x,z)+PATHMAP.y(x,z)-.01,z,mix(.9,1.4,q()),q()*TAU,q(),q(),q());}}
    this.fl=GLADE.KINDS.map((K,k)=>{if(!L[k].length)return{n:0};const[v,H]=K();return{m:GLADE.plots(v,[3,3,4],null,L[k],[4,4]),H,n:L[k].length/8};});}
   const v=[],ii=[],N=4;for(let i=0;i<=N;i++)v.push(-1,i/N,1,i/N);for(let i=0;i<N;i++){const b=i*2;ii.push(b,b+1,b+2,b+2,b+1,b+3);}this.grass=GLADE.plots(v,[2],ii,I,[4,4,2]);this.nGrass=I.length/10;}},
 camAt:f=>NIGHTFALL.cam(f),
 // fn with the path of the night in place of that of the day
 onPath(fn){const s=PATHMAP.init(),k={near:s.near,far:s.far,p:s.p};Object.assign(s,this.path);try{fn();}finally{Object.assign(s,k);}},
 targets(){const r=this.rt;if(!r)this.rt=new RT(W,H,2,{depth:true,ms:4});else if(r.w!==W||r.h!==H)r.alloc(W,H);},
 light(){return{uSun:NIGHT.lit,uSunC:[1.05,1.20,1.55],uSky:D(70,96,158),uHor:D(64,86,138),uGnd:D(40,54,76)};},
 item(f,cam,pc,t){const N=NIGHTFALL,g=N.act(N.calm(f)),g0=N.act(N.calm(f-.5)),it=riderItem(715,cam,pc,t);
  it.takeoff=1;it.land=g;it.land0=g0;it.P=N.pose(g);it.P0=N.pose(g0);it.m=N.body(g);it.pm=N.body(g0);it.t=t;it.f=640+(f-9000)*.30;it.f0=it.f-.15;it.free=N.g5(9150,9200,g);it.clothx=N.cloth(g,it);
  // no wind of the ride any more: the straws come to rest
  {const b=it.broom||BROOM0,q=b.bq.slice();q[2]=(q[2]??1)*mix(1,.02,N.g5(9170,9250,g));it.broom={...b,bq:q};}
  // the bright sky and the last sparks behind the eye light her back softly; the moon ahead draws a line round her
  // as she turns to us the bright evening sky behind the eye falls on her face from the front, low enough to reach under her fringe
  const v=N.g5(9236,9296,f);
  it.look={...it.look,gaze:[0,-.02],amb:[.95,1.0,1.15],face:V.mix([1.2,1.05,1.0],[1.80,1.52,1.42],v),hair:[.62,.52,.58],bow:[.62,.16,.18],dress:[1.32,2.06,1.21],pack:[1.05,1.0,1.05],straw:[1.35,1.15,1.05],hairSun:.35,key:[...V.mix([-.45,.70,.55],[-.30,.34,.88],v),mix(1.8,1.75,v),V.mix([.78,.90,1.22],[1.02,.94,1.0],v)],rim:[...V.norm([.25,.88,-.38]),3.2,[.93,.95,1.04]],shw:mix(.11,.40,v),fill:[-.80,.10,-.45,.9*sstep(9120,9230,g),[1.,.56,.24]]};return typeof WAVE==='undefined'?it:WAVE.on(it,f);},
 // the lamps of the farm, and the two lights that wind round her as she comes down
 lamps(f){const h=NIGHTAIR.heads(NIGHTFALL.act(f)),a=this.lamp.slice(),c=this.lampC.slice();
  // from high up the house is the one warm point: the lamp at the door reaches over yard, walls and the crowns beside it, and draws in as she comes down
  {const w=1-sstep(9040,9086,f);a[11]+=8.5*w;for(let k=6;k<9;k++)c[k]*=1+.9*w;}
  if(!h)NIGHTFAR.lamps(f,a,c);
  if(h)h.p.forEach((p,i)=>{a.splice(16+4*i,4,...p,1.15);c.splice(12+3*i,3,...V.mul([1.,.60,.22],1.25*h.k));});return{uLamp:a,uLampC:c};},
 // the rods for own(): shoes, shins, the brush of the broom, the cat; they only count once she is near the ground
 rods(f,it){const a=new Float32Array(4*RODS),b=new Float32Array(4*RODS);let n=0;const N=NIGHTFALL,g=N.act(N.calm(f)),put=(p,q,r,w)=>{a.set([...p,r],4*n);b.set([...q,w],4*n);n++;},w=N.g5(9130,9195,g);if(w<=0){a[0]=9e3;return{uCa:a,uCb:b};}
  const O=RIG.pose(it.P);for(const s of'RL'){const m=M.mul(it.m,O[BONE['sh'+s]]),{p,yaw,t}=WAVE.step(s,f,g),d=[sin(yaw),-cos(yaw)],at=(h,v)=>{const x=h*cos(t)-v*sin(t);return[p[0]+d[0]*x,p[1]-v*cos(t)-h*sin(t),p[2]+d[1]*x];};put(at(.158,.046),at(.086,.040),.023,w);put(at(.016,.050),at(.010,.106),.020,w);put(M.pt(m,RIGDATA['an'+s]),M.pt(m,RIGDATA['kn'+s]),.032,w);}
  {const h=it.P.broomM?M.mul(it.m,it.P.broomM):N.her(g);put(M.pt(h,[0,0,.835]),M.pt(h,[0,0,.66]),.052,w);}
  const k=N.g5(N.LEAP+4,N.CATLAND-2,g);if(k>0){const c=NIGHTCAT.world(g),up=(v,y)=>[v[0],v[1]+y,v[2]];put(c.H,c.S,.050,k);put(c.h.o,V.mad(c.h.o,c.h.Z,-.03),.040,k);c.paws.forEach((q,i)=>put(up(q,.010),i<2?c.S:c.hocks[i-2],.011,k));put(up(c.tail[1],.004),up(c.tail[2],.004),.011,k);}
  return{uCa:a,uCb:b};},
 frame(f,t){this.targets();const P=POST,N=NIGHTFALL,cam=N.cam(f),pc=N.cam(f-.45),L=HOLEX.land(f,this.light()),S=GLADE.init(),
   U={...camU(cam,pc,t),...L,uFr:f,uHer:[0,99,900],uMagic:0,uCloudY:0,uDoor:[0,0],uRing:NIGHTDUST.wind(f,NIGHTAIR.rings(N.act(f))),uRl:NIGHTAIR.ring(N.act(f)),uRc:NIGHTAIR.MID,...NIGHTAIR.far(N.act(f)),...this.lamps(f),uGS:S.sm.tx,uGM:this.M};
  // the farm lies still: its things as the opening has them before the wind comes
  const still=7500+(f-9000)*.12+26*N.g5(NIGHTDUST.HIT+4,NIGHTDUST.HIT+95,f),cc=CROSS.toTrain(cam,7500),pp=CROSS.toTrain(pc,7500),B={...ALP.base(7500,7500,cc,pp),uT:t,uClr:(t=>t*t*(3-2*t))(clamp((Math.log(max(cam.pos[1],.01))-.875)/3.375,0,1)),uHz:D(48,70,124),uMs:D(132,150,196),uMv:D(62,86,138),uSunD:ALP.toLand?V.norm(M.dir(ALP.plan().inv,NIGHT.lit)):NIGHT.lit,uSunC:[.9,.85,.8]};
  FARM.buildNight(still,NIGHTDUST.blow(f));const keep=S.M;S.M=this.M;GLADE.shadow(still,U,p=>{FARM.shade();this.fence.draw();this.lights.draw();});
  // the trees of the approach throw shade as well
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);{const u={...U,uVP:this.M,uTu:S.tu,uSunEye:1};S.p.ld.use(u);const d=U.uSun.map(v=>v.toFixed(2)).join();((this.sunL||={})[d]||=GLADE.sunward(this.Lv,U.uSun)).draw();S.p.wd.use(u);this.wood.draw();}gl.disable(gl.POLYGON_OFFSET_FILL);S.M=keep;
  // she, the broom and the cat throw theirs into the same map
  const it=this.item(f,cam,pc,t);if(JX)journeyRider(it);if(!(JX&&JX.peek)){riderUpdate(it);const m=S.sm;gl.bindFramebuffer(gl.FRAMEBUFFER,m.fb);gl.viewport(0,0,m.s,m.s);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);it.sunEye=V.mad([0,.2,.2],M.dir(M.invRigid(it.m),NIGHT.lit),9);riderDepth(it,M.mul(this.M,it.m));gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(null);}
  this.rt.bind([0,0,0,1]);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
  NIGHTSKY.draw(f,cam,pc);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);fsq(this.sky,U);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
  const I=SCENES.I,kI=[I.gr,I.tr,I.br];I.gr=this.gr;I.tr=this.tr;I.br=this.br;try{ALP.world.land(B,NIGHTFAR.forest());gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);I.tr.use({...B,uWm:IMT.wm,uAt:I.atlas,uTc:TCOL});NIGHTLAND.trees();gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true);}finally{[I.gr,I.tr,I.br]=kI;}
  this.onPath(()=>{this.ground.use({...U,uLand:NIGHTLAND.map(),uLand2:NIGHTLAND.rows(),uLbox:NIGHTLAND.BOX,uHz:B.uHz,...this.rods(f,it)});ALP.P.net.draw();PATHMAP.draw(f,{...U,uTu:S.tu,uTc:TCOL,uSunEye:0,uFr:7500});});
  NIGHTFAR.draw(f,cam,pc,{...U,uTu:S.tu,uTc:TCOL,uSunEye:0},B,this.p);
  // glade and approach
  {const u={...U,uTu:S.tu,uTc:TCOL,uSunEye:0},p=this.p;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);p.w.use(u);S.wood.draw();this.wood.draw();gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);p.l.use(u);S.leaves.draw();this.leaves.draw();gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true);
   // high over the farm neither blades nor flowers are to be seen: how far the eye is from the strip in which they grow
   const e=cam.pos,away=Math.hypot(max(0,Math.abs(e[0])-26),e[1],max(0,e[2]-46,-60-e[2]));/* they grow out of the turf as she comes down, the nearest first */if(away<66){p.g.use({...u,uFade:58+150*sstep(60,16,away),uRise:away<30?1:Math.exp(-5.5*sstep(30,66,away))*sstep(66,62,away)});S.grass.draw(U);this.grass.draw(U);}if(away<76){p.f.use(u);for(const q of[...S.fl,...this.fl])if(q.n){p.f.set('uTop',q.H);q.m.draw(U);}}
   p.farm.use({...u,uSway:0});FARM.dyn.draw();this.fence.draw();this.lights.draw();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);p.smoke.use(U);this.sm.set(FARM.smoke(still,1)).draw();gl.depthMask(true);gl.disable(gl.BLEND);}
  gl.bindVertexArray(null);this.rt.resolve();
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.rt.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.env.fb);for(const i of[0,1]){gl.readBuffer(gl.COLOR_ATTACHMENT0+i);gl.drawBuffers(P.env.at.map((a,j)=>j===i?a:gl.NONE));gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);}gl.drawBuffers(P.env.at);
  const RL={...L,uPano:this.pano.tex,uPanoR:this.pano.range,uL2:V.norm(M.dir(cam.w,[.45,.35,.82])),uL2C:V.mix([.16,.19,.28],[.50,.43,.38],N.g5(9232,9290,f)),/* turned to the eye, her face takes the light of the lit meadow and of the moon softly from the front side */uEnvI:.10,...NIGHTAIR.pts(N.act(f))};
  RL.uSM=renderShadow([it],M.pt(it.m,[0,.10,.20]),1.55,RL);P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);HOLEX.now=f;drawObjects([it],cam,pc,HOLEX.her(f,RL),t);HOLEX.now=0;AIR=null;
  // single points of her layer that flash up a hundred times too bright (a hard glint smaller than a pixel) would light the whole broom through the glow: nothing by night shines brighter than this
  {const g=P.fg;g.bind();gl.drawBuffers(g.at.map((q,i)=>i?gl.NONE:q));gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendEquation(gl.MIN);fsq(this.cap||=new Prog('zcap','out vec4 o;void main(){o=vec4(1.6,1.6,1.6,1.);}'),{});gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.drawBuffers(g.at);}
  {const h=N.pel(N.act(N.calm(f)));this.onPath(()=>PATHMAP.water(f,cam,pc,{...U,uHer:[h[0],h[1]-.3,h[2]]}));}
  HOLEX.draw(f,cam,P.env);   // the second singularity: between the world and her
  return{rt:composite(P.env,P.fg,{k:.8,seed:floor(f),n:32,...NIGHTAIR.opts(N.act(f),cam,pc,U,it,f)}),grade:{exp:1.10,bloom:.09,th:.95,vig:.22,con:.05,sat:1.05}};}};
