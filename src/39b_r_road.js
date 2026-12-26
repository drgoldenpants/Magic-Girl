// ---------- the city: the ground of the streets after a shower: asphalt with grain, cracks, patches, covers and paint; setts in the walking street;
// slabs and kerb stones on the pavements; puddles that mirror the lit fronts, drawn out towards the eye. Everything stands still on the ground;
// what is finer than the pixels goes over to its mean. ----------
const CROAD=(()=>{
// where the water stands (also used by the light that lies on the ground, so that lamps shine in the same puddles)
const WET=`float wetAt(vec2 p){return smoothstep(.54,.66,n2(p*.23+3.1)*.68+n2(p*.83)*.32);}
// the thin film of water on the setts of the walking street
float filmAt(vec2 p){return smoothstep(.33,.60,n2(p*.17+11.)*.6+n2(p*.61+3.)*.4)*.80;}`;
const FS=WET+`in vec3 vP;in vec4 vR,vA,vB;uniform float uWalk;uniform vec2 uEX;
float band(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);}
// share of the stripes [0,d) of period p under a pixel w wide: their mean where they are finer than pixels
float stripes(float x,float p,float d,float w){float q=x/p,k=d/p,v=(floor(q+w/p)*k+min(fract(q+w/p),k)-floor(q-w/p)*k-min(fract(q-w/p),k))*p/(2.*w);return mix(v,k,clamp(w*2.5/p,0.,1.));}
// noise that goes to its mean where a cell is smaller than about two pixels
float nz(vec2 p,float fw){return mix(n2(p),.5,smoothstep(.3,.8,fw));}
// 1 on a line of half width d round zero of v, fading where thinner than a pixel
float line_(float v,float d,float w){return clamp((d+w-abs(v))/(2.*w),0.,1.)*clamp(d/w*1.5,0.,1.);}
// what the wet ground shows along the reflected ray: the sky, or the fronts of the houses at the sides of the street. Their foot shines with the light that really falls
// there (the light map right in front of the wall), so nothing is mirrored where a side street opens; every edge is as soft as the ground is rough and as a pixel is wide
vec3 fronts(vec3 r,float lat,float side,float s,float rl,float rs,float fs,float rough,vec2 p){
 vec3 sky=skyR(vec3(r.x,max(r.y,.02),r.z));float ar=abs(rl);
 if(ar<.012)return sky;float t=(sign(rl)*side-lat)/rl;if(t<0.||t>240.)return sky;float y=t*r.y,u=s+t*rs+(rl>0.?0.:37.);
 float sy=rough*(t+3.)*.13+.05,su=max(fs,rough*(t+3.)*.05)+.03,q=u/17.,i=floor(q),f=q-i,o_=f>.5?1.:-1.;
 float h0=h12(ivec2(int(i)+4096,rl>0.?1:0)),h1=h12(ivec2(int(i+o_)+4096,rl>0.?1:0)),top=13.+19.*mix(h0,h1,.5*(1.-smoothstep(0.,su/17.*1.6+.01,min(f,1.-f))));
 float up=smoothstep(3.1-sy,3.5+sy,y),open_=max(smoothstep(top-sy*2.-.4,top+sy*2.+.4,y),max(1.-smoothstep(.012,.05,ar),smoothstep(120.,240.,t)));
 vec3 E=lampsAt(p+r.xz*max(t-.45/ar,0.));
 vec2 g=vec2(u/2.7,(y-3.6)/3.25),w=vec2(su/2.7,sy/3.25)+.03,c=floor(g),e=fract(g);float blur=clamp(max(w.x,w.y)*1.5,0.,1.),h=h12(ivec2(c)+ivec2(911,rl>0.?0:57));
 float pane=smoothstep(.18-w.x,.18+w.x,e.x)*smoothstep(.82+w.x,.82-w.x,e.x)*smoothstep(.2-w.y,.2+w.y,e.y)*smoothstep(.85+w.y,.85-w.y,e.y);
 vec3 wall=vec3(.050,.040,.042)+E*.20*exp(-max(y-3.,0.)*.10),lit=mix(vec3(1.,.60,.27),vec3(.75,.85,1.),step(.86,fract(h*7.)))*(.35+.8*fract(h*13.))*step(h,.42);
 vec3 upper=mix(mix(wall,wall*.35+lit,pane),wall*.8+vec3(.085,.052,.026),blur),shop=wall*.6+E*.85*smoothstep(.1-sy*.4,.7+sy*.6,y);
 // the shops: each four metres wide with a light of its own, dark piers between them, over them now and then the cloth of an awning, coloured signs above
 {float a=u/4.,ca=floor(a),fa=fract(a),wa=su/4.+.02,hs=h12(ivec2(int(ca)+377,rl>0.?3:4)),gsa=smoothstep(.10-wa,.10+wa,fa)*smoothstep(.90+wa,.90-wa,fa),lo=smoothstep(.35-sy*.4,.55+sy*.4,y)*smoothstep(2.95+sy*.5,2.75-sy*.5,y),k_=clamp(wa*2.,0.,1.);
  vec3 tone=hs<.28?vec3(.62,.80,1.):hs<.62?vec3(1.,.70,.36):hs<.82?vec3(1.,.55,.30):vec3(1.,.80,.60);float e_=dot(E,vec3(.4));shop=mix(shop,shop*.45+tone*(e_*1.9+.10)*(.6+.8*fract(hs*17.)),mix(gsa,.8,k_)*lo);
  vec3 cl=hs<.3?vec3(.50,.07,.06):hs<.55?vec3(.06,.14,.36):hs<.75?vec3(.05,.24,.14):vec3(.52,.44,.32);shop=mix(shop,cl*(e_*1.1+.06),step(.4,fract(hs*7.))*smoothstep(2.6-sy*.5,2.85+sy*.3,y)*smoothstep(3.5+sy*.4,3.2-sy*.4,y)*mix(gsa,.8,k_)*.8);}
 return mix(mix(shop,upper,up),sky,open_);}
void main(){if(length(vP.xz-uEX)<1.2)discard;vec4 m=cmap(vP.xz);float lat=vR.x,s=vR.y,hw=vR.z,al=abs(lat),fx=fwidth(lat)+1e-3,fs=fwidth(s)+1e-3,fw=max(fx,fs),far=clamp(length(vec2(fx,fs))*.8,0.,1.);
 vec3 v=normalize(uEye-vP);float big=n2(vP.xz*.11),vy=max(v.y,0.),fres=.025+.975*pow(1.-vy,5.);vec2 p=vP.xz;
 // the manhole street is for walking
 float walkst=step(6.2,hw)*step(hw,6.6);
 // the lamps stand every 24 metres, one side and the other in turn
 float k=floor(s/24.),side=mod(k,2.)<1.?1.:-1.,ds=s-k*24.-12.,dl=lat-side*(hw-.9),boul=step(6.5,hw)*step(hw,7.5);
 float pool=exp(-(ds*ds+mix(dl*dl,(al-hw+1.)*(al-hw+1.),boul))/34.)+.35*exp(-ds*ds/70.);pool=mix(pool,.34,clamp(fs/9.,0.,1.));
 vec3 base,nn=vec3(0,1,0);float wet=wetAt(p),damp=.22,rough=.10,metal=0.;
 if(uWalk<.5&&walkst<.5){
  // asphalt: the stones in it, then what a street collects over the years
  float a=nz(p*46.,fw*46.),b=nz(p*17.+5.,fw*17.),c=nz(p*4.3,fw*4.3);
  base=D(47.,49.,56.)*(.70+.34*c+.26*n2(p*.63));base*=1.+.55*(a-.5)+.35*(b-.5);
  base+=D(150.,146.,138.)*.20*smoothstep(.70,.82,b)*smoothstep(.55,.75,a);
  // the wheels polish two tracks in each lane
  float lane_=fract((lat+hw*.5)/max(hw*.5,1.8)),track=(1.-smoothstep(.08,.22,abs(abs(lane_-.5)-.22)))*(1.-clamp(fx/.8,0.,1.));
  base*=1.-.16*track;
  // repairs: newer black asphalt in rectangles with a sealed edge
  {vec2 q=vec2(s/6.5,(lat+hw)/2.3),cell=floor(q),f=fract(q);float h=h12(ivec2(cell)+ivec2(31,int(hw*7.+.5)));
   if(h<.13){vec2 e=min(f-vec2(.08+h,.07),vec2(.93-h*2.,.94)-f)*vec2(6.5,2.3);float d=min(e.x,e.y),in_=smoothstep(-fw,fw,d);base=mix(base,D(31.,32.,37.)*(.8+.4*a),in_*.85);base*=1.-.45*line_(d,.022,fw);}}
  // cracks, wandering, only here and there
  {float g=n2(p*.55)*.62+n2(p*1.6+7.)*.26+n2(p*5.1)*.12,gate=smoothstep(.52,.68,n2(p*.14+9.)),w_=fwidth(g)+1e-4;base*=1.-.55*line_(g-.5,.0075,w_)*gate;
   float g2=n2(p*1.35+31.)*.7+n2(p*3.9)*.3;base*=1.-.4*line_(g2-.52,.009,fwidth(g2)+1e-4)*smoothstep(.62,.76,n2(p*.31+4.));}
  // covers in the road and gratings at the kerb
  {float n=floor(s/17.),h=h12(ivec2(int(n),int(hw*13.+.5)+3));vec2 q=vec2(s-(n+.3+.4*h)*17.,lat-(h-.5)*hw*1.2);float r=length(q),in_=1.-smoothstep(.40-fw,.40+fw,r);
   if(in_>0.){float ring=stripes(r,.085,.04,fw),rib=stripes(q.x+q.y,.075,.035,fw*1.4)*stripes(q.x-q.y,.075,.035,fw*1.4);vec3 iron=D(66.,60.,56.)*(.75+.5*b)*(.8+.45*(r<.28?rib*2.:ring));iron*=1.-.6*line_(r-.33,.014,fw);base=mix(base,iron,in_);metal=in_;}
   float gs=s-floor(s/24.)*24.-5.,gx_=al-(hw-.30);float gr=(1.-smoothstep(.42-fs,.42+fs,abs(gs)))*(1.-smoothstep(.20-fx,.20+fx,abs(gx_)));
   if(gr>0.){base=mix(base,mix(D(86.,82.,76.),D(6.,6.,8.),stripes(gs+.42,.105,.06,fs))*(.8+.4*b),gr);metal=max(metal,gr*.7);}}
  // paint, worn
  float open_=smoothstep(.5,1.5,vR.w),edge=band(al,hw-.5,hw-.34,fx),lane=boul*band(al,3.85,4.0,fx)*stripes(s,7.,3.,fs);
  float centre=hw>5.2?band(al,.12,.27,fx):band(al,-.08,.08,fx)*stripes(s,7.,3.5,fs);
  float zebra=band(vR.w,1.6,5.6,fwidth(vR.w)+1e-3)*stripes(lat,1.1,.6,fx)*step(al,hw-.5);
  float stop_=band(vR.w,6.1,6.5,fwidth(vR.w)+1e-3)*step(al,hw-.5)*step(.12,al);
  float paint=max(max(centre,edge),lane)*open_*smoothstep(6.8,7.8,vR.w)+edge*open_*.4;paint=max(max(paint,zebra),stop_*.9);
  float wear=smoothstep(.20,.62,n2(p*2.9)*.55+n2(p*11.)*.45);wear=mix(wear,.72,smoothstep(.05,.3,fw));
  paint=clamp(paint,0.,1.)*(.45+.55*wear)*(1.-.35*track);base=mix(base,D(208.,203.,188.)*(.85+.3*a),paint);
  // gutter: dark and full of water
  float gut=smoothstep(hw-.75,hw-.15,al);wet=max(wet,gut*smoothstep(.34,.55,n2(p*.6+2.)));base*=1.-.22*gut;
  wet=max(wet,track*smoothstep(.45,.62,n2(p*.3+8.))*.7);
  // the grain tilts the water film
  vec3 g1=n2d(p*13.),g2_=n2d(p*31.);float kk=(1.-wet)*(1.-smoothstep(.02,.09,fw));nn=normalize(vec3((g1.y*.05+g2_.y*.025)*kk,1.,(g1.z*.05+g2_.z*.025)*kk));}
 if(uWalk<.5&&walkst>.5){
  // setts laid in fans: each stone its own tone, a rounded top and a joint round it
  vec2 q=vec2(mod(lat,2.4)-1.2,mod(s,1.2));float rr=length(q),ri=floor(rr/.15),an=atan(q.x,q.y+1e-4),na=max(3.,floor((ri+.5)*.15*3.14159/.16)),ai=floor((an/3.14159+.5)*na),
   fr=fract(rr/.15),fa=fract((an/3.14159+.5)*na),fine=1.-smoothstep(.025,.07,fw);
  float h=h12(ivec2(int(ri)*97+int(ai)+int(floor((lat+40.)/2.4))*1013,int(floor(s/1.2))));
  float ex=(fr-.5)*.15,ea=(fa-.5)*rr*3.14159/na,joint=max(smoothstep(.058,.07,abs(ex)),smoothstep(.062,.075,abs(ea)));
  base=D(92.,88.,90.)*(1.+fine*(h-.5)*.55);base=mix(base,base*vec3(1.12,.98,.9),step(.72,h)*fine);base=mix(base,base*vec3(.9,.98,1.1),step(h,.2)*fine);
  base*=mix(.9,(1.-.5*joint)*(.86+.28*nz(p*38.,fw*38.)),fine);base*=.84+.32*n2(p*.8);
  vec2 rad=rr>1e-3?q/rr:vec2(0.),tg=vec2(rad.y,-rad.x);vec2 tilt=(rad*ex+tg*ea)*3.6*fine*(1.-wet);
  float zs=mod(s,18.)-9.,srr=length(vec2(lat,zs)),san=atan(zs,lat),star=1.-smoothstep(-.03-fw,.03+fw,srr-(1.3+.8*pow(abs(cos(san*4.)),6.)));
  base=mix(base,D(178.,158.,128.)*(.8+.3*n2(p*3.)+.25*(h-.5)*fine)*(1.-.35*joint*fine),star*.85);
  float chan=max(band(al,3.1,3.45,fx),band(al,hw-.45,hw,fx));base=mix(base,D(150.,136.,122.)*(.8+.4*n2(p*5.))*(1.-.4*line_(mod(s,.9)-.45,.012,fs)),chan);
  wet=max(wet,filmAt(p));wet=max(wet,joint*fine*.35);wet=max(wet,band(al,hw-.75,hw-.4,fx)*.7);damp=.32;nn=normalize(vec3(tilt.x,1.,tilt.y));}
 if(uWalk>.5){
  // slabs with their joints, kerb stones a metre long
  float kerb=band(al,hw,hw+.3,fx);vec2 t=vec2((al-hw-.3)/.62,s/.9);t.y+=.5*mod(floor(t.x),2.);vec2 w=fwidth(vec2(lat/.62,s/.9))+1e-3;
  float h=h12(ivec2(floor(t))+ivec2(5,lat>0.?0:777)),fine=1.-clamp(max(w.x,w.y)*1.6,0.,1.),joint=max(stripes(al-hw-.3,.62,.018,fx),stripes(s+.45*mod(floor(t.x),2.),.9,.018,fs));
  base=D(108.,100.,96.)*(1.+.34*(h-.5)*fine)*(.84+.32*nz(p*29.,fw*29.))*(.88+.24*n2(p*1.3));base*=1.-.5*joint;
  {float g=n2(p*1.1+17.)*.7+n2(p*3.3)*.3;base*=1.-.45*line_(g-.5,.009,fwidth(g)+1e-4)*step(.84,h);}
  base*=1.-.3*smoothstep(.62,.72,nz(p*7.,fw*7.))*smoothstep(.6,.8,n2(p*.5));   // old stains
  vec3 ks=D(182.,176.,166.)*(.82+.36*nz(p*23.,fw*23.))*(1.-.55*stripes(s,1.,.025,fs))*(1.+.2*(h12(ivec2(int(floor(s)),9))-.5)*(1.-clamp(fs*1.6,0.,1.)));
  ks*=.75+.25*smoothstep(hw,hw+.09,al);base=mix(base,ks,kerb);wet=max(wet*.75,joint*.3*fine);damp=.16;}
 vec3 lamp=lampsAt(p);pool=1.;
 vec3 c=base*(1.-.42*wet)*(clight(nn,m.w*.15,0.)+lamp*1.05);
 // the gradient of the street's own measures over the ground, to turn the reflected ray into them
 vec2 dpx=dFdx(p),dpy=dFdy(p);float det=dpx.x*dpy.y-dpx.y*dpy.x;vec2 gla=vec2(1,0),gs_=vec2(0,1);
 if(abs(det)>1e-9){gla=vec2(dFdx(lat)*dpy.y-dFdy(lat)*dpx.y,dFdy(lat)*dpx.x-dFdx(lat)*dpy.x)/det;gs_=vec2(dFdx(s)*dpy.y-dFdy(s)*dpx.y,dFdy(s)*dpx.x-dFdx(s)*dpy.x)/det;}
 // wet: the sky and the fronts mirrored; still water ripples only a little, so the lights stand in long marks towards the eye
 vec2 rip=(vec2(n2(p*1.7),n2(p*1.7+31.))-.5)*mix(.05,.02,wet)*(1.-smoothstep(.1,.5,fw));
 vec3 wn=normalize(mix(nn,vec3(0,1,0),wet*.9)+vec3(rip.x,0.,rip.y)),r=reflect(-v,wn);r.y=abs(r.y);
 float side_=walkst>.5?10.4:hw+5.5;
 // stones and grain stand at all angles: seen flat along the ground they mirror less, and less sharply, than still water
 float til=walkst>.5?.15:uWalk>.5?.08:.10;fres=.025+.975*pow(1.-clamp(vy+til*(1.-wet),0.,1.),5.);
 vec3 ref=fronts(r,lat,side_,s,dot(r.xz,gla),dot(r.xz,gs_),fs,mix(walkst>.5?.75:.45,rough*.6,wet),p);
 float mirror_=mix(damp*(.3+.7*smoothstep(.35,.7,big)),.92,wet);
 c+=ref*(fres+(walkst>.5?.060:.040)*wet)*mirror_*1.05+lamp*pool*(.012+.045*wet+.12*fres*mirror_);
 // drops still falling into the puddles make no rings: the shower is over. Metal keeps a soft shine
 c+=csky(vec3(r.x,max(r.y,.3),r.z))*metal*.06+lamp*pool*metal*.02;
 // the rim of the manhole, and the light the shop windows of the walking street throw on the wet paving
 float h=length(p-uEX),fh=fwidth(h)+1e-3;c=mix(c,D(92.,80.,70.)*.7,band(h,1.2,1.42,fh));
 {float high=smoothstep(35.,120.,uEye.y-vP.y)*(1.-walkst);if(high>0.){float bg=smoothstep(5.2,6.5,hw),ea=exp(-pow((al-hw*.92)/(1.1+fx),2.))*min(1.,1.6/(1.1+fx));
   c+=high*vec3(1.,.62,.28)*ea*(.35+.65*bg);
   for(int k=0;k<2;k++){float sd=k==0?1.:-1.,x=(lat-sd*hw*.42)/(.8+fx),y=fract((s-sd*uT*(9.+3.*bg))/19.+float(k)*.37)-.5,dot_=exp(-x*x-pow(y*19./(2.2+fs),2.)),mean=.12;
     c+=high*(k==0?vec3(2.6,2.3,1.8):vec3(2.4,.25,.12))*mix(dot_,mean*exp(-x*x),smoothstep(3.,9.,fs))*min(1.,1.8/(.8+fx))*(.45+.55*bg);}}}
 o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`;
return{WET,FS};})();
