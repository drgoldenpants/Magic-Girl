// ---------- the green belt: between the two upper streets of the town a strip of ground is free all the way round. There lies a park: a winding path with lamps, steps down to the streets, lawns, beds, trees and round terraces
// with fountains lit from below (lawns and path are painted in the ground of 39a_city_sea.js, its lamps far off are in 39a_city_veins.js) ----------
CITY.belt={E:596,WELLS:[[45,1333],[303,1333],[-241,1269],[-387,1177],[-571,945],[-627,763],[-639,127],[-639,-79],[-641,-515],[-641,-997]],
 // the ways, as the roads of the plan are: points with their place along the way and its direction
 ways(){if(this.W)return this.W;const P=CITY.plan(),{X0,X1,Z0,Z1}=CITY,used=(x,z)=>{const i=(x-X0)/P.cs|0,j=(z-Z0)/P.cs|0;return i<0||j<0||i>=P.nx||j>=P.nz?9:P.occ[j*P.nx+i];},o=[],mk=q=>{if(q.length<4)return;let s=0;o.push({p:q.map((p,i)=>{if(i)s+=Math.hypot(p[0]-q[i-1][0],p[1]-q[i-1][1]);const a=q[max(0,i-1)],b=q[min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:p[0],z:p[1],y:CITY.H(p[0],p[1]),s,tx:(b[0]-a[0])/l,tz:(b[1]-a[1])/l};}),w:1.5,kind:'path',len:s});};
  const lv=s=>this.E+8*noise1(s*.013+3)+4*noise1(s*.041),main=[];{let x=-300,z=-1490,s=0;for(let i=0;i<40;i++){const g=CITY.grad(x,z),e=CITY.e(x,z)-this.E;x-=g[0]*e*.7;z-=g[1]*e*.7;}
   for(let i=0;i<1500;i++){const g=CITY.grad(x,z),e=CITY.e(x,z)-lv(s);x-=g[0]*e*.5;z-=g[1]*e*.5;if(z>300&&CITY.d(x,z)<18||x<X0+20)break;if(z>Z0+4)main.push([x,z]);x+=g[1]*3;z-=g[0]*3;s+=3;}}
  mk(main);
  // side ways to the streets above and below, swinging out a little
  const R=rng(4471);for(let i=25;i<main.length-10;i+=26+R()*22|0)for(const d of[-1,1]){let[x,z]=main[i];const q=[[x,z]],h=R()*6;for(let k=0;k<16;k++){const g=CITY.grad(x,z),a=.9*sin(k*.5+h);x+=(g[0]*d+g[1]*a)*3;z+=(g[1]*d-g[0]*a)*3;const u=used(x,z);if(u===2||u===9)break;q.push([x,z]);if(u===1)break;}if(used(...q.at(-1))===1)mk(q);}
  // a ring round every fountain
  for(const[x,z]of this.WELLS)mk(Array.from({length:35},(_,k)=>{const a=k/34*2*PI;return[x+14.2*cos(a),z+14.2*sin(a)];}));
  return this.W=o;},
 build({G,lamp,DECOR,WARM,WHITE}){const R=rng(9113),P=CITY.plan(),W=this.ways(),used=(x,z)=>{const i=(x-CITY.X0)/P.cs|0,j=(z-CITY.Z0)/P.cs|0;return i<0||j<0||i>=P.nx||j>=P.nz?9:P.occ[j*P.nx+i];},put=(k,x,z,s,y)=>DECOR[k].push(x,y??CITY.H(x,z)-.15,z,R()*7,s,R(),R(),1),well=(x,z)=>this.WELLS.some(w=>Math.hypot(w[0]-x,w[1]-z)<16);
  // trees along the main way, singly and in groups, at least three metres from it
  const M_=W[0].p,clear=(x,z)=>{for(const w of W)for(let i=0;i<w.p.length;i+=1)if(abs(w.p[i].x-x)<2.6&&abs(w.p[i].z-z)<2.6)return false;return true;};
  for(let i=2;i<M_.length;i++){const p=M_[i],k=noise1(i*.06+9)*.5+.5;for(let n=0;n<3;n++){if(R()>.35+.5*k)continue;const o=(R()<.5?-1:1)*(4+R()*17),a=(R()-.5)*3,x=p.x-p.tz*o+p.tx*a,z=p.z+p.tx*o+p.tz*a;if(used(x,z)||well(x,z)||!clear(x,z))continue;const q=R();put(q<.42?'oak':q<.6?'pine':q<.74?'cyp':'shr',x,z,.7+R()*.55);}}
  // the terraces of the fountains: a round wall in the slope, paving, a basin with its rim of white stone
  this.JETS=[];for(const[x,z]of[...this.WELLS,[43,189]]){const big=x===43,r=big?13:11,rb=big?9:7;let y=-1e9,lo=1e9;for(let k=0;k<16;k++){const a=k/16*2*PI,h=CITY.H(x+r*cos(a),z+r*sin(a));y=max(y,h);lo=min(lo,h);}y=mix(lo,y,.8)+.3;
   G.cyl(x,lo-2,z,r,r,y-lo+2,36,36,false);G.cyl(x,y-.02,z,r,r,.03,36,33,true);G.cyl(x,y,z,rb,rb,.62,36,35,false);G.cyl(x,y+.62,z,rb,rb-.55,.02,36,35,false);G.cyl(x,y+.38,z,rb-.55,rb-.55,.02,36,5,true);G.cyl(x,y+.62,z,rb-.55,rb-.55,.01,36,35,false);
   G.cyl(x,y,z,1.7,1.4,1.0,18,35,true);for(let k=0;k<8;k++){const a=(k+.5)/8*2*PI;lamp(x+(r-1)*cos(a),y+2.6,z+(r-1)*sin(a),.2,WARM,2.2);G.cyl(x+(r-1)*cos(a),y,z+(r-1)*sin(a),.06,.05,2.5,5,7,false);G.box(x+(r-2.4)*cos(a+.39),y,z+(r-2.4)*sin(a+.39),1.9,.45,.6,2,-a-.39+PI/2);}
   lamp(x,y+1.4,z,1.5,[.72,.88,1],1.1);const H=big?11:7.5;this.JETS.push(x,y+1,z,H, 0,0,.42,R());for(let k=0;k<14;k++){const a=k/14*2*PI,q=rb-1.5;this.JETS.push(x+cos(a)*q,y+.6,z+sin(a)*q,H*.36, -cos(a)*(q-1.9),-sin(a)*(q-1.9),.16,R());}}}};
// the jets: each a ribbon along the flight of the water, brightest where the lamp in the basin reaches it; its drops only as a slow drift in the light
CITY.part.jets={init(){const v=[],I=[],K=10;for(let i=0;i<=K;i++){v.push(i/K,-1,i/K,1);if(i){const o=i*2;I.push(o-2,o-1,o,o-1,o+1,o);}}this.m=new Mesh(new Float32Array(v),[2],I,CITY.belt.JETS,[4,4]);
  this.p=new Prog('cjets',CITYFS+`in vec3 vQ;in vec4 vC;void main(){float a=exp(-vQ.x*vQ.x*3.4),fw=fwidth(vQ.y),n=mix(.5,n2(vec2(vQ.x*1.4+vC.w*50.,vQ.y*1.3-uT*2.6)),1.-smoothstep(.3,1.2,fw));o=vec4(vC.rgb*a*(.45+1.1*n)*vQ.z,0.);vel=vec4(0.);}`,CITYVS+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;out vec3 vQ;out vec4 vC;
   void main(){float t=aQ.x,H=iA.w*(1.+.05*sin(uT*1.3+iB.w*40.)),h=4.*H*t*(1.-t);if(dot(iB.xy,iB.xy)<.01){t*=.5;h=H*(1.-pow(1.-aQ.x,2.));}vec3 p=iA.xyz+vec3(iB.x*t,h,iB.y*t),d=p-uEye;float l=length(d);d/=l;vec3 tg=normalize(vec3(iB.x,4.*H*(1.-2.*t)+.01,iB.y)),r=normalize(cross(d,tg)+vec3(1e-4,0.,0.));
    float w=iB.z*(1.+1.6*aQ.x),pr=max(w,uPx*l*.9);p+=r*aQ.y*pr*1.6;vQ=vec3(aQ.y*1.6,h+t*3.,smoothstep(0.,.03,aQ.x)*smoothstep(1.,.86,aQ.x));vC=vec4(vec3(.86,.94,1.)*1.15*exp(-h/max(H,.1)*.9)*w/pr*exp(-l*.0003),iB.w);gl_Position=uVP*vec4(p,1.);}`);},
 draw(){},glow(X){if(X.pass!=='main')return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);this.p.use(X.u);this.m.draw();}};
if(!CITY.order.includes('jets'))CITY.order.push('jets');
