// ---------- the colours of the race cars in the one flight: twenty cars, each with its own main colour, second colour, colour of the cap on its canopy, pattern and start number, all invented. A car keeps them from the grid
// (39d_city_grid.js) to the last bend (39d_race_pack.js); the red one is the big car beside her. The short film and the city on its own keep the colours of GRIDT ----------
const RLIV={
 // body, second colour, cap | pattern (see G_LIV) | start number
 cars:[[[198,62,29],[214,214,216],[236,236,230],-1,7],
  [[246,232,6],[16,16,20],[250,250,246],1,21],[[30,196,60],[246,246,240],[250,220,30],0,33],[[86,186,246],[14,30,92],[240,70,50],6,5],[[196,170,240],[36,36,70],[250,240,90],0,46],
  [[246,246,248],[14,14,18],[230,30,40],4,10],[[124,48,214],[168,196,226],[186,214,240],2,18],[[172,180,190],[208,24,44],[30,34,44],7,27],[[255,104,180],[74,20,104],[250,250,250],1,55],
  [[18,42,138],[232,178,50],[232,178,50],0,3],[[0,190,182],[30,86,108],[255,110,90],3,62],[[255,122,8],[16,40,110],[250,250,250],3,44],
  [[138,220,22],[92,30,140],[92,30,140],2,81],[[120,12,40],[244,226,190],[244,226,190],6,14],[[168,92,44],[20,24,30],[130,230,220],7,36],[[176,240,212],[10,86,66],[10,86,66],5,12],
  [[28,92,236],[250,250,250],[250,130,20],5,8],[[230,190,104],[10,70,84],[236,72,30],7,70],[[16,84,48],[226,184,70],[250,250,240],1,23],[[14,15,18],[168,250,20],[168,250,20],4,99]],
 // who stands in which box of the grid, from the front, right and left in turn: like colours far from each other
 grid:[9,1,5,3,11,4,2,8,7,6,0,10,12,13,16,17,14,19,15,18],
 on:()=>JOURNEY,
 // the uniforms of car k; without the flight the shaders go their old way
 uni(k){const c=this.cars[k];return{uLv:[c[3],k,1],uNum:this.tex||=this.numbers(),uTeam:[...D(...c[0]),...D(...c[1]),...D(...c[2])]};},
 // the signs on flank and rear wing: the firms of the boards along the track (35_track.js) and others, all made up
 signs:['QUENDRAL','DRUVEL','BRELVANDO','ZELLIN','TULVEDRA TEA','GRONDIL','YOLVERDIN','HOVRIN','VELLA TYRES','OSTRIN'],
 // the start numbers, and under them the signs: red = the figure, green = the figure with a rim
 numbers(){const c=document.createElement('canvas'),w=256,h=192;c.width=w*5;c.height=h*4+320;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.font='italic bold 150px Arial, sans-serif';
  this.cars.forEach((q,i)=>{const X=(i%5+.5)*w,Y=((i/5|0)+.54)*h;x.strokeStyle=x.fillStyle='#0f0';x.lineWidth=24;x.strokeText(q[4],X,Y,200);x.fillStyle='#ff0';x.fillText(q[4],X,Y,200);});
  x.font='italic bold 56px Arial, sans-serif';this.signs.forEach((q,i)=>{const X=(i%2+.5)*640,Y=h*4+((i/2|0)+.54)*64;x.fillStyle='#ff0';x.fillText(q,X,Y,560);});
  const t=tex2D(c.width,c.height,gl.RGBA8,{mips:true});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);return t;}};
// uLv: pattern (-1: none, only the number), number of the car, 1 = on. m: material of 21_car.js, r: place on the car (origin at the rear axle, z backwards), n: normal there. Edges are as soft as a pixel, small checks melt into their mean
const G_LIV=`uniform vec3 uLv;uniform sampler2D uNum;
float lvE(float d,float w){return smoothstep(-w,w,d);}
// bands of the share a of the way, soft edges, far away their mean
float lvB(float x,float a,float w){float f=abs(fract(x)-.5);return mix(smoothstep(-w,w,a*.5-f),a,smoothstep(.25,.6,w));}
vec2 lvN(vec2 q,vec2 dx,vec2 dy){if(max(abs(q.x),abs(q.y))>.5)return vec2(0.);vec2 k=vec2(.2,192./1088.),o=vec2(mod(uLv.y,5.),floor(uLv.y/5.));return textureGrad(uNum,(o+q+.5)*k,dx*k,dy*k).rg;}
float lvS(vec2 q,vec2 dx,vec2 dy){if(max(abs(q.x),abs(q.y))>.5)return 0.;float i=mod(uLv.y*7.+1.,10.);vec2 k=vec2(.5,64./1088.),o=vec2(mod(i,2.),12.+floor(i*.5));return textureGrad(uNum,(o+q+.5)*k,dx*k,dy*k).r;}
// the rims of the wheels: every car its own
vec3 lvRim(int m,vec3 al){return m==19?mix(uTeam[2],uTeam[1],step(.5,fract(uLv.y*.5)))*.7:al;}
vec3 livery(int m,vec3 r,vec3 n,vec3 al,vec3 dx,vec3 dy){vec3 A=uTeam[0],B=uTeam[1],C=uTeam[2];float ax=abs(r.x),s=r.x<0.?-1.:1.,w=max((length(dx)+length(dy))*.6,.004),t=0.;int p=int(floor(uLv.x+.5));
 if(p>=0){
  if(m<2||m==3){float z=r.z,y=r.y;
   if(p==0)t=lvE(.040-abs(ax-.075),w)*step(-4.7,z);                                     // two stripes from the nose to the tail
   else if(p==1)t=lvB(z*.80+y*1.15,.42,w)*lvE(z+3.1,w);                                  // broad slanting bands
   else if(p==2)t=lvE(.36+.12*(z+1.9)-y+.16*lvE(-z-3.,.5),w);                            // dark below, light above, the edge rises backwards
   else if(p==3)t=max(lvE(-2.75+.55*y-z,w),lvE(.055-abs(z+2.42-.55*y),w));              // the whole nose, and one stripe behind it
   else if(p==4)t=lvB((z+1.35*ax)*.95,.34,w);                                            // arrows
   else if(p==5){vec2 q=vec2(z,y+ax*.8)/.17;float e=w/.17,k=mix(step(.5,fract((floor(q.x)+floor(q.y))*.5)),.5,smoothstep(.3,.9,e));t=k*max(lvE(z+1.15,.02),lvE(-3.55-z,.02));}   // checks at both ends
   else if(p==6)t=max(lvE(z+.95-.7*y,w),lvB(z*3.2-2.24*y,.42,w)*lvE(z+1.9-.7*y,w));       // the tail, with thin stripes before it
   else t=lvE(.50+.10*sin(z*3.7+1.)+.05*(z+2.)-y,w);                                      // a wave along the flank
   if(z<-4.66)t=p==3?0.:1.;al=mix(A,B,t);if(m==1)al*=.7;}
  else if(m==2)al=mix(A,B,lvE(r.y+.55*r.z-1.12,w));
  else if(m==4)al=B;else if(m==5)al=mix(B,A,lvE(.10-abs(ax-.36),w));
  al*=mix(1.,.62,smoothstep(.35,.80,min(al.r,min(al.g,al.b))));}
 // the sign: on the flank under the engine cover and on the rear wing, to be read from behind, light on dark paint and dark on light
 if(p>=0){vec2 q=vec2(9.),qx=q,qy=q;if(m==0&&abs(n.x)>.35&&r.z>-2.2){vec2 k=vec2(-s,-1.)/vec2(1.05,.105);q=vec2(r.z+1.12,r.y-.47)*k;qx=dx.zy*k;qy=dy.zy*k;}else if(m==5){vec2 k=vec2(1.,-1.)/vec2(.86,.086);q=vec2(r.x,r.y-.925)*k;qx=dx.xy*k;qy=dy.xy*k;}
  float g=lvS(q,qx,qy);al=mix(al,dot(al,vec3(.3,.55,.15))>.22?vec3(.012,.012,.016):vec3(.58,.58,.56),g);}
 // the number: on the nose to be read from behind, on both flanks of the engine cover, on the end plates of the rear wing
 vec2 q=vec2(9.),qx=q,qy=q;if(m<2&&n.y>.30&&r.z<-3.){vec2 k=1./vec2(.36,.36);q=vec2(r.x,r.z+3.92)*k;qx=dx.xz*k;qy=dy.xz*k;}
 else if(m==0&&abs(n.x)>.35&&r.z>-1.4){vec2 k=vec2(-s,-1.)/vec2(.42,.315);q=vec2(r.z+.76,r.y-.785)*k;qx=dx.zy*k;qy=dy.zy*k;}
 else if(m==2&&abs(n.x)>.6&&uLv.x>=0.){vec2 k=vec2(-s,-1.)/vec2(.40,.30);q=vec2(r.z-.53,r.y-.76)*k;qx=dx.zy*k;qy=dy.zy*k;}
 {vec2 g=lvN(q,qx,qy)*(m==0&&r.z>-1.4?smoothstep(.38,.55,abs(n.x)):1.);float d=dot(uTeam[0],vec3(.3,.55,.15));vec3 a=d>.30?vec3(.012,.012,.016):vec3(.62,.62,.60),b=d>.30?vec3(.62,.62,.60):vec3(.012,.012,.016);al=mix(al,mix(b,a,g.x),g.y);}
 return al;}
// the cap of the closed canopy: the rear half in the third colour with a ring of the second
vec4 lvCap(vec3 r,float w){float k=lvE(r.z+2.49,max(w,.004)),g=lvE(.014-abs(r.z+2.49),max(w,.004));return vec4(mix(uTeam[2],uTeam[1],g)*.75,max(k,g));}
`;
