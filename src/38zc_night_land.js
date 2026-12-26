// ---------- the land round the farm as she sees it from high up (world Z, 38z_night.js): fields with curved edges, mowing lines, a lane, a brook, hedges and trees; the rim of the meadow is a wood ----------
// Everything is laid out once on the same bent lines: a map of the land (colour, water in alpha; drawn on a canvas) for the ground shader (G_ZMAP, from trail() of 38z), and crowns of trees as the far forest has them (38h_alp.js).
//  NIGHTLAND.map() texture   .trees(b) draws the crowns in the axes of the land (b: what ALP.world.land gets)   .BOX [x0,z0,width,depth] of the map in metres
const NIGHTLAND=(()=>{
 const BOX=[-160,-370,540,580],PX=4,{sin,cos,hypot}=Math,rnd=rng(3107),pathX=z=>NIGHTFALL.pathX(Math.min(z,60));
 // corners of the fields
 const K={a:[17,66],b:[50,54],c:[92,50],d:[158,64],e:[24,22],f:[58,12],g:[103,17],h:[160,28],i:[41,-62],j:[75,-58],k:[114,-70],l:[165,-60],m:[22,117],n:[60,109],o:[101,113],p:[155,120],q:[26,185],r:[70,176],s:[116,180],t:[-15,72],u:[-17,118],v:[-20,186],w:[-60,66],x:[-60,112],y:[-64,166],A:[34,-116],B:[78,-124],C:[121,-128],D:[172,-118],G:[-98,72],H:[-102,120],
  // over the meadow as far as the railway line and beyond it (38g_crossing.js): 1-9, I-U
  '1':[46,-190],'2':[92,-198],'3':[152,-196],'4':[205,-180],'5':[262,-176],'6':[322,-180],I:[228,-66],J:[236,-128],M:[224,8],N:[300,-60],O:[312,-130],P:[100,-303],Q:[142,-281],R:[158,-273],S:[202,-249],T:[250,-224],U:[299,-198],'7':[169,-299],'8':[215,-274],'9':[264,-248],V:[183,-326],W:[237,-318],X:[283,-284]};
 // [from, to, how far it bows out (m), hedge 0..1, trees]
 const E=[['a','b',5,1,.7],['b','c',-6,.8,.5],['c','d',7,.5,.8],['e','f',4,.7,.3],['f','g',-7,1,.8],['g','h',5,.6,.5],['a','e',-4,.35,.15],['b','f',5,.9,.6],['c','g',-7,.4,.7],['e','i',7,.5,.1],['f','j',-6,.8,.7],['g','k',9,1,.6],['i','j',-6,.9,.8],['j','k',6,.6,.6],['k','l',-6,.9,.8],['a','m',-5,.6,.5],['b','n',6,1,.5],['c','o',-6,.7,.8],['m','n',5,.9,.5],['n','o',-6,.5,.6],['o','p',6,.9,.7],['m','q',4,.5,.5],['n','r',-6,.8,.6],['o','s',6,.6,.6],['t','u',3,.8,.5],['u','v',-3,.6,.6],['t','w',5,.9,.6],['u','x',-4,.7,.6],['x','y',4,.8,.6],['v','y',-4,.6,.5],['w','x',3,.7,.5],['i','A',5,.7,.5],['j','B',-6,.8,.7],['k','C',5,.6,.6],['A','B',-5,.9,.7],['B','C',6,.7,.7],['C','D',-5,.8,.7],['w','G',-4,.8,.6],['x','H',4,.6,.7],['A','1',-5,.7,.5],['B','2',4,.45,.4],['C','3',-6,.9,.7],['D','4',6,.8,.6],['1','2',4,.6,.5],['2','3',0,.2,.3],['3','4',-5,.8,.7],['4','5',5,.7,.5],['5','6',-4,.9,.6],['l','I',5,.8,.6],['h','M',-5,.7,.6],['M','I',6,.6,.5],['I','J',-5,.9,.6],['D','J',5,.6,.7],['J','5',-5,.7,.5],['I','N',6,.7,.7],['N','O',-6,.8,.6],['J','O',5,.5,.5],['O','6',4,.6,.6],['1','P',-6,.7,.6],['2','Q',3,.4,.4],['3','R',-3,.7,.5],['4','S',5,.9,.6],['5','T',-5,.6,.5],['6','U',4,.7,.6],['P','Q',2,.3,.2],['R','S',-2,.35,.3],['S','T',2,.45,.4],['T','U',-2,.4,.3],['7','8',0,.3,.2],['8','9',0,.3,.3],['7','V',2,.5,.5],['8','W',-3,.6,.5],['9','X',3,.7,.6],['V','W',4,.8,.8],['W','X',-4,.8,.8]];
 const line={},bend=(a,b,w,sd)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz),n=Math.ceil(l/1.5),o=[];for(let i=0;i<=n;i++){const t=i/n,s=sin(PI*t)*w+sin(PI*t)*((noise3(t*l/19+sd,2.2,sd)-.5)*7+(noise3(t*l/7,5.5,sd*3)-.5)*2);o.push([a[0]+dx*t-dz/l*s,a[1]+dz*t+dx/l*s]);}return o;};
 E.forEach(([a,b,w],i)=>{const p=bend(K[a],K[b],w,i*1.7);line[a+b]=p;line[b+a]=p.slice().reverse();});
 const ring=s=>{const o=[];for(let i=0;i<s.length;i++)o.push(...(line[s[i]+s[(i+1)%s.length]]||[K[s[i]],K[s[(i+1)%s.length]]]));return o;};
 // fields: corners, colour (1 = the meadow as it is), the way it is mown (degrees), how strong the lines, their width (m)
 const F=[['abfe',[.92,1.05,.90],24,.10,3.2],['bcgf',[1.34,1.24,.80],-12,.16,2.6],['cdhg',[.84,.96,.92],40,.07,3],['efji',[1.10,1.14,.86],66,.13,3],['fgkj',[.80,.90,.86],8,.08,3],['ghlk',[1.28,1.20,.84],-30,.15,2.8],['abnm',[1.22,1.20,.80],70,.16,3],['bcon',[.86,1.0,.92],-20,.08,3],['cdpo',[1.16,1.14,.86],30,.14,3],['mnrq',[.88,.98,.90],12,.10,3],['nosr',[1.30,1.22,.82],-48,.15,3],['tuxw',[1.30,1.22,.82],-8,.13,3],['uvyx',[.84,.98,.90],38,.09,3],['wxHG',[1.10,1.12,.86],20,.12,3],['ijBA',[1.26,1.20,.84],10,.14,3],['jkCB',[.84,.96,.90],-40,.08,3],['klDC',[1.12,1.14,.86],24,.12,3],
  ['AB21',[1.30,1.22,.82],62,.12,3],['BC32',[.92,1.06,.90],20,.04,3],['CD43',[1.34,1.24,.78],-28,.15,2.8],['lIJD',[.86,1.0,.90],70,.08,3],['hMIl',[1.22,1.16,.82],8,.13,3],['DJ54',[1.12,1.12,.84],-62,.10,3],['INOJ',[1.28,1.20,.82],34,.14,3],['JO65',[.84,.98,.90],-14,.08,3],['12QP',[.88,1.02,.88],-58,.09,3],['23RQ',[1.30,1.20,.80],-62,.13,2.6],['34SR',[.82,.98,.90],28,.08,3],['45TS',[1.26,1.20,.82],-64,.14,3],['56UT',[1.08,1.12,.88],28,.10,3],['78WV',[1.10,1.10,.86],-62,.10,3],['89XW',[1.0,1.10,.88],28,.05,3]];
 // what grows there: 0 pasture 1 mown, the hay in swaths 2 potatoes and beet in rows 3 standing corn with the tracks of the cart 4 ploughed 5 stubble. In the order of F
 const CROP=[1,3,0,1,2,3,5,2,1,0,3,1,0,1,3,2,1, 5,0,3,2,1,4,3,0,2,5,4,3,1,1,0];
 // the lane of the opening: from the farm to the level crossing and on (place across and along it -> world)
 const VIA=(u,s)=>[1.2+.883*u+.469*s,.018+.469*u-.883*s],ROAD=[];
 // its beginning: the fork of the farm's path (38da_path.js, FORK: the same swing, written out here), which the ground shows close by; from 38 m on straight ahead
 {const P=[-.92,-8.6],Q=[18.9,-31.4],l=hypot(Q[0]-P[0],Q[1]-P[1]),u=[(Q[0]-P[0])/l,(Q[1]-P[1])/l];for(let s=18;s<l-1;s+=3){const t=s/l,h=l*((t*t*t-2*t*t+t)*.35+(t*t*t-t*t)*.242);ROAD.push([P[0]+u[0]*s+u[1]*h,P[1]+u[1]*s-u[0]*h]);}}
 for(let s=38;s<=326;s+=6)ROAD.push(VIA(.86,s));for(let s=332;s<=384;s+=4){const q=max(0,s-340.6);ROAD.push(VIA(.86+q*q*.011,s));}
 // the road to the village, off the lane beyond the line
 const VILLAGE=[236,-292],STREET=[[166,-307],[178,-306],[196,-300],[214,-294],[236,-290],[258,-276],[276,-266]],POND=[116.1,-177.9];
 const offRoad=(x,z)=>{let m=1e9;for(const p of ROAD)m=min(m,hypot(p[0]-x,p[1]-z));for(let i=0;i<STREET.length-1;i++){const a=STREET[i],b=STREET[i+1];for(let t=0;t<1;t+=.2)m=min(m,hypot(mix(a[0],b[0],t)-x,mix(a[1],b[1],t)-z)+1);}return m;},
  offLine=(x,z)=>Math.abs((x-155.5)*-.469+(z+290.1)*.883);
 const BROOK=[[150,-96],[112,-60],[88,-36],[80,-8],[69,14],[72,38],[55,68],[38,84],[37,112],[46,142],[42,196]],LANE=[[pathX(43),43],[pathX(48)+.5,48],[pathX(53)+2.2,54],[8.5,60],[16,62],[34,57],[52,49],[72,46],[92,45],[122,54],[170,63]];
 const soft=P=>{const o=[];for(let i=0;i<P.length-1;i++){const q=k=>P[clamp(k,0,P.length-1)],a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);for(let j=0;j<16;j++){const t=j/16;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));}}return o;};
 // ---- what stands there: [x, z, height, kind of crown 0..2, width]
 const ORCH=[-74,14];
 // lonely farmsteads between the fields: [x, z, how the house stands]; the first three are as old as the land
 const STEADS=[[196,-46,.5],[262,-196,1.2],[78,86,1.5],[97,2,1.9],[-38,140,1.1],[95,-95,.8],[100,-150,2.3],[290,-150,.4]];
 let L=null;const stand=()=>L||=(()=>{const o=[],R=rnd,put=(x,z,h,w=1.2)=>{// the way down to the path, the farm and the look to the mill stay free
    if(Math.abs(x-pathX(z))<9&&z>-20&&z<78||hypot(x,z+8)<24||z<-14&&z>-75&&x>4&&x<34||offRoad(x,z)<4.2||offLine(x,z)<7||hypot((x-POND[0])*.883+(z-POND[1])*.469,((x-POND[0])*.469-(z-POND[1])*.883)*.65)<11||hypot(x-VILLAGE[0],z-VILLAGE[1])<(h>5?24:16)&&R()<.85)return;
    const fir=h>5&&R()<.22;o.push([x,z,fir?h*1.35:h,fir?-7+floor(R()*6.999):floor(R()*2.999),fir?1:w]);};
   E.forEach(([a,b,,hd,tr],i)=>{const p=line[a+b];for(let k=0;k<p.length;k++){const g=noise3(k*.09,i*3.1,1.5);if(g<.30+.28*(1-hd))continue;const n=hd>.6?2:1;for(let m=0;m<n;m++){const h=1.7+2.1*R()*R()+1.5*noise3(k*.21,i,4.);put(p[k][0]+(R()-.5)*1.7,p[k][1]+(R()-.5)*1.7,h,1.25+.5*R());}
     if(R()<tr*.13)put(p[k][0]+(R()-.5)*2,p[k][1]+(R()-.5)*2,6.5+5.5*R(),1.05+.35*R());}});
   for(const[x,z]of soft(BROOK))for(let m=0;m<2;m++)if(R()<.42)put(x+(R()<.5?-1:1)*(1.9+2.2*R()),z+(R()-.5)*4,R()<.2?6+4*R():1.6+2.2*R(),1.25);
   // small woods, single trees, an orchard in rows
   for(const[x,z,r,n]of[[128,38,17,46],[132,-24,20,54],[88,150,15,40],[8,150,9,18],[142,92,14,36],[186,-96,13,34],[268,-100,15,40],[176,-226,9,18],[60,-240,12,30],[286,-222,10,24],[196,-20,14,38],[250,-30,12,30],[72,-160,8,14],[300,-268,16,46],[206,-330,14,40],[-128,150,14,34],[118,-6,9,16]])for(let i=0;i<n;i++){const a=R()*TAU,q=r*Math.sqrt(R());put(x+cos(a)*q*1.3,z+sin(a)*q,6.5+5*R(),1.15+.4*R());}
   for(let i=0;i<5;i++)for(let j=0;j<7;j++)put(29+i*6.2+j*.7+R(),88+j*5.4-i*.9+R(),3.3+1.1*R(),1.35);
   for(let i=0;i<26;i++)put(30+110*R(),-60+210*R(),5.5+5*R(),1.3);
   // the old orchard on the open meadow, in rows that are no longer quite straight; some trees are missing
   for(let i=0;i<8;i++)for(let j=0;j<6;j++)if(R()>.12)put(ORCH[0]+i*6.1*.94-j*6.4*.34+(R()-.5)*1.3,ORCH[1]+i*6.1*.34+j*6.4*.94+(R()-.5)*1.3,3.2+1.5*R(),1.4);
   // the open meadow behind the place where she comes down: thorn, single trees, a few firs
   for(let i=0;i<170;i++){const x=-140+150*R(),z=22+150*R(),q=ALP.toLand([x,0,z]);if(ALP.lawn(q[0],q[2])>.7&&noise3(x/24,5.5,z/24)>.50&&Math.abs(x-pathX(z))>13)put(x,z,R()<.42?5+6*R():1.4+2.2*R(),1.3);}
   for(let i=0;i<70;i++){const x=30+290*R(),z=-310+300*R(),q=ALP.toLand([x,0,z]);if(ALP.lawn(q[0],q[2])>.7)put(x,z,5.5+6*R(),1.3);}
   // the wood along the rim, over the valley: so the land has no bare edge
   for(let u=-150;u<230;u+=1.25)for(let m=0;m<4;m++){const v=-7+13*Math.pow(R(),1.3)*(.5+1.1*noise3(u/23,7.7,2.)),q=ALP.toT([u-240+0,0,ALP.edge(u-240)+v]);o.push([q[0],q[2],(v<1?6.5:3.6)+5.5*R(),floor(R()*2.999),1.15+.45*R(),1]);}
   return o.filter(p=>!STEADS.some(([x,z],i)=>i>1&&hypot(p[0]-x-3,p[1]-z-3)<15));})();
 let tx=null;const map=()=>tx||=(()=>{const c=document.createElement('canvas'),w=c.width=BOX[2]*PX,h=c.height=BOX[3]*PX,g=c.getContext('2d'),X=([x,z])=>[(x-BOX[0])*PX,(z-BOX[1])*PX],path=(P,cl)=>{g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...X(p)));if(cl)g.closePath();},rgb=(c,a)=>`rgba(${c.map(v=>Math.round(clamp(v*128,0,255))).join(',')},${a})`;
   g.lineJoin=g.lineCap='round';g.fillStyle=rgb([1,1,1],1);g.fillRect(0,0,w,h);
   F.forEach(([s,col,an,k,wd],fi)=>{const P=ring(s);// soft hem: painted several times, smaller and smaller
     path(P,1);g.save();g.clip();g.fillStyle=rgb(col,.55);g.fillRect(0,0,w,h);for(const[lw,al]of[[26,.10],[16,.16],[8,.22]]){path(P,1);g.strokeStyle=rgb([.86,.94,.90],al);g.lineWidth=lw;g.stroke();}
     // mown in lanes that swing a little; every second one lies the other way and is lighter
     const m=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]),ca=cos(rad(an)),sa=sin(rad(an));for(let i=-30;i<30;i++){const q=[];for(let t=-70;t<=70;t+=5){const y=i*wd*2+3.5*sin(t*.045+an)+1.2*sin(t*.11+i*.2);q.push([m[0]+ca*t-sa*y,m[1]+sa*t+ca*y]);}path(q);g.strokeStyle=rgb(i%7===3?[.55,.62,.6]:[2,2,1.7],k*(.7+.6*hash1(i*3.3+an)));g.lineWidth=wd*PX*(i%7===3?.3:.92);g.stroke();}g.restore();});
   // the meadow of the farm: drifts of flowers and longer grass
   for(let i=0;i<3000;i++){const z=-60+240*rnd(),x=pathX(z)+(rnd()-.5)*44,n=noise3(x/11,3.,z/11);if(n<.5)continue;const p=X([x,z]);g.fillStyle=rgb(rnd()<.5?[1.5,1.45,1.35]:rnd()<.5?[1.5,1.05,1.0]:[.8,1.0,.8],.06+.08*rnd());g.beginPath();g.ellipse(p[0],p[1],(1.5+4*rnd()),(1.5+3*rnd()),rnd()*3,0,TAU);g.fill();}
   // drifts of white and pale flowers over the open meadow, a trodden way to the orchard and a ring of old stones
   for(let i=0;i<15000;i++){const x=-150+300*rnd(),z=-60+240*rnd(),n=noise3(x/15+7,3.,z/15)*.65+noise3(x/5,8.,z/5)*.35;if(n<.53||hypot(x,z)<26||rnd()>(n-.50)*7)continue;const p=X([x,z]),t=noise3(x/30,1.,z/30);g.fillStyle=rgb(t<.46?[1.62,1.58,1.42]:t<.60?[1.60,1.38,1.0]:[1.45,1.12,1.45],.16+.22*rnd());g.beginPath();g.arc(p[0],p[1],.9+1.5*rnd()*rnd(),0,TAU);g.fill();}
   {const T=[[pathX(40),40],[-14,38],[-28,33],[-38,27],[-46,22]],Q=soft(T);path(Q);g.strokeStyle=rgb([1.45,1.32,1.1],.45);g.lineWidth=1.1*PX;g.stroke();}
   // worn and wet places, greener patches, molehills: no field is of one colour
   for(let i=0;i<9000;i++){const x=BOX[0]+BOX[2]*rnd(),z=BOX[1]+BOX[3]*rnd(),q=noise3(x/26,9.,z/26),p=X([x,z]),a=.9+7*rnd()*rnd();g.fillStyle=rgb(q>.56?[1.5,1.4,.95]:q<.42?[.55,.72,.70]:rnd()<.5?[.8,.95,.8]:[1.3,1.25,1.0],.05+.07*rnd());g.beginPath();g.ellipse(p[0],p[1],a*PX,a*PX*(.4+.5*rnd()),rnd()*3,0,TAU);g.fill();}
   // shadows of hedges and trees in the light of the moon, which stands ahead: they fall towards her
   for(const[x,z,hh,,wd,rim]of stand()){if(rim)continue;const p=X([x-.10*hh,z+hh*.62]);for(const q of[1.15,1,.85,.68,.5]){g.fillStyle=rgb([.30,.36,.44],hh>5?.085:.06);g.beginPath();g.ellipse(p[0],p[1],hh*.40*wd*PX*q,hh*.80*PX*q,.1,0,TAU);g.fill();}}
   const strip=(P,wd,col,al)=>{path(P);g.strokeStyle=rgb(col,al);g.lineWidth=wd*PX;g.stroke();};
   const L_=soft(LANE);strip(L_,3.6,[1.25,1.15,.95],.35);strip(L_,2.,[1.7,1.48,1.25],.65);strip(L_,.5,[1.0,1.1,.85],.6);
   const W_=[];for(let z=2;z<186;z+=2)W_.push([pathX(z),z]);strip(W_,3.4,[1.25,1.15,.95],.35);strip(W_,2.2,[1.8,1.55,1.3],.6);strip(W_,.5,[1.0,1.1,.85],.6);
   for(const[P,al]of[[ROAD,1],[soft(STREET),1]]){strip(P,3.8,[1.25,1.15,.95],.4*al);strip(P,2.5,[1.75,1.52,1.28],.6*al);strip(P,.6,[.9,1.05,.8],.6*al);}
   {const L=[];for(let u=-70;u<230;u+=4)L.push([155.5+.883*u,-290.1+.469*u]);strip(L,9,[.8,.9,.84],.4);strip(L,5.2,[1.05,1.0,.95],.7);}
   // a cart track from every farmstead to the nearest way, a yard of trodden earth
   {const W=[...ROAD,...L_,...W_];for(const[x,z]of STEADS){let q=W[0];for(const p of W)if(hypot(p[0]-x,p[1]-z)<hypot(q[0]-x,q[1]-z))q=p;const dx=q[0]-x,dz=q[1]-z,T=soft([[x+2,z+6],[x+dx*.34-dz*.10,z+dz*.34+dx*.10],[x+dx*.7+dz*.05,z+dz*.7-dx*.05],q]);strip(T,2.6,[1.25,1.15,.95],.30);strip(T,1.5,[1.6,1.42,1.2],.5);for(const r of[10,8,6]){const p=X([x+3,z+4]);g.fillStyle=rgb([1.45,1.30,1.1],.20);g.beginPath();g.ellipse(p[0],p[1],r*PX,r*.8*PX,x,0,TAU);g.fill();}}}
   const B=soft(BROOK);strip(B,5.5,[.62,.74,.70],.5);
   // water: alpha 0. Drawn last, wavering in width
   g.globalCompositeOperation='destination-out';for(let i=0;i<B.length-1;i++){path([B[i],B[i+1]]);g.lineWidth=PX*(1.5+1.5*noise3(i*.13,8.,3.));g.strokeStyle='rgba(0,0,0,1)';g.stroke();}g.globalCompositeOperation='source-over';
   const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
   const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;})();
 // what grows where: red the way of the rows (0..pi), green the kind + 1 (steps of 28), blue the share of a hem. One value for a field, not smoothed; the hedges stand on the borders
 let tb=null;const rows=()=>tb||=(()=>{const c=document.createElement('canvas'),w=c.width=BOX[2]*2,h=c.height=BOX[3]*2,g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='rgb(0,0,0)';g.fillRect(0,0,w,h);
   F.forEach(([s,,an],i)=>{const P=ring(s);g.beginPath();P.forEach((p,k)=>g[k?'lineTo':'moveTo']((p[0]-BOX[0])*2,(p[1]-BOX[1])*2));g.closePath();const col=`rgb(${Math.round((((an%180)+180)%180)/180*255)},${(CROP[i]+1)*28},255)`;g.fillStyle=col;g.fill();
     // towards its border a field loses its rows: blue falls to nothing over four metres
     g.save();g.clip();g.globalCompositeOperation='multiply';for(const lw of[16,13,10,7,4]){g.strokeStyle='rgb(255,255,150)';g.lineWidth=lw;g.stroke();}g.restore();});
   const I=g.getImageData(0,0,w,h),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,I.data);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t;})();
 // where the hay of field i stands or a wall runs: for 38zd_night_far.js
 const inside=(s,x,z)=>{const P=ring(s);let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])k=!k;}return k;};
 let me=null;const trees=()=>{me||=(()=>{const o=[];for(const[x,z,h,k,w]of stand()){const p=ALP.toLand([x,0,z]),c=hash1(x*3.1+z*1.7),d=hash1(x*1.3-z*2.9);o.push(p[0],ALP.land(p[0],p[2])-.12*h,p[2],h,7+k,k<0?.08+.3*c:.12+.80*c,.55+.95*d*d,0,w,0,0);}return new Mesh(new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),[2],[0,1,2,1,3,2],new Float32Array(o),[4,4,3]);})();me.draw();};
 return{BOX,map,rows,trees,stand,F,CROP,line,ring,inside,ROAD,STREET,VILLAGE,POND,BROOK,LANE,ORCH,STEADS,offRoad,offLine};})();
