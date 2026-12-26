// ---------- the city: a small billboard on a low roof beside the walking street (the one flight only) ----------
// It stands at the street corner behind the crossing, on the free strip beside the little brick tower, and is turned a little towards the street. She flies past it at its own height.
// The picture is assets/judy_poster.webp (3:4), shown as it is. Everything else is dark metal: a frame with a closed back, two posts with struts on the roof, a ledge, two lamps on arms that burn steadily
const BBOARD={w:4.9,at:[80,934.15],yaw:-.36,up:1.15,
 init(){const q=CITY.plan().lots.find(l=>Math.hypot(l.x-82.7,l.z-922.4)<1);if(!q)return;const w=this.w,h=w*4/3,v=[],I=[],C=cos(this.yaw),S=sin(this.yaw),y0=q.y+q.h,b=this.up,[X,Z]=this.at;
  // x along the board, y up from the roof, z out of the picture. m: 0 metal, 1 the picture, 2 the glass of a lamp
  const quad=(p,n,m)=>{const o=v.length/9,N=[C*n[0]+S*n[2],n[1],-S*n[0]+C*n[2]];p.forEach((a,i)=>v.push(X+C*a[0]+S*a[2],y0+a[1],Z-S*a[0]+C*a[2],...N,...[[0,1],[1,1],[1,0],[0,0]][i],m));I.push(o,o+1,o+2,o,o+2,o+3);};
  // a bar from a to b, s wide and thick
  const bar=(a,c,s,t=s)=>{const d=V.norm(V.sub(c,a)),u=V.norm(V.cross(Math.abs(d[1])>.9?[0,0,1]:[0,1,0],d)),n=V.cross(d,u),P=(e,i,j)=>[0,1,2].map(k=>e[k]+u[k]*i*s/2+n[k]*j*t/2);
   for(const[i,j,k,l,N]of[[1,-1,1,1,u],[-1,1,-1,-1,V.mul(u,-1)],[1,1,-1,1,n],[-1,-1,1,-1,V.mul(n,-1)]])quad([P(a,i,j),P(c,i,j),P(c,k,l),P(a,k,l)],N,0);quad([P(c,-1,-1),P(c,1,-1),P(c,1,1),P(c,-1,1)],d,0);quad([P(a,-1,-1),P(a,1,-1),P(a,1,1),P(a,-1,1)],V.mul(d,-1),0);};
  const f=.13,x=w/2;
  quad([[-x,b,0],[x,b,0],[x,b+h,0],[-x,b+h,0]],[0,0,1],1);quad([[x,b,-.14],[-x,b,-.14],[-x,b+h,-.14],[x,b+h,-.14]],[0,0,-1],0);
  for(const s of[-1,1])bar([s*(x+f/2),b-f,-.04],[s*(x+f/2),b+h+f,-.04],.22,f);
  for(const y of[b-f/2,b+h+f/2])bar([-x,y,-.04],[x,y,-.04],.22,f);
  for(const y of[b+h*.3,b+h*.7])bar([-x,y,-.20],[x,y,-.20],.10);
  // posts, struts back to the roof, foot plates
  for(const s of[-1,1]){const u=s*w*.30;bar([u,0,-.32],[u,b+h*.92,-.32],.17);bar([u,b+h*.62,-.36],[u,.06,-2.3],.10);bar([u,.10,-.32],[u,.10,-2.4],.09);bar([u-.22,.04,-.32],[u+.22,.04,-.32],.08,.44);bar([u-.20,.04,-2.3],[u+.20,.04,-2.3],.08,.36);}
  bar([-w*.30,b+h*.05,-.32],[w*.30,b+h*.58,-.32],.06);bar([w*.30,b+h*.05,-.33],[-w*.30,b+h*.58,-.33],.06);
  // the lamps: arms over the upper edge, long flat heads that look down on the picture
  for(const s of[-1,1]){const u=s*w*.25,y=b+h+f;bar([u,y-.05,-.02],[u,y+.24,.10],.05);bar([u,y+.23,.08],[u,y+.32,.98],.05);bar([u-.36,y+.30,1.02],[u+.36,y+.30,1.02],.13,.20);quad([[u-.33,y+.19,.94],[u+.33,y+.19,.94],[u+.33,y+.19,1.10],[u-.33,y+.19,1.10]],[0,-1,0],2);}
  this.c=[X,y0+b+h/2,Z];this.m=new Mesh(new Float32Array(v),[3,3,2,1],I);this.t=assetTex('judy_poster.webp',{mips:true,aniso:8});
  this.p=new Prog('cbillb',CITYFS+`in vec3 vP,vN;in vec2 vU;flat in float vM;in vec4 vA,vB;uniform sampler2D uPic;void main(){if(vP.y<uClip)discard;vec3 n=normalize(vN),e=normalize(uEye-vP),c;if(dot(n,e)<0.)n=-n;float hg=vP.y-cmap(vP.xz).x,g=cmap(vP.xz).w;
   if(vM>1.5)c=vec3(1.,.86,.66)*3.2;
   else if(vM>.5){vec3 q=textureGrad(uPic,vU,dFdx(vU)*.8,dFdy(vU)*.8).rgb*255.;float a=length(vec2((abs(vU.x-.5)-.25)*1.25,vU.y*.8+.05));c=D(q.r,q.g,q.b)*vec3(1.,.965,.91)*(.66+.30*exp(-a*a*3.2));}   // two soft pools of light, strongest near the lamps
   else{vec3 al=D(58.,60.,68.);float r=pow(1.-max(dot(n,e),0.),4.);c=al*(clight(n,g,hg)*.8+.05*max(0.,dot(n,normalize(vec3(.6,.4,-.6)))))+csky(reflect(-e,n))*(.05+.35*r);}
   o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in float aM;out vec3 vP,vN;out vec2 vU;flat out float vM;out vec4 vA,vB;void main(){vP=aP;vN=aN;vU=aU;vM=aM;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`);},
 draw(X){if(!JOURNEY||!this.m||X.pass==='pano'||GRID.baking||!X.vis(this.c,6))return;this.p.use({...X.u,uPic:this.t});this.m.draw();}};
CITY.part.billboard=BBOARD;CITY.order.splice(CITY.order.indexOf('houses')+1,0,'billboard');
