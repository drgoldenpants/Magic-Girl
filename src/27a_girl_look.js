// ---------- the girl in the one flight: she looks as in the short film, but one person from the first picture to the last. Leather, straw, hair, skin and bow have one steady colour; only the light they stand in changes ----------
// Every value is the tint the short film gives her on average over all its pictures (geometric mean of RLOOK, which tints her anew for every shot); straw, hair and cloth keep the short film's own colours and shaders
const GIRL={soft:1,   // soft: how much the bristles are blurred in the finished picture (1: as in the short film)
 pack:[1.01,.92,1.04],straw:[1.83,1.45,1.48],hair:[.48,.36,.37],skin:[.97,.92,.97],bow:[.71,.22,.55],hairSun:.22,
 // only when she turns round at the end (front, uOwn); in the flight itself her face is the short film's: eyes of green and hazel (and freckles, FS_GHEAD)
 irisA:lin(26,34,22),irisB:lin(78,92,46),irisC:lin(150,140,70)};
const girlLook=(k,front)=>({...k,pack:GIRL.pack,hair:GIRL.hair,skin:GIRL.skin,bow:GIRL.bow,straw:GIRL.straw,hairSun:GIRL.hairSun,col:front?{irisA:GIRL.irisA,irisB:GIRL.irisB,irisC:GIRL.irisC}:{}});
// her face in the one flight: freckles over nose and cheeks, a warm touch on the cheeks, and a small smile (uSmile 0..1): the painted mouth is read a little lower towards its corners, so they rise, and a little narrower, so it widens
const FS_GHEAD=FS_RHEAD.replace('uniform float uClose;','uniform float uClose,uSmile,uOwn;')
 .replace('vec4 t=texture(uSkin,vec2(abs(r.x)/uSkTex.x,(r.y-uSkTex.y)/uSkTex.z));',`vec2 mq=vec2(abs(r.x)*1000.,r.y*1000.-MOUTH);float mw=(1.-sm(18.,34.,mq.x))*(1.-sm(9.,19.,abs(mq.y)))*step(r.z,0.)*uSmile;mq-=mw*vec2(mq.x*.16,4.2*sm(3.,17.,mq.x)-1.0);mq.y+=MOUTH;vec4 t=texture(uSkin,vec2(mq.x*.001/uSkTex.x,(mq.y*.001-uSkTex.y)/uSkTex.z));`)
 .replace('  c=skin(alb,N,S,V,gl,ao,vE*fE);',`  {vec2 f=vec2(r.x*1000.,r.y*1000.-(MOUTH+24.));float fc=(1.-sm(.6,1.,length(vec2((abs(f.x)-20.)/27.,(f.y-.10*abs(f.x)+2.)/10.))))*step(r.z,0.)*(1.-gLid),fr=0.,fp=fw*1000.;
   for(int i=0;i<2;i++){vec2 g=f/(i==0?4.6:6.7)+float(i)*7.3,o=floor(g),u=fract(g)-.5;float a=n2(o*17.3+3.7),b=n2(o*9.1+41.3);fr=max(fr,step(.42,n2(o*5.7+77.1))*(1.-sm(.10,.26+.10*a,length(u-(vec2(a,b)-.5)*.5))));}
   alb*=mix(vec3(1.),vec3(.70,.50,.38),uOwn*fr*fc*.62*(1.-sm(.8,2.2,fp)));
   float ch=exp(-dot(vec2((abs(f.x)-37.)/13.,(f.y+3.)/9.),vec2((abs(f.x)-37.)/13.,(f.y+3.)/9.)))*step(r.z,0.)*(1.-gLid);alb*=mix(vec3(1.),vec3(1.06,.80,.76),uOwn*ch*(.45+.35*uSmile));}
  c=skin(alb,N,S,V,gl,ao,vE*fE);`).replaceAll('MOUTH','685.')
 // the scalp reaches a little further down under the fringe: no bare skin between the strands when her head turns
 .replace('ha<62.?mix(.826,.790,','ha<62.?mix(.803,.786,');
if(!FS_GHEAD.includes('mw*vec2')||!FS_GHEAD.includes('fr*fc')||!FS_GHEAD.includes('.803'))console.log('girl: the head shader has changed, FS_GHEAD does not fit');
