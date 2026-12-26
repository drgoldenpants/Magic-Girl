// ---------- the scenes of the short film as one land (38m_lay.js): how her way runs from the one to the next, and where the one ends and the next begins ----------
{const none=(hold,lay)=>({type:'none',inn:0,out:0,pose:0,one:1,hold,lay});
// out of the glowing wood into the green field: level between the last trunks, the grass begins at the edge of the wood
// under: the field begins so many metres before the edge; the floor of the wood thins out over it in tufts (floorE in 38l_d_edge.js)
LINKDEF['L>K']=none(60,{under:13,turn:20,at:24,lead:100,lit:24,clear:16,lens:[.25,1],lean:8,up:u=>.6*glide5(0,.3,u)*glide5(.8,.35,u),
 ground:{K:(L,j)=>{const R=L.range()[j],N=L.range()[j+1].from-R.to,F=SCENES.K.fd,P=[];for(let i=8;i<=N+16;i+=2){const e=L.eye(R.to+i),p=L.toOwn('K',e.w,e.p).p,own=F.at(p[0],p[2]);P.push([p[0],i<N?p[1]-mix(2.4,1.63,sstep(20,N,i)):own,p[2],1-sstep(N,N+16,i)]);}return L.bed(P,16,70);}}});
// over the green hilltop straight on into the flowers: one open land, one ground (38m_meld.js)
// w: from where to where along her way the flowers take over (m), drift: how far their broad and their narrow tongues reach (m), n: both together at the most; sky: from picture to picture of the bridge the sky of the flower hill comes up from the horizon, the pastures sink behind the near ground (by how many degrees)
LINKDEF['K>C']=none(130,{turn:-43.162034861,at:65,soft:12,calm:1,lean:14,up:u=>18*glide5(0,1,u),meld:{w:[-14,134],drift:[34,20],n:34,sky:{open:[-20,136],low:[6,126,26]}},ground:{K:()=>MELD.own('K'),C:()=>MELD.own('C')}});
// the flower hill runs out to the coast: level out of her last bend, over its rounded edge, and the headland of the cliff scene lies below her with the sea
LINKDEF['C>D0']=none(130,{turn:-24,soft:12,calm:1,lean:16,up:u=>5*glide5(.05,.6,u),brow:62,at:72,lead:112,lit:40,sky:{open:[-30,128]},
 ground:{C:(L,j)=>{const R=L.range()[j],S=LINKDEF['C>D0'].lay,F=SCENES.C.fd,P=[],T=L.place('C'),own=i=>{const e=L.eye(R.to+i);return L.toOwn('C',e.w,e.p).p;};for(let i=-16;i<=S.at+16;i+=2){const p=own(i),h=F.at(p[0],p[2]);P.push([p[0],i<0?h:p[1]-mix(1.23,2.3,sstep(0,44,i)),p[2],sstep(-16,0,i)]);}
  // its edge: a line across her way, with bays and noses; behind it the ground falls away roundly
  const a=own(S.brow),b=own(S.brow+1),l=Math.hypot(b[0]-a[0],b[2]-a[2]),d=[(b[0]-a[0])/l,(b[2]-a[2])/l],bed=L.bed(P,8,54);
  L.brow=[a[0],a[2],...d];
  // over: how many metres a place lies beyond that edge
  const over=L.over=(x,z)=>{const v=(z-a[2])*d[0]-(x-a[0])*d[1];return(x-a[0])*d[0]+(z-a[2])*d[1]+(noise3(v*.035,2.2,7)-.5)*22*sstep(4,40,abs(v))+(noise3(v*.16,5.5,3)-.5)*4;};
  return(x,z,h)=>{const g=bed(x,z,h),q=over(x,z);return q>0?g-min(q*q/8,90):g;};}}});}
