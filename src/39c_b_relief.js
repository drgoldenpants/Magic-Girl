// ---------- what stands out from the walls of plaster and stone towers: piers, stacks of bay windows and balconies, ledges, cornices ----------
// Called by 39c_city_houses.js for every residential tower. Real shapes that never change with the distance; chances of their own, so nothing else in the city moves.
const RELIEF=(()=>{
let K=null;
const STONE=[226,214,194],pale=(c,k)=>c.map((v,i)=>v+([234,228,216][i]-v)*k),dim=(c,k)=>c.map(v=>v*k);
// a place on the wall: u metres along edge e, o metres before it
const at=(e,u,o)=>{const t=u/e.l;return[e.a[0]+(e.b[0]-e.a[0])*t+e.a[2]*o,e.a[1]+(e.b[1]-e.a[1])*t+e.a[3]*o];},turn=e=>Math.atan2(e.a[2],e.a[3]);
// places between the bays: every m-th, the same from both ends of a straight wall
function joints(e,m,fn){const w=e.S[2];if(e.flat){const n=Math.round(e.l/w);for(let k=0;k<=n;k++)if(min(k,n-k)%m===0)fn(clamp(k*w,.3,e.l-.3),k===0||k===n);}
 else for(let k=Math.ceil(e.q/w/m-1e-3)*m;k*w<e.q+e.l-1e-3;k+=m)fn(k*w-e.q,false);}
const axes=(e,m,p)=>{if(!e.flat)return[];const w=e.S[2],i0=Math.ceil(e.q/w-.02),n=Math.floor((e.q+e.l)/w+.02)-i0,o=[];for(let i=0;i<n;i++)if(min(i,n-1-i)%m===p)o.push(i0+i);return o;};
// a piece of wall with its own windows, o metres before the wall, in bay i (counted along the whole outline)
function pane(e,i,o,y0,y1,base,style,col,g0,far){const w=e.S[2],u=i*w,g=u-e.q,a=at(e,g+w*.03,o),b=at(e,g+w*.97,o),n=[e.a[2],0,e.a[3]],W=w*.94,s=i=>[e.S[0],e.S[1],i,far?4:style,g0];
 K.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],n,[[u+w*.03,y0-base],[u+w*.97,y0-base],[u+w*.97,y1-base],[u+w*.03,y1-base]],col,0,s(w));if(o<.3)return;
 for(const k of[0,1]){const p=k?b:a,q=at(e,g+w*(k?.97:.03),0),t=[(b[0]-a[0])/W*(k?1:-1),0,(b[1]-a[1])/W*(k?1:-1)],A=k?p:q,B=k?q:p,j=Math.round(u/w)*3+k+1;K.quad([[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],t,[[j*o,y0-base],[(j+1)*o,y0-base],[(j+1)*o,y1-base],[j*o,y1-base]],col,0,s(o));}}
// E: the outline of one tier with its bays, y0-y1: its walls, base: ground line, S: [seed, height of a floor, style, ground floor]; o: far, near, full, bal: slabs run round it already, first: the lowest tier
function tower(q,E,y0,y1,base,S,col,o){const seed=S[0],fh=S[1],g0=S[3],R=rng(46000+((q.seed*1e6)|0)),k=(seed*977*.713)%1,r=R(),r2=R(),r3=R(),r4=R(),pc=pale(col,.25+.5*R()),floors=[];for(let y=g0+base,j=1;y<y1-fh*.6;y+=fh,j++)if(y>=y0-.01)floors.push([y,j]);if(floors.length<4)return;
 const kind=o.bal?(r<.62?'fins':'none'):k<.28?(r<.42?'bays':r<.78?'balc':'piers'):k<.52?(r<.45?'ledges':r<.72?'balc':'bays'):k<.76?(r<.45?'piers':r<.78?'balc':'bays'):'piers',lo=o.first?floors[1][0]:y0+.1,hi=y1-.15;
 // cornices divide the height; near by a second, smaller one below each
 const every=5+(r2*5|0),st=r3<.5?STONE:pc;if(kind!=='ledges'&&kind!=='fins')floors.forEach(([y,j])=>{if(j%every===2){K.band(E,y-.34,.40,.50,st);if(!o.far)K.band(E,y-.56,.22,.20,st);}});if(!o.bal){K.band(E,y1-1.05,.26,.30,st);if(o.first)K.band(E,floors[0][0]-.30,.40,.42,st);}
 if(kind==='fins')for(const e of E)joints(e,2+(r2*2|0),u=>{const p=at(e,u,.46);K.box(p[0],y0,p[1],.16,hi-y0+.4,.90,pc,1,turn(e),15);});
 else if(kind==='piers'){const m=k>=.76?1:1+(r2*2.4|0),d=k>=.76?.55:.36,w=m===1?.40:.74;for(const e of E)joints(e,m,(u,c)=>{const p=at(e,u,d/2),a=turn(e);K.box(p[0],y0,p[1],w,hi-y0+.5,d,pc,1,a,15);if(!o.far||m>1){const q=at(e,u,d/2+.06);K.box(q[0],hi-.1,q[1],w+.24,.5,d+.24,st,1,a);}});}
 else if(kind==='ledges'&&!o.far)for(const[y]of floors)K.band(E,y-.30,.26,.55,pc);
 else if(kind==='bays'){const m=r2<.5?3:4,p=1+(r2*7|0)%2,dd=.85+.35*r3;for(const e of E)for(const i of axes(e,m,p)){const w=e.S[2],g=i*w-e.q,u=g+.5*w,a=turn(e),c=at(e,u,dd/2);pane(e,i,dd,lo,hi-fh*.55,base,1,col,g0,o.far);K.box(...((v)=>[v[0],hi-fh*.55,v[1]])(at(e,u,dd/2+.08)),w*.94+.30,.30,dd+.22,st,1,a);
   {const v=at(e,u,dd*.36);K.box(v[0],lo-.42,v[1],w*.70,.42,dd*.72,st,1,a);const P=[at(e,g+w*.03,0),at(e,g+w*.97,0),at(e,g+w*.97,dd),at(e,g+w*.03,dd)];K.quad(P.map(p=>[p[0],lo,p[1]]),[0,-1,0],[[0,0],[w,0],[w,dd],[0,dd]],col,1);}
   if(!o.far)for(const[y]of floors)if(y>lo+.5&&y<hi-fh*.55)K.box(c[0],y-.15,c[1],w*.94+.12,.17,dd+.06+dd*.0,st,1,a,15);}}
 else if(kind==='balc'&&!o.far){const m=r2<.4?2:r2<.75?3:4,p=(r2*9|0)%2,dd=1.25,look=r4<.34?0:r4<.64?1:2,cc=look===0?pc:look===1?[150,112,82]:[126,140,158];for(const e of E)for(const i of axes(e,m,p)){balconies(e,i,floors.filter(([y])=>y>lo-.01&&y<hi-fh),dd,st,cc,look,o);pane(e,i,.05,lo,hi-fh*.4,base,1,col,g0,false);}}}
// a stack of balconies before bay i: slab, front and cheeks. look: 0 plaster, 1 wood, 2 glass, 3 iron rails
function balconies(e,i,F,dd,st,cc,look,o,span=1){const w=e.S[2],W=w*span,g=i*w-e.q,x0=g+w*.03,x1=g+W-w*.03,A=at(e,x0,0),B=at(e,x1,0),a=turn(e),E=[{a:[A[0],A[1],e.a[2],e.a[3]],b:[B[0],B[1],e.a[2],e.a[3]],l:x1-x0,q:e.q+x0,flat:true,S:e.S}],pa=look===2?[126,140,158]:cc,pm=look===2?9:1;
 for(const[y,j]of F){K.balcony(E,y-.18,.24,dd,st,()=>true,j,e.S);const f=at(e,x0,dd-.05),h=at(e,x1,dd-.05),c=at(e,(x0+x1)/2,dd-.05);
  if(o.full&&look===2){K.glass(f[0],f[1],h[0],h[1],y+.06,.98);K.rail(f[0],f[1],h[0],h[1],y+1.02,[196,200,206]);}
  else if(look===3){K.grille(f[0],f[1],h[0],h[1],y+.06,.98);for(const s of[x0+.02,x1-.02]){const p=at(e,s,0),q=at(e,s,dd-.05);K.grille(p[0],p[1],q[0],q[1],y+.06,.98);}continue;}
  else K.box(c[0],y+.04,c[1],x1-x0,look===1?.94:.90,.09,pa,pm,a);
  for(const s of[x0+.03,x1-.03]){const v=at(e,s,dd/2);K.box(v[0],y+.04,v[1],.07,look===2?.92:.90,dd-.04,pa,pm,a);}}}
// flats with slabs running round: walls between the flats, some of the fronts closed. deep(y): how far the slab at y stands out, on: which edges have slabs
function flats(q,E,floors,s,deep,on,col,o){const seed=s[0],w=s[2],fh=s[1],R=rng(47000+((q.seed*1e6)|0)),m=2+(R()*2.3|0),pc=pale(col,.3+.5*R()),how=R(),r=R(),cc=r<.42?pc:r<.62?[156,118,86]:r<.80?dim(col,.72):[132,144,160],cm=r>=.80?9:1,hs=k=>{const v=Math.sin(k*12.9898+seed*78.2)*43758.5;return v-Math.floor(v);};
 for(const e of E){if(!on(e)||!e.flat)continue;const a=turn(e);for(let k=Math.ceil(e.u/w/m)*m;k*w<e.u+e.l-.25;k+=m){const u=k*w-e.u,end=u+m*w<e.l-.1,g=Math.round(k/m);if(u>.25)for(const y of floors){const d=deep(y)-.07,p=at(e,u,d/2);K.box(p[0],y+.08,p[1],.14,fh-.25,d,pc,1,a,11);}
   if(end)for(const[j,y]of floors.entries())if(how<.45?hs(g)<.38:how<.75?hs(j+31)<.30:hs(g*7+j*3)<.16){const p=at(e,u+m*w/2,deep(y)-.05);K.box(p[0],y+.08,p[1],m*w-.16,.92,.08,cc,cm,a);}}}}
// hotels: belts, corner piers, stacks of small balconies or of bay windows
function hotel(q,E0,y0,y1,base,s,col,o){const seed=s[0],fh=s[1],w=s[2],g0=s[4],R=rng(48000+((q.seed*1e6)|0)),r=R(),r2=R(),E=E0.map(e=>({...e,q:e.u,S:[s[0],s[1],w,s[3],g0]})),pc=pale(col,.35),floors=[];for(let y=g0+base,j=1;y<y1-fh*.6;y+=fh,j++)if(y>=y0-.01)floors.push([y,j]);if(floors.length<3)return;const n=floors.length,lo=o.first?floors[1][0]:y0+.1;
 for(const e of E)if(e.flat)for(const u of[.45,e.l-.45]){const p=at(e,u,.10);K.box(p[0],y0,p[1],.9,y1-y0-.3,.24,pc,1,turn(e),15);}
 if(o.first)K.band(E0,floors[1][0]-.34,.42,.46,STONE);K.band(E0,floors[n-1][0]-.30,.34,.40,STONE);
 const m=r2<.5?3:4,p=1+(r2*7|0)%2;for(const e of E){if(e.a[3]>.5)continue;for(const i of axes(e,m,p)){if(r<.55)balconies(e,i,floors.slice(1,-1),.62,STONE,pc,3,o);else{const g=i*w-e.q,a=turn(e),v=at(e,g+w/2,.30);pane(e,i,.70,lo,floors[n-1][0],base,1,col,g0,false);K.box(...(c=>[c[0],floors[n-1][0],c[1]])(at(e,g+w/2,.38)),w*.94+.26,.26,.90,STONE,1,a);K.box(v[0],lo-.36,v[1],w*.72,.36,.52,STONE,1,a);for(const[y]of floors.slice(2,-1)){const c=at(e,g+w/2,.36);K.box(c[0],y-.14,c[1],w*.94+.10,.16,.78,STONE,1,a,15);}}}}}
return{tower,flats,hotel,set tools(k){K=k;}};
})();
