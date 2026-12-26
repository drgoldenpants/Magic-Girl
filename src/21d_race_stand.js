// ---------- the open stand along the grid, in the one flight only: what lies and hangs about on the empty rows (the rows themselves: 39d_city_grid.js, init). Stairs with yellow edges between the blocks, rails along them and
// along the front, big cloths spread over the seats, banners down the back wall. Kinds 22 (stairs), 23 (cloth; extra: which colours and pattern) of FS_GRID ----------
const RSTAND={
 // the ways in: openings in the rows I0..I0+4, one in every other block, W metres wide; the seats there are left out, the steps cut away
 I0:4,W:2.6,PZ:32,in(x,z){const q=((-z)%32+32)%32;return x<-8.5-4*.78+.1&&x>-8.5-8*.78-.1&&Math.abs(q-9)<1.75;},
 // a light roof over the upper rows: cloth that sags between ribs, on columns that lean, held by masts and ropes. It ends before the big screen
 roof(G,za,zb,xb,yb){const B=8,XF=-15.4,YF=16.3,XR=xb+.35,YR=yb+3.7,e=[];for(let z=za-3;z-B>zb+40;z-=B)e.push(z);const p=(u,z,s)=>[mix(XR,XF,u),mix(YR,YF,u)+.55*sin(u*PI)-s*(.25+.75*u),z];
  e.forEach((z,i)=>{const n=6,m=5;for(let a=0;a<n;a++)for(let b=0;b<m;b++){const g=k=>.62*sin(k/n*PI),P=(k,j)=>p(j/m,z-B*k/n,g(k)),q=[P(a,b),P(a+1,b),P(a+1,b+1),P(a,b+1)];G.quad(q,[[a/n,b/m],[(a+1)/n,b/m],[(a+1)/n,(b+1)/m],[a/n,(b+1)/m]],24,i);}
   G.bar([XF,YF-.05,z],[XF,YF-.05,z-B],.11,10);G.bar([XR,YR-.05,z],[XR,YR-.05,z-B],.09,10);});
  const zs=[...e,e[e.length-1]-B];zs.forEach((z,i)=>{for(let b=0;b<5;b++)G.bar(p(b/5,z,.12),p((b+1)/5,z,.12),.10,26);G.bar([xb+.2,yb-.4,z],[XR+.3,YR-.1,z],.13,10);G.bar([xb+.3,yb+.5,z],p(.55,z,.2),.08,10);
   if(i%2===0){const t=[XR+1.1,YR+5.2,z];G.bar([XR+.4,YR,z],t,.12,10);G.bar(t,p(.98,z,-.1),.035,10);G.bar(t,p(.55,z,-.1),.035,10);G.bar(t,[xb-.6,YR-.6,z],.035,10);
    const id=i%4?1:4;for(let k=0;k<5;k++){const u=k/5,v=(k+1)/5,w=q=>.30*sin(q*6+z)*q,h=q=>.18*sin(q*4+z*2)*q;G.quad([[t[0]+w(u),t[1]-1.35-h(u),z-u*2.9],[t[0]+w(v),t[1]-1.35-h(v),z-v*2.9],[t[0]+w(v),t[1]+.25-h(v),z-v*2.9],[t[0]+w(u),t[1]+.25-h(u),z-u*2.9]],[[u,0],[v,0],[v,1],[u,1]],17,id);}}});},
 way(G,za,zb,x,y,w,h){const W=this.W/2,i0=this.I0;for(let k=Math.ceil(-za/32);;k++){const c=-k*32-9;if(c-3<zb)break;if(c+3>za)continue;const xa=x-i0*w,xe=x-(i0+4)*w,y0=y+i0*h,y1=y+(i0+4)*h+1.0,a=c+W,b=c-W;
   G.quad([[xa,y0+.01,a],[xa,y0+.01,b],[xe,y0+.01,b],[xe,y0+.01,a]],[[0,0],[1,0],[1,1],[0,1]],25,1,[0,1,0]);G.quad([[xe,y0,a],[xe,y0,b],[xe,y1,b],[xe,y1,a]],[[0,0],[1,0],[1,1],[0,1]],25,0,[1,0,0]);
   for(const[z,o]of[[a,.16],[b,-.16]]){const top=(X,q)=>[X,y0+1.0+(xa-X)/w*h,q],n=[0,0,o>0?-1:1];G.quad([[xa,y0-h,z],[xe,y0-h,z],top(xe,z),top(xa,z)],[[0,0],[1,0],[1,1],[0,1]],25,2,n);G.quad([top(xa,z),top(xe,z),top(xe,z+o),top(xa,z+o)],[[0,0],[1,0],[1,1],[0,1]],25,3,[0,1,0]);G.quad([[xa,y0-h,z],[xa,y0-h,z+o],top(xa,z+o),top(xa,z)],[[0,0],[1,0],[1,1],[0,1]],25,3,[1,0,0]);
    G.bar([xa,y0+1.35,z+o/2],[xe,y0+1.35+4*h,z+o/2],.03,10);}
   G.quad([[xe,y1,a+.16],[xe,y1,b-.16],[xe-.2,y1,b-.16],[xe-.2,y1,a+.16]],[[0,0],[1,0],[1,1],[0,1]],25,3,[0,1,0]);}},
 // za, zb: from where to where along the road, N rows of w metres and h metres height each, the first at x, y
 mesh(za,zb,N=19,x=-8.5,y=1.5,w=.78,h=.47){const G=new GridGeo(),X=i=>x-i*w,Y=i=>y+i*h,UP=V.norm([h,w,0]),rd=rng(815);
  // the stairs, two steps a row, and a rail on either side of them
  for(let z=-16*Math.ceil(-za/16);z>zb+1.4;z-=16){if(z>za)continue;const b=z-1.3;
   for(let i=0;i<N;i++){const p=(a,c,s,e)=>G.quad([[a,c,z],[a,c,b],[a-s,c+e,b],[a-s,c+e,z]],[[0,0],[1.3,0],[1.3,1],[0,1]],22,i,e?[1,0,0]:[0,1,0]);p(X(i)+.02,Y(i)+.012,.40,0);if(i<N-1){p(X(i)-.38,Y(i)+.012,.001,h/2);p(X(i)-.38,Y(i)+h/2+.012,.42,0);}}
   for(const q of[z+.06,b-.06]){G.bar([X(0)-.3,Y(0)+.98,q],[X(N-1)-.3,Y(N-1)+.98,q],.032,10);for(let i=0;i<N;i+=3)G.bar([X(i)-.3,Y(i),q],[X(i)-.3,Y(i)+.98,q],.028,10);}}
  // the front: a rail above the wall
  for(const e of[2.35,2.85])G.bar([-8.34,e,za],[-8.34,e,zb],.030,10);for(let z=za-1;z>zb;z-=4)G.bar([-8.34,1.85,z],[-8.34,2.85,z],.032,10);
  // cloths over the backs of the seats: they lie on them, sag a little between the rows
  for(let z=za-3,k=0;z>zb+10;k++){const L=5+4*rd(),n=3+floor(rd()*3),i0=1+floor(rd()*(N-n-2)),q=((-z)%16+16)%16;if(q<1.6||q+L>15.6){z-=q<1.6?1.7-q:16.2-q+1.4;continue;}
   const m=k%6+(floor(rd()*4))*8,S=n*2,P=(j,u)=>{const r=i0+j/2,o=j%2?-.10:0;return[x-r*w-.52,Y(0)+r*h+.89+o+.04*sin(u*5+j),z-L*u];};
   for(let j=0;j<S;j++)for(let a=0;a<4;a++){const u=a/4,v=(a+1)/4;G.quad([P(j,u),P(j,v),P(j+1,v),P(j+1,u)],[[u,j/S],[v,j/S],[v,(j+1)/S],[u,(j+1)/S]],23,m,UP);}
   z-=L+12+16*rd();}
  // long banners down the back wall, towards the promenade
  const xb=X(N)-.08,yt=Y(N-1)+.95;for(let z=za-4,k=2;z>zb+4;z-=7.5,k++)for(let j=0;j<3;j++){const f=q=>yt-5.6*q,o=q=>-.10*sin(q*4+k)*q;G.quad([[xb+o((j+1)/3),f((j+1)/3),z-2.3],[xb+o((j+1)/3),f((j+1)/3),z],[xb+o(j/3),f(j/3),z],[xb+o(j/3),f(j/3),z-2.3]],[[0,(j+1)/3],[1,(j+1)/3],[1,j/3],[0,j/3]],23,k%6+(k%4)*8,[-1,0,0]);}
  this.roof(G,za,zb,xb,y+(N-1)*h);this.way(G,za,zb,x,y,w,h);
  return G.mesh();}};
// for FS_GRID: paper scattered on the ground (p in metres) and the cloths; the light of the masts lies in pools on the stand (also for its seats)
const G_RSTAND=`float rsPool(float z,float zc){float q=(mod(z-zc+6.,38.)-19.)/11.;return .66+.62*exp(-q*q);}
vec3 rsConf(vec3 c,vec2 p){vec2 g=p/.27,i=floor(g),f=fract(g)-.5;float h=h12(ivec2(i)),e=max(fwidth(g.x),fwidth(g.y)),a=h*40.;f=mat2(cos(a),-sin(a),sin(a),cos(a))*(f-(vec2(fract(h*7.),fract(h*13.))-.5)*.4);vec2 q=smoothstep(vec2(.20,.12)+e*.5,vec2(.20,.12)-e*.5,abs(f));
 vec3 k=h>.86?vec3(236.,206.,60.):h>.74?vec3(226.,70.,110.):h>.62?vec3(70.,170.,226.):vec3(232.,236.,240.);return mix(c,k,q.x*q.y*step(.5,h)*smoothstep(1.1,.4,e)*.9);}
vec3 rsCloth(vec2 q,float m){float k=mod(m,8.),p=floor(m/8.);vec3 a=k<1.?vec3(150.,72.,44.):k<2.?vec3(30.,92.,196.):k<3.?vec3(214.,176.,44.):k<4.?vec3(92.,40.,74.):k<5.?vec3(22.,132.,124.):vec3(96.,60.,176.),b=k<1.?vec3(18.,30.,60.):k<2.?vec3(222.,150.,40.):k<3.?vec3(24.,44.,92.):k<4.?vec3(214.,170.,120.):k<5.?vec3(16.,34.,70.):vec3(90.,196.,204.);/* pairs of colours and patterns that are no country's flag */float t,e;
 if(p<1.){float x=q.y*2.5+abs(fract(q.x*3.)-.5)*1.1;e=fwidth(x);x=abs(fract(x)-.5);t=mix(smoothstep(.25+e,.25-e,x),.5,smoothstep(.3,.8,e));}else if(p<2.){float x=(q.x*1.6-q.y*.6)*3.;e=fwidth(x);x=abs(fract(x)-.5);t=mix(smoothstep(.22+e,.22-e,x),.44,smoothstep(.3,.8,e));}else if(p<3.){vec2 g=q*vec2(8.,4.);e=max(fwidth(g.x),fwidth(g.y));t=mix(step(.5,fract((floor(g.x)+floor(g.y))*.5)),.5,smoothstep(.4,1.,e))*step(.62,abs(q.x-.5)*2.);}else{float x=length((q-.5)*vec2(1.7,1.));e=fwidth(x);t=smoothstep(.30+e,.30-e,x)-smoothstep(.19+e,.19-e,x);}
 return mix(a,b,t)*(.42+.30*n2(vec2(q.x*7.+m*3.,q.y*5.))+.34*smoothstep(-.6,.9,sin(q.x*21.+3.*n2(vec2(q.x*3.+m,q.y*2.))))*smoothstep(.0,.25,q.y)+.12*sin(q.y*18.8));}
// the cloth of the roof: lit from below by lamps under it, seams, water marks; near its ribs it is darker
vec3 rsRoof(vec2 q,float i){float r=min(q.x,1.-q.x),w=max(fwidth(q.x),1e-4);return vec3(122.,136.,160.)*(.80+.26*n2(vec2(q.x*3.+i*7.,q.y*4.))+.10*n2(vec2(q.x*30.,q.y*3.+i)))*(.72+.28*smoothstep(.0,.16,r))*(1.-.18*smoothstep(.012+w,.012,abs(fract(q.y*3.)-.5)*.33));}
// the ways in: 0 the mouth, 1 its floor, 2 the side walls, 3 their tops
vec4 rsWay(vec2 q,float m){if(m<.5){float t=smoothstep(.98,.80,q.y)*smoothstep(.0,.06,q.x)*smoothstep(1.,.94,q.x),d=length((q-vec2(.5,.72))*vec2(1.,.8));return vec4(vec3(120.,112.,104.)*(1.-.7*t),t*(.10+.42*exp(-d*d*9.)));}
 if(m<1.5)return vec4(vec3(104.,100.,96.)*(.8+.3*n2(q*9.)),.10*smoothstep(.2,1.,q.y));if(m<2.5)return vec4(vec3(120.,118.,116.)*(.8+.25*n2(q*vec2(6.,3.))),.08*q.x);return vec4(vec3(140.,146.,154.),0.);}
`;
