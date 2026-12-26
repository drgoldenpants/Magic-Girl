// ---------- the lamps along the race track (the one flight only) without blinking. She covers up to three metres from one picture to the next: a row of lamps every twelve or fourteen metres then
// goes bright and dark five or six times a second at every place of the picture. So the lamps under the roofs of the stands are one unbroken band of light with the same light in all, and the flood
// lights behind the barriers stand so far apart that at most two or three a second pass one place ----------
const RLAMP={EVERY:3,   // of the flood lights on the right only every third stands
 // where the row on the right goes on after its first part: [from, to) as numbers of masts, G: metres between two of them
 G:43.2,
 right(far,second,S_){return second?[10,floor(min(S_(1010)+far,722)/this.G)]:[Math.ceil(S_(812)/this.G),10];},
 // the band below the roof of a stand. X(z), y: its place, a0..b0: from where to where along the way, pd: metres between the lamps it stands for, gap: a piece without
 row({quad,sp,proj,S,X,y,a0,b0,pd,gap,wx,LQ}){for(const[p,q]of(gap?[[a0,min(b0,gap[0])],[max(a0,gap[1]),b0]]:[[a0,b0]]).map(([u,v])=>[u+1.5,v-7])/* under a roof that ends in a slant the band ends well before the edge, or it would stick out into the sky */){let u=max(p,S+1);const e=min(q,S+520);if(e-u<1)continue;const share=.53;
   // thinner than two pixels it is drawn wider and lets as much more through
   for(;u<e-.01;){const d=u-S,v=min(e,u+max(2,d*.22)),h=z=>max(.092,1.6*(z-S)/(H*NF)),ha=h(u),hb=h(v),k=.092/((ha+hb)/2);quad([[X(u),y-ha,-u],[X(v),y-hb,-v],[X(v),y+hb,-v],[X(u),y+ha,-u]],[[u,0],[v,0],[v,1],[u,1]],37,share*k);u=v;}
   // its glow: pieces that keep their distance from the eye, so that nothing of it moves from picture to picture
   let z=5;for(;z<520;){const n=z*1.22,c=S+(z+n)/2,m=(z+n)/2,on=min(LQ?sstep(p+m*.12,p+m*.36,c)/* a tower of stairs stands right before it */:sstep(p-m*.12,p+m*.12,c),1-sstep(q-m*.12,q+m*.12,c));if(on>0&&!(LQ&&(c<LQ.lo||c>LQ.hi))/* in the lap only the piece of road that lies here: a stand that is not there has no glow */){const A1=proj([X(S+z),y,-(S+z)]),B1=proj([X(S+n),y,-(S+n)]);if(A1[2]>.6&&B1[2]>.6){const dx=(A1[0]-B1[0])*ASP,dy=A1[1]-B1[1],L=Math.hypot(dx,dy),zz=m*20/wx(c),I=.62*on*min(1,3.2*NF/zz/(L/((n-z)/pd))+.40);if(L<4)sp.push((A1[0]+B1[0])/2,(A1[1]+B1[1])/2,L/1.55,3.4/zz*NF,Math.atan2(dy,dx),5,(A1[2]+B1[2])/2,0,.15*I,.26*I,.37*I,0);}}z=n;}}},
 // the roof of the first stand (39d): the same unbroken band, its glow in spots so close that they flow together, and a rafter only every 35 metres
 roof(A,glow,ZC,za,zb){for(let z=za-.05;z>zb+.05;){const e=max(z-5.885,zb+.05);A.quad([[-10.36,8.79,z],[-10.36,8.79,e],[-10.18,8.97,e],[-10.18,8.97,z]],[[0,0],[1,0],[1,1],[0,1]],6,3.4*.53);z=e;}
  for(let z=za-1.1;z>zb+.5;z-=2.2)glow.push([-10.2,8.8,z,3.2,.20*.19,.32*.19,.44*.19,0,1]);for(let z=za-6;z>zb+1;z-=35.3)A.bar([-13.2,6.9,z],[-9,9.5,z],.07,11);},
 // a lamp at the far end of the straight, only a few points wide: a soft disc (r: its radius in half heights of the picture) instead of a square whose hard edge falls on other points in every picture
 far(spr,p,r){const q=max(r,3.4/H);spr(p,q*2.5,q*2.5,0,4,2.8*(r/q)**2,[.95,1,1.05],0);},
 // a flood light that comes close: the bigger it is in the picture, the duller, so that its glow over the houses neither swells nor goes out when it leaves the picture, z: metres ahead
 near:z=>clamp(Math.pow(max(z,1)/140,1.3),.10,1),
 // the light of the masts on the car and on her, lm: [side, metres ahead, metres across]: the masts within reach share it, so that it swings softly from one to the next and neither jumps nor goes out between two
 side(lm,s,A){let W=0,d=[0,0,0];for(const m of lm)if(m[0]===s){const z=m[1]-A.k[0]+1,w=sstep(-45,-5,z)*(1-sstep(5,55,z));if(w>0){W+=w;d=V.mad(d,V.norm([m[2]-A.k[1],NH,-z]),w);}}return W>0?[min(1,W/.8),V.norm(d)]:[0,[s*.5,.8,-.3]];}};
