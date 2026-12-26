// ---------- single trees on the headland in the north and round its villages: seen from the bay and in the climb after the race its slopes were bare lawns. Crowns of few faces, as they are never near ----------
CITY.woods=({DECOR})=>{const T=CITY.hills.make(),R=rng(6203),cell=new Map(),key=(x,z)=>((x+4000)/20|0)*1024+((z+4000)/20|0);
 for(const q of T.houses){const k=key(q.x,q.z);(cell.get(k)||cell.set(k,[]).get(k)).push(q);}
 const clear=(x,z)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of cell.get(key(x+i*20,z+j*20))||[]){const c=cos(q.rot),s=sin(q.rot),dx=x-q.x,dz=z-q.z,a=c*dx-s*dz,b=s*dx+c*dz;if(abs(a)<q.w/2+3&&b>-q.d/2-3&&b<q.d/2+(q.kind?4:11))return false;}return true;};
 const near=(x,z)=>{const i=Math.round((x-CITY.hills.X0)/CITY.hills.C),j=Math.round((z-CITY.hills.Z0)/CITY.hills.C);return i<0||j<0||i>=CITY.hills.NX||j>=CITY.hills.NZ?0:T.near[j*CITY.hills.NX+i];};
 let n=0;for(let i=0;i<30000&&n<7000;i++){const x=-430+R()*1420,z=-1360-R()*1700,d=noise3(x*.0075+5,2.2,z*.0075)*.65+noise3(x*.024,6.1,z*.024)*.35;if(d<.40+.10*R()||CITY.d(x,z)<14||near(x,z)<6.5||!clear(x,z))continue;
  const y=T.bil(T.h,x,z),[,,g]=T.up(x,z);if(y<4.5||g>1.15)continue;n++;const k=R(),low=y<60;DECOR[k<(low?.46:.34)?'pineF':k<.86?'oakF':'cypF'].push(x,y-.4,z,R()*7,1.0+R()*R()*1.1,R(),R(),1);}
 return n;};
