// ---------- the dress in the one flight: one indigo cloth in every place, changed only by the light it stands in (FS_RDRESS in 26_rider_gpu.js stays the dress of the short film) ----------
// true while a picture of the flight is drawn, in every one of its places (in K, C and D0 only LAY knows)
const girlFlies=()=>!!(JX||JOURNEY||LAY.now);
// the colour of the dyed cloth, the same from the first picture to the last
const FLYCLOTH=[.0290,.0650,.1920];
// triangles seen exactly from the edge get a wild depth in the renderer (their slope is almost endless) and stand as single light or dark pixels in whatever lies in front of them: they are left out
const G_SLIVER='{vec3 a_=dFdx(vP),b_=dFdy(vP);if(length(a_)+length(b_)>uPxS*length(uEyeO-vP)*60.)discard;}';
// (the short sleeves under the dress are dyed like it: where a raised arm shows them, nothing of another dye stands there)
// uFree: the hands have left the stick (landing): the shade they baked into it goes with them
const FS_GBODY=FS_RBODY.replace('void main(){','uniform float uFree;void main(){'+G_SLIVER).replace('float fine=1.-smooth','if(uFree>0.&&sk>.4&&sk<.6)ao=mix(ao,max(ao,.92),uFree);float fine=1.-smooth').replace(' if(sk>.5){vec3 S=N;',` if(abs(r.x)>.062&&r.y>.25&&r.z<.07&&alb.b>alb.r*1.6&&sk>.2){sk=0.;we=0.;me=0.;ro=.9;alb=vec3(${FLYCLOTH.map(v=>(v*.85).toFixed(4))});}
 if(sk>.5){vec3 S=N;`).replace('outp(k,0.);return;}','if(uFree>0.&&vC.w>=0.){/* her hands in the landing: a fine darker edge round every finger, else they melt into the lit wall and the flowers */float h=smoothstep(.16,.13,length(r-vec3(sign(r.x)*WRX)));k*=mix(vec3(1.),vec3(.80,.67,.62),uFree*h*smoothstep(.55,1.,1.-clamp(dot(S,V),0.,1.)));}{float h=smoothstep(.16,.13,length(r-vec3(sign(r.x)*WRX)));k=max(k,alb*uSkinT*uFace*uSunC*.115*uFree*h);}outp(k,0.);return;}').replaceAll('vec3(sign(r.x)*WRX)',`vec3(sign(r.x)*${RIGDATA.wrR[0].toFixed(4)},${(RIGDATA.wrR[1]-.05).toFixed(4)},${RIGDATA.wrR[2].toFixed(4)})`);if(!FS_GBODY.includes(">.062&&")||!FS_GBODY.includes('round every finger'))console.log('girl: the body shader has changed, FS_GBODY does not fit');
// vR: place on the cut of the dress in metres; vC: distance to hem, neckline, cuffs (x 60 mm), w: under a strap; vF.z: curvature of the folds, + in the valleys; vE, vB: light of the sky outside and inside
const FS_GDRESS=G_NOISE+G_PANO+G_LIGHT+G_RLIT+`uniform vec3 uBlue;uniform float uLined,uLay;uniform vec2 uJx;uniform float uPxS;

// small folds that the mesh does not have (metres): in the skirt they run down from the belt and travel with the wind, above it from the straps to the belt, in the sleeves round the arm
// each size goes before it gets smaller than two pixels (w: metres of cloth in a pixel)
float folds(vec3 r,float w){float sl=smoothstep(.12,.15,abs(r.x))*smoothstep(.22,.28,r.y),sk=smoothstep(.285,.225,r.y),A=1.-smoothstep(.010,.026,w),B=1.-smoothstep(.004,.011,w),F=1.-smoothstep(.002,.006,w);vec2 d=r.xz/max(length(r.xz),.03);float m=.16*sin(uJx.y*5.3+r.y*17.+d.x*4.)*smoothstep(.24,-.05,r.y);
 float a=n3(vec3(d*4.6+m,r.y*2.6+3.)),b=n3(vec3(d*11.+m*2.,r.y*4.2+9.))-.5,c=n3(r*vec3(17.,5.5,17.)+vec3(0.,0.,abs(r.x)*22.)),e=n3(r*vec3(30.,30.,12.)+5.);
 return mix(mix(.0090*c*A+.0032*n3(r*vec3(44.,15.,44.))*B,(.0190*a*A+.0070*b*B)*smoothstep(.27,.17,r.y)+.0045*n3(vec3(d*21.,r.y*9.))*smoothstep(.10,.24,r.y)*F,sk),.0065*e*B,sl);}
vec3 relief(vec3 N,float hx,float hy){vec3 a=dFdx(vP),b=dFdy(vP),p=cross(b,N),q=cross(N,a);float d=dot(a,p);vec3 g=sign(d)*(hx*p+hy*q)/max(abs(d),1e-14);return normalize(N-g/max(1.,length(g)*1.35));}
// how much of the two fill lights a place sees, asked for every pixel (as ambientAt in 26_rider_gpu.js does for every point of the mesh). Standing in the light of the evening the edge of its shade ran along the triangles, and a fold looked torn
uniform float uRace;uniform sampler2DShadow uAtl;uniform vec3 uAd[32],uAx[32],uAy[32],uAc,uF2,uF3;uniform float uAr,uStand;uniform mat4 uM;
vec2 fillAt(vec3 q){vec2 f=vec2(0.),w=vec2(1e-4);for(int i=0;i<32;i++){vec2 k=pow(max(vec2(0.),vec2(dot(uAd[i],uF2),dot(uAd[i],uF3))),vec2(22.));if(max(k.x,k.y)<.01)continue;vec2 uv=vec2(dot(q,uAx[i]),dot(q,uAy[i]))/uAr;float v=0.,z=.5-.5*dot(q,uAd[i])/uAr-.0035;if(max(abs(uv.x),abs(uv.y))>.95)v=1.;else for(int j=0;j<4;j++)v+=.25*texture(uAtl,vec3((uv*.5+.5+(vec2(j&1,j>>1)-.5)*.0085+vec2(i&7,i>>3))/vec2(8.,4.),z));w+=k;f+=k*v;}return f/w;}
void main(){`+G_SLIVER+`vec3 V=normalize(uEyeO-vP),Ng=normalize(vN);float vd=dot(Ng,V);bool bf=!gl_FrontFacing;
 // slivers of back faces along the outline belong to the front: turned round they would be lit from the wrong side and stand there as single light points
 float in_=bf&&uStand>0.&&abs(vR.x)>.13&&vR.y>.24?uStand*smoothstep(1.,6.,min(vC.x,min(vC.y,vC.z))*60.):0.;/* the inside of a wide sleeve, looked into: folds seen along their edge shone there like slits to the bright ground behind */
 if(bf&&vd>-.30)bf=false;if(bf){Ng=-Ng;vd=-vd;}if(vd<.04)Ng=normalize(Ng+V*(.04-vd));
 vec3 N=Ng,r=vR,rx=dFdx(r),ry=dFdy(r);float fw=length(abs(rx)+abs(ry)),cv=vF.z,far=1.-smoothstep(.010,.026,fw);bool sv=abs(r.x)>.13&&r.y>.24;
 // Model the broad folds. Leave out the micro-weave so each lit plane
 // reads as a patch of paint. The silk edging follows the simulated hem.
 float h=folds(r,fw);
 N=relief(N,.54*(folds(r+rx,fw)-h),.54*(folds(r+ry,fw)-h));
 float aa=clamp(length(fwidth(N))*.34,.053,.21);
 vec3 ed=vC.xyz*60.;
 float edge=min(ed.x,min(ed.y,ed.z)),px=clamp(fwidth(edge)*.56,.42,12.);
 float braid=1.-smoothstep(4.-px,4.+px,abs(edge-7.5));
 float cord=(1.-smoothstep(1.2-px,1.2+px,abs(edge-17.)))*(1.-smoothstep(5.,10.,px));
 float cuff=1.-smoothstep(7.-px,7.+px,abs(min(ed.y,ed.z)-7.));
 float trim=max(max(braid,cuff),cord*.73);
 vec3 cloth=uBlue*(.965+.07*dirt(r*8.));
 vec3 alb=mix(cloth,cloth*1.78+vec3(.021,.018,.017),trim);
 // Small blue lozenges on the skirt, fading together at a distance.
 float weave=atan(r.x,-r.z)*4.4563384; // 28 around the cut
 float shape=abs(fract(weave)-.5)*.040+abs(ed.x-31.)*.0012;
 float wa=clamp(fw,.0007,.010);
 float inlay=(1.-smoothstep(.008-wa,.008+wa,shape))*(1.-smoothstep(.003,.010,fw));
 alb=mix(alb,cloth*2.05+vec3(.055,.047,.032),inlay*.85);
 if(bf&&!sv&&r.y<.235)alb*=uLined;
 vec2 fl=clamp(vF.xy,0.,1.);
 if(uStand>0.)fl=mix(fl,fillAt(transpose(mat3(uM))*(vP-uM[3].xyz)+normalize(transpose(mat3(uM))*Ng)*.012-uAc),uStand);
 vec3 sky=bf?vB:vE,inside=bf?vE:vB;
 float open=dot(sky,vec3(.3,.5,.2))/max(uJx.x,.001);
 float deep=smoothstep(.065,.23,cv),seam=smoothstep(.31,.68,cv);
 float ao=(1.-.40*deep)*(1.-.49*sat(vC.w))*mix(.68,1.,smoothstep(.1,.64,open));
 if(bf)ao*=.56;
 float direct=sunAt(vP,Ng),nv=sat(dot(N,V));
 vec3 c=celLight(alb,N,sky,direct,fl,ao,0.,aa);
 // Dusty blue at the bottom of the fold, a broken line of ink deep in the crease.
 c*=mix(vec3(1.),vec3(.68,.75,.85),deep*.51);
 c*=1.-.42*seam*far;
 float hem=1.-smoothstep(6.,48.,ed.x);
 vec3 through=alb*vec3(.85,1.,1.14)*(.082+.21*hem)*(bf?.34:1.);
 c+=through*(max(inside,vec3(0.))+.27*celLamp(uSunC)*sat(-dot(N,uSun))*shadowAt(vP+uSun*.034,Ng));
 // Warm rolled top edges in backlight. The cool outline darkens on the far side.
 float grazing=1.-smoothstep(.13,.27,nv);
 float rim=grazing*smoothstep(.06,.32,dot(N,uSun))*direct;
 c=celTurn(c,nv,.53*(1.-rim));
 c+=rim*vec3(.018,.025,.043)*uSunC*(1.-.72*uRace);
 // Match the dye under changing scene light. Unlit blue receives the same
 // pale sky reflection and sheen as the fabric in the 3D flight.
 vec3 fibre=mix(alb,vec3(dot(alb,vec3(.30,.45,.25))),.45)*1.25+.010;
 vec3 reflection=pano(reflect(-V,N),6.)*uEnvI;
 c+=reflection*(.007+.035*pow(1.-nv,5.))*sat(ao*ao)*sat(dot(sky,vec3(.6)));
 c+=fibre*sky*ao*pow(1.-nv,2.8)*mix(.45,.79,far);
 if(uLay>.5||(bf&&!sv&&uLined<1.&&r.y<.235)){
  vec3 outside=max(vE,vB)+.318*(uSunC*.45+uL2C*.5+uL3C*.5);
  c=max(c,alb*outside*(.50+.16*nv));
 }
 for(int i=0;i<3;i++)if(uPt[i].w>0.){
  vec3 l=uPt[i].xyz-vP;float z=dot(l,l),nl=dot(N,l*inversesqrt(max(z,1e-6)));
  c+=.29*celLamp(uPtC[i])/(z+uPt[i].w)*(alb*celLevel(nl,aa)+through*sat(-nl))*mix(ao,1.,.3);
 }
 c*=1.-uRace*(1.-smoothstep(.27,.31,r.y))*(.20+.34*smoothstep(.10,.27,r.y));
 c=mix(c,clamp(c,uBlue*vec3(.12,.15,.27),uBlue*vec3(.18,.22,.40)),in_);
 outp(c,0.);
}`;
