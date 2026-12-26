// ---------- the train in the one flight only (the film with cuts keeps its own program and picture) ----------
// 1. No white dots on the dark side of the carriages. How much of the sky a place sees is stored at the corners as 0 to 1. On faces narrower than a pixel (the seams of the sheets) it is drawn out beyond
//    the edge of the face, comes out far too large, is squared, and one picture long a pixel stands there as white as the sun. uJT 1 keeps it between 0 and 1.
// 2. She flies close along the side that lies in the shade: the open sky and the white mist of the valley light it, and one sees what it is made of:
//    single boards with grain, joints, nails, worn paint and rain streaks; sheets of steel that are not quite flat, with lime under the rivets and dust from the line.
// 4. The wheels turn. In the film with cuts they stand still in the shadow, here one looks at them from close by. AX: place of the axles (z, y, radius); the driving wheels turn with the rods (uCr), the small ones,
//    half as large, twice for every turn. The light stored at the corners belongs to a wheel that stands still, so a mean is taken.
const VS_ITNJ=(()=>{let s=VS_ITN;const put=(a,b)=>{if(s.split(a).length!==2)throw new Error('36c vs: '+a.slice(0,40));s=s.replace(a,()=>b);};
 put(`void main(){int m=`,`const vec3 AX[12]=vec3[12](vec3(-6.50,.86,.89),vec3(-8.45,.86,.89),vec3(-10.40,.86,.89),vec3(-12.35,.86,.89),vec3(-3.90,.52,.55),vec3(-16.60,.46,.49),vec3(1.75,.46,.5),vec3(3.65,.46,.5),vec3(9.05,.46,.5),vec3(10.95,.46,.5),vec3(16.55,.46,.5),vec3(18.25,.46,.5));
vec3 turn(vec3 p,vec3 a,vec2 c){if(a.z<.8)c=vec2(2.*c.x*c.y,c.y*c.y-c.x*c.x);vec2 q=vec2(p.z-a.x,p.y-a.y);return vec3(p.x,a.y+q.x*c.x+q.y*c.y,a.x+q.x*c.y-q.y*c.x);}
void main(){int m=`);
 put(`vP=rod(aP,m,uCr.xy);vec3 o=rod(aP,m,uCr.zw);`,`vP=rod(aP,m,uCr.xy);vec3 o=rod(aP,m,uCr.zw);if(m==11){vec3 a=AX[0];for(int i=1;i<12;i++)if(abs(aP.z-AX[i].x)<abs(aP.z-a.x))a=AX[i];vec2 c=aP.x<0.?vec2(-uCr.y,uCr.x):uCr.xy,d=aP.x<0.?vec2(-uCr.w,uCr.z):uCr.zw;vP=turn(aP,a,c);o=turn(aP,a,d);vN=turn(aN+vec3(0.,a.yx),a,c)-vec3(0.,a.yx);vR=vP;vY=(aP.zy-a.xy)/a.z;vE=a.z;}`);
 return s;})();
const FS_ITNJ=(()=>{let s=FS_ITN;const put=(a,b)=>{if(s.split(a).length!==2)throw new Error('36c: '+a.slice(0,40));s=s.replace(a,()=>b);};
 put(`vec3 Tp=vec3(vB.x,vY.x,vB.z)`,`float px=length(fwidth(vP));float lime=0.,wet=0.;
 if(m==27&&abs(n.x)>.8){float r=(vR.y-1.47)/.349,row=floor(r),y=fract(r),u=vR.z*.42+h13(ivec3(int(row)+9,3,vR.x<0.?1:2))*3.,b=floor(u),q=fract(u),e=min(q,1.-q)/.42,t=h13(ivec3(int(row)+9,int(b)+40,vR.x<0.?5:6)),t2=h13(ivec3(int(row)+9,int(b)+40,8));
  float gk=smoothstep(.016,.004,px),g=mix(.5,n3(vec3(vR.z*1.7+t*9.,vR.y*52.,t*7.)),gk),gg=n3(vec3(vR.z*.9+t*5.,vR.y*13.,t*3.));
  al*=vec3(1.24,.90,.74)*(.80+.42*t);al=mix(al,al*vec3(1.22,.92,.80),t2*.55);al*=.74+.34*g+.22*gg;
  // the paint has gone where the weather gets at it: along the lower edges of the boards and at their ends
  float w=n3(vec3(vR.z*3.1,vR.y*9.,t*11.))*.6+n3(vec3(vR.z*11.,vR.y*34.,2.))*.4,k=smoothstep(.60,.72,w+.16*smoothstep(.22,.02,y)+.10*smoothstep(.10,.0,e));al=mix(al,mix(D(118,98,88),D(168,148,132),g),k*.75);ro=mix(ro,.8,k);
  // joints, two nails at every post and what the rain carried down from them
  float jw=.0045+px*.6;al*=1.-.75*smoothstep(jw+px,jw-px*.4,e)*min(1.,.012/px);
  vec2 d=vec2((fract(vR.z/.61)-.5)*.61,(abs(y-.5)-.30)*.349);float l=length(d)/.0105,f=smoothstep(.014,.005,px);if(l<1.){n=normalize(n+vec3(0.,sign(y-.5)*d.y,d.x)*60.*f);al=mix(al,D(96,84,82),.8*f);}else al*=1.-.35*f*smoothstep(1.9,1.,l);
  al=mix(al,D(70,40,28),.42*f*smoothstep(.016,.0,abs(d.x))*smoothstep(.0,.05,.80*.349-y*.349)*step(y,.8)*n3(vec3(vR.z*40.,vR.y*6.,4.)));}
 if((m==24||m==16)&&abs(n.x)>.8){ // sheets: the light of the sky runs over them in soft waves
  vec2 q=vR.zy;float a=n3(vec3(q*vec2(1.9,2.3),1.)),b=n3(vec3((q+vec2(.06,0.))*vec2(1.9,2.3),1.)),c=n3(vec3((q+vec2(0.,.06))*vec2(1.9,2.3),1.));n=normalize(n+vec3(0.,a-c,a-b)*.35);
  float st=n3(vec3(q.x*13.,q.y*.8,3.))*.65+n3(vec3(q.x*37.,q.y*1.7,5.))*.35*smoothstep(.02,.006,px)+.17*smoothstep(.02,.006,px);
  lime=smoothstep(.56,.82,st)*smoothstep(3.62,3.0,q.y)*smoothstep(1.2,2.2,q.y);wet=smoothstep(.44,.22,st);al=mix(al,D(168,160,152),lime*.34);al*=1.-.30*wet;ro=clamp(ro-.10*wet+.16*lime,.12,.9);f0+=.03;}
 // the arched top: soot blown back from the chimney, tide marks of rain and of water spilt at the hole
 if(m==25&&n.y>.3){float a=n3(vec3(vR.x*7.,2.,vR.z*.55))*.6+n3(vec3(vR.x*23.,5.,vR.z*2.1))*.4,b=n3(vec3(vR.x*2.3,9.,vR.z*1.7)),c=n3(vR*vec3(15.,3.,15.));al*=.78+.42*a;float e=abs(b-.5);al=mix(al,D(164,152,142),.20*smoothstep(.045,.0,e)*(.4+.6*c));al=mix(al,D(104,72,56),.42*smoothstep(.58,.76,b*.6+c*.4));
  wet=smoothstep(.47,.36,b)*.8+.7*smoothstep(1.25,.5,length((vR.xz-vec2(0.,10.55))*vec2(1.,.75))+.5*c);al*=1.-.24*min(wet,1.);ro=clamp(ro-.08*min(wet,1.)+.12*(c-.5),.14,.9);}
 // wheels: the tyre is bright where it runs, oil and dust on the spokes. Boiler: sheets that are not quite round, rain and soot run down from the crown
 if(m==11){float e=length(vY),pe=px/vE,k=smoothstep(.91-pe,.93+pe,e),N=vE>.8?16.:10.;al=mix(al*1.25,D(178,172,168),k*.75);f0=mix(f0,.4,k);ro=mix(ro,.34,k);al*=1.-.55*smoothstep(.030+pe,.0,abs(e-.895));al=mix(al,D(112,94,80),.16*smoothstep(.25,.85,e)*(1.-k));
  // between the spokes one looks into the dark; the weight opposite the crank is solid
  if(abs(vN.x)>.5){float q=(fract(atan(vY.y,vY.x)/6.2832*N)-.5)*6.2832/N*e,w=mix(.052,.034,e),g=smoothstep(w-pe,w+pe,abs(q))*smoothstep(.30-pe,.34+pe,e)*smoothstep(.84+pe,.80-pe,e);if(vE>.8)g*=smoothstep(.02,-.02,vY.x*.94-.0+vY.y*.34-.50);al*=1.-.93*g;f0*=1.-.95*g;rao*=1.-.75*g;}}
 if(m<3){float th=atan(vR.x,vR.y-3.28),st=n3(vec3(th*1.7,vR.z*11.,1.3))*.6+n3(vec3(th*3.1,vR.z*27.,2.))*.4,a=n3(vec3(th*3.3,vR.z*1.5,1.)),b=n3(vec3(th*3.3,vR.z*1.5+.16,1.)),c=n3(vec3(th*3.3+.16,vR.z*1.5,1.));n=normalize(n+(vec3(0.,0.,1.)*(a-b)+vec3(n.y,-n.x,0.)*(a-c))*.42);
  float lo=smoothstep(.95,.1,n.y);lime=smoothstep(.57,.80,st)*lo;wet=smoothstep(.44,.24,st)*lo;al=mix(al,D(150,142,136),lime*(m==0?.26:.12));al*=(1.-.35*wet)*(.80+.40*a);ro=clamp(ro+.14*lime-.06*wet+.10*(st-.5),.14,.9);
  if(m==0&&n.y>-.6){float z=vR.z+4.62;for(int i=0;i<4;i++){float q=abs(z+2.72*float(i)+.0);if(q<.16){vec2 d=vec2((fract(th*1.24/.084)-.5)*.084,abs(q-.075)<.05?q-.075:9.);float l=length(d)/.0155,f=smoothstep(.020,.006,px);if(l<1.)n=normalize(n+(vec3(0.,0.,1.)*d.y*sign(z+2.72*float(i))+vec3(n.y,-n.x,0.)*d.x)*62.*f);else al*=1.-.4*f*smoothstep(1.7,1.,l);}}}}
 // dust from the line on everything low down
 {float k=smoothstep(2.1,1.0,vR.y)*(.35+.65*n3(vR*vec3(3.,5.,2.1)))*step(.4,abs(n.x));if(m==27||m==24||m==16||m==3||m==6||m==11)al=mix(al,D(138,120,106),k*.42);}
 vec3 Tp=vec3(vB.x,vY.x,vB.z)`);
 put(`if(m==23)em=`,`{// the sunlit deck beside the rails throws its light up under the running board
  float u=smoothstep(2.25,1.7,vR.y)*(m==24||m==27||m==16?.25:1.);if(u>0.){vec3 B=mix(D(232,208,180),D(206,214,220),smoothstep(.3,-.3,n.x))*(.17+.30*max(-n.y,0.));col+=al*B*u*rao*(max(n.x,0.)*mix(gp.x,1.,.35)+.35*max(-n.y,0.)+.25*abs(n.z));col+=B*F0*u*.8*rao;}
  float w=smoothstep(.05,-.6,n.x),o=gm.x*w;vec3 L=mix(D(206,210,208)*.44,D(190,204,222)*.66,smoothstep(-.5,.7,n.y));col+=al*L*o*rao*1.05;col+=mix(D(198,206,210),D(176,198,222),smoothstep(-.1,.5,R.y))*(f0>.2?F0*.45:F0+.35*fr*(1.-ro))*vis(R)*w*.62;}
 if(m==23)em=`);
 put(`if(uJT>0.){Tp=clamp`,`if(m==11){Tp=vec3(.80,.50,.62);Tm=vec3(.80,.30,.62);}if(uJT>0.){Tp=clamp`);return s;})();
// 5. The deck of the viaduct on the shaded side lies open to the sky: it is lit from there, with oil and dust drawn out along the line, and the edges of the sleepers catch the light
const FS_IBRJ=(()=>{let s=FS_IBR;const put=(a,b)=>{if(s.split(a).length!==2)throw new Error('36c br: '+a.slice(0,40));s=s.replace(a,()=>b);};
 put(`vec3 h=normalize(uSunD+v);`,`if(vP.y>-.75){float k=smoothstep(-.7,-1.7,vW.x+2.7e-4*pow(max(0.,-vW.z-90.),2.)),st=n3(vec3(vW.x*13.,2.,vW.z*.35))*.6+n3(vec3(vW.x*41.,7.,vW.z*.8))*.4;a*=mix(1.,.62+.76*st,.8);if(m==2)a=mix(a,a*vec3(2.5,2.2,2.0),k);if(m==4||m==7||m==0)a=mix(a,a*1.35,k);ao=mix(ao,max(ao,.92),k);sky=mix(sky,D(204,208,212)*1.15*(.55+.45*up),k*.75);}
 else if(vP.x<0.&&vP.y>-9.)ao=mix(ao,max(ao,.62),.6*max(-n.x,0.));
 vec3 h=normalize(uSunD+v);`);return s;})();
// 3. The parts of 36b throw their shadows too: a shadow map of its own for the one flight, drawn once
{const init=SCENES.I.init;SCENES.I.init=function(q){const S=this,r=init.call(S,q),a=S.tn,b=new Prog('itnj',FS_ITNJ,VS_ITNJ);let now=a,tx=null;const ba=S.br,bb=new Prog('ibrj',FS_IBRJ,VS_IBR);S.br={use(v){(JOURNEY?bb:ba).use(v);return this;},set(k,v){(JOURNEY?bb:ba).set(k,v);}};
 const shade=()=>{const g=gl,W=4096,H=1024,fb=g.getParameter(g.DRAW_FRAMEBUFFER_BINDING),rb=g.getParameter(g.READ_FRAMEBUFFER_BINDING),vp=g.getParameter(g.VIEWPORT),t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,W,H);
  for(const[u,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,u,v);
  const F=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,F);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);g.viewport(0,0,W,H);g.clear(g.DEPTH_BUFFER_BIT);const e=TRAINEND.raw();S.td.use({uVP:S.sm,uPVP:S.sm,uCr:[0,1,0,1],uTr:[0,0,0,1],uTq:[0,0,0,1]});S.train.draw();e.draw();
  g.bindFramebuffer(g.DRAW_FRAMEBUFFER,fb);g.bindFramebuffer(g.READ_FRAMEBUFFER,rb);g.deleteFramebuffer(F);g.viewport(...vp);return t;};
 S.tn={use(v){now=JOURNEY?b:a;if(JOURNEY){tx=tx||shade();v={...v,uTS:tx};}now.use({...v,uJT:JOURNEY?1:0});return this;},set(k,v){now.set(k,v);}};return r;};}
