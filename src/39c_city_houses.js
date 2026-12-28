// ---------- the city (scene E): all buildings on the lots of CITY.plan() ----------
// Three levels, chosen once per lot by how near the flight ever comes to it, so nothing ever changes shape: full (<75 m: balconies, shutters, rails, plants,
// dormers, terraces on the roofs), middle (<240 m: shape, slabs, cornices, roofs), far (one instanced box and roof). The facades are drawn by the shader:
// windows with a reveal and a room behind each (parallax), lamps, curtains, furniture, a cat on the sill; far away it goes over to its mean in steps, no flicker.
(()=>{
CITY.GLASS_X=-109;
const FULL=110,MID=330,CELL=110;
// materials: 0 facade, 1 stone and paint, 2 tiles, 3 slate, 4 glass curtain wall, 6 lamp (colour is light), 7 leaves, 8 pool, 9 metal, 10 sign
const WALL={0:[[244,226,188],[232,180,142],[248,238,214],[214,138,108],[238,208,150],[246,214,200],[240,232,220]],1:[[244,240,230],[240,228,206],[250,244,226],[238,222,210]],2:[[236,228,212],[226,206,180],[244,238,226],[222,196,170]],3:[[92,128,150],[108,140,148],[150,150,140]],4:[[244,234,212],[236,202,158],[232,222,206],[236,176,144]],5:[[248,232,200],[242,212,190],[250,242,222],[236,200,160]]};
const SHUT=[[58,116,86],[66,128,102],[46,96,72],[104,140,120],[84,112,140]],ROOF=[[196,104,72],[180,92,66],[208,126,84]],SLATE=[[118,119,124],[136,132,130],[94,136,120]],AWN=[[186,62,52],[36,86,132],[232,216,180],[46,118,96],[214,150,60]];
const CROWN=[[255,250,242],[250,252,250],[255,247,234],[244,248,255]];   // nearly white: warmer strips turn red through the film curve
const white=[244,240,230],stone=[222,208,180],dark=[44,48,56],metal=[140,144,150];
const pick=(a,r)=>a[min(a.length-1,(r*a.length)|0)];
// ---- footprint: a rectangle with round corners, walked so that the wall's u runs left to right seen from outside
function ring(w,d,r,k){r=min(r,w/2-.1,d/2-.1);const P=[],hw=w/2,hd=d/2,arc=(cx,cz,a0)=>{for(let i=0;i<=k;i++){const a=a0+i/k*PI/2;P.push([cx+Math.sin(a)*r,cz+Math.cos(a)*r,Math.sin(a),Math.cos(a)]);}};
 const side=(x0,z0,x1,z1,nx,nz)=>P.push([x0,z0,nx,nz],[x1,z1,nx,nz]);
 if(r<=0){side(-hw,hd,hw,hd,0,1);side(hw,hd,hw,-hd,1,0);side(hw,-hd,-hw,-hd,0,-1);side(-hw,-hd,-hw,hd,-1,0);}
 else{side(-hw+r,hd,hw-r,hd,0,1);arc(hw-r,hd-r,0);side(hw,hd-r,hw,-hd+r,1,0);arc(hw-r,-hd+r,PI/2);side(hw-r,-hd,-hw+r,-hd,0,-1);arc(-hw+r,-hd+r,PI);side(-hw,-hd+r,-hw,hd-r,-1,0);arc(-hw+r,hd-r,3*PI/2);P.push(P[0]);}
 let s=0;const E=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue;E.push({a,b,u:s,l,flat:a[2]===b[2]&&a[3]===b[3]});s+=l;}E.len=s;return E;}
// point and outward normal at u metres along a ring
function along(E,u){u=((u%E.len)+E.len)%E.len;let e=E[0];for(const q of E){e=q;if(u<=q.u+q.l)break;}const t=(u-e.u)/e.l,a=e.a,b=e.b,nx=mix(a[2],b[2],t),nz=mix(a[3],b[3],t),n=Math.hypot(nx,nz)||1;return[mix(a[0],b[0],t),mix(a[1],b[1],t),nx/n,nz/n,e];}
// ---- a builder for one cell of the map: position, normal, uv (metres), colour + material, [seed, floor height, bay width, style, ground floor]
// corners are kept as they go to the graphics card, 17 numbers each: a plain list of them would take more than twice the memory
class Corners{constructor(k=17){this.k=k;this.a=new Float32Array(k*96);this.length=0;}
 add(...q){const n=this.length,k=this.k;if(n+k>this.a.length){const b=new Float32Array(Math.ceil(this.a.length*1.6/k)*k);b.set(this.a);this.a=b;}this.a.set(q,n);this.length=n+k;}
 get all(){return this.a.subarray(0,this.length);}}
class Cell{constructor(){this.v=new Corners();this.g=new Corners();this.lo=[1e9,1e9,1e9];this.hi=[-1e9,-1e9,-1e9];}}
let B=null,L=null,GL=0;   // GL=20: what is built now stands in the light of lamps   // cell and lot being built
const S5=[0,3.2,3,0,0];
function vert(x,y,z,nx,ny,nz,u,v,col,mat,S,out){const c=L.c,s=L.s,X=c*x+s*z+L.q.x,Y=y+L.q.y,Z=-s*x+c*z+L.q.z;(out||B.v).add(X,Y,Z,c*nx+s*nz,ny,-s*nx+c*nz,u,v,col[0],col[1],col[2],mat===6||mat===10?mat:mat+GL,S[0],S[1],S[2],S[3],mat===13?S[4]+L.q.y:S[4]);
 const p=[X,Y,Z];for(let i=0;i<3;i++){B.lo[i]=min(B.lo[i],p[i]);B.hi[i]=max(B.hi[i],p[i]);}}
function quad(p,n,uv,col,mat,S=S5,out){for(const i of[0,1,2,0,2,3]){const m=n.length===3&&typeof n[0]==='number'?n:n[i];vert(...p[i],...m,...uv[i],col,mat,S,out);}}
// an upright or lying box in the lot's axes, turned by a about the vertical
function box(cx,y0,cz,w,h,d,col,mat=1,a=0,faces=31,S=S5){if(mat===6&&S===S5)S=CITYCALM.thin(w,h,d);const c=cos(a),s=sin(a),P=(x,z,y)=>[cx+c*x+s*z,y,cz-s*x+c*z],hw=w/2,hd=d/2,y1=y0+h,N=(x,z)=>[c*x+s*z,0,-s*x+c*z];
 const f=(x0,z0,x1,z1,n,l)=>quad([P(x0,z0,y0),P(x1,z1,y0),P(x1,z1,y1),P(x0,z0,y1)],n,[[0,0],[l,0],[l,h],[0,h]],col,mat,S);
 if(faces&1)f(-hw,hd,hw,hd,N(0,1),w);if(faces&2)f(hw,hd,hw,-hd,N(1,0),d);if(faces&4)f(hw,-hd,-hw,-hd,N(0,-1),w);if(faces&8)f(-hw,-hd,-hw,hd,N(-1,0),d);
 if(faces&16)quad([P(-hw,hd,y1),P(hw,hd,y1),P(hw,-hd,y1),P(-hw,-hd,y1)],[0,1,0],[[0,0],[w,0],[w,d],[0,d]],col,mat,S);}
// walls of a ring from y0 to y1; uv.y is the height above the ground floor line
function walls(E,y0,y1,col,mat,S0,base,on,S1){for(const e of E){const{a,b,u,l}=e,S=on&&on(e)?S1:S0;quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[[a[2],0,a[3]],[b[2],0,b[3]],[b[2],0,b[3]],[a[2],0,a[3]]],[[u,y0-base],[u+l,y0-base],[u+l,y1-base],[u,y1-base]],col,mat,S);}}
function lid(E,y,col,mat=1,S=S5){for(const{a,b}of E)quad([[0,y,0],[a[0],y,a[1]],[b[0],y,b[1]],[0,y,0]],[0,1,0],[[0,0],[a[0],a[1]],[b[0],b[1]],[0,0]],col,mat,S);}
// a ledge running round (or along the edges that pass `on`): from y to y+t, reaching out o metres
function band(E,y,t,o,col,on=()=>true,mat=1){const S=mat===6?CITYCALM.thin(t,o,9):S5;for(const e of E){if(!on(e))continue;const{a,b,l}=e,A=[a[0]+a[2]*o,a[1]+a[3]*o],C=[b[0]+b[2]*o,b[1]+b[3]*o],n=[[a[2],0,a[3]],[b[2],0,b[3]],[b[2],0,b[3]],[a[2],0,a[3]]],uv=[[0,0],[l,0],[l,t],[0,t]];
 quad([[A[0],y,A[1]],[C[0],y,C[1]],[C[0],y+t,C[1]],[A[0],y+t,A[1]]],n,uv,col,mat,S);quad([[a[0],y+t,a[1]],[b[0],y+t,b[1]],[C[0],y+t,C[1]],[A[0],y+t,A[1]]],[0,1,0],uv,col,mat,S);quad([[a[0],y,a[1]],[b[0],y,b[1]],[C[0],y,C[1]],[A[0],y,A[1]]],[0,-1,0],uv,col,mat,S);}}
// a balcony along the edges that pass `on`: its front is painted concrete, its top and underside (mat 16) know the windows behind them; j: floor that stands on it, s: what the wall was given
function balcony(E,y,t,o,col,on,j,s){for(const e of E){if(!on(e))continue;const{a,b,l}=e,u=e.S?e.q:e.u,S=e.S||s,A=[a[0]+a[2]*o,a[1]+a[3]*o],C=[b[0]+b[2]*o,b[1]+b[3]*o],n=[[a[2],0,a[3]],[b[2],0,b[3]],[b[2],0,b[3]],[a[2],0,a[3]]],uv=[[u,0],[u+l,0],[u+l,o],[u,o]];
 quad([[A[0],y,A[1]],[C[0],y,C[1]],[C[0],y+t,C[1]],[A[0],y+t,A[1]]],n,[[0,0],[l,0],[l,t],[0,t]],col,1);quad([[a[0],y+t,a[1]],[b[0],y+t,b[1]],[C[0],y+t,C[1]],[A[0],y+t,A[1]]],[0,1,0],uv,col,16,[S[0],S[1],S[2],S[3],j]);quad([[a[0],y,a[1]],[b[0],y,b[1]],[C[0],y,C[1]],[A[0],y,A[1]]],[0,-1,0],uv,col,16,[S[0],S[1],S[2],S[3],j+999]);}}
// a sloping strip from ring E0 (at y0) to ring E1 (at y1): roofs
function slope(E0,E1,y0,y1,col,mat,S){const n=min(E0.length,E1.length);for(let i=0;i<n;i++){const a=E0[i].a,b=E0[i].b,c=E1[i].b,d=E1[i].a,h=y1-y0,o=Math.hypot(a[0]-d[0],a[1]-d[1])+1e-3,l=Math.hypot(h,o),N=m=>[m[2]*h/l,o/l,m[3]*h/l];
 quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]],[N(a),N(b),N(b),N(a)],[[E0[i].u,0],[E0[i].u+E0[i].l,0],[E0[i].u+E0[i].l,l],[E0[i].u,l]],col,mat,S);}}
// thin rail: a bar between two points at height y. S[0]=-7 tells the vertex shader how thick it is: it never lies thinner than the distance between two samples of a pixel, or it would break into dashes that crawl
function rail(x0,z0,x1,z1,y,col=metal,t=.07){const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz);box((x0+x1)/2,y,(z0+z1)/2,l,t,t,col,9,Math.atan2(-dz,dx),31,[-7,t,0,0,0]);}
// an iron railing h metres high; its bars are drawn by their share of the pixel (FSG), so they never glitter
function grille(x0,z0,x1,z1,y,h,col=[58,60,68]){const nx=-(z1-z0),nz=x1-x0,l=Math.hypot(nx,nz)||1;quad([[x0,y,z0],[x1,y,z1],[x1,y+h,z1],[x0,y+h,z0]],[nx/l,0,nz/l],[[0,0],[l,0],[l,h],[0,h]],col,1,[-1,h,0,0,0],B.g);}
function glass(x0,z0,x1,z1,y,h){const nx=-(z1-z0),nz=x1-x0,l=Math.hypot(nx,nz)||1,n=[nx/l,0,nz/l];quad([[x0,y,z0],[x1,y,z1],[x1,y+h,z1],[x0,y+h,z0]],n,[[0,0],[l,0],[l,h],[0,h]],[170,200,220],1,S5,B.g);}
// ---- parts of a facade. a: where they look; seeds from the place, so no chance of the house is used up
const sdOf=(x,y,z)=>{const v=Math.sin(x*12.99+y*7.23+z*37.71)*4373.3;return v-Math.floor(v);};
// boards one over the other in a frame (shutters, screens); p: from board to board, f: frame; lamp: a wall lamp hangs before the front face
function louvre(x,y,z,w,h,t,col,a,p=.055,f=.055,both=0,lamp=0){const S=[sdOf(x,y,z),w,h,p,f];if(both||lamp){box(x,y,z,w,h,t,col,18,a,1,lamp?[S[0],w,h,p,-f]:S);if(both)box(x,y,z,w,h,t,col,18,a,4,S);}else box(x,y,z,w,h,t,col,18,a,1,S);box(x,y,z,w,h,t,col,1,a,26);}
// a window with its room (casement() in 39c_a_front.js); lit: 0 dark, 1 warm, 2 pale, 3 a lantern room; n: panes side by side
function win(x,y,z,w,h,a,lit,n=2,col=[240,234,220]){const c=cos(a),s=sin(a),P=(u,v)=>[x+c*u,y+v,z-s*u],g=GL;GL=0;quad([P(-w/2,0),P(w/2,0),P(w/2,h),P(-w/2,h)],[s,0,c],[[0,0],[w,0],[w,h],[0,h]],col,17,[sdOf(x,y,z),w,h,lit,n]);GL=g;}
// a wall W wide and H high with an opening w x h (its foot v0 above the wall's): nothing lies behind the window, so the two never fight for the same depth, however far away
function holed(x,y,z,W,H,w,h,v0,col,a,mat=1){const c=cos(a),s=sin(a),q=(u0,v0,u1,v1)=>quad([[x+c*u0,y+v0,z-s*u0],[x+c*u1,y+v0,z-s*u1],[x+c*u1,y+v1,z-s*u1],[x+c*u0,y+v1,z-s*u0]],[s,0,c],[[u0+W/2,v0],[u1+W/2,v0],[u1+W/2,v1],[u0+W/2,v1]],col,mat);q(-W/2,0,-w/2,H);q(w/2,0,W/2,H);q(-w/2,0,w/2,v0);q(-w/2,v0+h,w/2,H);}
// a window with frame, sill and lintel in an opening of the wall
function framed(x,y,z,w,h,a,lit,n,col=stone){const c=cos(a),s=sin(a),at=(u,o)=>[x+c*u+s*o,z-s*u+c*o];win(...((q)=>[q[0],y,q[1]])(at(0,-.05)),w+.02,h+.02,a,lit,n);for(const k of[-1,1]){const q=at(k*(w/2+.08),.05);box(q[0],y-.02,q[1],.16,h+.04,.12,col,1,a);}let q=at(0,.09);box(q[0],y-.12,q[1],w+.5,.12,.24,col,1,a);q=at(0,.07);box(q[0],y+h,q[1],w+.42,.18,.18,col,1,a);}
// a dormer: x,z the middle of its front, y its foot; it reaches dep metres back into the roof. gable: with a small pediment, else under a lid of metal
function dormer(x,y,z,a,w,h,dep,col,roof,lit,gable,mat=3,S=S5){const c=cos(a),s=sin(a),at=(u,o)=>[x+c*u+s*o,z-s*u+c*o],W=w+.50,p=at(0,-dep/2),y0=y+h+.40;box(p[0],y,p[1],W,h+.40,dep,col,1,a,10);holed(x,y,z,W,h+.40,w,h,.16,col,a);framed(x,y+.16,z,w,h,a,lit,2,col);
 if(gable){const e=W/2+.17,g=W*.34,P=(u,v,o)=>{const q=at(u,o);return[q[0],y0+v,q[1]];},l=Math.hypot(e,g);for(const k of[-1,1]){quad([P(k*e,-.05,.24),P(0,g,.24),P(0,g,-dep),P(k*e,-.05,-dep)],[c*k*g/l,e/l,-s*k*g/l],[[0,0],[0,l],[dep,l],[dep,0]],roof,mat,S);quad([P(k*e,-.05,.24),P(0,g,.24),P(0,g-.13,.24),P(k*e,-.18,.24)],[s,0,c],[[0,0],[l,0],[l,.13],[0,.13]],col,1);quad([P(k*e,-.18,.24),P(0,g-.13,.24),P(0,g-.13,-.0),P(k*e,-.18,-.0)],[-c*k*g/l*0,-1,0],[[0,0],[l,0],[l,.24],[0,.24]],col,1);}
  quad([P(-W/2,0,0),P(W/2,0,0),P(0,g-.12,0),P(0,g-.12,0)],[s,0,c],[[0,0],[W,0],[W/2,g],[W/2,g]],col,1);}
 else{const q=at(0,-dep/2+.10);box(q[0],y0,q[1],W+.30,.11,dep+.20,roof,mat===14?14:mat,a,31,S);}}
// a cooling unit on two brackets, with its pipe
function aircon(x,y,z,a){const c=cos(a),s=sin(a),at=(u,o)=>[x+c*u+s*o,z-s*u+c*o],S=[sdOf(x,y,z),.84,.60,0,0];box(x,y,z,.84,.60,.32,[222,222,218],9,a,30);box(x,y,z,.84,.60,.32,[222,222,218],19,a,1,S);for(const k of[-.28,.28]){const q=at(k,-.02);box(q[0],y-.05,q[1],.05,.05,.42,dark,9,a);}const q=at(.47,-.12);box(q[0],y-.55,q[1],.045,.85,.045,[214,210,200],1,a);}
// a cloth on a line: hangs from height y, in folds
function linen(x,y,z,w,h,col,a){const c=cos(a),s=sin(a),k0=sdOf(x,y,z),n=6,m=3,st=k0<.30?[240,236,226]:null,at=(i,j)=>{const u=i/n,v=j/m,o=(.055*sin(u*7.5+k0*40)+.03*sin(u*17+k0*90))*(.25+.75*v)+.05*v*v*sin(k0*60),X=(u-.5)*w*(1-.05*v);return{p:[x+c*X+s*o,y-v*h-.03*sin(u*PI)*(1-v),z-s*X+c*o],o};};
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const A=at(i,j+1),B_=at(i+1,j+1),C=at(i+1,j),D=at(i,j),g=(i,j)=>{const q=(at(min(n,i+1),j).o-at(max(0,i-1),j).o)/(w/n*2);return V.norm([s-c*q,.12,c+s*q]);};quad([A.p,B_.p,C.p,D.p],[g(i,j+1),g(i+1,j+1),g(i+1,j),g(i,j)],[[0,0],[w/n,0],[w/n,h/m],[0,h/m]],st&&i%2?st:col,1);}}
// gutter along the eaves (o: how far out) and pipes that bring the rain down at both ends of each front
function gutters(E,y1,y0,o,on,col=[132,138,140]){for(const e of E){if(!e.flat||e.l<5||!on(e))continue;const a=Math.atan2(e.a[2],e.a[3]),nx=e.a[2],nz=e.a[3],at=(u,q)=>[mix(e.a[0],e.b[0],u/e.l)+nx*q,mix(e.a[1],e.b[1],u/e.l)+nz*q];let p=at(e.l/2,o+.07);box(p[0],y1,p[1],e.l+.1,.13,.14,col,9,a);for(const u of[.32,e.l-.32]){p=at(u,.09);box(p[0],y0,p[1],.10,y1-y0-.35,.10,col,9,a,15);p=at(u,(o+.10)/2);box(p[0],y1-.40,p[1],.10,.10,o+.02,col,9,a);p=at(u,o+.05);box(p[0],y1-.40,p[1],.10,.42,.10,col,9,a,15);for(let y=y0+1.6;y<y1-1;y+=2.9){p=at(u,.09);box(p[0],y,p[1],.15,.05,.15,col,9,a);}}}}
// small blocks under the eaves, and corner stones, on the old houses near her way
function dentils(E,y,on,col){for(const e of E){if(!e.flat||!on(e))continue;const a=Math.atan2(e.a[2],e.a[3]),n=Math.round(e.l/.56);for(let i=0;i<n;i++){const t=(i+.5)/n;box(mix(e.a[0],e.b[0],t)+e.a[2]*.17,y,mix(e.a[1],e.b[1],t)+e.a[3]*.17,.20,.20,.34,col,1,a,11);}}}
function quoins(E,y0,y1,on,col){for(const e of E){if(!e.flat||!on(e))continue;const a=Math.atan2(e.a[2],e.a[3]),n=Math.round((y1-y0)/.46),h=(y1-y0)/n;for(let i=0;i<n;i++)for(const k of[0,1]){const w=(i+k)%2?.34:.56,u=k?e.l-w/2:w/2,t=u/e.l;box(mix(e.a[0],e.b[0],t)+e.a[2]*.02,y0+i*h,mix(e.a[1],e.b[1],t)+e.a[3]*.02,w,h-.035,.05,col,1,a);}}}
// ---- the houses she glides past (FINE): real leaves, furniture, screens and posts. All of it by chances of its own, so nothing else in the city moves
let FINE=null,FINE_=null;   // the random numbers of the house being built, or null
// leaves: each a small lozenge, folded along its middle, turned to its own side
const LEAF=[[66,94,50],[88,112,56],[56,82,54],[108,122,66],[92,108,82]],BLOOM=[[226,58,70],[244,140,168],[250,198,84],[186,116,214],[250,244,236],[240,110,60]];
// one card of leaves (39c_d_green.js): p its root, e where it grows to, n its face, w x l metres, kind 0 broad leaves, 1 a frond, 2 small leaves, 3 blossoms; h: 0 deep inside the plant - 1 outside
function twig(p,e,n,w,l,kind,col,h=1,bend=.2){const c=L.c,s=L.s,t=a=>[c*a[0]+s*a[2],a[1],-s*a[0]+c*a[2]],P=t(p),E=t(V.norm(e)),N=t(V.norm(n));P[0]+=L.q.x;P[1]+=L.q.y;P[2]+=L.q.z;(B.l||(B.l=new Corners(GREEN.STRIDE))).add(P[0],P[1],P[2],l,E[0],E[1],E[2],w,col[0]/255,col[1]/255,col[2]/255,clamp(h)+(GL?2:0),N[0],N[1],N[2],kind+min(.95,bend));
 for(let i=0;i<3;i++){B.lo[i]=min(B.lo[i],P[i]-l);B.hi[i]=max(B.hi[i],P[i]+l);}}
// a round, tall or pointed plant from y up, r metres to each side: twigs all round, the inner and lower ones in the dark. Its chances come from its place, so nothing else in the city moves with it
function foliage(x,y,z,r,o={}){const Q=rng(1+(sdOf(x+L.q.x,y,z+L.q.z)*1e7|0)),n=o.n||clamp(Math.round(7+r*28),9,34),ry=r*(o.tall||1),kind=o.kind!=null?o.kind:Q()<.5?0:2,c=o.col||pick(LEAF,Q()),bl=o.bloom,m=bl?Math.ceil(n*.4):0;
 for(let i=0;i<n+m;i++){const fl=i>=n,f=fl?(i-n+.5)/m:(i+.5)/n,v=fl?1-1.1*f:1-1.75*f,g=(fl?i*1.9:i*2.39996)+Q()*.8,u=Math.sqrt(max(0,1-v*v)),d=[u*Math.cos(g),v,u*Math.sin(g)],t=o.cone?clamp(.66-.52*v,.10,1):1,k=(fl?.62:.16)+.36*Q(),P=[x+d[0]*r*k*t,y+ry*(1+v*k*(o.tall>1?1.25:1)),z+d[2]*r*k*t],e=V.norm([d[0]*.8+(Q()-.5)*.7,d[1]*.55+.42+(o.cone?.6:0),d[2]*.8+(Q()-.5)*.7]);let q=[d[0]+(Q()-.5)*.9,d[1]+.25,d[2]+(Q()-.5)*.9];const a=q[0]*e[0]+q[1]*e[1]+q[2]*e[2];q=[q[0]-e[0]*a+1e-3,q[1]-e[1]*a+1e-3,q[2]-e[2]*a];
  const l=r*(o.cone?.62:.80)*(.8+.45*Q())*(fl?.62:1);if(fl)twig([P[0]-e[0]*l*.35,P[1]-e[1]*l*.35,P[2]-e[2]*l*.35],e,[d[0]+.01,d[1]+.4,d[2]],l,l,3,bl,.9,.05);else twig(P,e,q,l*(o.cone?.8:.95),l,kind,c.map(b=>b*(.86+.28*Q())),.18+.82*(.35+.65*(v*.5+.5))*(.55+1.1*k),.12+.18*Q());}}
function pot(x,y,z,r,h,col){turned(x,y,z,[[r*.70,0],[r*.80,h*.1],[r,h*.88],[r*1.10,h*.90],[r*1.10,h],[r*.90,h*.90]],col,1,8);}
// as many chances drawn from Q as the plants of single leaves took: the chairs, lamps and cats on the balconies stay where they were
function bush(x,y,z,r,Q,o={}){const c=pick(LEAF,Q()),n=o.n||30,bl=o.bloom;for(let i=0;i<n;i++){for(let k=0;k<5;k++)Q();if(bl&&1-2*(i+.5)/n>-.35&&Q()<.42)for(let k=0;k<3;k++)Q();}foliage(x,y,z,r,{col:c,tall:o.tall,cone:o.cone,bloom:bl,kind:o.kind,n:o.cards});}
function fern(x,y,z,r,Q){const c=pick(LEAF,Q()),n=9+Q()*5|0;for(let i=0;i<n;i++){const a=i/n*2*PI+Q()*.5,up=.55+.6*Q(),l=r*(1.1+.7*Q())*1.25,e=V.norm([Math.cos(a)*.62,up*1.25,Math.sin(a)*.62]);twig([x,y,z],e,[-e[0]*e[1],e[0]*e[0]+e[2]*e[2]+.02,-e[2]*e[1]],l*.46,l,1,c,.55+.45*(i%3)/2,.30+.25*(i%2));}}
function fplant(x,y,z,r,Q){const o=GL,k=Q(),c=pick([[186,104,66],[226,214,196],[92,104,116],[150,150,146],[206,150,92]],Q()),h=.24+r*.4;GL=20;pot(x,y,z,r*.62,h,c);if(k<.30)bush(x,y+h*.8,z,r*.85,Q);else if(k<.52)bush(x,y+h*.8,z,r*.8,Q,{bloom:pick(BLOOM,Q())});else if(k<.72)bush(x,y+h*.85,z,r*.72,Q,{tall:1.9,cone:1,n:44});else fern(x,y+h*.85,z,r*1.15,Q);GL=o;}
function trough(x,z,y,w,a,Q,col){const o=GL,c=cos(a),s=sin(a);GL=20;box(x,y,z,w,.24,.26,col||[150,96,70],1,a);box(x,y+.2,z,w+.05,.05,.31,(col||[150,96,70]).map(k=>k*1.12),1,a);const b=pick(BLOOM,Q());for(let u=-w/2+.13;u<w/2-.05;u+=.22)bush(x+c*u,y+.17,z-s*u,.15,Q,{n:12,bloom:Q()<.8?b:null});
 for(let u=-w/2+.1;u<w/2;u+=.17+Q()*.12){const P=[x+c*u+s*.10,y+.26,z-s*u+c*.10],g=pick(LEAF,Q()),n=1+Q()*4|0;for(let j=0;j<n;j++){Q();Q();}twig(P,[s*.30+c*(u*7%.3-.15),-1,c*.30-s*(u*7%.3-.15)],[s,.45,c],.24,.20+.12*n,2,g,.75,.0);}GL=o;}
const WOOD=[[166,118,76],[126,88,60],[196,158,112]],CUSH=[[58,104,150],[206,92,74],[236,226,204],[222,178,84],[78,142,130],[176,120,160]];
function chair(x,y,z,a,Q,cu){const c=cos(a),s=sin(a),w=pick(WOOD,Q()),at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];for(const[u,v,h]of[[-.21,-.21,.88],[.21,-.21,.88],[-.21,.21,.42],[.21,.21,.42]]){const p=at(u,v);box(p[0],y,p[1],.04,h,.04,w,1,a);}box(x,y+.40,z,.47,.04,.47,w,1,a);box(x,y+.44,z,.42,.07,.42,cu,1,a);for(const h of[.56,.68,.80]){const p=at(0,-.21);box(p[0],y+h,p[1],.42,.06,.03,w,1,a);}}
function table(x,y,z,Q){const w=pick(WOOD,Q());turned(x,y,z,[[.22,0],[.22,.03],[.035,.05],[.03,.68],[.33,.70],[.34,.73],[0,.735]],w,1,10);const k=Q();if(k<.4){lamp(x,y+.75,z,[255,206,140],.09);box(x,y+.84,z,.12,.02,.12,dark,9);}else if(k<.8){const o=GL;GL=20;turned(x+.05,y+.735,z,[[.035,0],[.05,.05],[.03,.12],[.035,.15]],[90,140,170],1,8);bush(x+.05,y+.86,z,.09,Q,{n:14,bloom:pick(BLOOM,Q())});GL=o;}turned(x-.14,y+.735,z+.08,[[.03,0],[.04,.09],[.032,.09],[0,.02]],white,1,8);}
// one floor of balconies: posts and foot of the glass, screens between the flats, and what the people who live here have put out
function furnish(E,y,oo,cw0,fh,on,Q){const gl0=GL;GL=20;const cu0=pick(CUSH,Q());for(const e of E){const cw=e.S?e.S[2]:cw0,ap=cw*2,eu=e.S?e.q:e.u;if(!on(e)||!e.flat||e.l<3)continue;const{a,l}=e,nx=a[2],nz=a[3],wx=L.c*nx+L.s*nz,wz=L.c*nz-L.s*nx;if(wz<-.5||wx*(60-L.q.x)<0&&abs(wx)>.5)continue;   // she flies up the street and never sees the backs
  const tx=nz,tz=-nx,ang=Math.atan2(nx,nz),at=(u,o)=>[a[0]+(e.b[0]-a[0])*u/l+nx*o,a[1]+(e.b[1]-a[1])*u/l+nz*o];
  for(let u=.02;u<l;u+=1.35){const p=at(u,oo*.95-.03);box(p[0],y,p[1],.05,1.03,.05,[120,126,136],9,ang,15);}{const p=at(l/2,oo*.95-.02);box(p[0],y,p[1],l,.07,.07,[120,126,136],9,ang);}
  const u0=(ap-(eu%ap))%ap;for(let u=u0;u<l-.3;u+=ap){const w=oo*.82,p=at(u,w/2);for(let k=0;k<7;k++)Q();louvre(p[0],y+.06,p[1],w,1.98,.05,[[186,140,96],[150,108,74],[214,204,186]][cu0[0]%3|0],Math.atan2(-nz,nx),.085,.06,1,u>=.5?1:0);
   if(u<.5)continue;const s=at(u-.35,.14);box(s[0],y+1.75,s[1],.10,.24,.10,dark,9,ang);lamp(s[0]+nx*.02,y+1.79,s[1]+nz*.02,[255,214,156],.12);}
  for(let g=u0-ap;g<l;g+=ap){const f=max(g,0)+.35,t=min(g+ap,l)-.35,L_=t-f;if(L_<1.2)continue;const k=Q(),cu=pick(CUSH,Q()),big=oo>.85,m=(f+t)/2,o=min(oo*.5,.55);
   if(big&&k<.40){let p=at(m,o);table(p[0],y,p[1],Q);p=at(m-.68,o);chair(p[0],y,p[1],ang+PI/2-.25*Q(),Q,cu);p=at(m+.68,o);chair(p[0],y,p[1],ang-PI/2+.25*Q(),Q,cu);}
   else if(big&&k<.58&&L_>2.2){const p=at(m,o),wd=pick(WOOD,Q());box(p[0],y+.22,p[1],1.5,.09,.6,wd,1,ang);
    // a sofa with a wooden frame: legs, arms, two cushions to sit on, two to lean against with a gap between them
    for(const s of[-.72,.72]){for(const f_ of[-.25,.25]){const q=at(m+s,o+f_);box(q[0],y,q[1],.06,.56,.06,wd,1,ang);}const q=at(m+s,o);box(q[0],y+.56,q[1],.09,.05,.62,wd,1,ang);}
    for(const s of[-.345,.345]){const q=at(m+s,o+.04),b_=at(m+s,o-.22);box(q[0],y+.31,q[1],.66,.13,.52,cu,1,ang);box(b_[0],y+.44,b_[1],.64,.38,.14,cu.map(v=>v*.86),1,ang);}{const q=at(m,o-.31);box(q[0],y+.31,q[1],1.5,.46,.04,wd,1,ang);}for(const s of[-.5,.42]){const z_=at(m+s,o-.10);box(z_[0],y+.46,z_[1],.32,.30,.12,pick(CUSH,Q()),1,ang+.2);}}
   else{const n=1+Q()*3|0;for(let i=0;i<n;i++){const p=at(f+L_*(i+.5+(Q()-.5)*.4)/n,o*(.7+.5*Q()));fplant(p[0],y,p[1],.24+.20*Q(),Q);}}
   for(const c of[f+.15,t-.15])if(Q()<.62){const p=at(c,o*.75);fplant(p[0],y,p[1],.22+.24*Q(),Q);}
   if(Q()<.42){const w=min(L_*.8,1.2+Q()*1.6),p=at(m+(Q()-.5)*(L_-w),oo*.95-.22);trough(p[0],p[1],y+.60,w,ang,Q,Q()<.5?[226,218,204]:null);}
   else if(Q()<.30){const w=.7+Q()*.5,p=at(f+.5+Q()*(L_-1),oo*.95),c=pick(CUSH,Q());box(p[0],y+.42,p[1],w,.65,.035,c,1,ang);box(p[0]+nx*.004,y+.55,p[1]+nz*.004,w*1.004,.07,.036,white,1,ang);box(p[0],y+1.04,p[1],w,.05,.10,c,1,ang);}
   // a string of small lamps under the slab above
   if(Q()<.38)for(let i=0,n=L_/.32|0;i<=n;i++){const q=i/n,p=at(f+L_*q,oo*.86);bulb(p[0],y+fh-.42-.22*4*q*(1-q),p[1],[255,216,160],.055);}
   // a hanging basket
   if(Q()<.30){const p=at(f+.4+Q()*(L_-.8),oo*.62),h=y+fh-.95;box(p[0],h+.1,p[1],.012,.65,.012,dark,9);const o_=GL;GL=20;turned(p[0],h-.12,p[1],[[0,0],[.13,.04],[.17,.16],[.0,.16]],[120,84,58],1,8);bush(p[0],h-.02,p[1],.19,Q,{n:30,bloom:Q()<.6?pick(BLOOM,Q()):null});GL=o_;}}}GL=gl0;}
// a plant: two crossed lumps of leaves
function plant(x,y,z,r,R){if(FINE){for(let k=0;k<5;k++)R();if(FINE!==1)fplant(x,y,z,max(.22,r*.75),FINE);return;}
 if(RICH&&!NL&&(r>.42||RICH>1)){for(let k=0;k<5;k++)R();const Q=LEAVES,big=r>.58,g=GL;if(Q()<.72)GL=20;if(!big)box(x,y,z,r*.9,.34,r*.9,pick([[176,104,70],[214,204,188],[104,112,122]],Q()));foliage(x,y+(big?r*.12:.28),z,r*(big?1.05:.90),{col:pick(LEAF,Q()),n:big?20:11,tall:big&&Q()<.3?1.5:1,bloom:Q()<.22?pick(BLOOM,Q()):null});GL=g;return;}
const col=pick([[58,82,50],[74,94,52],[50,74,54],[92,102,60]],R());for(let k=0;k<4;k++)R();foliage(x,y,z,r*.95,{col,n:NL?4:r>.55?9:6,tall:1.1});}
// where somebody might sit: a chair with a cushion, a pot with a small tree, or a lantern on the floor (the houses are lived in, but nobody is out)
function thing(x,y,z,R){const k=R(),c=pick([[40,74,110],[150,60,50],[220,214,200],[196,150,60],[60,110,100]],(k*7.3)%1);if(k<.42&&FINE&&FINE!==1)plant(x,y,z,.44,R);else if(k<.42){box(x,y,z,.40,.38,.40,[176,92,58]);box(x,y+.38,z,.05,.5,.05,[90,66,46]);plant(x,y+.62,z,.36,R);}else if(k<.80){box(x,y,z,.46,.40,.46,[120,90,64]);box(x,y+.40,z,.44,.10,.44,c);box(x,y+.42,z-.22,.46,.52,.06,[120,90,64]);}else{box(x,y,z,.24,.05,.24,dark);lamp(x,y+.05,z,[255,206,140],.20);box(x,y+.27,z,.26,.05,.26,dark);}}
// a small round bulb with a soft glow; in the copy for the image in the water a plain little box
function bulb(x,y,z,col,s,k=1.5){if(NL){lamp(x,y,z,col,s);return;}LAMPS.push(...spot(x,y+s/2,z),s*.62,col[0]/255*k,col[1]/255*k*.86,col[2]/255*k*.70,0);}
function lamp(x,y,z,col=[255,228,190],s=.22){box(x,y,z,s,s,s,col,6,0,31,[s,3.2,3,0,0]);}
// ---- what stands on a flat roof
function roofStuff(y,w,d,R,full,tall){const hw=w/2-.6,hd=d/2-.6,rx=()=>(R()*2-1)*hw*.8,rz=()=>(R()*2-1)*hd*.8;
 {const x=rx()*.5,z=rz()*.5,sw=3+R()*2,sh=2.6+R()*1.6;box(x,y,z,sw,sh,sw*.8,pick([white,stone,[150,150,156]],R()));box(x,y+sh,z,sw+.3,.18,sw*.8+.3,metal);win(x+sw*.2,y+.02,z+sw*.4+.02,.95,2.05,0,1,1);}
 for(let i=0,n=full?3+R()*5:2;i<n;i++){const x=rx(),z=rz();box(x,y,z,1.1+R(),.7+R()*.4,.8+R()*.6,metal,9);if(full){box(x,y+1.1,z,.5,.08,.5,dark,9);}}
 for(let i=0,n=1+R()*3;i<n;i++){const x=rx(),z=rz(),h=2.5+R()*(tall?9:4);box(x,y,z,.09,h,.09,dark,9);if(full)for(let k=1;k<4;k++)box(x,y+h*(.55+k*.13),z,.9-k*.18,.04,.04,dark,9);if(tall)lamp(x,y+h,z,[255,40,30],.3);}
 if(R()<.6&&w>10){const x=rx()*.4,z=rz()*.4+hd*.25;GL=20;   // a terrace with lamps, parasols, chairs and plants
  box(x,y,z,min(w*.75,11),.08,min(d*.55,7),[176,132,94]);const um=pick(AWN,R());box(x-1.4,y,z,.07,2.2,.07,metal,9);for(let k=0;k<6;k++){const a=k*PI/3,b=a+PI/3;quad([[x-1.4,y+2.6,z],[x-1.4+Math.cos(a)*1.4,y+2.1,z+Math.sin(a)*1.4],[x-1.4+Math.cos(b)*1.4,y+2.1,z+Math.sin(b)*1.4],[x-1.4,y+2.6,z]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],um,1);}
  for(let k=0;k<5;k++)lamp(x-2.8+k*1.4,y+2.45+.25*Math.abs(k-2)*.5,z-2,[255,228,190],.13);rail(x-3,z-2,x+3,z-2,y+2.55,dark,.02);box(x+1.2,y,z+.4,1.1,.55,.7,white);if(full){for(let k=0;k<2+R()*4;k++)thing(x+(R()*5-2.5),y,z+(R()*3-1.5),R);}
  for(let k=0;k<4;k++){box(x-2.7+k*1.8,y,z+2.2,.7,.4,.5,[120,90,70]);plant(x-2.7+k*1.8,y+.4,z+2.2,.35,R);}GL=0;}
 else if(R()<.4&&w>13){const x=rx()*.3,z=rz()*.4;GL=20;box(x,y,z,7.4,.5,4.4,white);box(x,y+.5,z,6.6,.04,3.6,[40,190,205],8);for(let k=0;k<3;k++)box(x-2+k*1.8,y+.5,z+2.5,.7,.25,1.6,[230,220,196]);GL=0;for(const[a,b]of[[-3.6,-2.1],[3.6,-2.1],[3.6,2.1],[-3.6,2.1]])lamp(x+a,y+.5,z+b,[255,228,190],.18);}
 if(full&&R()<.7)for(let g=0,n=1+R()*3;g<n;g++){const x=(R()*2-1)*(hw-.4),z=R()<.5?hd-.25-R()*.5:-hd+.25+R()*.5;GL=20;for(let k=0,m=1+R()*3;k<m;k++)thing(x+k*.55,y,z+(R()-.5)*.4,R);GL=0;lamp(x-.6,y+1.2,z,[255,236,208],.14);}
 // a warm light strip inside the parapet
 if(R()<.2)for(const[a,b,c,e]of[[0,hd,w-1.4,.1],[0,-hd,w-1.4,.1],[hw,0,.1,d-1.4],[-hw,0,.1,d-1.4]])box(a,y+.14,b,c,.09,e,[240,244,236],6);}
// ---- the calm glide: what is seen slowly and from 10 m on the fronts of the manhole street
function canyon(q,R,base,g0,fh,H){const hw=q.w/2-.7,z=q.d/2,top=min(H-2,base+34),cloth=[[232,230,224],[190,60,56],[60,100,160],[230,190,80],[70,140,120],[220,150,160]],bloom=[[210,40,50],[240,120,150],[250,190,60],[170,90,200]];
 for(let y=base+g0,j=0;y<top;y+=fh,j++){for(let x=-hw+1;x<hw-.5;x+=2.2+R()*1.6){const r=R();
   if(r<.30&&FINE){R();for(let k=0;k<7;k++){R();R();R();}if(R()<.5)for(let k=0;k<8;k++)R();if(!q.bal)trough(x,z+.3,y+.52,1.15,0,FINE);}
   else if(r<.30){R();for(let k=0;k<21;k++)R();if(R()<.5)for(let k=0;k<8;k++)R();if(NL)box(x,y+.52,z+.3,1.15,.45,.3,[80,96,60],7);else trough(x,z+.3,y+.52,1.15,0,LEAVES);}
   else if(r<.40){box(x,y+1.75,z+.18,.05,.05,.36,dark,9);box(x,y+1.48,z+.36,.17,.26,.17,[255,228,190],6);box(x,y+1.74,z+.36,.24,.06,.24,dark,9);}}
  if(R()<.30){const x=(R()*2-1)*max(0,hw-3),len=2.6+R()*2.4,yy=y+fh-.45,zz=z+1.45;for(const e of[-1,1])box(x+e*len/2,yy,z+.75,.05,.05,1.5,dark,9);box(x,yy,zz,len,.02,.02,dark,9);GL=20;
    for(let a=-len/2+.15;a<len/2-.3;){const w=.3+R()*.5,h=.4+R()*.7,c=pick(cloth,R());linen(x+a+w/2,yy,zz,w,h,c,(R()-.5)*.25);a+=w+.08+R()*.15;}GL=0;}}
 // a swag of little lamps along the front, and a neon blade sign
 for(const yy of[base+g0+.2,base+g0+3*fh+.3]){if(yy>top||R()<.25)continue;for(let x=-hw;x<=hw;x+=.75){const t=((x+hw)%5)/5,y=yy+fh*.55-1.1*4*t*(1-t);bulb(x,y,z+.95,[255,228,190],.09);box(x+.37,y,z+.95,.75,.015,.015,dark,9);}}
 if(R()<.2){const x=(R()<.5?-1:1)*(hw-.6),c=pick([[255,226,180],[180,232,224],[255,196,168]],R()),y=base+g0+.6;box(x,y,z+.55,.12,3.4,.8,dark,1);for(let k=0;k<6;k++){box(x-.08,y+.25+k*.52,z+.55,.04,.34,.5,c,6);box(x+.08,y+.25+k*.52,z+.55,.04,.34,.5,c,6);}}}
// strings of lamps across the manhole street, below and above her way
function strings(){const R=rng(4711),[mx]=CITY.EX,cols=[[255,230,192],[255,238,212],[255,244,226]];for(let z=990;z>948;z-=6.5+R()*4){const high=R()<.45&&z<0,x0=mx-10.5,x1=mx+10.5,gy=CITY.H(mx,z),y0=gy+(high?25+R()*3:10.5+R()*2),tilt=(R()-.5)*1.6,sag=1+R()*.8,c=pick(cols,R());
  L={q:{x:0,y:0,z:0},c:1,s:0};const at=t=>[mix(x0,x1,t),y0+tilt*(t-.5)-sag*4*t*(1-t),z];for(let i=0;i<30;i++){const a=at(i/30),b=at((i+1)/30);quad([a,b,[b[0],b[1]+.025,b[2]],[a[0],a[1]+.025,a[2]]],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],dark,9);bulb(a[0],a[1]-.16,a[2],c,.13);box(a[0],a[1]-.06,a[2],.045,.07,.045,dark,9);}}}
// ---- small lights and steam: discs that always face the eye, never smaller than a pixel (what they lose in size they lose in light), so not one of them flickers. NL: this lot is being built a second time, for the image in the water
let LAMPS=[],STEAMS=[],NL=0,RICH=0,LEAVES=rng(5151);
const spot=(x,y,z)=>{const{q,c,s}=L;return[c*x+s*z+q.x,y+q.y,-s*x+c*z+q.z];};
RELIEF.tools=TOWERS.tools={twig,win,framed,holed,dormer,louvre,quad,box,band,walls,slope,turned,along,foliage,fern:(x,y,z,r,o)=>fern(x,y,z,r,LEAVES),lit(v){GL=v;},angle:()=>L.q.rot,ringOf:(w,d)=>ring(w,d,0,1),
 light(x,y,z,r,c,k,soft=0){if(!NL)LAMPS.push(...spot(x,y,z),r,c[0]*k,c[1]*k,c[2]*k,soft);},steam(x,y,z,r,h){if(!NL)for(let i=0;i<9;i++)STEAMS.push(...spot(x,y,z),r,h,i/9,((x*7.3+z*3.1)%1+1)%1,1);},
 lidC(E,y,col,d=1){const[a,b]=E.c;for(const e of E)quad([[a,y,b],[e.a[0],y,e.a[1]],[e.b[0],y,e.b[1]],[a,y,b]],[0,d,0],[[0,0],[e.a[0],e.a[1]],[e.b[0],e.b[1]],[0,0]],col,1);},
 balcony,glass,grille,rail,sub(cx,cz,a,fn){const o=L,{q,c,s}=o,r=q.rot+a;L={q:{...q,x:q.x+c*cx+s*cz,z:q.z-s*cx+c*cz,rot:r},c:cos(r),s:sin(r)};fn();L=o;}};
// the number that rules the front of a house. A glass tower near her way in which nearly all floors would be dark (tenant() in the shader, worked out here) gets another one
function seedOf(q){const s0=(q.seed*997)%1;if(q.type!==3||q.near>170||q.mark)return s0;
 const hh=(...p)=>{const[x,y,z]=p.map(Math.trunc);let n=(Math.imul(x,1597334673)^Math.imul(y,3812015801|0)^Math.imul(z,2798796415|0))>>>0;n=Math.imul(n^(n>>>15),2246822519|0)>>>0;return((n^(n>>>13))>>>8)*5.9604645e-8;},m=Math.floor(((q.form?q.form.H:q.h)-3.7)/3.7);
 const lit=s=>{s*=977;let a=0;for(let j=1;j<=m;j++){const b=.30+.28*hh(7,j,s)+.40*(hh(3,0,s)-.5),z=Math.floor((j+Math.floor(hh(1,2,s)*5))/(2+Math.floor(hh(5,1,s)*3.99))),r=hh(z,7,s+11),e=hh(j,0,s+4);a+=e>.94?.85:(r<.40?.04:r<.62?.26:r<.86?.62:.92)*(.40+1.1*clamp(b,.1,.75))*(e<.16?.12:1);}return a/m;};
 if(lit(s0)>.22)return s0;let best=s0,d=9;for(let i=1;i<9;i++){const s=(s0+i*.1371)%1,e=abs(lit(s)-.40);if(e<d){d=e;best=s;}}return best;}
// a tower far from her way: its floors and its top as they are, without balconies and doors
function farTower(q){const t=q.type,seed=seedOf(q),R=rng(1000+((q.seed*1e6)|0)),wall=pick(WALL[t]||WALL[1],R()),fh=t===3?3.7:3.05,bay=t===3?1.8:2.6+1.4*seed,S=[seed,fh,t+(t===2&&seed*7.7%1<.5?HFRONT.code(.9,0,0):0),fh],m=t===3?4:0,base=min(q.up,q.form.H*.4);TOWERS.body(q,false,wall,m,S,bay,base);if(t===2&&!q.form.twist&&!q.form.taper)q.form.tiers.forEach((o,i)=>RELIEF.tower(q,TOWERS.bays(o.E(3),bay,S),o.y0,o.y1,base,S,wall,{far:true,bal:S[2]>t,first:!i}));TOWERS.top(q,false,wall,m,S,bay,base);}
// ---- one building
// the pavement at a place beside the house, in metres above its foot: the street slopes, the house stands level
const paved=(x,z)=>{const p=spot(x,0,z);return CITY.H(p[0],p[2])-L.q.y;};
// a tub with a shrub beside a shop door
function tub(x,y,z){const k=sdOf(x,y,z),o=GL,c=[[176,104,70],[92,100,112],[206,196,176],[120,96,72]][k*4|0];GL=20;box(x,y,z,.56,.50,.56,c);box(x,y+.46,z,.62,.07,.62,c.map(v=>v*.85));foliage(x,y+.98,z,.42,{n:22,tall:k*7%1<.5?1.5:1,kind:2,col:[56+20*k,84,50]});GL=o;}
// the street puts shop fronts of its own before every house near her way (39b_city_street.js), one every 4 m
const fronted=q=>q.near<=330&&q.type!==4;
function building(q,full,signs){const R=rng(1000+((q.seed*1e6)|0)),t=q.type,w=q.w,d=q.d,gw=q.mark==='glass',Fo=gw?null:q.form,H=Fo?Fo.H:q.h,base=min(q.up,H*.4),seed=seedOf(q);
 const col=pick(WALL[t]||WALL[1],R()),fh=t===0?3.15+R()*.35:t===3?3.7:2.95+R()*.25,shop=(t===0||t===1||t===5)&&(q.row==='canyon'||R()<.6),g0=shop?4.5:fh;
 const bay=t===0?2.3+R()*.8:t===1?3.3+R()*1.2:t===2?2.6+R()*1.8:t===3?1.6+R()*.5:t===4?3.2+R():2.8+R()*.5;
 const rad_=q.mark==='glass'?0:t===2?pick([0,1.5,4,7],R()):t===3?pick([0,0,3,8],R()):t===1?pick([0,2,3.5],R()):0,K=full?5:3;
 const ringAt=(w,d,r)=>ring(w,d,r,K),S=E=>{const n=max(4,Math.round(E.len/bay));return[seed,fh,E.len/n,gw?22:t+(shop?10:0)+(t===0&&!(full&&!NL)?.01:0),g0];};
 if(!Fo&&(t===2||t===3)&&!q.mark&&H>70)R();
 // tiers: towers step back once or twice
 let tiers=[[0,H,w,d]];if(Fo)tiers=Fo.tiers.map(t=>[t.y0,t.y1,t.w,t.d,t]);else if((t===2||t===3)&&H>55&&q.mark!=='glass'){const a=H*(.55+R()*.2),b=H*(.84+R()*.08),k=.74+R()*.14;tiers=R()<.5?[[0,a,w,d],[a,H,w*k,d*(k+.08)]]:[[0,a,w,d],[a,b,w*(k+.08),d*k],[b,H,w*k*.82,d*k*.82]];}
 if(t===5&&H>30){tiers=[[0,H*.72,w,d],[H*.72,H,w*.82,d*.7]];}
 let roofTop=H,mans=0;if(t===0){const hip=R()<.7;mans=hip?2:1;roofTop=max(g0+fh,H-(hip?2.6:3.1));tiers=[[0,roofTop,w,d]];}
 if(t===4){roofTop=max(fh,H-1.8);tiers=[[0,roofTop,w,d]];}
 const front=e=>e.a[3]>.5||e.b[3]>.5,sides=e=>!(e.a[3]<-.5&&e.b[3]<-.5);
 for(let k=0;k<tiers.length;k++){const[y0,y1,tw,td,ti]=tiers[k],E=ti?TOWERS.bays(ti.E(K),bay,[seed,fh,t,g0]):ringAt(tw,td,rad_),s=ti?[seed,fh,bay,t,g0]:S(E),glassy=t===3;
  let bd=null,slabs=false;
  const floors=[];for(let y=g0+base;y<y1-fh*.6;y+=fh)if(y>=y0-.01)floors.push(y);
  if(shop&&k===0){band(E,base+g0-.35,.35,.25,stone);for(let u=1.4;u<E.len-3;u+=4.6+R()*3){const p=along(E,u),r=along(E,u+2.8);if(!front(p[4])||!p[4].flat||R()<.35)continue;const c=pick(AWN,R()),y=base+g0-1.25;
     if(!fronted(q))quad([[p[0],y+.55,p[1]],[r[0],y+.55,r[1]],[r[0]+r[2]*1.3,y,r[1]+r[3]*1.3],[p[0]+p[2]*1.3,y,p[1]+p[3]*1.3]],[0,.9,.4],[[0,0],[2.8,0],[2.8,1.4],[0,1.4]],c,1);if(full){if(!fronted(q))lamp((p[0]+r[0])/2+p[2]*.2,y+.2,(p[1]+r[1])/2+p[3]*.2,[255,214,150],.16);if(R()<.4){const X=p[0]+p[2]*2.2,Z=p[1]+p[3]*2.2,U=r[0]+r[2]*1.6,W=r[1]+r[3]*1.6;thing(X,paved(X,Z)+.02,Z,R);tub(U,paved(U,W)+.02,W);}}}
   if(t!==5){const p=along(E,w*(.25+.5*R())),c=pick([[255,230,192],[255,244,224],[214,238,242]],R()),a=Math.atan2(p[2],p[3]),x=p[0]+p[2]*.3,z=p[1]+p[3]*.3,y=base+g0-.92;const own=!fronted(q);if(own)box(x,y,z,3.6,.52,.08,dark,1,a);for(let k=-1.45,n=0;k<1.5;n++){const lw=.18+R()*.22;if(own)box(x+p[3]*k+p[2]*.05,y+.12,z-p[2]*k+p[3]*.05,lw,.28,.04,c,6,a,1);k+=lw+.1;}}}
  if(t===1||q.mark==='gate'||(t===2&&R()<.6)){slabs=true;   // curved white balcony bands with glass rails
   const gate=q.mark==='gate',o=t===1||gate?1.25:.9,every=t===1||gate?1:(R()<.5?1:2),curve=gate||R()<.6,on=t===1&&R()<.5?front:sides,at0=y=>Math.round((y-g0-base)/fh),deep=y=>curve?o*(.75+.35*Math.sin(at0(y)*.8+seed*9)):o;if(every===1)bd=[on,HFRONT.code(o,curve,!!FINE)];
   if(bd&&ti)for(const e of E)if(on(e)){e.S=[...e.S];e.S[3]+=bd[1];}
   if(full&&t===1&&!k)q.bal=floors.map(y=>[y+.08,deep(y)]);   // floors of the balconies: height, how far they stand out (39e puts cats there)
   floors.forEach((y,i)=>{if(i%every)return;const oo=deep(y);if(NL)band(E,y-.16,.24,oo,white,on);else balcony(E,y-.16,.24,oo,white,on,at0(y)+1,bd?[seed,fh,s[2],s[3]+bd[1]]:s);
    if(!full)return;for(const e of E){if(!on(e))continue;const{a,b}=e,A=[a[0]+a[2]*oo*.95,a[1]+a[3]*oo*.95],C=[b[0]+b[2]*oo*.95,b[1]+b[3]*oo*.95];glass(A[0],A[1],C[0],C[1],y+.08,.95);rail(A[0],A[1],C[0],C[1],y+1.03,[196,200,206]);}
    if(FINE){furnish(E,y+.08,oo,s[2],fh,on,FINE);FINE_=FINE;FINE=1;}
    for(let u=R()*4;u<E.len;u+=gate?1.8+R()*3:3+R()*6){const p=along(E,u);if(!on(p[4]))continue;const x=p[0]+p[2]*oo*.55,z=p[1]+p[3]*oo*.55,r=R();if(r<.45)plant(x,y+.08,z,.3+R()*.25,R);else if(r<.55){if(!FINE)box(x,y+.08,z,.6,.45,.6,[150,112,80]);if(R()<.5){if(FINE){if(R()<.42)for(let k=0;k<5;k++)R();}else thing(x+.7,y+.08,z,R);}}else if(r<.63)lamp(x,y+1.4,z,[255,228,190],.14);else if(r<.70&&R()<.6){const c=pick(AWN,seed),m=along(E,u+2.4);quad([[p[0],y+fh-.45,p[1]],[m[0],y+fh-.45,m[1]],[m[0]+m[2]*1.1,y+fh-1,m[1]+m[3]*1.1],[p[0]+p[2]*1.1,y+fh-1,p[1]+p[3]*1.1]],[0,.9,.4],[[0,0],[2,0],[2,1],[0,1]],c,1);}}if(FINE){FINE=FINE_;FINE_=null;}});if(t===1&&!gate&&!FINE&&!NL)RELIEF.flats(q,E,floors,s,deep,on,col,{full});}
  else if(t===0){band(E,base+g0,.22,.22,stone);if(floors.length>2)band(E,floors[floors.length-1]-.1,.18,.2,stone);band(E,y1-.45,.45,.55,stone);if(RICH&&!NL){gutters(E,y1-.02,base+.1,.52,sides);band(E,y1-.72,.09,.12,stone,sides);if(RICH>1){dentils(E,y1-.64,sides,stone);quoins(E,base+g0+.24,y1-.74,sides,stone.map((v,i)=>(v+col[i])/2));}}
   if(full){const n=Math.round(E.len/s[2]),cw=E.len/n,shut=pick(SHUT,R()),iron=R()<.75?floors.length>1?1:0:2;
    floors.forEach((y,j)=>{for(let i=0;i<n;i++){const u=(i+.5)*cw,p=along(E,u);if(!sides(p[4])||!p[4].flat||u-cw/2<p[4].u||u+cw/2>p[4].u+p[4].l)continue;const a=Math.atan2(p[2],p[3]),tx=p[3],tz=-p[2],ww=cw*.42,h1=fh-1.35;
       box(p[0]+p[2]*.08,y+.8,p[1]+p[3]*.08,ww+.3,.12,.18,stone,1,a);box(p[0]+p[2]*.07,y+fh-.45,p[1]+p[3]*.07,ww+.34,.16,.16,stone,1,a);
       for(const sd of[-1,1]){const shutR=R(),o=shutR<.12?ww*.25:ww*.76;louvre(p[0]+tx*sd*o+p[2]*.075,y+.92,p[1]+tz*sd*o+p[3]*.075,ww*.48,h1,.055,shut,a);}
       if((j===iron||R()<.1)&&front(p[4])){const hw=ww*.85,A=[p[0]-tx*hw+p[2]*.75,p[1]-tz*hw+p[3]*.75],C=[p[0]+tx*hw+p[2]*.75,p[1]+tz*hw+p[3]*.75];box(p[0]+p[2]*.42,y+.02,p[1]+p[3]*.42,hw*2,.14,.82,stone,1,a);rail(A[0],A[1],C[0],C[1],y+1.05,dark,.06);for(let m=0;m<=8;m++)box(mix(A[0],C[0],m/8),y+.16,mix(A[1],C[1],m/8),.04,.9,.04,dark,9,a,15);if(R()<.5)plant(A[0]+tx*.3-p[2]*.2,y+.16,A[1]+tz*.3-p[3]*.2,.24,R);}
       else if(R()<.07)aircon(p[0]+p[2]*.3+tx*cw*.3,y+.2,p[1]+p[3]*.3+tz*cw*.3,a);}});}}
  else if(t===2){floors.forEach((y,i)=>{if(i%(full?3:5)===2)band(E,y-.2,.3,.35,pick([white,metal],seed));});}
  else if(gw){floors.forEach(y=>band(E,y-.06,.08,.05,[150,166,186],undefined,9));}
  else if(t===3){floors.forEach((y,i)=>{if(full||i%4===0)band(E,y-.08,.12,.09,[150,166,186],undefined,9);});if(full)for(const e of E)if(!e.flat){const p=e.a;box(p[0],y0,p[1],.14,y1-y0,.14,[176,190,208],9);}}
  else if(t===5){floors.forEach((y,i)=>{band(E,y-.14,.2,.85,white,front);if(full)for(const e of E)if(front(e)){const{a,b}=e,A=[a[0]+a[2]*.8,a[1]+a[3]*.8],C=[b[0]+b[2]*.8,b[1]+b[3]*.8];glass(A[0],A[1],C[0],C[1],y+.06,.95);rail(A[0],A[1],C[0],C[1],y+1.01,[204,184,130]);}});band(E,y1-.3,.4,.6,stone);if(!NL)RELIEF.hotel(q,E,y0,y1,base,s,col,{full,first:!k});}
  else if(t===4){band(E,y1-.2,.25,.4,stone);floors.forEach(y=>band(E,y-.15,.2,1.4,white,front));}
  if(ti)TOWERS.facade(E,y0-(k?0:4),y1,col,glassy?4:0,base);else walls(E,y0,y1,col,glassy&&!gw?4:0,s,base,bd&&bd[0],bd&&[s[0],s[1],s[2],s[3]+bd[1],s[4]]);
  if(ti&&t===2&&!q.mark)RELIEF.tower(q,E,y0,y1,base,[seed,fh,t,g0],col,{full:full&&!NL,far:!!NL,bal:slabs,first:!k});
  // the top of this tier
  const last=k===tiers.length-1;if(ti){TOWERS.terrace(q,full,k);if(last)TOWERS.top(q,full,col,glassy?4:0,[seed,fh,t,g0],bay,base);continue;}
  if(mans===1&&last){const E1=ringAt(tw-2.6,td-2.6,0),sl=pick(SLATE,R());slope(E,E1,y1,H,sl,3);band(E1,H-.1,.22,.2,metal);lid(E1,H+.1,sl,3);
    for(let u=1.6+R();u<E.len-1;u+=s[2]){const p=along(E,u);if(!sides(p[4])||u<p[4].u+1||u>p[4].u+p[4].l-1)continue;const a=Math.atan2(p[2],p[3]);R();dormer(p[0]-p[2]*.14,y1+.30,p[1]-p[3]*.14,a,.86,1.28,1.25,stone,sl,R()<.55?1:0,seed*31%1<.6);}}
  else if(mans===2&&last){const i=min(tw,td)*.46,E1=ringAt(tw-i*2+.4,max(.4,td-i*2+.4),0),c=pick(ROOF,R()),E0=ringAt(tw+.9,td+.9,0);slope(E0,E1,y1,H+.4,c,2);lid(E1,H+.4,c,2);}
  else if(t===4&&last){const E1=ringAt(tw*.55,td*.2,0),c=pick(ROOF,R()),E0=ringAt(tw+1,td+1,0);slope(E0,E1,y1,H,c,2);lid(E1,H,c,2);}
  else if(!(q.low&&last)){lid(E,y1,pick([[150,148,158],[170,152,140],[132,142,160],[118,116,128]],seed*7%1),11,[seed,tw/2,td/2,rad_,0]);band(E,y1-.05,.9,.12,pick([white,stone,col],R()));if(!last){   // the set-back's roof: a garden
      const nw=tiers[k+1][2],nd=tiers[k+1][3];for(let i=0;i<(full?16:6);i++){const sd=R()<.5?1:-1,x=R()<.5?sd*(tw+nw)/4:(R()-.5)*tw*.85,z=Math.abs(x)>nw/2?(R()-.5)*td*.85:sd*(td+nd)/4;plant(x,y1,z,.6+R()*.7,R);if(R()<.3)lamp(x+1,y1+.7,z,[255,228,190],.2);}}}
  if(full&&!gw)for(let i=0,m=tw*td>150?4:2;i<m;i++){const p=along(E,R()*E.len);if(R()<.5)aircon(p[0]+p[2]*.24,y0+R()*(y1-y0),p[1]+p[3]*.24,Math.atan2(p[2],p[3]));}}
 const top=tiers[tiers.length-1];
 if(mans||t===4){for(let i=0,n=2+R()*3;i<n;i++){const x=(R()-.5)*w*.6,z=(R()-.5)*d*.3;box(x,roofTop+1,z,.8,H-roofTop+.2+R(),.55,[164,98,76],5);box(x,H+1.2+R()*.2,z,.95,.14,.7,dark);for(const k of[-.22,.22])box(x+k,H+1.34,z,.18,.4,.18,[150,84,60]);}
   if(R()<.7){const x=(R()-.5)*w*.5;box(x,H,0,.07,2.4,.07,dark,9);box(x,H+2,0,1,.04,.04,dark,9);box(x,H+1.6,0,.7,.04,.04,dark,9);}}
 else if(!Fo){if(gw)TOWERS.top(q,full,col,4,[seed,fh,3,g0],bay,base);
   else if(q.low){const r=min(rad_,3.5);TOWERS.low(q,full,(a,b)=>ring(top[2]*a,top[3]*b,r*min(a,b),K),H,col,0,[seed,fh,t,g0],bay,base);}
   else roofStuff(H,top[2],top[3],R,full,H>70);
   if((t===2||t===3)&&R()<.5){const E=ringAt(top[2]*.7,top[3]*.7,2);const lit=R()<.5;walls(E,H,H+1.6,lit?[128,114,104]:[255,214,160],lit?6:1,S5,H);}}
 // villas: a terrace with a pool in front
 if(t===4){const z=d/2+3.4;box(0,base-2.5,z,w+3,2.6,6.4,[214,200,172]);if(R()<.7){box(-w*.15,base+.1,z,w*.5,.04,2.8,[40,190,205],8);}for(let k=0;k<5;k++)plant(-w/2+k*w/4,base+.1,z+3,.7,R);for(let k=0;k<5;k++)lamp(-w/2+k*w/4,base+.15,z+3.15,[255,228,190],.18);GL=20;for(const x of[-w/2-1,w/2+1])for(const zz of[z-2,z+1.5]){{const h=3.4+R()*2;foliage(x,base+.1,zz,.62,{tall:h*.72,cone:1,kind:2,n:full?34:14,col:[48,72,50]});}}GL=0;if(full)thing(w*.3,base+.1,z,R);}
 // hotels: a portico with columns and a lit name on the roof edge
 if(t===5){const z=d/2+2.2,y=base;for(let i=0;i<4;i++){const x=-4.8+i*3.2,E=ring(.6,.6,.3,3);for(const e of E){e.a=[e.a[0]+x,e.a[1]+z+1,e.a[2],e.a[3]];e.b=[e.b[0]+x,e.b[1]+z+1,e.b[2],e.b[3]];}walls(E,y,y+4.3,white,1,S5,y);lamp(x,y+3.4,z+.55,[255,206,140],.2);}
   box(0,y+4.3,z,12,.55,4.4,white);box(0,y+4.3,z+2.22,12,.18,.06,[255,228,190],6);box(0,y+.02,z,11,.06,4,[150,60,60]);
   const n=(signs.hotel++)%4,sw=min(w*.9,18),sh=sw/8,ty=tiers[0][1]+.9,zz=d/2+.35,v0=n*.25,c=pick([[255,228,188],[255,240,216],[255,218,160]],R());quad([[-sw/2,ty,zz],[sw/2,ty,zz],[sw/2,ty+sh,zz],[-sw/2,ty+sh,zz]],[0,0,1],[[0,v0+.25],[1,v0+.25],[1,v0],[0,v0]],c,10);for(const x of[-sw*.4,0,sw*.4])box(x,tiers[0][1],zz-.15,.1,.95,.1,dark,9);}
 if(full&&(q.row==='canyon'||q.mark==='canyon'))canyon(q,R,base,g0,fh,H);
 // pilasters of stone between the shops, from the pavement up to the ledge, each with a lamp
 if(full&&shop){const n=max(1,Math.floor((w-1)/4)),z=d/2+.2,top=base+g0-.55;for(let i=0;i<=n;i++){const x=(i-n/2)*4;if(abs(x)>w/2-max(rad_,.3))continue;const g=min(base,paved(x,z+.2)),y=g+2.7;box(x,g-.2,z,.46,.62,.42,[150,140,128]);box(x,g+.42,z,.32,top-g-.62,.3,stone);box(x,top-.2,z,.5,.2,.44,stone);if(NL)continue;box(x,y+.30,z+.24,.05,.05,.18,dark,9);turned(x,y+.02,z+.30,[[0,0],[.05,.02],[.075,.24],[0,.26]],[255,214,150],6,8);box(x,y+.27,z+.30,.17,.03,.17,dark,9);}}
 // plinth steps at the door
 if(!fronted(q)){box(0,base-1.5,d/2+.5,2.6,1.6,1,stone);box(0,base,d/2+.06,1.5,2.5,.06,[74,50,40],1,0,1);box(0,base+2.5,d/2+.1,1.5,.5,.06,[255,228,190],6,0,1);lamp(1.05,base+2.2,d/2+.2,[255,228,190],.2);}}
// ---- the grand building on the square (session 3's square lies west of it): Belle Epoque, 110 m long, two towers with domes
const COPPER=[96,168,146],CREAM=[248,234,204],GOLD=[232,190,110],PALE=[252,244,224];
function moved(E,x,z){for(const e of E){e.a=[e.a[0]+x,e.a[1]+z,e.a[2],e.a[3]];e.b=[e.b[0]+x,e.b[1]+z,e.b[2],e.b[3]];}return E;}
function cyl(x,z,r,y0,y1,col,mat=1,k=3){walls(moved(ring(r*2,r*2,r,k),x,z),y0,y1,col,mat,S5,y0);}
// turned shape: profile [[radius, height]...] round the upright axis at x,z; k sides
// S: metres instead of a plain count in uv (round the widest place a whole number of its own steps S[1], up the slope), for the materials with ribs and lamps
function turned(x,y,z,P,col,mat=1,k=20,S){const rm=S?P.reduce((m,p)=>max(m,p[0]),0)*2*PI:0,sp=S?mat===12?S[2]:mat===14?S[2]:S[1]:1,U=S?max(1,Math.round(rm/sp))*sp/k:0;let v1=0;for(let i=1;i<P.length;i++){const[r0,h0]=P[i-1],[r1,h1]=P[i],dr=r1-r0,dh=h1-h0,l=Math.hypot(dr,dh)||1,ny=-dr/l,nr=dh/l,v0=v1;v1+=l;for(let j=0;j<k;j++){const a=j/k*2*PI,b=(j+1)/k*2*PI,Q=(an,r,h)=>[x+Math.sin(an)*r,y+h,z+Math.cos(an)*r],N=an=>[Math.sin(an)*nr,ny,Math.cos(an)*nr];
  quad([Q(a,r0,h0),Q(b,r0,h0),Q(b,r1,h1),Q(a,r1,h1)],[N(a),N(b),N(b),N(a)],S?[[j*U,v0],[j*U+U,v0],[j*U+U,v1],[j*U,v1]]:[[j,h0],[j+1,h0],[j+1,h1],[j,h1]],col,mat,S);}}}
function statue(x,y,z,R){GL=40;box(x,y,z,.9,.7,.9,stone);turned(x,y+.7,z,[[.42,0],[.24,1.2],[.3,1.75],[.1,1.95]],PALE,1,8);box(x,y+2.65,z,.34,.38,.34,PALE);const a=R()<.5?-1:1;box(x+a*.4,y+2.1,z,.5,.14,.14,PALE);GL=0;}
function dome(x,y,z,r){GL=40;cyl(x,z,r,y,y+4.2,CREAM,1,5);for(let i=0;i<10;i++){const a=i/10*2*PI;cyl(x+Math.sin(a)*(r+.25),z+Math.cos(a)*(r+.25),.28,y,y+3.8,PALE);box(x+Math.sin(a+PI/10)*(r+.02),y+.9,z+Math.cos(a+PI/10)*(r+.02),.9,2.2,.1,[255,230,192],6,a+PI/10,1);}
  turned(x,y+4.2,z,[[r+.7,0],[r+.7,.5],[r+.1,.55]],PALE);GL=0;const P=[];for(let i=0;i<=9;i++){const a=i/9*PI/2*.96;P.push([Math.cos(a)*(r+.05),.55+Math.sin(a)*r*1.18]);}turned(x,y+4.2,z,P,COPPER,1,24);
  for(let i=0;i<8;i++){const a=i/8*2*PI;for(let k=1;k<P.length;k++){const p=P[k];box(x+Math.sin(a)*(p[0]+.06),y+4.2+p[1]-.6,z+Math.cos(a)*(p[0]+.06),.16,.7,.16,GOLD,9,a);}}
  const t=y+4.2+P[P.length-1][1];GL=40;turned(x,t,z,[[1.1,0],[1.1,1.6],[1.4,1.7],[.7,2.6],[.16,3],[.12,5]],GOLD,1,12);GL=0;lamp(x,t+.8,z,[255,236,200],.8);}
function palace(){const R=rng(8844);L={q:{x:115,y:3.2,z:40},c:0,s:-1};
 const block=(cx,cz,w,d,h)=>{const E=moved(ring(w,d,0,1),cx,cz);walls(E,0,h,CREAM,0,[.317,5.2,4,5,6.4],0);GL=40;
   band(E,0,1.3,.35,stone);band(E,6.1,.45,.6,PALE);band(E,11.4,.25,.35,PALE);band(E,h-.9,.9,.8,PALE);GL=0;lid(E,h,[150,160,160]);
   for(const e of E){const n=Math.max(1,Math.round(e.l/4)),tx=(e.b[0]-e.a[0])/e.l,tz=(e.b[1]-e.a[1])/e.l,a=Math.atan2(e.a[2],e.a[3]),st=e.l/n;for(let i=0;i<=n;i++){const u=i*st,px=e.a[0]+tx*u+e.a[2]*.22,pz=e.a[1]+tz*u+e.a[3]*.22;GL=40;box(px,6.55,pz,.55,h-7.45,.35,PALE,1,a);box(px,h,pz,.6,1.3,.6,PALE,1,a);
       if(i<n){for(let k=1;k<8;k++)box(e.a[0]+tx*(u+k*st/8)+e.a[2]*.45,h,e.a[1]+tz*(u+k*st/8)+e.a[3]*.45,.18,.85,.18,PALE,1,a);box(e.a[0]+tx*(u+st/2)+e.a[2]*.45,h+.85,e.a[1]+tz*(u+st/2)+e.a[3]*.45,st-.5,.18,.35,PALE,1,a);}GL=0;if(i<n&&i%2===0)lamp(px+e.a[2]*.6,.3,pz+e.a[3]*.6,[255,230,192],.3);}}};
 // main wings, set back; end pavilions with copper roofs; the middle pavilion
 block(0,-3,104,28,19);for(const x of[-46,46]){block(x,0,18,35,22);const E0=moved(ring(18.6,35.6,0,1),x,0),E1=moved(ring(8,25,0,1),x,0);slope(E0,E1,23,29,COPPER,3);lid(E1,29,COPPER,3);box(x,29,0,8.4,.5,25.4,GOLD,9);for(const z of[-9,9])turned(x,29.5,z,[[.7,0],[.25,.8],[.1,3]],GOLD,1,8);}
 block(0,1,30,34,24);
 // the two towers with their domes
 for(const x of[-18,18]){const E=moved(ring(9,9,1.2,3),x,13);walls(E,0,33,CREAM,0,[.42,5.2,3,5,6.4],0);GL=40;band(E,24,.7,.7,PALE);band(E,32.2,1,.9,PALE);for(const[a,b]of[[-4,-4],[4,-4],[4,4],[-4,4]])turned(x+a,33.2,13+b,[[.6,0],[.75,.9],[.2,1.5],[.12,2.6]],GOLD,1,8);GL=0;lid(E,33.2,COPPER);dome(x,33.2,13,3.6);}
 // central attic with its rounded gable and the clock
 GL=40;box(0,24,17.2,13,7.6,1.4,CREAM);box(0,31.6,17.2,14.2,.7,2,PALE);
 {const P=[];for(let i=0;i<=12;i++){const a=i/12*PI;P.push([Math.cos(a)*6.4,32.3+Math.sin(a)*3.6]);}for(let i=1;i<P.length;i++){quad([[0,32.3,17.9],[P[i-1][0],P[i-1][1],17.9],[P[i][0],P[i][1],17.9],[0,32.3,17.9]],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],CREAM,1);box((P[i][0]+P[i-1][0])/2,(P[i][1]+P[i-1][1])/2-.2,17.9,1.8,.4,.6,PALE);}}GL=0;
 {const y=28.2,disc=(r,col,mat,z)=>{for(let i=0;i<28;i++){const a=i/28*2*PI,b=(i+1)/28*2*PI;quad([[0,y,z],[Math.sin(b)*r,y+Math.cos(b)*r,z],[Math.sin(a)*r,y+Math.cos(a)*r,z],[0,y,z]],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],col,mat);}};
  disc(3.1,GOLD,9,17.99);disc(2.7,[255,240,206],6,18.02);for(let i=0;i<12;i++){const a=i/12*2*PI;box(Math.sin(a)*2.25,y+Math.cos(a)*2.25-.14,18.04,.17,.3,.03,dark,9);}
  for(const[an,len,w]of[[-.95,1.5,.22],[1.15,2.15,.14]])for(let k=0;k<8;k++){const u=len*k/8;box(Math.sin(an)*u,y+Math.cos(an)*u-.1,18.07,w,.3,.03,dark,9);}}
 statue(0,35.9,17.6,R);for(const x of[-6.6,6.6])statue(x,32.3,17.6,R);
 // colonnade of the middle, statues along the roof
 GL=40;for(let x=-12;x<=12;x+=3){if(Math.abs(x)<1)continue;cyl(x,19.1,.55,7,17.4,PALE,1,4);box(x,6.55,19.1,1.4,.5,1.4,stone);box(x,17.4,19.1,1.4,.6,1.4,GOLD);}box(0,18,18.8,27,1.4,2.6,PALE);box(0,6.1,18.8,27,.5,2.6,PALE);GL=0;
 for(let x=-12;x<=12;x+=4)if(x)statue(x,19.4,19.2,R);for(let x=-52;x<=52;x+=6.5){const a=Math.abs(x);if(a>22&&a<37)statue(x,20,10.6,R);else if(a>=37)statue(x,23,17.2,R);}
 // the glass porch over the steps: gilt iron and glass, lamps, a red carpet, small trees in pots
 for(let k=0;k<5;k++)box(0,0,22.4-k*.7,22-k,.25+k*.25,.8,stone);
 for(let x=-9;x<9;x+=1.5){quad([[x,6.2,18.2],[x+1.45,6.2,18.2],[x+1.45,5.2,24.3],[x,5.2,24.3]],[0,1,.16],[[0,0],[1.45,0],[1.45,6],[0,6]],[190,226,230],1,S5,B.g);box(x,5.15,24.3,.08,.2,.08,GOLD,9);lamp(x+.75,5.0,24.3,[255,234,196],.22);}
 box(0,5.05,24.3,18.2,.16,.16,GOLD,9);for(const x of[-9,-3,3,9]){box(x,0,24,.22,5.2,.22,GOLD,9);}box(0,.02,26,4,.05,9,[170,40,46]);
 for(const x of[-12,-9.6,9.6,12]){box(x,0,24.6,.16,3.4,.16,dark,9);lamp(x,3.4,24.6,[255,236,200],.55);}for(let i=0;i<14;i++){const x=(i&1?1:-1)*(3.2+(i%4>1?.0:1.5)),z=20.4+(i>>1)*1.05;box(x,0,z,.62,.55,.62,white);plant(x,.55,z,.55,R);}
 // tall lit arches of the entrance
 for(const x of[-6,0,6]){box(x,1.6,18.06,3.4,3.4,.08,[255,232,194],6,0,1);for(let i=0;i<10;i++){const a=(i+.5)/10*PI-PI/2;box(x+Math.sin(a)*1.7,5+Math.cos(a)*1.2,18.1,.55,.3,.08,PALE);}for(const dx of[-1.15,0,1.15])box(x+dx,1.6,18.12,.08,3.4,.04,dark,9,0,1);}
 // copper lanterns on the wings
 for(const x of[-31,31]){const E0=moved(ring(20,16,0,1),x,-4),E1=moved(ring(12,6,0,1),x,-4);slope(E0,E1,19,23.5,COPPER,3);lid(E1,23.5,[255,232,194],6);}}
// ---- shaders
const VS=CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aC;layout(location=4)in vec4 aS;layout(location=5)in float aG;
out vec3 vP,vN;out vec2 vU;out vec4 vA,vB;flat out vec4 vC,vS;flat out float vG;
void main(){vP=aP;vN=aN;vU=aU;vC=aC;vS=aS;vG=aG;if(aS.x<-6.){vP.y+=max(0.,uPx*distance(uEye,aP)*.30-aS.y)*(aN.y>.5||aU.y>aS.y*.5?.5:-.5);vS=vec4(0.,3.2,3.,0.);}vA=uVP*vec4(vP,1.);vB=uPVP*vec4(vP,1.);gl_Position=vA;}`;
// far: a box (aK.x=0) or a hipped roof (aK.x=1) per instance
const VSF=CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 iA;layout(location=3)in vec4 iB;layout(location=4)in vec4 iC;layout(location=5)in vec4 iD;
out vec3 vP,vN;out vec2 vU;out vec4 vA,vB;flat out vec4 vC,vS;flat out float vG;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 sz=iB.xyz,p=aP*sz,n=aN;if(iC.x>.5){if(aP.y>.5){p.x*=.55;p.z*=.12;}else p.xz*=1.06;n=normalize(vec3(aN.x*sz.y,max(sz.x,sz.z)*.35*(1.-aN.y)+aN.y,aN.z*sz.y));}
 if(iC.y==0.&&aP.y<.25)p.y-=9.;
 p.y+=iC.y;vec3 w=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz;vP=w;vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
 float per=2.*(sz.x+sz.z),u=aN.z>.5?aP.x*sz.x+sz.x*.5:aN.x>.5?sz.x+sz.z*.5-aP.z*sz.z:aN.z<-.5?sz.x*1.5+sz.z-aP.x*sz.x:sz.x*2.+sz.z*1.5+aP.z*sz.z;
 vU=vec2(u,p.y-iC.z);float m=iC.x>.5?2.:iB.w==3.?4.:0.;if(aN.y>.5&&iC.x<.5)m=1.;vec3 col=aN.y>.5&&iC.x<.5?vec3(92.,94.,108.)*(.8+.5*iC.w):iD.rgb;vC=vec4(col,m);
 float bay=iB.w==3.?1.8:2.6+1.4*iC.w;if(iD.w>0.){vC.a=iD.w;vC.rgb=iD.rgb;}vS=vec4(iC.w,iB.w==0.?3.3:3.05,per/max(4.,floor(per/bay+.5)),iB.w);vG=vS.y;
 if(aN.y>.5&&iC.x<.5){vU=aP.xz*sz.xz;vS.y=sz.x*.5;vS.z=sz.z*.5;vG=-1.-iC.w;}
 vA=uVP*vec4(w,1.);vB=uPVP*vec4(w,1.);gl_Position=vA;}`;
// ---- what glass mirrors: the panorama that houses.env() draws once
const ENVGL=`const float ENV_EL=${rad(47).toFixed(6)};uniform sampler2D uEnv;uniform float uEnvOn;uniform vec4 uEnvC;in vec3 vP;
float hh(float a,float b,float c){return h13(ivec3(int(a),int(b),int(c)));}
// share of the pixel [x-w/2,x+w/2] covered by lines of width d every p: exact mean, so thin ledges never shimmer
float lines(float x,float p,float d,float w){w=max(w,1e-3);float a=x-w*.5,b=x+w*.5;return clamp((floor(b/p)*d+min(mod(b,p),d)-floor(a/p)*d-min(mod(a,p),d))/w,0.,1.);}
vec3 paler(vec3 c){return mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.96,.99,1.1),.55);}   // the sunset in the glass must not turn walls pink
// what lies below a pane: the lit street with its lamps and cars, gardens, dark yards, there where the mirrored ray comes down; lod: as in envAt
vec3 spots(vec2 Q,vec2 p,float k,float w){vec2 c=Q/p,i=floor(c),f=(fract(c)-.5)*p;float h=hh(i.x,i.y,k),r=max(.26,w),d;f-=(vec2(fract(h*17.31),fract(h*71.7))-.5)*(p-1.6);d=dot(f,f);vec3 t=h<.62?vec3(1.,.74,.44):h<.80?vec3(1.,.10,.05):vec3(1.,.93,.84);return t*step(fract(h*7.7),.62)*(exp(-d/(r*r))*min(4.5,.32/(r*r))+.16*exp(-d*.45));}
vec3 below(vec3 r,float lod){float t=max(vP.y-cmap(vP.xz).x,1.)/max(-r.y,.25);vec2 Q=vP.xz+r.xz*t;float w=t*exp2(lod)/270.,g=cmap(Q).w,pv=textureLod(uPav,(Q-uBox.xy)*uBox.zw,max(log2(w*.5),0.)).r,f=1.-smoothstep(.6,1.8,w);vec3 l=vec3(.13,.085,.055);if(f>0.)l=mix(l,spots(Q,vec2(3.4,6.8),3.,w)+spots(Q+1.7,vec2(5.2,4.1),8.,w)*.6,f);
 return vec3(.026,.034,.026)*(.5+n2(Q*.19+9.))+g*(pv*vec3(1.,.70,.40)*.16*(.4+1.2*n2(Q*vec2(.6,.13)+5.))+l*(.25+.75*pv));}
// the real city and its sky as a panorama from uEnvC (houses.env), seen from where the pane is; lod: how blurred (0: 326 points to the radian), uEnvOn: how many points to the radian it has
vec3 envAt(vec3 r,float lod){if(uEnvOn<.5)return r.y>0.?paler(csky(r)):mix(paler(csky(vec3(r.x,.03,r.z)))*.5,D(30.,36.,58.),smoothstep(0.,-.18,r.y));lod=max(lod+log2(uEnvOn/326.),0.);vec3 q=vP-uEnvC.xyz;float R=max(uEnvC.w,length(q)+120.),b=dot(q,r);vec3 d=normalize(q+r*(sqrt(max(b*b-dot(q,q)+R*R,0.))-b));float v=asin(clamp(d.y,-1.,1.))/ENV_EL*.5+.5;
 vec3 c=textureLod(uEnv,vec2(atan(d.x,-d.z)*.15915494+.5,clamp(v,.004,.99)),max(lod,5.*smoothstep(.10,0.,v))).rgb;c*=1.+1.7*smoothstep(.9954,.9966,dot(d,vec3(.600,.215,-.770)));if(r.y<-.32)c=mix(c,below(r,lod),smoothstep(.32,.60,-r.y));   // the moon is so much brighter than all else that it stays pale in dark glass
 return v>.94?mix(c,csky(d),smoothstep(.94,1.,v)):c;}
// what a surface of this colour gives back of the light that falls on it (the colours are given as they look by day)
vec3 paint(vec3 c){c=pow(c/255.,vec3(2.2));return max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06),0.)*.90;}
// damp air of the evening between the houses, lit by the streets; hg: height above the ground gr
vec3 damp(vec3 c,float hg,float gr,float dist){float h0=max(hg,0.),q=.028*(max(uEye.y-gr,0.)-h0),hz=1.-exp(-max(dist-55.,0.)*.0032*exp(-h0*.028)*(abs(q)>.001?(1.-exp(-q))/q:1.));
 c=mix(c,D(96.,100.,150.)+D(120.,70.,40.)*exp(-h0*.09),hz*.12);
 // and from block to block: the farther houses stand paler, one row behind the other, in the colour of the sky low behind them and with the light of the streets at their feet. It lies low: from high above one looks through it
 float q2=.0058*(max(uEye.y-gr,0.)-h0),fz=1.-exp(-max(dist-170.,0.)*.0028*exp(-h0*.0058)*(abs(q2)>.001?(1.-exp(-q2))/q2:1.));vec3 e=vP-uEye;
 return mix(c,csky(vec3(e.x,.06*length(e.xz),e.z))*.46+vec3(.170,.092,.044)*exp(-h0*.030)+vec3(.014,.018,.036),fz*.62);}/* the air of the town comes on top (cair) */
`+HFRONT.LI;
const FS=CITYFS+ENVGL+`in vec3 vN;in vec2 vU;in vec4 vA,vB;flat in vec4 vC,vS;flat in float vG;uniform sampler2D uSign;
uniform sampler2D uGl,uGlV;uniform float uGlOn,uJ,uFarB;uniform vec2 uRes;uniform vec3 uPEye;
// the glass wall: the real city mirrored in it (drawn before from behind the glass), on its front only
vec3 glassRefl(vec3 n,float u,float v,vec3 sky){if(uGlOn<.002||n.x<.9)return sky;vec2 q=gl_FragCoord.xy/uRes+(vec2(n2(vec2(u*.35,v*.2)),n2(vec2(u*.3+7.,v*.25)))-.5)*.004*(1.-.85*uJ*smoothstep(.006,.03,length(vA.xy/vA.w-vB.xy/vB.w)*.5));/* where the wall rushes past, its unevenness has run together: far things stand still in it */return mix(sky,max(texture(uGl,clamp(q,.001,.999)).rgb,0.)*vec3(.86,.94,1.04),uGlOn);}
// what the glass mirrors: the sky, below the horizon the city with its lights
vec3 mirrored(vec3 r){if(uEnvOn>.5)return envAt(r,2.6);if(r.y>.0)return paler(csky(r));vec3 base=mix(paler(paler(csky(vec3(r.x,.03,r.z))))*.5,D(30.,36.,58.),smoothstep(0.,-.18,r.y));float a=atan(r.x,r.z),g=n2(vec2(a*26.,r.y*34.));return base+vec3(1.,.80,.56)*smoothstep(.45,1.,g)*.13*smoothstep(-.5,-.03,r.y);}
// a random number for each stretch of p metres, with a border one pixel (w) soft
float cells(float x,float p,float w,float b,float c){float a=x/p,i=floor(a),f=a-i,e=clamp(w/p,.004,.6);return f<.5?mix(hh(i-1.,b,c),hh(i,b,c),clamp(f/e+.5,0.,1.)):mix(hh(i,b,c),hh(i+1.,b,c),clamp((f-1.)/e+.5,0.,1.));}
// a floor of offices: who works there (p: how much of the floor is lit, tint: the white of his lamps, k: his kind of lamps and blinds)
void tenant(float j,float seed,float busy,out float p,out vec3 tint,out float k){float g=2.+floor(hh(5.,1.,seed)*3.99),z=floor((j+floor(hh(1.,2.,seed)*5.))/g),r=hh(z,7.,seed+11.),e=hh(j,0.,seed+4.),c=hh(z,3.,seed);
 p=(r<.40?.04:r<.62?.26:r<.86?.62:.92)*(.40+1.1*busy);if(e<.16)p*=.12;else if(e>.94)p=.85;p=clamp(p,0.,.96);k=hh(z,4.,seed);tint=c<.38?vec3(1.,.73,.44):c<.68?vec3(1.,.85,.64):c<.90?vec3(.97,.97,.94):vec3(.80,.91,1.10);}
// how bright it is x metres along floor j: stretches of W metres, lit or not, each a little brighter or darker; light spills over into the dark ones
float litAt(float x,float j,float W,float o,float seed,float p,float w){float a=(x+o)/W,i=floor(a),f=a-i,e=clamp(w/W,.004,.6);
 #define RUN(q) (step(hh(q,j,seed+9.),p)*(.55+.85*hh(q,j,seed+14.)))
 float l=RUN(i-1.),m=RUN(i),r=RUN(i+1.),v=f<.5?mix(l,m,clamp(f/e+.5,0.,1.)):mix(m,r,clamp((f-1.)/e+.5,0.,1.));v=max(v,.34*(l*exp(-f*W*.42)+r*exp(-(1.-f)*W*.42)))+.022;return mix(v,p*.98+.04,smoothstep(.35,.9,w/W));}
// the room behind a pane: ceiling with its lamps, back wall, desks, columns, blinds. u along the wall, y above the floor line, d the ray (along, up, inwards)
vec3 office(float u,float y,float j,float fh,float cw,vec3 d,float seed,float busy,float px,float py,out float lum){float p,k;vec3 tint;tenant(j,seed,busy,p,tint,k);float W=cw*(3.+floor(hh(j,2.,seed)*5.)),o=hh(j,1.,seed)*40.,yc=fh-.12,y0=.36,De=5.5+5.*fract(k*7.3),dy=abs(d.y)+.012,sl=d.x/d.z;
 float far_=smoothstep(.12,.34,py/fh);vec3 mean_=vec3(.31);vec3 room=mean_;float L=litAt(u+sl*2.5,j,W,o,seed,p,px);
 if(far_<1.){bool up=d.y>0.;float t=(up?yc-y:y-y0)/dy,z=d.z*t,x=u+d.x*t,fz=py*d.z/dy+.02,fx=px+py*abs(d.x)/dy;
  // back wall
  float xb=u+sl*De,yb=y+d.y/d.z*De-y0,c1=cells(xb,3.9,px,j,seed+22.),c2=cells(xb,1.3,px,j,seed+21.);vec3 wall=mix(vec3(.50,.43,.35),vec3(.33,.38,.43),smoothstep(.45,.55,c1))*(.72+.40*smoothstep(0.,fh,yb));
  float ay=py+.02;wall=mix(wall,vec3(.09,.07,.06),smoothstep(.40,.46,c2)*smoothstep(.95+.7*c1+ay,.95+.7*c1-ay,yb));wall=mix(wall,vec3(.66,.62,.54),lines(xb+.4,1.3,.5,px)*smoothstep(.70,.74,c2)*smoothstep(.22+ay,.22-ay,abs(yb-1.65)));
  wall*=1.-.55*lines(xb,3.9*2.,.12,px);
  // ceiling: rows, panels or small round lamps, each by its exact share of the pixel; floor with the tops of the desks
  float lamp=k<.42?lines(z-.9,2.6,.20,fz)*3.4:k<.76?lines(z-.8,2.7,.62,fz)*lines(x,2.7,.62,fx)*5.:lines(z-.7,1.7,.22,fz)*lines(x,1.7,.22,fx)*10.;vec3 plane=up?vec3(.40,.385,.36)+lamp:vec3(.15,.125,.11);
  if(!up){float td=(y-y0-.74)/dy;if(td>0.){float zd=d.z*td,xd=u+d.x*td;plane=mix(plane,vec3(.60,.52,.42),lines(zd-1.1,3.1,1.5,fz)*lines(xd,1.9,1.55,fx)*.9);}}
  float s=clamp((De-z)/fz+.5,0.,1.);room=mix(wall,plane,s);
  // what stands near the glass, dark against the light: desks with screens, now and then a plant; the columns of the house
  float x1=u+sl*1.2,y1=y+d.y/d.z*1.2-y0,h1=cells(x1,1.6,px,j,seed+41.),sc=lines(x1+.55,1.6,.62,px),top=.72+.44*sc*step(.35,h1),de=smoothstep(top+ay,top-ay,y1)*smoothstep(.18,.24,h1);room=mix(room,vec3(.085,.075,.075),de*.92);
  float x2=u+sl*.9,pl=hh(floor(x2/5.7),j,seed+51.);if(pl<.30){float c=(fract(x2/5.7)-.5)*5.7,yy=y+d.y/d.z*.9-y0,r=.42+.16*n2(vec2(c,yy)*5.+pl*90.);room=mix(room,vec3(.05,.085,.04),smoothstep(r+ay,r-ay,length(vec2(c,(yy-1.25)*.55)))*.92);}
  room=mix(room,vec3(.30,.28,.26),lines(u+sl*.75+.33,cw*4.,.66,px)*.85);
  // blinds: some down to half, some quite, most up
  float ib=floor(u/(cw*2.)),b=cells(u,cw*2.,px,j,seed+31.),dr=max(0.,b-(k<.3?.45:.70))*2.6*(fh-.8),yl=yc-dr;room=mix(room,vec3(.47,.44,.38)*(1.-.35*smoothstep(.07+ay,.07-ay,abs(y-yl-.05)))*(1.-.42*lines(y,.10,.035,py))*(.62+.62*smoothstep(yl-.3,yc,y))*(.86+.28*hh(ib,j,seed+37.))*(1.-.5*lines(u-ib*cw*2.+.02,1e4,.05,px))*(1.-.25*lines(u-ib*cw*2.-cw*.5,cw,.03,px)),smoothstep(yl-ay,yl+ay,y)*step(.02,dr));
  room=mix(room,mean_,far_);}
 lum=L;return room*tint*L;}
// the neighbouring towers as a glass wall mirrors them: dark shapes against the sky, their windows alight
vec3 towersIn(vec3 r,vec3 sky,float off,float dots){float az=atan(r.x,r.z)*5.5+off,w=fwidth(az)+1e-4,wy=fwidth(r.y)+1e-4;if(w>2.)w=.02;vec3 c=sky;
 for(int l=0;l<2;l++){float a=az*(1.+float(l)*.73)+float(l)*4.1,i=floor(a),f=a-i,h=(.02+.34*hh(i,float(l),off*7.))*(l==0?1.:.55),wd=.55+.4*hh(i,5.,3.);
  float in_=smoothstep(0.,w,f)*smoothstep(wd+w,wd,f)*smoothstep(h+wy,h-wy,r.y)*smoothstep(-.35,-.05,r.y);if(in_<=0.)continue;
  vec2 g=vec2(f*24.,r.y*120.);float fine=dots*(1.-smoothstep(.15,.45,max(w*24.,wy*120.))),lit=mix(.18,step(.80,hh(floor(g.x),floor(g.y),i+17.))*smoothstep(.45,.2,abs(fract(g.x)-.5))*smoothstep(.45,.2,abs(fract(g.y)-.5))*2.2,fine);
  vec3 b=(l==0?D(34.,42.,70.):D(58.,62.,96.))+vec3(1.,.76,.46)*lit*(l==0?.62:.40);c=mix(c,b,in_*.92);}
 return c;}
// a flat roof seen from above: q metres from its middle, h half its size. Terraces, a pool, a garden or the plant and the lift house; every edge is a pixel wide at least
float rct(vec2 q,vec2 c,vec2 s,float w){vec2 a=clamp((s-abs(q-c))/w+.5,0.,1.);return a.x*a.y;}
vec3 roofTop(vec2 q,vec2 h,float sd,vec3 li,float crown,vec3 tint){float w=max(length(fwidth(q))*.8,.02),k=fract(sd*13.7),k2=fract(sd*31.3),k3=fract(sd*57.9),warm=.55+.45*k3;
 vec3 deck=k2<.36?D(168.,104.,78.):k2<.66?D(178.,160.,134.):k2<.85?D(112.,116.,122.):D(150.,128.,100.),sun=li*1.35+D(225.,128.,82.)*.50;
 vec2 g=q/1.6,f=abs(fract(g)-.5);float tile=1.-.16*step(.44,max(f.x,f.y))*(1.-smoothstep(.15,.5,w/1.6));vec3 c=deck*sun*tile*(.85+.3*n2(q*.23+sd*91.));
 vec2 s=max(h-1.1,vec2(.4)),o=(vec2(k2,k3)-.5)*s*.7;
 // the lift house with its lit door and the long shadow it throws
 vec2 lc=vec2((k3<.5?-1.:1.)*s.x*.55,(k2<.5?-1.:1.)*s.y*.55),ls=min(s*.34,vec2(2.6));
 c*=1.-.5*rct(q,lc+vec2(2.4,1.1),ls+vec2(1.2,.2),w);
 if(k<.30){vec2 ps=clamp(s*vec2(.55,.38),vec2(.8),vec2(6.,3.6)),pc=-lc*.45;c=mix(c,D(232.,224.,208.)*sun,rct(q,pc,ps+.9,w));
   float wa=rct(q,pc,ps,w);c=mix(c,vec3(.03,.42,.56)*(.75+.45*n2(q*1.7+uT*.6))+vec3(.02,.08,.1),wa);
   for(int i=0;i<3;i++){vec2 d=pc+vec2((float(i)-1.)*ps.x*.7,ps.y+1.6);c=mix(c,D(236.,230.,220.)*sun,rct(q,d,vec2(.35,.9),w));}}
 else if(k<.62){vec2 cell=floor((q+o)/2.7),m=fract((q+o)/2.7)-.5;float r=h13(ivec3(cell,int(sd*977.))),bed=rct(q,vec2(0.),s,w)*(1.-rct(q,o*.6,vec2(.9,s.y),w));
   c=mix(c,D(48.,82.,46.)*sun*(.8+.5*n2(q*1.9)),bed*step(.35,r));float cr=clamp((.9-length(m*2.7))/w+.5,0.,1.);c=mix(c,D(66.,108.,54.)*sun*(.8+.6*fract(r*7.)),cr*bed*step(.6,r));}
 else{vec2 cell=floor(q/3.4),m=(fract(q/3.4)-.5)*3.4;float r=h13(ivec3(cell,int(sd*661.))),in_=rct(q,vec2(0.),s,w)*step(.45,r)*(1.-smoothstep(.6,1.6,w));
   c*=1.-.45*in_*rct(m,vec2(.7,.35),vec2(1.15,.8),w);c=mix(c,D(182.,186.,196.)*sun*(.7+.5*fract(r*9.)),in_*rct(m,vec2(0.),vec2(1.1,.8),w));c=mix(c,c*.3,in_*clamp((.55-length(m))/w+.5,0.,1.)*step(.7,r));}
 float lh=rct(q,lc,ls,w);c=mix(c,D(206.,196.,184.)*sun*1.1,lh);c+=vec3(1.,.72,.42)*.9*rct(q,lc+vec2(0.,ls.y*.55),vec2(.45,.4),w);
 // parapet, lamps along it, and on the crowned towers a thin line of light
 float rim=1.-rct(q,vec2(0.),h-.55,w);c=mix(c,D(214.,202.,184.)*sun,rim);
 vec2 lq=abs(q)-(h-1.);float along_=lq.x>lq.y?q.y:q.x,d=length(vec2(max(lq.x,lq.y),mod(along_,3.6)-1.8));
 c+=vec3(1.,.70,.38)*(1.6*clamp((.22-d)/w+.5,0.,1.)*min(1.,.5/w)+.10*exp(-max(-max(lq.x,lq.y),0.)*.5)*warm)*(1.-crown);
 c=mix(c,tint*1.15,crown*(1.-rct(q,vec2(0.),h-.35,w)));return c;}
${HFRONT.GL}// the colours of light of the tower tops, the same list as HUES in 39c_c_towers.js
vec3 hueC(float h){return h<.5?vec3(1.,.66,.34):h<1.5?vec3(1.,.84,.62):h<2.5?vec3(.78,.90,1.10):h<3.5?vec3(.22,.85,.78):h<4.5?vec3(1.,.36,.48):h<5.5?vec3(1.,.50,.15):h<6.5?vec3(.52,.40,1.05):vec3(.22,.46,1.1);}
// stone or metal lit from its foot: vS=(strength, metres until a third is left, metres from lamp to lamp, colour), v: metres above the lamps
vec3 uplit(vec3 al,vec3 li,vec3 n,vec3 V){float v=max(vU.y,0.),px=fwidth(vU.x),py=fwidth(vU.y),w=px/vS.z,f=abs(fract(vU.x/vS.z)-.5)*2.,q=v/vS.y;
 // over every lamp a cone of light that widens as it climbs; far off its mean
 float foot=exp(-v/(vS.z*.8))*step(vS.z,15.),sc=mix(1.,mix(exp(-f*f*4.)*2.267,1.,smoothstep(.15,.5,w)),foot*.85);
 // sheets of metal or slabs of stone, no two quite alike, with dark joints
 vec2 p=vec2(1.15,2.7),g=vU/p;float fi=1.-smoothstep(.15,.45,max(px/p.x,py/p.y)),h=mix(.5,hh(floor(g.x),floor(g.y),floor(vS.y*7.)),fi),jo=max(lines(vU.x+.025,p.x,.05,px),lines(vU.y+.025,p.y,.05,py)),gr=mix(.5,n2(vU*3.1),1.-smoothstep(.08,.3,max(px,py)));
 al*=(.88+.24*h)*(1.-.50*jo)*(.93+.14*gr);
 vec3 hc=mix(hueC(vS.w),vec3(1.,.82,.62),vS.w<2.5?0.:.50),rf=reflect(V,normalize(n+(vec3(h,fract(h*13.7),fract(h*31.1))-.5)*.06*fi));
 float up=1./(1.+1.7*q*q)*sc*(1.-.25*n.y)+.03,F=.045+.50*pow(max(1.-abs(dot(V,n)),0.),4.);
 return al*li+al*hc*vS.x*up*smoothstep(1.,.80,n.y)+envAt(rf,4.)*F;}
// a palm H metres high, p: metres from its foot: a bent trunk and long leaves that hang over
vec4 palm(vec2 p,float s,float H,float w){float id=s*97.,bx=(fract(s*5.3)-.5)*.5*p.y*p.y/(H*H);w=max(w,.004);if(p.y<0.||p.y>H+1.4||abs(p.x)>2.4)return vec4(0.);
 float a=smoothstep(w,-w,max(abs(p.x-bx)-.105+.035*p.y/H,p.y-H));vec3 c=vec3(.17,.125,.085)*(.7+.5*smoothstep(.1,-.1,p.x-bx))*(1.-.3*lines(p.y,.22,.05,w));
 vec2 q=p-vec2((fract(s*5.3)-.5)*.5,H-.05);float r=length(q)+1e-4,b=1.+.42*r*r,an=atan(q.x,q.y)/b,i=clamp(floor(an/.34+.5),-5.,5.),l=1.45+.55*hh(i+9.,3.,id)-.03*i*i,g=min(r/l,1.),o=abs(an-i*.34)*b*r,fr=mix(.62,step(.42,fract(r*13.-o*7.)),1.-smoothstep(.012,.04,w)),d=max(o-.17*pow(g,.35)*(1.-g*g*g),r-l),lf=smoothstep(w,-w,d)*max(fr,smoothstep(.03+w,.01,o));
 vec3 lc=mix(vec3(.020,.058,.018),vec3(.105,.200,.058),clamp(hh(i+9.,5.,id)*.6+.5*g-.25*step(3.5,abs(i)),0.,1.))*(1.+.7*smoothstep(.008+w,0.,o));return vec4(mix(c,lc,lf),max(a,lf));}
// a hall of glass with light in it: vS=(strength, 1 and more: a high palm house; metres from rib to rib, from floor to floor, colour), vG: how high its floor lies. One looks through the panes
// into the room: a floor of stone or boards with beds, tables, plants in pots that stand in cells of p metres, a lamp hanging over every corner of a cell, on the far side a wall or again glass with the evening behind it
vec3 lantern(vec3 al,vec3 li,vec3 n,vec3 V){float px=fwidth(vU.x),py=fwidth(vU.y),big=step(1.,vS.x),I=vS.x-big,rs=vS.y,fs=vS.z,fi=(1.-smoothstep(.2,.5,px/rs))*(1.-smoothstep(.25,.6,py/fs)),i=floor(vU.x/rs),j=floor(vU.y/fs),sd=fract(vG*.37),c0=max(-dot(V,n),.12),F=.06+.80*pow(1.-min(c0,1.),4.5);
 vec3 hc=mix(hueC(vS.w),vec3(1.,.80,.58),vS.w<2.5?0.:.48),t3=vec3(hh(i,j,7.),hh(i,j,8.),hh(i,j,9.))-.5,rf=reflect(V,normalize(n+t3*.045*fi)),sky=envAt(rf,max(log2(max(length(fwidth(rf)),1e-5)*326.),2.5*(1.-fi)));
 float drop=max(vP.y-vG,0.),p=(big>.5?4.5:2.7)+.9*fract(vG*.61),hl=big>.5?4.3:2.5,De=(big>.5?14.:7.)+4.*sd,wall=1.-smoothstep(.35,.7,n.y),tf=V.y<-.015?max(drop,.03)/-V.y:99.,tb=De/mix(.45,c0,wall),t=min(tf,tb),w=max(px,py)*1.3+.003,nf=1.-smoothstep(.16,.50,w);vec3 P=vP+V*t,in_,beyond=vec3(0.);
 // the floor: stone or boards, beds between the paths, the light under every lamp
 {vec2 g=(fract(P.xz/p)-.5)*p;g=(abs(g)-.5*p);float pw=max(w*(1.+t*.02)/max(-V.y,.2),.01),nn=1.-smoothstep(.3,1.2,pw),pool=mix(.30,.10+.66*exp(-dot(g,g)*(big>.5?.30:.60)),nn),fl=n2(P.xz*.36+vG*3.),bed=smoothstep(.53-.04*big,.56-.04*big+pw*.3,fl)*max(big,step(.35,fract(vG*.43)));vec2 jt=abs(fract(P.xz/.9)-.5);
  vec3 fc=mix(vec3(.31,.27,.22),vec3(.25,.165,.105),step(.5,fract(vG*.71)))*(1.-.35*step(.47,max(jt.x,jt.y))*(1.-smoothstep(.03,.12,pw)))*(.8+.4*n2(P.xz*1.1+3.));fc=mix(fc,vec3(.40,.37,.32),smoothstep(.09,.05,abs(fl-.53+.04*big))*smoothstep(.53-.04*big,.50-.04*big,fl)*.7*nn*max(big,step(.35,fract(vG*.43))));float lf=mix(.5,n2(P.xz*6.+vG)*.6+n2(P.xz*2.3)*.4,1.-smoothstep(.06,.3,pw));fc=mix(fc,mix(vec3(.020,.060,.016),vec3(.115,.215,.060),smoothstep(.25,.75,lf)),bed);
  // a palm house: paths between the lamps, in every field a bed with a kerb, planted close: dark between the leaves, bushes of different green, some in flower
  if(big>.5){float m=-max(g.x,g.y),k_=1.-smoothstep(.08,.45,pw),inb=smoothstep(.44-pw*.5,.52+pw*.5,m),a1=n2(P.xz*1.5+vG),a2=n2(P.xz*4.3+vG*2.),a3=n2(P.xz*11.);vec3 gr=mix(vec3(.010,.028,.012),mix(vec3(.040,.105,.030),vec3(.105,.185,.045),smoothstep(.35,.75,a2)),smoothstep(.30,.62,a1*.62+a2*.38))*(.62+.76*mix(.5,a3,k_));gr=mix(gr,mix(vec3(.42,.10,.16),vec3(.46,.36,.16),step(.5,fract(vG*.9+floor(a1*4.)*.37))),.75*k_*smoothstep(.66,.74,a3)*smoothstep(.45,.6,a1));
   fc=mix(vec3(.150,.108,.070)*(1.-.30*step(.47,max(jt.x,jt.y))*(1.-smoothstep(.03,.12,pw)))*(.85+.3*n2(P.xz*1.1+3.)),gr,inb);fc=mix(fc,vec3(.36,.33,.28),smoothstep(.10+pw*.4,.02,abs(m-.47))*.7*k_);}
  {vec2 c=floor(P.xz/p);float h=hh(c.x,c.y,vG+5.);vec2 o=P.xz-(c+.5+(vec2(fract(h*17.),fract(h*71.))-.5)*.30)*p;fc*=1.-.55*step(h,.58+.16*big)*exp(-dot(o,o)*(big>.5?1.1:3.))*nn;}
  in_=fc*(.08+1.35*pool);
  // round tables with a candle, as white discs
  float tt=(drop-.74)/max(-V.y,.015);if(drop>.76&&tt<t){vec3 Q=vP+V*tt;vec2 c=floor(Q.xz/p),o=Q.xz-(c+.5)*p;float h=hh(c.x,c.y,vG);if(h>.60+.16*big){o-=(vec2(fract(h*37.),fract(h*91.))-.5)*.7;float r=length(o);in_=mix(in_,vec3(.62,.56,.47)*(.35+.75*exp(-r*r*5.)),smoothstep(.48+pw,.48-pw,r)*nn);}}}
 // the far side
 if(tb<tf){float yb=drop+V.y*tb,xb=vU.x+dot(V,normalize(vec3(n.z,0.,-n.x)+1e-5))*tb,up=clamp(yb*.25,0.,1.);
  vec3 a=vec3(.44,.38,.31)*(.62-.40*up)*(1.-.35*lines(xb,2.4,.07,w))+vec3(.16,.13,.10)*exp(-pow(yb-hl+.4,2.)*1.2);a=mix(a,vec3(.12,.085,.06),lines(xb+hh(3.,4.,vG)*7.,7.2,1.0,w)*smoothstep(2.15+w,2.15-w,yb));
  // a high drum: over the hall galleries run round, one over the other, each with a soft light under its edge, tall panes between posts, and behind the panes the evening
  float hi=smoothstep(2.9,3.5,yb)*(1.-big),gy=(yb-3.2)/3.9,ge=fract(gy),post=max(lines(xb,rs*2.,.22,w),0.),gk=1.-smoothstep(.25,.6,w/3.9);
  {vec3 dusk=envAt(V,1.5)*1.1,wl=vec3(.085,.062,.040)*exp(-max(yb-3.,0.)*.055),gal=mix(wl*(.35+1.9*exp(-(1.-ge)*3.2)),vec3(.030,.024,.020),smoothstep(.10,.06,ge));gal=mix(wl,gal,gk);a=mix(a,mix(gal,gal*.25,post*.7),hi);beyond+=hi*dusk*.30*(1.-post)*(1.-.5*exp(-(1.-ge)*3.));}
  float bar=max(lines(xb,rs,.12,w),lines(yb,fs,.10,w));vec3 b=mix(vec3(.052,.042,.032)*(1.-.5*up),vec3(.20,.17,.13)*(1.-.6*up),bar*.8);beyond+=big*envAt(V,1.)*.80*(1.-.85*bar);in_=mix(a,b,big);}
 // plants and lamps on the way there, from the pane inwards, cell by cell
 if(nf>0.){vec2 dv=V.xz,da=max(abs(dv),1e-4),sg=vec2(dv.x<0.?-1.:1.,dv.y<0.?-1.:1.),c=floor((vP.xz+dv*.02)/p),tn=((c+.5+.5*sg)*p-vP.xz)*sg/da;float qq=max(dot(dv,dv),1e-4),acc=0.,st=smoothstep(.76,.84,-V.y);vec3 sum=vec3(0.),shine=vec3(0.);
  for(int k=0;k<6;k++){float h=hh(c.x,c.y,vG+5.),h2=fract(h*53.7);vec2 ce=(c+.5+(vec2(fract(h*17.),fract(h*71.))-.5)*.30)*p;float s=dot(ce-vP.xz,dv)/qq;
   if(h<.58+.16*big&&s>-.2&&s<t&&acc<.97){vec2 r=vP.xz+dv*s-ce;float y=drop+V.y*s,sc=big>.5?1.5+1.1*h2:.95+.45*h2,x=(r.x*dv.y-r.y*dv.x)/sqrt(qq);vec4 b=big>.5&&fract(h*29.)<.55?palm(vec2(x,y),h*7.77,3.1+2.2*h2,w):potted(vec2(x,y)/sc,h*7.77,w/sc);b.a*=nf*(1.-st);sum+=(1.-acc)*b.a*b.rgb*(.50+.80*clamp(y/hl,0.,1.));acc+=(1.-acc)*b.a;}
   vec3 L=vec3(c.x*p+p*.5*(1.+sg.x),vG+hl+.25*h2,c.y*p+p*.5*(1.+sg.y))-vP;float sl=dot(L,V);if(sl>0.&&sl<t){float d2=max(dot(L,L)-sl*sl,0.),r0=.085,d=sqrt(d2);shine+=(1.-acc)*(1.25*smoothstep(r0+w,r0-w*.5,d)*min(1.,r0*r0/(w*w))+.13*exp(-d2*5.))*vec3(1.,.80,.56);}
   if(tn.x<tn.y){if(tn.x>t)break;tn.x+=p/da.x;c.x+=sg.x;}else{if(tn.y>t)break;tn.y+=p/da.y;c.y+=sg.y;}}
  // from above: the crowns as stars of leaves
  float tc=(drop-1.55*(1.+.7*big))/max(-V.y,.02);if(st>0.&&tc>0.){vec3 Q=vP+V*tc;vec2 c=floor(Q.xz/p);float h=hh(c.x,c.y,vG+5.),h2=fract(h*53.7);if(big>.5&&fract(h*29.)<.55){tc=(drop-3.-2.2*h2)/max(-V.y,.02);Q=vP+V*max(tc,0.);}vec2 o=Q.xz-(c+.5+(vec2(fract(h*17.),fract(h*71.))-.5)*.30)*p;if(h<.58+.16*big){float pa_=step(.5,big)*step(fract(h*29.),.55),r=length(o)/(pa_>.5?1.75:big>.5?.95+.45*h2:.55+.35*h2),a=atan(o.y,o.x),m=mix(7.,11.,pa_)+floor(h2*5.),lv=abs(fract(a*m*.15915494+h)-.5)*2.,b=1.-smoothstep(.0,w*2.+.10,r-(.35+.65*pow(1.-lv,.6))*(.80+.2*hh(floor(a*m*.15915494+h),c.x,c.y)));sum+=(1.-acc)*st*nf*b*mix(vec3(.022,.066,.018),vec3(.120,.235,.065),clamp(r*.8+.25-lv*.35,0.,1.))*1.15;acc+=(1.-acc)*st*nf*b;}}
  in_=in_*(1.-acc)+sum*1.25+shine;beyond*=1.-acc;}
 in_=in_*I*hc*2.9+beyond;
 // the bars that carry the glass, an arm's length behind it
 vec3 pa=dFdx(vP),pb=dFdy(vP);vec2 ua=dFdx(vU),ub=dFdy(vU);float dt=ua.x*ub.y-ub.x*ua.y;dt=abs(dt)<1e-9?1e-9:dt;float sl=smoothstep(.10,.35,n.y),dn=mix(c0,max(-V.y,.25),sl);vec2 o=clamp(vec2(dot(V,pa*ub.y-pb*ua.y),dot(V,pb*ua.x-pa*ub.x))/dt,-1.,1.)/dn*.55;float tr=max(lines(vU.x+o.x+.06,rs*2.,.13,px),lines(vU.y+o.y+.06,fs*2.,.12,py)*(1.-sl));in_*=1.-.72*tr;
 float rib=max(lines(vU.x+.05,rs,.10,px),lines(vU.y+.045,fs,.09,py)),drt=.6+.8*n2(vU*1.7+i*3.1);
 return mix(in_*(1.-F)*(1.-.10*drt)+sky*F*(.8+.4*mix(.5,t3.x+.5,fi))+hc*I*.040*drt,al*li*.85+hc*I*.05,rib);}
// sloping roofs: vS=(seed, kind, metres from line to line, light under the glass: 20+colour)
vec3 slopes(vec3 al,vec3 li,vec3 n,vec3 V){float k=vS.y,p=vS.z,px=fwidth(vU.x),py=fwidth(vU.y),F=pow(max(1.-abs(dot(V,n)),0.),4.),sd=vS.x*97.;vec3 rf=reflect(V,n),sky=li*1.1+D(180.,184.,204.)*.24*max(n.y,0.);
 if(k<.5){float s=lines(vU.x+p*.05,p,p*.10,px),h=mix(.5,hh(floor(vU.x/p),1.,sd),1.-smoothstep(.3,.7,px/p));float big=max(lines(vU.x+.12,p*6.,.24,px),lines(vU.y+.1,7.,.20,py))-.05,bay_=mix(.5,hh(floor(vU.x/(p*6.)),floor(vU.y/7.),sd),1.-smoothstep(.2,.5,max(px/(p*6.),py/7.)));float run_=n2(vec2(vU.x*1.7,vU.y*.16)+sd);return al*sky*(.90+.20*h)*(1.03-.28*s)*(1.-.50*big)*(.76+.48*bay_)*(.80+.20*n2(vU*.23)+.20*run_)+mirrored(rf)*(.09+.5*F);}
 if(k<1.5){float q=p*1.5,s=max(lines(vU.x+.04,p,.09,px),lines(vU.y+.04,q,.09,py)),fi=1.-smoothstep(.2,.5,max(px/p,py/q)),h=hh(floor(vU.x/p),floor(vU.y/q),sd),h2=fract(h*61.7);vec3 g=mirrored(reflect(V,normalize(n+(vec3(h,h2,fract(h*17.3))-.5)*.035*fi)));
  vec3 in_=vS.w>19.5?hueC(vS.w-20.)*.30*mix(.55,.25+.85*step(.45,h2),fi):vec3(0.);
  // behind it lie rooms: some are lit, warm or cool, most are dark, and between the floors runs a dark line; without them such a slope was one blank pale sheet from afar
  if(vS.w>19.5){vec2 bg=vec2(vU.x/(p*2.),vU.y/(q*2.)),bi=floor(bg),be=fract(bg);float fb=1.-smoothstep(.35,.9,max(px/(p*2.),py/(q*2.))),hb=hh(bi.x,bi.y,sd+3.),on=step(.70,hb)*smoothstep(.0,.16,be.y)*smoothstep(1.,.80,be.y);in_*=mix(vec3(.55),mix(vec3(.12),mix(vec3(1.5),vec3(2.5,1.65,.92),step(.4,fract(hb*31.7))),on),fb);}float big=max(lines(vU.x+.15,p*5.,.32,px),lines(vU.y+.15,q*4.,.32,py));return mix(mix(al*.10+in_,g*(.75+.55*mix(.5,h,fi)),.34+.6*F),al*li*1.3+g*.1,max(s,big));}
 if(k<2.5){float q=p*1.6,s=max(lines(vU.x+.03,p,.07,px),lines(vU.y+.03,q,.07,py));return mix(D(18.,26.,54.)*(.4+li)+mirrored(rf)*(.12+.6*F),D(160.,168.,184.)*li,s*.8);}
 float r=floor(vU.y/p),x=vU.x/(p*.7)+.5*mod(r,2.),h=hh(floor(x),r,sd),fi=1.-smoothstep(.2,.6,max(px/(p*.7),py/p));float bd=lines(vU.y,p*9.,p*2.,py);al=mix(al,al*vec3(.62,.66,.74),bd*.8);return al*sky*mix(1.,.80+.40*h,fi)*(1.04-.30*lines(vU.y,p,p*.14,py))*(.88+.24*n2(vU*.3))+mirrored(rf)*F*.25+(p<.6?al*vec3(1.,.64,.34)*1.15*exp(-max(vU.y,0.)*.85)*mix(.7,.42+.58*pow(.5+.5*cos(vU.x*2.1666),2.),fi):vec3(0.));/* lamps in the gutter wash up the slates */}
// roof decks of any outline: vS=(seed, kind, turn of the house, share of the lamps that are on), uv=(metres along the edge, metres from it)
vec3 decks(vec3 al,vec3 li,vec3 n,vec3 V){float e=max(vU.y,0.),k=vS.y,ca=cos(vS.z),sa=sin(vS.z),sd=vS.x*91.;vec2 q=vec2(ca*vP.x-sa*vP.z,sa*vP.x+ca*vP.z);float fw=max(length(fwidth(vP.xz))*.7,.004),nr=1.-smoothstep(.05,.5,fw),big=n2(q*.17+sd),gr=mix(.5,n2(q*7.),nr);vec3 b=al*(.78+.44*big)*(.88+.24*gr);float pud=0.;
 if(k<.5){vec2 t=fract(q/1.2),j=min(t,1.-t)*1.2;b*=(1.-.42*smoothstep(.02+fw,.02-fw*.5,min(j.x,j.y))*nr)*mix(1.,.84+.32*h12(ivec2(floor(q/1.2))+int(sd)),nr);pud=smoothstep(.58,.70,n2(q*.33+sd*1.7));}
 else if(k<1.5){float w=fwidth(q.y),i=floor(q.y/.18);b*=mix(1.,.80+.40*hh(i,floor(q.x/3.+i*.37),sd),1.-smoothstep(.2,.6,w/.18))*(1.05-.45*lines(q.y,.18,.02,w));}
 else if(k<2.5){float wx=q.x+1.5*sin(q.y*.35+sd),path=max(smoothstep(1.5+fw,1.5-fw,e),smoothstep(.75+fw,.75-fw,abs(wx-floor(wx/17.+.5)*17.)));b=mix(mix(D(44.,72.,40.),D(98.,134.,66.),n2(q*1.3+sd)*.6+gr*.4)*(.7+.6*big),D(186.,176.,158.)*(.85+.3*gr),path);}
 else{float s=k<3.5?2.:1.,w=fwidth(q.x),st=floor(q.x/s),wk=smoothstep(1.15-fw,1.15+fw,e)*smoothstep(1.95+fw,1.95-fw,e);b*=(1.02-.35*lines(q.x,s,.05,w))*mix(1.,.84+.32*hh(st,floor(q.y/6.+hh(st,1.,sd)*3.),sd),1.-smoothstep(.3,.8,w/s))*(1.-.30*exp(-e*2.2));   // strips of felt laid at different times, a walk of slabs along the edge
  b=mix(b,paint(vec3(168.,160.,146.))*(1.-.40*lines(vU.x,.8,.05,fwidth(vU.x)))*(.86+.28*gr),wk*.85);pud=smoothstep(.50,.64,n2(q*.27+sd*1.3))*(k<3.5?.7:1.);}
 // the lamps in the parapet: along a straight edge (vG: how much of it is clear of the corners), on round roofs all the way
 float kk=vU.x/3.1,id=floor(kk),dx=(fract(kk)-.5)*3.1,m=1e6,i0=0.;if(vG!=0.){m=floor(vG/3.1)+1.;id=clamp(floor(vU.x/3.1+m*.5),0.,max(m-1.,0.));dx=vU.x-(id-(m-1.)*.5)*3.1;i0=floor(vG*37.);m*=step(0.,vG);}
 float de=e-.3,r2=dx*dx+de*de,s1=dx<0.?-1.:1.,d1=3.1-abs(dx),on=step(.5,m)*step(hh(id+i0,3.,sd),vS.w),on1=step(-.5,id+s1)*step(id+s1,m-.5)*step(hh(id+s1+i0,3.,sd),vS.w);vec3 warm=vec3(1.,.66,.32);
 vec3 c=b*(li*1.2+D(172.,182.,210.)*.30)*(1.-.35*exp(-e*1.4))+b*warm*(on*1.9*pow(max(1.-r2/5.3,0.),2.)+on1*1.9*pow(max(1.-(d1*d1+de*de)/5.3,0.),2.)+.10*vS.w);
 vec3 rn=normalize(n+vec3(n2(q*2.3+uT*.6)-.5,0.,n2(q*2.3+9.-uT*.5)-.5)*.05);c=mix(c,mirrored(reflect(V,rn))*1.1,pud*(.12+.75*pow(max(1.-abs(dot(V,n)),0.),3.)));
 return c+warm*2.4*on*smoothstep(.11+fw,.05,sqrt(r2))*min(1.,.09/fw);}
// the glass walls of towers (mat 4) and of the long house she glides along (gw)
vec3 curtain(vec3 n,vec3 V,vec3 al,vec3 li,float gw){float seed=vS.x*977.,fh=vS.y,cw=vS.z,g0=vG,v=vU.y,u=vU.x,px=fwidth(u),py=fwidth(v),ground=step(v,g0),j=ground>.5?0.:1.+floor((v-g0)/fh),fy=ground>.5?v:v-g0-(j-1.)*fh,i=floor(u/cw),x=u-i*cw,busy=.30+.28*hh(7.,j,seed)+.40*(hh(3.,0.,seed)-.5);
   vec3 T=normalize(vec3(n.z,0.,-n.x)+1e-5),d=vec3(dot(V,T),V.y,max(-dot(V,n),.07)),c;
   // curtain wall: every pane a little turned and a little hollow, so it mirrors a clear but broken picture of what stands opposite; behind it offices; spandrels, transoms and mullions of metal
   float jj=max(j,0.),pxc=px/cw,pyf=py/fh,kind=fract(seed*.617),lum,co=smoothstep(.25,.8,max(pxc,pyf)),yf=v>g0?fy:fract(v/fh)*fh;
   vec3 rb=reflect(V,n);float an=length(fwidth(rb))*.7,k1=1.-co;vec3 nn=normalize(n+(T*(hh(i,jj,seed+5.)-.5+.55*(x/cw-.5)*(hh(i,jj,seed+6.)-.3))+vec3(0.,hh(i,jj,seed+8.)-.5+.55*(yf/fh-.5)*(hh(i,jj,seed+7.)-.3),0.))*.020*k1),rf=reflect(V,nn);
   vec3 refl=uEnvOn>.5?envAt(rf,max(log2(max(an,1e-5)*326.),2.2*co)):towersIn(rf,mirrored(rf),fract(seed*.137)*6.,1.);
   // wet from the shower: water runs down the panes in tracks of unlike width. Where it runs, every light is drawn out upwards and downwards into a long soft streak that wavers a little; it stands still, and where a track is finer than a pixel its mean is taken
   float wet=0.;if(uEnvOn>.5&&gw<.5){float r1=mix(n2(vec2(u*1.15,v*.07)+seed),.5,smoothstep(.25,.9,px)),r2=mix(n2(vec2(u*5.2,v*.21)+seed*3.),.5,smoothstep(.06,.22,px));float r0_=n2(vec2(u*.42+(r1-.5)*.5,v*.022)+seed*7.);wet=max(smoothstep(.30,.66,r1*.6+r2*.4)*.75,smoothstep(.44,.62,r0_));
    vec3 sm=vec3(0.);float wl=max(log2(max(an,1e-5)*326.),1.7);for(int k=0;k<5;k++){float t=(float(k)-1.6)*.074;sm+=envAt(reflect(V,normalize(nn+T*(r2-.5+.5*(r1-.5))*.045+vec3(0.,t,0.))),wl)*(k==0||k==4?.6:k==2?1.2:1.);}
    refl=mix(refl,sm/4.4*vec3(1.22,1.16,1.10),wet*.82);}
   if(gw>.5)refl=glassRefl(n,u,v,refl);
   vec3 tone=kind<.30?vec3(.82,.95,1.06):kind<.50?vec3(.80,1.,.97):kind<.66?vec3(1.10,.92,.76):kind<.84?vec3(.97,.98,1.01):vec3(.70,.78,.96);
   float F0=kind<.30?.30:kind<.50?.24:kind<.66?.42:kind<.84?.20:.36,F=F0+(1.-F0)*pow(1.-d.z,4.);F=mix(F,1.,.20*wet);
   vec3 behind=office(u,yf,jj,fh,cw,d,seed,clamp(busy,.10,.75)*(1.-.45*gw),px,py,lum)*.95+D(18.,26.,46.)*.35;
   // spandrel under each floor, the ledge of its slab, the upright mullions; on some towers bright fins
   float sp=lines(v-g0,fh,.80,py),tran=lines(v-g0-.80,fh,.09,py),tr2=lines(v-g0,fh,.07,py),mul=lines(u+.045,cw,.09,px),fin=fract(seed*.291)<.4?lines(u+.18,cw*4.,.36,px):0.;
   vec3 pane=behind*(1.-F)*mix(vec3(1.),tone,.6)+refl*tone*F;
   c=mix(pane,refl*tone*F*.85+D(24.,30.,46.)*.35+vec3(1.,.8,.56)*lum*.012,sp);
   vec3 metalc=D(150.,160.,178.)*(li*.95+.02)+envAt(rb,3.5)*.12*step(.5,uEnvOn);c=mix(c,metalc,clamp(max(tran,tr2*.7)+mul*(1.-tran),0.,1.)*.92);c=mix(c,metalc*1.3,fin);if(v<0.){vec3 top,low;vec4 m=cmap(vP.xz);float hg=vP.y-m.x;lights(n,m.w,hg,top,low);c=podium(u,v,hg,top,low,seed,px,py);}return c;}
// the same wall while she flies along it (39is_calm_glide.js): glass in a frame that stays to be seen. Every floor has its dark sill panel between two bright rails, slender posts every 3.2 m, a broad pier every fourth; behind the panes lie the offices with their
// ceilings and lamps, and the evening opposite is only a faint picture over them, shifted a little from floor to floor. What stands upright is drawn as its mean over the way of one picture: posts slide by as soft shades and nothing flashes; the long lines of the floors stand still
uniform float uPane;
vec3 paneWall(vec3 n,vec3 V,vec3 al,vec3 li,float dist){float seed=vS.x*977.+3.,fh=vS.y,g0=vG,v=vU.y,u=vU.x,px=fwidth(u),py=fwidth(v),j=1.+floor((v-g0)/fh),fy=v-g0-(j-1.)*fh;vec3 T=vec3(n.z,0.,-n.x),s=uEye-uPEye,d=vec3(dot(V,T),V.y,max(-dot(V,n),.07));
  float way=abs(dot(s,T)+dot(s,n)*d.x/d.z),pw=px+min(way,3.)*1.3,lum;vec3 e=normalize(vec3(d.xy,max(d.z,.30)));float deep=max(pw,fwidth(e.x/e.z)*5.);
  vec3 room=office(u,fy,j,fh,3.2,e,seed,.62,deep,py,lum);float near=smoothstep(2.,16.,dist);
  // from pier to pier one office: most are lit, warm or pale, the others have the light of the corridor. Within reach they all draw together to one low light, or it would change with every pier that slides past
  float bi=u/12.8,b0=floor(bi+.5),a0=clamp((bi-b0)*12.8/max(pw,.05)+.5,0.,1.);
  #define ROOMLIT(q) (hh(q,j,seed+61.)<.58?.50+.55*hh(q,j,seed+62.):.13+.08*hh(q,j,seed+63.))
  float Lb=mix(ROOMLIT(b0-1.),ROOMLIT(b0),a0);Lb=mix(.36,Lb,mix(.30,1.,near));vec3 warm=mix(vec3(1.,.74,.45),vec3(1.,.90,.72),hh(floor(j*.5),5.,seed));warm=mix(vec3(.96,.90,.88),warm,mix(.35,1.,near));
  room*=Lb/max(lum,.022)*.85;room=mix(vec3(dot(room,vec3(.333))),room,.35)*warm;float Y=dot(room,vec3(.3,.55,.15)),top_=mix(.062,.34,near);room*=top_*(1.-exp(-Y/top_))/max(Y,1e-3);room+=D(18.,26.,46.)*.35;
  vec2 q=vec2((hh(j,1.,seed)-.5)*.016,(hh(j,2.,seed)-.5)*.010);vec3 sky=envAt(reflect(V,n),2.),refl=mix(sky,max(texture(uGl,clamp(gl_FragCoord.xy/uRes+q,.001,.999)).rgb,0.)*vec3(.80,.90,1.04),uGlOn);refl*=min(1.,.42/max(dot(refl,vec3(.3,.55,.15)),1e-3));
  float F=mix(.20,.30,pow(1.-min(d.z,1.),3.));vec3 c=room*(1.-F)*vec3(.92,.98,1.04)+refl*F;
  // sill panel, rails, posts, piers; metal takes a little of the evening and of the light of the rooms beside it
  float sp=lines(v-g0,fh,.80,py),ra=lines(v-g0+.06,fh,.13,py)+lines(v-g0-.76,fh,.11,py),mu=lines(u+.06,3.2,.12,pw),pi_=lines(u+.30,12.8,.60,pw);vec3 E=li*.85+envAt(n,4.)*.22+vec3(.020,.022,.030),me=D(150.,160.,178.)*E,da=D(58.,66.,84.)*E;
  c=mix(c,da+refl*.10,sp);c=mix(c,me,clamp(mu*.9,0.,1.));c=mix(c,me*1.12+vec3(.012,.010,.007),clamp(ra,0.,1.));return mix(c,me*.80,clamp(pi_,0.,1.)*.92);}
void main(){if(vP.y<uClip)discard;vec3 n=normalize(vN),V=vP-uEye;float dist=length(V);V/=dist;if(dot(n,V)>0.)n=-n;
 vec4 m=cmap(vP.xz);float hg=vP.y-m.x,mat=floor(vC.a+.5),party=step(19.5,mat),grand=step(39.5,mat);mat-=20.*(party+grand);party-=grand;vec3 al=mat==6.||mat==8.||mat==10.?D(vC.r,vC.g,vC.b):paint(vC.rgb),li=hlight(n,m.w,hg),c=al*li;
 if(mat==0.||mat==4.){float gw=mat==0.?decode(vS.w).gw:0.,gn=gw>.5?(n.x>.9?1.-smoothstep(55.,125.,dist):0.)*(1.-clamp(log2(max(fwidth(vU.x)/vS.z,fwidth(vU.y)/vS.y)*3.4),0.,1.)):1.;
  if(mat==4.||gn<1.)c=curtain(n,V,al,li,gw);
  if(mat==0.&&gn>0.)c=mix(c,front(n,V,dist,hg,m,al,gw),gn);
  if(uPane>.001&&gw>.5&&n.x>.9&&vU.y>vG)c=mix(c,paneWall(n,V,al,li,dist),uPane);
  // Oblique reflections on the glass run across entire floors. Use the
  // axes of the building, with no screen-space pattern on the windows.
  if(mat==4.||gw>.5){
   float z=(vP.x+vP.z)*.037+vP.y*.063;
   float wash=n2(vec2(z,.008*(vP.x-vP.z)))+.12*n2(vec2(z*4.,vP.y*.19));
   float stroke=smoothstep(.61,.69,wash)+.47*smoothstep(.83,.88,wash);
   float cool=smoothstep(.02,.135,c.b)*(1.-smoothstep(.04,.16,c.r-c.b));
   c*=mix(vec3(1.),vec3(.83,.94,1.07)+vec3(.22,.36,.27)*stroke,cool);
  }
  // the lit end of the glass house grows darker the nearer she comes to its corner: when it slips past, the dark mirror behind the corner takes its place without a jump
  if(uJ>.5&&gw>.5&&n.z>.9)c*=mix(vec3(.24,.29,.40),vec3(1.),max(smoothstep(1.,34.,uEye.z-vP.z),.55*uPane));}
 else if(mat==2.){c+=al*D(180.,184.,204.)*.28*max(n.y,0.);float s=fwidth(vU.x*3.3)+fwidth(vU.y*2.6);float t=(.75+.25*abs(sin(vU.x*10.4)))*(.82+.18*fract(vU.y*2.6));c*=mix(t,.79,smoothstep(.3,.9,s))*(.8+.4*n2(vU*.7));}
 else if(mat==3.){c+=al*D(180.,184.,204.)*.28*max(n.y,0.);float s=fwidth(vU.y*3.);c*=mix(.86+.14*step(.2,fract(vU.y*3.)),.95,smoothstep(.3,.9,s))*(.85+.3*n2(vU*.9));c+=mirrored(reflect(V,n))*.06;}
 else if(mat==6.){if(al.g>.12)al.r=min(al.r,al.g*1.75);float sz=vS.y>0.&&vS.x<1.5&&vS.x>.01&&vS.z==3.?vS.x:9.,k=clamp(sz/(length(fwidth(vP))*2.),0.,1.);c=mix(al*.3,al*2.3,k*k);}
 else if(mat==7.){c=al*1.5*(li*.45+hlight(vec3(0.,1.,0.),m.w,hg)*.55)*(.60+.75*n2(vP.xz*3.1+vP.y*2.3))*(.55+.45*clamp(vU.y,0.,1.));c+=party*al*(vec3(1.,.86,.58)*(.30+.75*clamp(vU.y,0.,1.))+D(150.,160.,200.)*.35*max(n.y,0.));}
 else if(mat==8.){vec2 q=vP.xz*1.7;c=al*(.55+.35*n2(q+uT*.4)+.45*pow(n2(q*1.9-uT*.3),3.));}
 else if(mat==11.){   // a flat roof: paving with joints, planted beds along the parapet with small lamps in them, the last rain in shallow puddles, the moon over it
  vec2 q=vU,h=vS.yz,a=abs(q);float fw=max(length(fwidth(q))*.7,.004),near=1.-smoothstep(.05,.5,fw),sd=vS.x*91.,rr=max(vS.w,.01),e=min(rr,min(h.x,h.y))-length(max(a-h+rr,0.))-0.;e=vS.w>.5?min(e,min(h.x-a.x,h.y-a.y)):min(h.x-a.x,h.y-a.y);
  float along=h.x-a.x<h.y-a.y?q.y:q.x;vec2 t=fract(q/1.2),jt=min(t,1.-t)*1.2;float jo=smoothstep(.022+fw,.022-fw*.5,min(jt.x,jt.y)),big=n2(q*.21+sd),gr=mix(.5,n2(q*9.),near);
  vec3 b=al*(.72+.36*h12(ivec2(floor(q/1.2))+int(sd)))*(.86+.28*gr)*(.80+.4*big)*(1.-.45*jo*near);
  float bed=smoothstep(.75-fw,.75+fw,e)*smoothstep(2.05+fw,2.05-fw,e)*smoothstep(-.35,-.25,sin(along*.62+sd)),rim=bed*(1.-smoothstep(.87-fw,.87+fw,e)*smoothstep(1.93+fw,1.93-fw,e)),lf=n2(q*3.1+sd)*.6+gr*.4;
  b=mix(b,mix(D(34.,62.,36.),D(104.,138.,70.),lf)*(.5+.8*lf),bed);b=mix(b,D(176.,160.,140.),rim);
  float k=along/3.1,id=floor(k),dx=(fract(k)-.5)*3.1,de=e-2.15,r2=dx*dx+de*de,on=step(.30,hh(id,floor(sd),q.x*q.y>0.?3.:7.));vec3 warm=vec3(1.,.66,.32);
  float wet=(1.-bed)*smoothstep(.56,.68,n2(q*.33+sd*1.7)),pud=wet*near+wet*.5*(1.-near);
  c=b*(li*1.25+D(168.,184.,226.)*.34)+b*warm*on*1.9*exp(-r2*.55)+b*warm*.05;
  vec3 rn=normalize(n+vec3(n2(q*2.3+uT*.6)-.5,0.,n2(q*2.3+9.-uT*.5)-.5)*.05);float F=.10+.75*pow(max(1.-abs(dot(V,n)),0.),3.);c=mix(c,mirrored(reflect(V,rn))*1.15,pud*F);
  c+=warm*2.2*on*smoothstep(.10+fw,.04,sqrt(r2))*min(1.,.08/fw);}
 else if(mat==12.)c=uplit(al,li,n,V);else if(mat==13.)c=lantern(al,li,n,V);else if(mat==14.)c=slopes(al,li,n,V);else if(mat==15.)c=decks(al,li,n,V);
 else if(mat==16.)c=slab(al,n,m,hg);
 else if(mat==5.)c=al*li*masonry(vU.x,vU.y,vec2(.25,.085),.014,.5,fwidth(vU.x),fwidth(vU.y),.42,.42,floor(vP.y))*(.80+.40*n2(vU*1.7))*mix(1.,.55,smoothstep(.55,.95,n2(vec2(vU.x*2.1,vU.y*.5)+7.))*.6);
 else if(mat==17.)c=casement(n,V,hg,m,al);
 else if(mat==18.)c=louvres(al,n,m,hg);
 else if(mat==19.)c=cooler(al,li);
 else if(mat==1.&&n.y<-.5)c=al*(li*.8+vec3(1.,.76,.48)*(.03+.26*smoothstep(.40,.80,n2(vP.xz*.45))))*(.93+.14*n2(vP.xz*7.));
 else if(mat==1.&&uJ>.5&&dist<170.&&!(n.y>.5&&vG<0.)){   // stone and painted concrete near by
  float fw_=max(length(fwidth(vP))*.7,.003),near=1.-smoothstep(60.,170.,dist);vec2 q=abs(n.y)>.5?vP.xz:vec2(vP.x*n.z-vP.z*n.x,vP.y);
  float g1=mix(.5,n2(q*31.),1.-smoothstep(.008,.02,fw_)),g2=mix(.5,n2(q*9.+4.),1.-smoothstep(.03,.08,fw_)),g3=n2(q*1.4+9.);
  float tone=(.90+.20*g1)*(.90+.20*g2)*(.88+.24*g3);
  if(n.y<.5&&n.y>-.5){float along=q.x,seam=lines(along,1.6,.018,fwidth(along))-.018/1.6,drip=smoothstep(.62,.95,n2(vec2(along*9.,vP.y*.33)))*smoothstep(.42,.70,n2(vec2(along*.55,vP.y*.21)+3.))*(1.-smoothstep(.04,.12,fw_));tone*=(1.-.28*seam)*(1.-.30*drip);}
  if(n.y>.5){vec2 t_=fract(vP.xz/.6);tone*=1.-.30*(1.-smoothstep(.012,.012+fw_,min(min(t_.x,1.-t_.x),min(t_.y,1.-t_.y))*.6))*(1.-smoothstep(.05,.15,fw_));}
  c=al*li*mix(1.,tone,near);
  if(n.y<-.5){vec2 t_=(fract(vP.xz/1.5)-.5)*1.5;float r_=length(t_);c=al*(li*.85+vec3(1.,.78,.52)*(.10+.75*exp(-r_*r_*14.)*near+.08*(1.-near)))*tone;c+=vec3(1.,.82,.55)*1.8*smoothstep(.075+fw_,.075-fw_*.5,r_)*(1.-smoothstep(.04,.12,fw_));}
  c+=party*al*vec3(1.,.80,.56)*.04;}
 else if(mat==9.){   // metal: larger pieces are made of sheets, each turned a little otherwise, with a joint between them
  float px=fwidth(vU.x),py=fwidth(vU.y),fi=1.-smoothstep(.25,.7,max(px/2.4,py/3.6)),h=mix(.5,hh(floor(vU.x/2.4+.5),floor(vU.y/3.6+.5),floor(vP.y*.05)),fi),jo=max(lines(vU.x+1.2,2.4,.035,px),lines(vU.y+1.8,3.6,.035,py)),F=.07+.45*pow(max(1.-abs(dot(V,n)),0.),4.);
  c=al*li*(.92+.16*h)*(1.-.45*jo)+mirrored(reflect(V,normalize(n+(vec3(h,fract(h*13.7),fract(h*31.1))-.5)*.05*fi)))*F;}
 else if(mat==10.){float a=texture(uSign,vU).r;c=mix(D(24.,26.,40.)*li*2.,al*2.6,a);}
 else c*=.92+.16*n2(vec2(vP.x+vP.z,vP.y)*1.3);
 c+=party*al*vec3(1.,.76,.48)*(.05+.34*n2(vP.xz*.6+vP.y*.2))*(n.y>.5?.8:1.)+grand*al*vec3(1.,.74,.44)*(1.05*exp(-max(hg,0.)*.05)+.16)*(1.-.75*max(n.y,0.));
 if(uJ>.5&&uFarB>.5&&n.y>.5&&vG<0.&&(mat==1.||mat==6.))c=roofTop(vU,vec2(vS.y,vS.z),-1.-vG+fract(floor(vP.y)*.37),li,step(5.5,mat),al);
 // the walking street: the shops light the first floors, the strings the faces above, and each sign (39b) the wall round it
 {float w=abs(vP.x-60.),in_=smoothstep(14.5,11.5,w)*smoothstep(764.,778.,vP.z)*smoothstep(1196.,1184.,vP.z)*(1.-.75*abs(n.y));
  if(in_>0.){float side=step(60.,vP.x),q=(vP.z-784.5-(1.-side)*6.5)/13.,k=floor(q+.5),dz=(q-k)*13.,dy=hg-6.2;int i=int(mod(k*2.+side,5.));
   vec3 sc=i==0?vec3(1.,.14,.30):i==1?vec3(.10,.75,.68):i==2?vec3(1.,.52,.09):i==3?vec3(.48,.21,1.):vec3(.13,.36,1.);
   float sg=exp(-(dz*dz+dy*dy*1.4)/11.)*step(0.,k)*step(k,30.)*step(8.,abs(784.5+13.*k+(1.-side)*6.5-1000.));
   c+=in_*(al*.42+.006)*(sc*sg*3.0+vec3(1.,.58,.26)*(.55*exp(-max(hg-1.5,0.)/3.2)+.22*exp(-(hg-8.5)*(hg-8.5)/10.)));}}
 if(uFarB>.5)c*=1.-.62*smoothstep(430.,580.,m.y);   // up the mountain the houses stay dim
 if(uJ>.5&&mat==6.&&uFarB<.5)c*=n.y>.5?.42:mix(1.,.55,smoothstep(40.,90.,hg));
 // the balcony front that streams past close on her left (4600-4650): lit walls and dark panes draw together the nearer she comes, or a quarter of the picture would flash
 if(uJ>.5){float nb=smoothstep(44.,20.,dist)*smoothstep(53.5,52.5,vP.x)*smoothstep(47.,48.,vP.x)*smoothstep(924.,926.,vP.z)*smoothstep(960.,958.,vP.z),lu=max(dot(c,vec3(.2126,.7152,.0722)),.004);c*=pow(lu/.11,-.58*nb);}
 if(uJ>.5)c=damp(c,hg,m.x,dist);
 if(uPass>.5&&mat==6.)c=min(c,vec3(.26,.19,.12));   // in the water a string of small lamps runs together into one bar: faint, or it lies there burnt white and the waves make a zigzag of it
 o=vec4(clamp(cair(c,vP),0.,64.),1.);vel=velo(vA,vB);
 // in the glass wall it is the mirrored things that move, not the pane: moon and fireworks stand nearly still, near houses smear as they pass. The upright joints are drawn as their mean already (swept)
 if(uJ>.5&&uGlOn>.002&&mat==0.&&n.x>.9&&decode(vS.w).gw>.5)vel.xy=mix(vel.xy,textureLod(uGlV,gl_FragCoord.xy/uRes,0.).xy,uGlOn*(1.-uPane));}`;   // the graphics card also asks for points a little outside of small shapes: no negative or endless light from there
// glass of the balcony rails: blended over everything
const FSG=CITYFS+ENVGL+`in vec3 vN;in vec2 vU;in vec4 vA,vB;flat in vec4 vC,vS;flat in float vG;
// glass of rails and porches: clear, each pane a little turned, mirrors the evening the more the flatter one looks at it; a pale rim on top, a breath of dust in the light
void main(){vec3 n=normalize(vN),V=normalize(vP-uEye);if(dot(n,V)>0.)n=-n;float c=min(-dot(n,V),1.);
 if(vS.x<-.5){   // iron rails: upright bars, a hand rail, a bar above and one below
  #define BAR(p,q) clamp((min(vU.y+py*.5,q)-max(vU.y-py*.5,p))/py,0.,1.)
  float px=fwidth(vU.x),py=max(fwidth(vU.y),1e-4),h=vS.y,a=max(max(BAR(h-.05,h),BAR(.02,.06)),max(BAR(h-.17,h-.145),lines(vU.x+.012,.125,min(.024/max(c,.2),.10),px)*BAR(.02,h)));vec4 m=cmap(vP.xz);float hg=vP.y-m.x;
  o=vec4(clamp(cair(damp(paint(vC.rgb)*(hlight(n,m.w,hg)*1.2+vec3(1.,.76,.48)*.05)+envAt(reflect(V,n),5.)*.05,hg,m.x,length(vP-uEye)),vP),0.,64.)*a,a);vel=vec4(0.);return;}
 float F=.055+.80*pow(1.-c,4.5),i=floor(vU.x/1.35),fi=1.-smoothstep(.25,.7,fwidth(vU.x));float w=floor(vN.x*5.+.5)+floor(vN.z*5.+.5)*11.;vec3 h=vec3(hh(i,w,1.),hh(i,w,2.),hh(i,w,3.))-.5,r=reflect(V,n),s=envAt(reflect(V,normalize(n+h*.035*fi)),log2(max(length(fwidth(r)),1e-5)*230.));
 float dust=.035+.05*n2(vU*vec2(2.1,3.3)+i)*fi;o=vec4(s*F+D(96.,104.,128.)*dust,F*.92+dust);vel=vec4(0.);}`;
// small lights: iA=(place, radius), iB=(light, 1: only a soft shine in the damp air). Steam over the cooling towers: iB=(how high it climbs, its turn, seed)
const VSL=CITYVS+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;out vec2 vQ;out vec3 vC;flat out float vSo;
void main(){vSo=iB.w;vec3 d=iA.xyz-uEye;float l=length(d);d/=l;float R=iA.w,pr=max(R,uPx*l*1.4);vec3 r=normalize(cross(d,vec3(0.,1.,.0001))),u=cross(r,d);vQ=aQ;vC=iB.rgb*pow(R/pr,1.3)*exp(-l*.0003);if(iB.w>.1&&iB.w<.5)vC*=mix(.045,1.,smoothstep(30.,150.,l));/* strings of bulbs that rush past close by are only dim points, not a row of flashes */gl_Position=uVP*vec4(iA.xyz+(r*aQ.x+u*aQ.y)*pr*3.-d*min(l*.3,pr*1.5),1.);}`,
FSL=CITYFS+`in vec2 vQ;in vec3 vC;flat in float vSo;void main(){float r=length(vQ)*3.;o=vec4(vC*(vSo>.5?exp(-r*r*.75)*smoothstep(3.,1.2,r):smoothstep(1.1,.3,r)+.10*exp(-r*r*.5)*smoothstep(3.,2.,r)),0.);vel=vec4(0.);}`,
VSS=CITYVS+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;out vec2 vQ;out vec3 vP;flat out vec2 vA;
void main(){float ph=fract(uT*.075+iB.y+iB.z),R=iA.w*(1.+2.8*ph);vec3 p=iA.xyz+vec3(.62,0.,.34)*iB.x*ph*ph*.8+vec3(0.,iB.x*(1.-pow(1.-ph,1.7)),0.),d=normalize(p-uEye),r=normalize(cross(d,vec3(0.,1.,.0001))),u=cross(r,d);vQ=aQ;vA=vec2(smoothstep(0.,.14,ph)*pow(1.-ph,1.3),iB.y*7.+iB.z*31.);vP=p+(r*aQ.x+u*aQ.y)*R;gl_Position=uVP*vec4(vP,1.);}`,
FSS=CITYFS+`in vec2 vQ;in vec3 vP;flat in vec2 vA;void main(){float r=length(vQ),a=smoothstep(1.,.05,r)*(.35+.95*n2(vQ*1.6+vA.y+vec2(0.,-uT*.12)))*vA.x*.34;vec3 c=cair(D(158.,168.,204.)*.62+vec3(1.,.78,.52)*.06*(1.-vQ.y),vP);o=vec4(c*a,a);vel=vec4(0.);}`;
function signTex(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,512);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
 ['HOTEL AURELINE','BELVAROSE','MIRASOL PALACE','LE SOLENNE'].forEach((s,i)=>{x.font='bold 84px Georgia, serif';x.fillText(s,512,i*128+66,990);});
 // small shop signs live in the lowest eighth
 const t=tex2D(1024,512,gl.RGBA8,{mips:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);return t;}
// corners that several triangles share are kept once (bit for bit the same, looked for among the last eight): the houses of the city take a third less memory, the picture stays the same
function mesh(c){const a=c.all,n=a.length/17,b=new Uint32Array(a.buffer,a.byteOffset,a.length),I=new Uint32Array(n);let u=0;
 for(let i=0;i<n;i++){let f=-1;for(let j=u-1;j>=0&&j>=u-8;j--){let k=0;while(k<17&&b[j*17+k]===b[i*17+k])k++;if(k===17){f=j;break;}}if(f<0){if(u<i)b.copyWithin(u*17,i*17,i*17+17);f=u++;}I[i]=f;}
 const m=new Mesh(a.subarray(0,u*17),[3,3,2,4,4,1],I);m.count=n;c.a=null;return m;}
CITY.part.houses={
 init(){const P=CITY.plan(),lots=P.lots,cells=new Map(),signs={hotel:0,cranes:0};this.sign=signTex();
  const cellOf=(q,k)=>{const key=k+':'+Math.floor(q.x/CELL)+':'+Math.floor(q.z/CELL);let c=cells.get(key);if(!c){c=new Cell();c.k=k;cells.set(key,c);}return c;};
  const far=[],low=[];
  const boxes=(q,R,far)=>{
   const t=q.type,wall=pick(WALL[t]||WALL[1],R()),seed=(q.seed*997)%1,base=min(q.up,q.h*.4),inst=(w,h,d,roof,y0,c,m=0)=>far.push(q.x,q.y,q.z,q.rot,w,h,d,t,roof,y0,base,seed,c[0],c[1],c[2],m);
   if(q.form){const F=q.form,a=F.y*.7;inst(q.w,a,q.d,0,0,wall);inst(F.w,F.y-a,F.d,0,a,wall);if(F.hc>3)inst(F.w*.6,F.hc,F.d*.6,F.hc>12?1:0,F.y,[150,158,172],9);}
   else if(t===0){const h=q.h-3;inst(q.w,h,q.d,0,0,wall);inst(q.w,3,q.d,1,h,pick(R()<.6?ROOF:SLATE,R()));}
   else if(t===4){const h=q.h-1.8;inst(q.w,h,q.d,0,0,wall);inst(q.w,1.8,q.d,1,h,pick(ROOF,R()));}
   else if(R()<.4&&q.h>24){const a=q.h-3.5-R()*5;inst(q.w,a,q.d,0,0,wall);inst(q.w*(.55+R()*.3),q.h-a,q.d*(.55+R()*.3),0,a,wall);if(R()<.4)inst(q.w*.5,4+R()*5,q.d*.5,1,q.h,pick([...SLATE,...ROOF],R()));}
   else{inst(q.w,q.h,q.d,0,0,wall);const n=1+(R()*2|0);for(let i=0;i<n;i++)inst(2.5+R()*3,1.5+R()*2,2.5+R()*2,0,q.h,pick([white,stone,metal],R()));if(R()<.45)inst(1.1,1.1,1.1,0,q.h+2.5+R()*2,pick(CROWN,R()),6);if(R()<.12)inst(q.w+.3,.6,q.d+.3,0,q.h-.4,pick(CROWN,R()),6);}};
  for(const q of lots)if(q.mark==='canyon'&&q.type===3&&q.z>900)q.type=1;   // balconies, not glass, where she glides past
  TOWERS.plan(lots);LAMPS=[];STEAMS=[];LEAVES=rng(5151);
  for(const q of lots){const R=rng(1000+((q.seed*1e6)|0)),near=q.near<MID||q.mark;
   if(q.mark==='glass'){B=cellOf(q,'glass');L={q,c:cos(q.rot),s:sin(q.rot)};RICH=1;building(q,true,signs);RICH=0;continue;}
   if(near){for(const[k,full]of q.near<FULL?[['full',true],['mir',false]]:[['mid',false]]){B=cellOf(q,k);L={q,c:cos(q.rot),s:sin(q.rot)};NL=k==='mir';RICH=full?(q.near<62?2:1):0;FINE=full&&q.near<30&&abs(q.x-60)<45&&q.z>760&&q.z<1070?rng(7000+((q.seed*1e6)|0)):null;building(q,full,full||k==='mid'?signs:{hotel:0,cranes:9});FINE=null;NL=0;RICH=0;}continue;}
   if(q.low){const t=q.type,sd=(q.seed*997)%1,W=pick(WALL[t]||WALL[1],R()),fh=3.05,b=min(q.up,q.h*.4),setb=q.h>30&&R()<.45,a=setb?q.h-fh*(1+(R()*3|0)):q.h,kw=setb?.70+R()*.2:1,kd=setb?.68+R()*.2:1,I=(w,h,d,y0)=>far.push(q.x,q.y,q.z,q.rot,w,h,d,t,0,y0,b,sd,W[0],W[1],W[2],0);I(q.w,setb?a:a-1.3,q.d,0);if(setb)I(q.w*kw,q.h-a-1.3,q.d*kd,a);B=cellOf(q,'far');L={q,c:cos(q.rot),s:sin(q.rot)};TOWERS.low({...q,w:q.w*kw,d:q.d*kd,low:q.low},false,(x,y)=>ring(q.w*kw*x,q.d*kd*y,0,1),q.h,W,0,[sd,fh,t,fh],2.6+1.4*sd,b,1.5);continue;}
   if(q.form){B=cellOf(q,'far');L={q,c:cos(q.rot),s:sin(q.rot)};farTower(q);continue;}
   if(q.h<26&&CITY.e(q.x,q.z)>400)continue;   // small houses up the slope: from above they were loose squares, their lamps stay
   boxes(q,R,far);}
  for(const q of lots)if(q.mark!=='glass'&&!(q.near>=MID&&q.h<26&&CITY.e(q.x,q.z)>400))boxes(q,rng(1000+((q.seed*1e6)|0)),low);
  for(const[k,key]of[['full','pal'],['mir','palm']]){const c=new Cell();c.k=k;c.pal=1;cells.set(key,c);B=c;palace();}
  B=new Cell();B.k='full';cells.set('strings',B);strings();{const m=new Cell();m.k='mir';cells.set('strings2',m);B=m;strings();}
  this.cells=[...cells.values()].map(c=>({k:c.k,pal:c.pal,m:c.v.length?mesh(c.v):null,g:c.g.length?mesh(c.g):null,l:c.l?new Mesh(GREEN.CARD,[2],GREEN.CARDI,c.l.all,[4,4,4,4]):null,c:[0,1,2].map(i=>(c.lo[i]+c.hi[i])/2),r:Math.hypot(...[0,1,2].map(i=>(c.hi[i]-c.lo[i])/2))}));
  {const v=[],I=[],F=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0],[0,1,0]];for(const n of F){const o=v.length/6,u=n[1]?[1,0,0]:[n[2],0,-n[0]],w=n[1]?[0,0,-1]:[0,1,0];for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])v.push(...[0,1,2].map(k=>(n[k]+u[k]*a+w[k]*b)*.5+(k===1?.5:0)),...n);I.push(o,o+1,o+2,o,o+2,o+3);}
   this.far=new Mesh(v,[3,3],I,far,[4,4,4,4]);this.low=new Mesh(v,[3,3],I,low,[4,4,4,4]);}
  {const v=[-1,-1,1,-1,1,1,-1,1],I=[0,1,2,0,2,3];this.lamps=LAMPS.length?new Mesh(v,[2],I,LAMPS,[4,4]):null;this.steams=STEAMS.length?new Mesh(v,[2],I,STEAMS,[4,4]):null;this.nl=LAMPS.length/8;this.ns=STEAMS.length/8;LAMPS=[];STEAMS=[];}
  this.win=HFRONT.windows();this.p=new Prog('chou1',HFRONT.solid(FS),VS);this.pl=new Prog('choul',FSL,VSL);this.ps=new Prog('chous',FSS,VSS);this.pf=new Prog('chouf',HFRONT.solid(FS),VSF);this.pg=new Prog('choug',HFRONT.solid(FSG),VS);this.pv=new Prog('chouv',HFRONT.solid(GREEN.FS(ENVGL)),GREEN.VS);this.leaves=GREEN.picture();
  this.stats={lots:lots.length,full:lots.filter(q=>q.near<FULL).length,mid:lots.filter(q=>q.near>=FULL&&(q.near<MID||q.mark)).length,tris:this.cells.reduce((s,c)=>s+(c.m?c.m.count/3:0),0),twigs:this.cells.reduce((s,c)=>s+(c.l?c.l.inst:0),0)};},
 // what the glass of the towers mirrors: the city itself with its sky, sea, mountains and street lamps, drawn once from over the promenade to all four sides and laid out as a panorama
 ENV:[-6,62,424,230],EL:rad(47),
 // Four offscreen views of the city feed small, blurred reflections. A software
 // renderer may cap the panorama independently of the final picture.
 env(){this.en=1;const bk=GRID.baking;GRID.baking=0;/* the same whoever asks first: the race asks while it bakes its own picture of the town */const S=SCENES.E,PW=this.envW=min(CITY.probeWidth||4096,W>1500?4096:2048),w=PW*11/32,h=w*1.5,k=1.015,PH=Math.round(PW*2*this.EL/(2*PI)),fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),rt=new RT(w,h,2,{depth:true,ms:CITY.probeWidth?0:4}),en=new RT(PW,PH,1,{mips:true,repeat:true}),o=CITY.order,u0=S.uni,G=[CAMX,CAMO,SWING],
   p=new Prog('chouenv','in vec2 uv;uniform sampler2D uS;uniform float uI,uE,uK,uV;out vec4 o;void main(){float a=(uv.x-.5)*6.2831853,e=(uv.y*2.-1.)*uE,q=a/1.5707963;float i=mod(floor(q+.5),4.);if(abs(i-uI)>.5)discard;float b=(q-floor(q+.5))*1.5707963;vec2 t=vec2(tan(b),tan(e)/cos(b))/vec2(uK,uV);o=vec4(clamp(texture(uS,t*.5+.5).rgb,0.,6.),1.);}');
  CITY.order=o.filter(k=>['sky','ground','houses','street','sea'].includes(k));S.uni=(...a)=>({...u0.apply(S,a),uPx:2*k/w,uRes:[w,h]});CAMX=CAMO=SWING=null;
  try{for(let i=0;i<4;i++){const a=i*PI/2,z=[-sin(a),0,cos(a)],x=[cos(a),0,sin(a)],cam=mkCam(M.basis(x,[0,1,0],z,[0,0,0]),this.ENV.slice(0,3),w/h/k,.5,9000);cam.vp=M.mul(M.persp(w/h/k,w/h,.5,9000),cam.view);cam.asp=w/h;cam.shy=0;rt.bind([0,0,0,1]);S.world(4330,cam,cam,'env',POST.black);rt.resolve();
    en.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(p,{uS:rt.tex[0],uI:i,uE:this.EL,uK:k,uV:k*h/w});}}
  finally{CITY.order=o;S.uni=u0;[CAMX,CAMO,SWING]=G;GRID.baking=bk;}
  gl.bindTexture(gl.TEXTURE_2D,en.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);this.en=en.tex[0];for(const t of rt.tex)gl.deleteTexture(t);for(const r of rt.rb)gl.deleteRenderbuffer(r);gl.deleteFramebuffer(rt.fb);if(rt.mfb)gl.deleteFramebuffer(rt.mfb);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(vp[0],vp[1],vp[2],vp[3]);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);},
 seen(X,k){if(X.pass==='mirror')return this.cells.filter(c=>c.pal&&c.k==='mir');return this.cells.filter(c=>((c.k==='glass'&&X.pass!=='glass')||c.k==='mid'||c.k==='far'||c.k===(X.pass==='main'||GRID.baking?'full':'mir'))&&X.vis(c.c,c.r));},
 // the city as the glass wall mirrors it: drawn once more from behind the pane (x=-109), without the wall itself, at half size
 reflect(X){const S=CITY.GLASS_X,R=[-1,0,0,0, 0,1,0,0, 0,0,1,0, 2*S,0,0,1],flip=c=>{const w=M.mul(R,c.w),view=M.invRigid(w),Q=M.persp(c.F,ASP,.3,9000);const P=M.mul(Q,view);
   // close to the wall (one flight) the eye keeps its plain depth and the shaders cut along the glass (uCut): with the near plane laid slanting into the glass depth climbs so fast from point to point that of two sheets close together now one, now the other won: a roof flickered
   if(JOURNEY&&X.f>4400&&X.f<4680&&X.cam.pos[0]<-100){const n=(S-.12-w[12])/Q[14];return{w,pos:[2*S-c.pos[0],c.pos[1],c.pos[2]],F:c.F,view,vp:P,cut:[-w[0]/Q[0],-w[4]/Q[5],n,w[8]+n*Q[10]]};}
   // the near plane lies in the glass itself: what stands behind the wall, between it and the mirrored eye, must not get into the picture (single houses there lit up the whole front for one picture)
   let r=.05;for(const a of[-1,1])for(const b of[-1,1])r=max(r,w[0]*a*ASP/c.F+w[4]*b/c.F-w[8]);const k=2/r;[1,0,0,-(S-.12)].forEach((e,i)=>P[2+4*i]=k*e-P[3+4*i]);
   return{w,pos:[2*S-c.pos[0],c.pos[1],c.pos[2]],F:c.F,view,vp:P};};
  const fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),J=JOURNEY?1:0,w=J?Math.round(W*.625):W>>1,h=J?Math.round(H*.625):H>>1,T=(this.gls||=[])[J]||=new RT(w,h,2,{depth:true,ms:J?4:0});this.gl=T;if(T.w!==w||T.h!==h)T.alloc(w,h);
  this.gl.bind([0,0,0,1]);if(!this.dim){this.dim=tex2D(1,1,gl.RGBA16F,{});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1,1,gl.RGBA,gl.FLOAT,new Float32Array([.012,.022,.055,1]));}
  SCENES.E.world(X.f,flip(X.cam),flip(X.pcam),'glass',this.dim);if(J)T.resolve();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(vp[0],vp[1],vp[2],vp[3]);gl.bindVertexArray(null);},
 draw(X){if(!this.en&&JOURNEY&&!(JX&&JX.peek))this.env();const eo=this.en&&this.en!==1,ev=this.ev={uWin:this.win,uEnvOn:eo?this.envW/(2*PI):0,uEnvC:this.ENV,...(eo?{uEnv:this.en}:{})},cp=X.cam.pos,flight=JOURNEY&&X.f>4400&&X.f<4680,
   /* in the one flight the exact image is there from far off, so that the house opposite slides in with the angle and does not come up on the spot */on=X.pass==='main'&&cp[0]>CITY.GLASS_X&&cp[2]>100&&cp[2]<(flight?450:270)?flight?sstep(150,116,cp[0]):sstep(-36,-58,cp[0]):0;if(on)this.reflect(X);   // on: share of the exact mirror image in the glass wall she flies along; farther off the panorama
  const u={...X.u,...ev,uSign:this.sign,uPane:flight?GLIDE.pane(X.w??CSHORT.w(X.f)):0,uGlOn:on,uRes:[W,H],uJ:JOURNEY?1:0,uFarB:0,uGl:on?this.gl.tex[0]:this.win,uGlV:on?this.gl.tex[1]:this.win};this.p.use(u);   // without the mirror another texture must be bound, or WebGL drops the houses while their mirror image is being drawn (feedback)
  const see=this.seen(X);for(const c of see)if(c.m&&c.k!=='far')c.m.draw();this.p.set('uFarB',1);for(const c of see)if(c.m&&c.k==='far')c.m.draw();this.pf.use({...X.u,...ev,uSign:this.sign,uPane:0,uGlOn:0,uRes:[W,H],uJ:JOURNEY?1:0,uFarB:1,uGl:this.win,uGlV:this.win});(X.pass==='mirror'?this.low:this.far).draw();
  // the plants: the edges of their leaves are shares of the samples of a pixel
  const ms=gl.getParameter(gl.SAMPLES)>1;if(ms)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);this.pv.use({...X.u,...ev,uLeaf:this.leaves,uMs:ms?1:0,uJ:JOURNEY?1:0});for(const c of see)if(c.l)c.l.draw();gl.colorMask(true,true,true,true);if(ms)gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);},
 glow(X){if(X.pass!=='main'&&X.pass!=='env'&&!GRID.baking)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);this.pg.use({...X.u,...this.ev});for(const c of this.seen(X))if(c.g)c.g.draw();if(this.steams){this.ps.use(X.u);this.steams.draw();}if(this.lamps){this.pl.use(X.u);this.lamps.draw();}gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.disable(gl.BLEND);}};
})();
