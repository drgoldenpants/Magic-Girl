// ---------- the city: what stands along a street: benches, bins, bollards, bicycles, bus stops, traffic lights, signs without words, plant tubs; cats;
// steam from gratings and moths round the lamps. Same vertex layout as the other things; laid out once, what moves is a pure function of the time ----------
const CFURN=(()=>{
const G=()=>({v:[],I:[]});
const vert=(g,p,n,c,m)=>{g.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m);return g.v.length/10-1;};
const quad=(g,a,b,c,d,col,m=0)=>{const x_=V.cross(V.sub(c,a),V.sub(d,b)),l=Math.hypot(...x_),n=l>1e-9?V.mul(x_,1/l):[0,1,0],i=[a,b,c,d].map(p=>vert(g,p,n,col,m));g.I.push(i[0],i[1],i[2],i[0],i[2],i[3]);};
const box=(g,x,y,z,w,h,d,col,m=0)=>{const P=(i,j,k)=>[x+i*w/2,y+j*h/2,z+k*d/2],q=(a,b,c,e)=>quad(g,P(...a),P(...b),P(...c),P(...e),col,m);
 q([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]);q([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]);q([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]);q([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]);q([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]);};
const rod=(g,a,b,r,col,m=0,n=5)=>{const d=V.norm(V.sub(b,a)),x=V.norm(V.cross(abs(d[1])<.95?[0,1,0]:[1,0,0],d)),y=V.cross(d,x),P=(p,i)=>{const t=i/n*2*PI;return V.add(p,V.add(V.mul(x,cos(t)*r),V.mul(y,sin(t)*r)));};for(let i=0;i<n;i++)quad(g,P(a,i),P(a,i+1),P(b,i+1),P(b,i),col,m);};
const ring=(g,x,z,y0,y1,r0,r1,n,col,m=0)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;quad(g,[x+cos(b)*r0,y0,z+sin(b)*r0],[x+cos(a)*r0,y0,z+sin(a)*r0],[x+cos(a)*r1,y1,z+sin(a)*r1],[x+cos(b)*r1,y1,z+sin(b)*r1],col,m);}};
// a flat round face in the plane z = zz looking towards +-z
const disc=(g,x,y,zz,r,col,m=0,n=14,side=1)=>{for(let i=0;i<n;i++){const a=i/n*2*PI*side,b=(i+1)/n*2*PI*side;quad(g,[x,y,zz],[x+cos(a)*r,y+sin(a)*r,zz],[x+cos(b)*r,y+sin(b)*r,zz],[x,y,zz],col,m);}};
const iron=[.028,.032,.036],steel=[.20,.21,.23],wood=[.20,.11,.05],green=[.030,.075,.055],white=[.62,.60,.55],leaf=[.035,.10,.045],brassy=[.46,.30,.09];
function models(){const R=rng(6263),M_={};
 // a bench of slats on cast ends, facing +z
 {const g=G();for(let i=0;i<4;i++)box(g,0,.45,-.13+i*.11,1.7,.035,.085,wood,4);for(let i=0;i<3;i++)box(g,0,.60+i*.12,-.22-i*.035,1.7,.085,.03,wood,4);
  for(const x of[-.8,.8]){rod(g,[x,0,.18],[x,.44,.20],.025,iron);rod(g,[x,0,-.20],[x,.45,-.19],.025,iron);rod(g,[x,.45,-.19],[x,.90,-.31],.022,iron);rod(g,[x,.64,-.22],[x,.66,.22],.022,iron);rod(g,[x,.45,.20],[x,.66,.22],.018,iron);rod(g,[x,.22,-.20],[x,.22,.19],.014,iron);}M_.bench=g;}
 {const g=G();ring(g,0,0,0,.05,.22,.25,12,iron);for(let i=0;i<14;i++){const a=i/14*2*PI;rod(g,[cos(a)*.235,.05,sin(a)*.235],[cos(a)*.27,.86,sin(a)*.27],.016,green,4,4);}ring(g,0,0,.05,.80,.20,.23,12,iron);ring(g,0,0,.86,.92,.285,.285,12,steel,4);ring(g,0,0,.92,.95,.285,.17,12,iron);M_.bin=g;}
 {const g=G();ring(g,0,0,0,.06,.11,.09,9,iron);ring(g,0,0,.06,.86,.065,.055,9,iron,4);ring(g,0,0,.86,.90,.075,.075,9,steel,4);ring(g,0,0,.90,.98,.07,.001,9,iron,4);ring(g,0,0,.74,.80,.063,.063,9,[2.2,1.7,.9],2);M_.bollard=g;}
 // a bicycle along z
 {const g=G(),col=[1,1,1],r=.33,wh=z=>{for(let i=0;i<18;i++){const a=i/18*2*PI,b=(i+1)/18*2*PI;rod(g,[0,r+sin(a)*r,z+cos(a)*r],[0,r+sin(b)*r,z+cos(b)*r],.022,iron,0,4);rod(g,[0,r+sin(a)*(r-.035),z+cos(a)*(r-.035)],[0,r+sin(b)*(r-.035),z+cos(b)*(r-.035)],.008,steel,4,3);if(i%2)rod(g,[0,r,z],[0,r+sin(a)*(r-.03),z+cos(a)*(r-.03)],.0035,steel,0,3);}};
  wh(-.52);wh(.52);const bb=[0,.30,-.05],seat=[0,.80,-.20],head=[0,.78,.34],rear=[0,r,-.52],front=[0,r,.52];for(const[a,b]of[[bb,seat],[bb,head],[seat,head],[bb,rear],[seat,rear]])rod(g,a,b,.017,col,3);
  rod(g,head,front,.015,col,3);rod(g,head,[0,.98,.30],.013,iron);rod(g,[-.24,.99,.27],[.24,.99,.27],.013,iron);box(g,0,.86,-.23,.09,.05,.25,iron);rod(g,seat,[0,.85,-.21],.012,steel);box(g,0,.30,-.05,.26,.015,.03,iron);
  box(g,0,.80,.56,.30,.19,.22,[.24,.15,.07]);box(g,0,.60,.64,.05,.05,.04,[5,4.4,3],2);box(g,0,.55,-.88,.04,.05,.02,[5,.2,.1],2);M_.bike=g;}
 // a stop with a glass wall, a lit board of pictures, a bench and a roof; it faces +z
 {const g=G();for(const x of[-1.7,1.7])for(const z of[-.55,.55])rod(g,[x,0,z],[x,2.5,z],.035,iron,4);box(g,0,2.55,.05,3.7,.09,1.5,iron,4);box(g,0,2.50,.05,3.5,.02,1.3,[2.0,1.7,1.25],2);
  for(const x of[-1.1,0]){box(g,x,1.35,-.56,1.04,1.9,.015,[.02,.035,.05],4);}box(g,0,2.32,-.55,3.4,.035,.035,steel,4);box(g,0,.40,-.55,3.4,.035,.035,steel,4);
  box(g,1.12,1.35,-.54,1.02,1.75,.08,iron,4);for(const s of[-1,1]){const z=-.54+s*.045;quad(g,[.67,.55,z],[1.57,.55,z],[1.57,2.15,z],[.67,2.15,z],[1.9,1.5,.9],2);
   quad(g,[.75,.65,z+s*.003],[1.49,.65,z+s*.003],[1.49,1.2,z+s*.003],[.75,1.2,z+s*.003],[.05,.16,.34],2);disc(g,1.12,1.62,z+s*.004,.27,[2.4,.75,.2],2,14,s);disc(g,1.22,1.70,z+s*.005,.12,[2.8,2.2,1.2],2,12,s);}
  for(let i=0;i<3;i++)box(g,-.55,.48,-.36+i*.11,2.0,.035,.085,wood,4);for(const x of[-1.4,.3])rod(g,[x,0,-.25],[x,.47,-.25],.03,iron);
  rod(g,[2.05,0,.5],[2.05,2.7,.5],.03,steel,4);disc(g,2.05,2.72,.52,.27,[.05,.20,.55],3+1,16,1);disc(g,2.05,2.72,.48,.27,[.05,.20,.55],4,16,-1);for(const s of[-1,1]){box(g,2.05,2.72,.5+s*.025,.28,.17,.004,white);box(g,1.98,2.60,.5+s*.025,.06,.06,.005,white);box(g,2.12,2.60,.5+s*.025,.06,.06,.005,white);}M_.busstop=g;}
 // traffic lights: a post with a head, one lamp lit; red towards the one, green towards the other
 const signal=red=>{const g=G();rod(g,[0,0,0],[0,3.4,0],.055,iron,4,7);ring(g,0,0,0,.25,.11,.08,8,iron);box(g,0,3.75,0,.30,.86,.26,iron,4);
  const col=[[6,.25,.15],[5,2.6,.2],[.2,4.2,2.2]],dim=[[.10,.01,.008],[.08,.05,.006],[.006,.07,.04]],on=red?0:2;
  for(let k=0;k<3;k++){const y=4.01-k*.26;disc(g,0,y,.133,.095,k===on?col[k]:dim[k],k===on?2:4,12,1);box(g,0,y+.115,.17,.23,.022,.09,iron);disc(g,0,y,-.133,.095,k===2-on?col[k]:dim[k],k===2-on?2:4,12,-1);box(g,0,y+.115,-.17,.23,.022,.09,iron);}return g;};
 M_.signalR=signal(true);M_.signalG=signal(false);
 // signs: a round blue one with an arrow, a triangle with a red rim and a mark
 {const g=G();rod(g,[0,0,0],[0,2.5,0],.032,steel,4);disc(g,0,2.75,.02,.34,white,0,20,1);disc(g,0,2.75,.024,.31,[.03,.14,.48],4,20,1);disc(g,0,2.75,-.02,.34,[.10,.11,.12],4,20,-1);
  box(g,0,2.70,.03,.07,.28,.004,white);quad(g,[-.13,2.81,.033],[.13,2.81,.033],[0,2.97,.033],[0,2.97,.033],white);M_.signA=g;}
 {const g=G(),tri=(r,z,col,side)=>{const P=k=>[cos(PI/2+k*2*PI/3)*r*side,2.72+sin(PI/2+k*2*PI/3)*r,z];quad(g,P(0),P(1),P(2),P(2),col,0);};rod(g,[0,0,0],[0,2.45,0],.032,steel,4);
  tri(.46,.02,[.55,.03,.02],1);tri(.33,.024,white,1);tri(.46,-.02,[.10,.11,.12],-1);box(g,0,2.73,.028,.05,.17,.003,iron);box(g,0,2.59,.028,.055,.055,.003,iron);M_.signB=g;}
 // the grating the steam comes from
 {const g=G();box(g,0,.012,0,.9,.02,.6,iron,4);for(let i=0;i<9;i++)box(g,-.36+i*.09,.027,0,.035,.012,.5,[.004,.004,.005]);M_.grate=g;}
 // what the shops put out before their windows, one stand for each trade (the same order as shopKind() in 39b_d_shops.js); they face +z, at most 2.5 m wide
 const ball=(g,x,y,z,rx,ry,rz,col,nu=7,nv=4,m=0)=>{const o=g.v.length/10;for(let j=0;j<=nv;j++){const t=-PI/2+j/nv*PI;for(let i=0;i<nu;i++){const a=i/nu*2*PI,n=[cos(a)*cos(t),sin(t),sin(a)*cos(t)];vert(g,[x+n[0]*rx,y+n[1]*ry,z+n[2]*rz],V.norm([n[0]/rx,n[1]/ry,n[2]/rz]),col,m);}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*nu+i,b=o+j*nu+(i+1)%nu;g.I.push(a,a+nu,b+nu,a,b+nu,b);}};
 const dim=(c,k)=>c.map(v=>v*k),plank=[.25,.145,.070],pale=[.40,.27,.15],slats=(g,x,y,z,w,h,d)=>{for(const e of[-1,1]){for(let k=0;k<2;k++){box(g,x,y+h*(.28+.5*k),z+e*d/2,w,h*.36,.015,pale);box(g,x+e*w/2,y+h*(.28+.5*k),z,.015,h*.36,d,pale);}}box(g,x,y+.01,z,w,.015,d,plank);};
 // 0 the baker: a table with a cloth, baskets of rolls, long loaves standing in a basket, a cake under glass
 {const g=G();box(g,0,.40,0,1.9,.80,.70,[.50,.47,.41]);box(g,0,.81,0,2.0,.03,.80,plank,4);box(g,0,.826,0,1.96,.004,.34,[1,1,1],5);
  for(const[x,z,n]of[[-.70,.05,9],[-.22,.05,8],[.26,.05,9]]){ring(g,x,z,.83,.93,.17,.22,12,[.30,.18,.07]);ring(g,x,z,.92,.94,.225,.21,12,[.38,.24,.10]);for(let i=0;i<n;i++){const a=i*2.4,r=.05+.022*(i%5);ball(g,x+cos(a)*r*1.4,.955+.035*(i%3),z+sin(a)*r*1.4,.062,.042,.050,[[.50,.26,.08],[.42,.19,.055],[.58,.36,.15]][i%3]);}}
  ring(g,.72,-.08,.83,1.10,.12,.15,10,[.28,.165,.065]);for(let i=0;i<8;i++){const a=i*2.4,r=.03+.011*i;rod(g,[.72+cos(a)*r*.6,.86,-.08+sin(a)*r*.6],[.72+cos(a)*r*1.5,1.36+.03*(i%3),-.08+sin(a)*r*1.5],.026,[.52,.29,.095],0,6);}
  ring(g,.66,.24,.83,.86,.10,.13,12,[.55,.54,.50]);ring(g,.66,.24,.86,.93,.10,.10,12,[.20,.075,.03]);ring(g,.66,.24,.93,.945,.10,.001,12,[.60,.53,.46]);for(let i=0;i<6;i++)ball(g,.66+cos(i*1.047)*.07,.955,.24+sin(i*1.047)*.07,.014,.014,.014,[.42,.02,.025],5,3);M_.ware0=g;}
 // 1 oil and syrup: two barrels as tables, bottles, little dishes to try from, a crate of bottles in straw
 {const g=G();for(const x of[-.72,.42]){const P=[[.27,0],[.325,.22],[.345,.46],[.325,.70],[.27,.92]];for(let j=0;j<4;j++)ring(g,x,0,P[j][1],P[j+1][1],P[j][0],P[j+1][0],16,j&1?plank:dim(plank,.86));for(const[y,r]of[[.10,.300],[.30,.336],[.62,.336],[.82,.300]])ring(g,x,0,y,y+.045,r+.006,r+.008,16,steel,4);ring(g,x,0,.905,.91,.262,.001,16,dim(pale,.8));
   for(let i=0;i<4;i++){const a=i*1.7+x*3,r=.13,bx=x+cos(a)*r,bz=sin(a)*r,c=[[.030,.085,.035],[.42,.29,.045],[.36,.045,.055]][i%3];ring(g,bx,bz,.91,1.10,.037,.037,9,c,4);ring(g,bx,bz,1.10,1.15,.037,.013,9,c,4);ring(g,bx,bz,1.15,1.225,.013,.013,7,i&1?[.35,.05,.04]:[.40,.29,.09],4);ring(g,bx,bz,.95,1.03,.0385,.0385,9,[.52,.48,.39]);}
   for(let i=0;i<2;i++){const a=i*2.6+.8+x,bx=x+cos(a)*.20,bz=sin(a)*.20;ring(g,bx,bz,.91,.945,.030,.055,10,[.56,.55,.51]);ring(g,bx,bz,.935,.936,.050,.001,10,i?[.42,.29,.045]:[.36,.045,.055],4);}}
  slats(g,-.15,0,.18,.62,.26,.40);ball(g,-.15,.16,.18,.28,.06,.17,[.42,.33,.15],8,3);for(let i=0;i<6;i++){const x=-.37+i*.088;rod(g,[x,.23,.05],[x,.23,.24],.036,i%2?[.42,.29,.045]:[.030,.085,.035],4,8);rod(g,[x,.23,.24],[x,.23,.34],.013,[.35,.05,.04],4,6);}M_.ware1=g;}
 // 2 the greengrocer: two steps of crates, each with a heap of its own
 {const g=G(),F=[[.44,.030,.022],[.56,.24,.020],[.55,.42,.045],[.17,.27,.050],[.40,.075,.035],[.070,.020,.075],[.30,.36,.10],[.50,.20,.085]];box(g,0,.19,.30,2.3,.38,.42,dim(plank,.7));box(g,0,.34,-.14,2.3,.68,.42,dim(plank,.62));
  for(let r=0;r<2;r++)for(let k=0;k<4;k++){const x=-.86+k*.575,y=r?.69:.39,z=r?-.14:.30,c=F[(k*3+r*5)%8],s=(k*3+r*5)%8===5?.036:.047;slats(g,x,y,z,.53,.13,.38);for(let i=0;i<17;i++){const u=(i%5-2)*.098+(i/5|0)%2*.045-.02,v=((i/5|0)-1.3)*.092,h=.105+.035*((i*.618)%1)-.35*(u*u+v*v);ball(g,x+u,y+h,z+v,s,s*.94,s,dim(c,.75+.5*((i*.414)%1)),6,3);}}
  for(let k=0;k<3;k++){const x=-.6+k*.62;box(g,x,.60,.52,.13,.10,.008,[.020,.024,.022]);box(g,x,.61,.526,.07,.012,.004,[.52,.50,.44]);}M_.ware2=g;}
 // 3 the bookseller: a cart on wheels, two rows of backs, books lying open to view on top
 {const g=G(),C=[[.30,.045,.04],[.035,.075,.19],[.05,.15,.095],[.44,.31,.09],[.50,.46,.38],[.17,.055,.11],[.075,.13,.16]];box(g,0,.62,0,1.8,.36,.62,[.045,.095,.075]);box(g,0,.81,0,1.88,.025,.70,plank);for(const x of[-.62,.62])for(const z of[-.27,.27]){for(let i=0;i<14;i++){const a=i/14*2*PI,b=(i+1)/14*2*PI;rod(g,[x+cos(a)*.20,.21+sin(a)*.20,z*1.2],[x+cos(b)*.20,.21+sin(b)*.20,z*1.2],.018,iron,0,4);if(i%2)rod(g,[x,.21,z*1.2],[x+cos(a)*.2,.21+sin(a)*.2,z*1.2],.010,iron,0,3);}}
  for(const[z,s]of[[-.12,1],[.17,0]])for(let i=0,x=-.86;x<.84;i++){const w=.026+.022*((i*.618+z)%1+1)%1*.05,t=.026+.024*(((i*.618)+s*.3)%1),h=.17+.07*((i*.414)%1);box(g,x+t/2,.825+h/2+(s?.05:0),z,t*.94,h,.15,C[(i*5+s*3)%7]);x+=t;if(i%11===9)x+=.05;}
  box(g,0,.85,-.12,1.76,.05,.18,plank);for(let i=0;i<6;i++){const x=-.72+i*.29;box(g,x,.835+.012*(i%3),.33,.16,.022+.022*(i%3),.11,C[(i*3+1)%7]);}M_.ware3=g;}
 // 4 the florist: three steps of zinc buckets, each full of one kind of flower
 {const g=G(),C=[[.52,.045,.10],[.58,.50,.42],[.60,.36,.035],[.30,.09,.40],[.62,.24,.26],[.52,.030,.025],[.20,.22,.52],[.62,.52,.10]];for(let r=0;r<3;r++)box(g,0,.10+r*.13,.34-r*.33,2.2,.20+r*.26,.32,dim(plank,.8));
  for(let r=0;r<3;r++)for(let k=0;k<5;k++){const x=-.88+k*.44+(r&1?.0:.03),y=.20+r*.26,z=.34-r*.33,c=C[(k*3+r*2)%8];ring(g,x,z,y,y+.24,.085,.115,10,[.24,.26,.28],4);ring(g,x,z,y+.235,y+.25,.12,.12,10,[.32,.34,.36],4);ball(g,x,y+.33,z,.135,.10,.135,[.030,.085,.030],8,4);
   for(let i=0;i<13;i++){const a=i*2.4,e=.16*Math.sqrt((i+.5)/13);ball(g,x+cos(a)*e,y+.45+.05*((i*.618)%1)-e*e*2.4,z+sin(a)*e,.036,.030,.036,dim(c,.72+.55*((i*.414)%1)),5,3);}}M_.ware4=g;}
 // 5 the lamp maker: a table and a floor lamp, shades of cloth and glass, all lit
 {const g=G();box(g,-.2,.74,0,1.5,.035,.62,plank,4);for(const x of[-.88,.48])for(const z of[-.25,.25])box(g,x,.37,z,.05,.74,.05,plank);
  [[-.76,.06,.16,.30,[1.55,.95,.42]],[-.34,-.08,.13,.42,[1.30,.55,.22]],[.05,.10,.17,.28,[1.50,1.05,.62]],[.38,-.06,.12,.38,[.62,1.05,.70]]].forEach(([x,z,r,h,c])=>{ring(g,x,z,.76,.785,.07,.06,10,brassy);rod(g,[x,.78,z],[x,.76+h,z],.014,brassy,4,6);ring(g,x,z,.74+h,.74+h+r*1.05,r,r*.55,14,c,2);ring(g,x,z,.74+h-.006,.74+h+.002,r+.004,r+.004,14,brassy,4);ring(g,x,z,.74+h+r*1.05,.75+h+r*1.05,r*.55,r*.52,14,brassy,4);});
  ring(g,.92,0,0,.03,.15,.14,14,iron);rod(g,[.92,.03,0],[.92,1.45,0],.016,brassy,4,6);ring(g,.92,0,1.36,1.62,.23,.14,16,[1.45,.92,.45],2);M_.ware5=g;}
 // 6 the china shop: a dresser with plates standing, cups, a big jug, vases on the ground
 {const g=G(),W_=[.56,.56,.54],B_=[.05,.12,.30],T_=[.10,.28,.27];box(g,0,.42,-.05,1.7,.84,.46,[.34,.31,.25]);for(const x of[-.42,.42])box(g,x,.42,.185,.78,.70,.012,[.42,.39,.32]);box(g,0,.855,-.05,1.78,.03,.52,plank);box(g,0,1.22,-.24,1.7,.03,.18,plank);for(const x of[-.84,.84])box(g,x,1.05,-.24,.03,.42,.18,plank);
  for(let i=0;i<6;i++){const x=-.68+i*.27;for(const[r,c,d]of[[.115,W_,0],[.092,i&1?B_:T_,.004],[.078,W_,.008]])disc(g,x,.99,-.20+d+.02,r,c,0,16,1);if(i%2)ring(g,x,.02,.87,.94,.028,.042,9,i%3?B_:W_);else{ring(g,x,.02,.87,.875,.07,.075,10,W_);ring(g,x,.02,.875,.93,.030,.042,9,T_);}}
  for(let i=0;i<5;i++){const x=-.64+i*.32,c=[W_,T_,B_,[.42,.17,.08],W_][i];ring(g,x,-.24,1.235,1.33,.035,.062,10,c,4);ring(g,x,-.24,1.33,1.43,.062,.028,10,c,4);ring(g,x,-.24,1.43,1.46,.028,.036,10,c,4);}
  for(const[x,z,k,c]of[[1.05,.05,1,B_],[1.02,-.28,1.35,[.42,.17,.08]],[-1.05,0,1.2,T_]]){const P=[[.09,0],[.17,.18],[.185,.30],[.13,.44],[.07,.50],[.095,.56]];for(let j=0;j<5;j++)ring(g,x,z,P[j][1]*k,P[j+1][1]*k,P[j][0]*k,P[j+1][0]*k,14,j===2?W_:c,4);}M_.ware6=g;}
 // 7 bags and hats: a brass rail with coats and scarves, a round table with hats on stands, a suitcase
 {const g=G();for(const x of[-1.02,.38]){rod(g,[x,.05,0],[x,1.55,0],.018,brassy,4,6);rod(g,[x,.05,-.25],[x,.05,.25],.018,brassy,4,6);}rod(g,[-1.05,1.55,0],[.41,1.55,0],.016,brassy,4,6);
  for(let i=0;i<11;i++){const x=-.93+i*.122,c=[[.16,.095,.05],[.035,.055,.11],[.34,.30,.22],[.20,.035,.04],[.05,.10,.075],[.055,.055,.06],[.40,.24,.08]][(i*3)%7],h=.72+.26*((i*.618)%1);quad(g,[x+.022,1.44,-.17],[x+.022,1.44,.17],[x-.022,1.49,.05],[x-.022,1.49,-.05],c);box(g,x,1.44-h/2,0,.055,h,.40-.05*(i&1),c);box(g,x,1.44-h*.35,.205,.045,h*.55,.03,dim(c,.8));rod(g,[x,1.48,0],[x,1.57,0],.004,steel,4,3);}
  ring(g,.86,.05,0,.03,.18,.16,12,iron);rod(g,[.86,.03,.05],[.86,.74,.05],.022,iron);ring(g,.86,.05,.74,.77,.34,.34,16,plank);ring(g,.86,.05,.77,.772,.34,.001,16,plank);
  for(const[dx,dz,y,c]of[[-.13,-.08,.98,[.44,.34,.19]],[.15,.02,.88,[.20,.045,.045]],[-.02,.19,.82,[.045,.05,.065]]]){const x=.86+dx,z=.05+dz;rod(g,[x,.77,z],[x,y,z],.010,brassy,4,4);ring(g,x,z,y,y+.012,.155,.15,14,c);ring(g,x,z,y+.012,y+.013,.15,.08,14,c);ring(g,x,z,y+.012,y+.035,.082,.081,12,dim(c,.35));ring(g,x,z,y+.035,y+.095,.081,.068,12,c);ring(g,x,z,y+.095,y+.105,.068,.001,12,c);}
  box(g,-.35,.19,.36,.62,.38,.20,[.22,.105,.045]);for(const e of[-.18,.18])box(g,-.35+e,.19,.36,.035,.39,.21,[.09,.045,.022]);rod(g,[-.43,.40,.36],[-.27,.40,.36],.014,[.09,.045,.022]);M_.ware7=g;}
 return M_;}
const cap={bench:500,bin:500,bollard:2500,bike:500,busstop:60,signalR:300,signalG:300,signA:250,signB:250,tub:700,grate:80,ware0:160,ware1:160,ware2:160,ware3:160,ware4:160,ware5:160,ware6:160,ware7:160};
const WARES=[0,1,2,3,4,5,6,7].map(k=>'ware'+k);
// lays the furniture along the streets. kit: {P, at, gy, dry, near, inSq, fix, lamps, halo}
function lay(kit){const{P,at,gy,dry,near,inSq,fix}=kit,R=rng(8081),rnd=(a,b)=>a+(b-a)*R(),S={steam:[],cats:[]};
 // the goods of every trade before its own window, where the pavement is free
 {const Q=rng(8093),canyon=q=>abs(q.x-CITY.EX[0])<14&&q.z>765&&q.z<1290,W=fix.filter(q=>q.m==='shop'),busy=fix.filter(q=>q.m!=='shop'&&q.m!=='awning');
  for(const q of W){const r=Q(),h=Q(),cy=canyon(q);if(r>(cy?.80:.30))continue;const c=cos(q.a),s=sin(q.a);for(const u of[-.55,-.9,-.1]){const o=1.0,x=q.x+c*u+s*o,z=q.z-s*u+c*o;if(!cy&&!dry(x,z)||busy.some(b=>Math.hypot(b.x-x,b.z-z)<1.75))continue;const k=min(7,Math.floor(((q.c*7.31)%1)*8)),w={m:'ware'+k,x,y:gy(x,z),z,a:q.a,sx:h<.5?1:-1,sy:1,sz:1,c:h};w.sx=1;fix.push(w);busy.push(w);if(k===5)kit.halo(x,w.y+1.15,z,1.7,[.10,.06,.026],1);break;}}}
 const put=(m,x,z,a,o={})=>{const q={m,x,y:gy(x,z),z,a,sx:1,sy:1,sz:1,c:R(),...o};fix.push(q);return q;};
 P.roads.forEach((r,i)=>{if(r.kind==='straight')return;
  if(r.kind==='canyon'){// the walking street: between the setts and the shop fronts, out of the way of the stalls
   for(let s=8;s<r.len-8;s+=rnd(2.6,5.4)){const side=R()<.5?1:-1,[x,z,tx,tz,j]=at(r,s,side*rnd(5.3,5.9));if(j<3||Math.hypot(x-CITY.EX[0],z-CITY.EX[1])<7)continue;const a=Math.atan2(tz*side,-tx*side),q=R();
     if(q<.22)put('bench',x,z,a);else if(q<.36)put('bin',x,z,a);else if(q<.58)for(let k=0;k<2+R()*3;k++)put('bike',x,z+k*.55,a+rnd(-.12,.12));else if(q<.80)put('tub',x,z,R()*7);else if(q<.9){S.cats.push([x,gy(x,z),z,a+rnd(-.8,.8),R()]);}else put('bollard',x,z,0);}
   for(let s=20;s<r.len-20;s+=rnd(17,31)){const side=R()<.5?1:-1,[x,z]=at(r,s,side*rnd(2.2,3.0));if(Math.hypot(x-CITY.EX[0],z-CITY.EX[1])<8)continue;put('grate',x,z,R()<.5?0:PI/2);S.steam.push([x,gy(x,z),z,R()]);}
   return;}
  const blvd=r.kind==='boulevard',side_=r.kind==='up'?.55:.62;
  // bollards in short rows before the crossings, a signal at each corner, a sign here and there
  for(const sd of[1,-1]){let was=0;for(let s=1;s<r.len-1;s+=1){const q=at(r,s,sd*(r.w+side_)),j=q[4],[x,z,tx,tz]=q;const close=j>=3&&j<=9;
     if(close&&r.kind!=='up'&&dry(x,z)&&!near(x,z,i,.3)&&Math.floor(s)%2===0)put('bollard',x,z,0);
     if(close&&!was&&dry(x,z)&&!near(x,z,i,.3)&&R()<(blvd?.9:.4)){const [a,b]=at(r,s+.6,sd*(r.w+.45));put(R()<.5?'signalR':'signalG',a,b,Math.atan2(tx*sd,tz*sd));kit.halo(a,gy(a,b)+3.8,b,.55,[.5,.2,.08],1);}
     was=close?1:0;}}
  for(let s=rnd(8,30);s<r.len-8;s+=rnd(16,48)){const sd=R()<.5?1:-1,[x,z,tx,tz,j]=at(r,s,sd*(r.w+1.0));if(j<5||!dry(x,z)||near(x,z,i,1.2)||inSq(x,z))continue;const a=Math.atan2(tz*sd,-tx*sd),q=R();
    if(q<.18)put('bench',x,z,a);else if(q<.32)put('bin',x,z,a);else if(q<.55&&r.kind!=='up')for(let k=0;k<1+R()*4;k++){const[e,f]=at(r,s+k*.6,sd*(r.w+1.15));put('bike',e,f,a+rnd(-.12,.12));}
    else if(q<.68)put(R()<.6?'signA':'signB',x,z,Math.atan2(-tx*sd,-tz*sd));else if(q<.86)put('tub',x,z,R()*7);else if(q<.9&&(blvd||r.kind==='quay')){const[e,f]=at(r,s,sd*(r.w+1.9));if(dry(e,f)&&!inSq(e,f)){put('busstop',e,f,a);kit.halo(e,gy(e,f)+1.7,f,3.5,[.18,.12,.06],1);}}
    else if(q>.985)S.cats.push([x,gy(x,z),z,a+rnd(-.8,.8),R()]);}});
 return S;}
// what moves: steam over the gratings, moths round the lamps near by
function air(H,S,lamps,t,eye,vis){
 for(const[x,y,z,c]of S.steam){const d=Math.hypot(x-eye[0],y-eye[1],z-eye[2]);if(d>150||!vis([x,y+2,z],4))continue;const k=1-sstep(110,150,d);
  for(let i=0;i<16;i++){const u=(t*.17+i/16+c)%1,dr=sin(t*.9+i*1.7+c*20)*.18*u+u*u*.7;H.add(x+dr+sin(i*2.4)*.16*(1-u),y+.15+u*2.7,z+sin(t*.7+i*2.9)*.2*u+cos(i*2.4)*.14*(1-u),.18+.75*u,.070*k*sin(PI*u)*(1.1-u),.052*k*sin(PI*u)*(1.1-u),.040*k*sin(PI*u)*(1.1-u),1);}}
 lamps.forEach((q,n)=>{const x=q[0]+sin(q[3])*1.1,y=q[1]+5.85,z=q[2]+cos(q[3])*1.1,d=Math.hypot(x-eye[0],y-eye[1],z-eye[2]);if(d>45||!vis([x,y,z],2))return;const k=1-sstep(30,45,d);
  for(let i=0;i<3;i++){const p=n*2.3+i*2.1,w=2.1+.7*i;H.add(x+sin(t*w+p)*.42+sin(t*w*2.7+p*3.)*.12,y-.12+sin(t*w*1.6+p*2.)*.22,z+cos(t*w*1.2+p)*.40+cos(t*w*3.1+p)*.10,.028,.85*k,.65*k,.40*k);}});}
return{WARES,models,cap,lay,air};})();
