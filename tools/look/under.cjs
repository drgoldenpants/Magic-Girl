// under.cjs <absolute page.html> [from] [to] [step] [jobs] [table.txt]: does the eye ever look at the girl from below, or into the open hem of her skirt? The one flight, without drawing.
// Each browser takes one stretch of 450 pictures and is closed again: with all worlds loaded it would need too much memory.
// Every picture runs as in the film (eye, pose, cloth), only the drawing calls do nothing. Measured in the space of her body:
//   body  how far (degrees) the eye stands below the level through her pelvis, across her spine. 0 and less: level or above
//   hem   how far the eye stands beyond the plane through the hem of her skirt, seen from the middle of the hem. Less than 0: it looks at the outside
//   was   the same before the skirt closes towards the eye (src/27h_hem.js): what the eye alone would do
//   in    share of the dress in the picture on which the INSIDE of the skirt would be seen (cloth alone; legs, broom and straws, which hide a part of it, are not counted)
//   deep  the same, but only the inside more than a hand above the hem, past the dark underskirt (src/27q_lining.js): the last number of a line. This has to be 0
// A picture is named when deep > 0.4 %; where there is no underskirt when in > 6 %, or hem > 10 or was > 10. In the singularity (n 5770-5870) she is bent or made of sparks: measured as if she were not.
const{chromium}=(()=>{try{return require('playwright');}catch(e){return require('/opt/node22/lib/node_modules/playwright');}})(),fs=require('fs');
const IN=.06,DEG=10,DEEP=.004;
// FILM=1: from and to are pictures of the film (V, 0 to 5094) and not of the journey, of which the film leaves many out
(async()=>{const[,,P,a='0',b='6336',st='1',jobs='2',out]=process.argv,todo=[];for(let n=+a;n<=+b;n+=+st)todo.push(n);const res=[],J=+jobs,t0=Date.now();let at=0;const save=()=>{res.sort((a,b)=>a[0]-b[0]);if(out)fs.writeFileSync(out,res.map(([n,r])=>n+' '+(Array.isArray(r)?r.map(x=>x.toFixed(3)).join(' '):r||'not there')).join('\n')+'\n');};
 await Promise.all(Array.from({length:J},async()=>{while(at<todo.length){const Q=todo.slice(at,at+=Math.max(20,Math.ceil(450/+st))),br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await br.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('page error '+e.message));await p.goto('file://'+P+'?headless=1');
  await p.evaluate(f=>{window.FILM=f;},!!process.env.FILM);await p.evaluate(async n0=>{await loadAssets();const c=document.getElementById('c');c.width=192;c.height=108;boot(c,{q:1,fg:1,ss:1,fine:0,sm:256});
   drawJourney(n0);   // one real picture: some worlds set themselves up while they draw
   for(const n of['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear','clearBufferfv','clearBufferfi','clearBufferiv','clearBufferuiv','blitFramebuffer','generateMipmap','readPixels','bufferData','bufferSubData'])gl[n]=()=>{};Sheet.prototype.finish=()=>{};   // only colour hangs on what is read back and on how deep a fold is
   const G=72,z=new Float32Array(G*G),kind=new Uint8Array(G*G),deg=x=>Math.asin(clamp(x,-1,1))*180/PI;
   const look=(it,cam)=>{const R=riderUpdate(it),D=R.dress,X=D.sh.P,I=D.S.idx,RF=D.RF,e=M.pt(M.invRigid(it.m),cam.pos),hem=D.T.find(t=>t.k==='hem').L,at=i=>[X[3*i],X[3*i+1],X[3*i+2]];
    // body: the first bone is the pelvis; its y is up along the spine
    const H=R.O[BONE.torso],hip=M.pt(H,[0,.05,.03]),v=V.norm(V.sub(e,hip)),body=-deg(V.dot(v,V.norm(M.dir(H,[0,1,0]))));
    const{c,n}=HEMSAFE.plane(hem,X),h=deg(V.dot(V.norm(V.sub(e,c)),n));
    // a small depth picture of the cloth as the eye sees it
    let mid=[0,0,0],m=0;for(let i=0;i<D.nf;i+=7){mid=V.add(mid,at(i));m++;}mid=V.mul(mid,1/m);const f=V.norm(V.sub(mid,e)),r=V.norm(V.cross(f,Math.abs(f[1])<.9?[0,1,0]:[1,0,0])),u=V.cross(r,f),dist=V.len(V.sub(mid,e)),s=G/2/(.75/max(dist,.8));z.fill(1e9);kind.fill(0);
    const N=D.nf,sx=look.x||=new Float32Array(N),sy=look.y||=new Float32Array(N),sz=look.z||=new Float32Array(N);for(let i=0;i<N;i++){const x=X[3*i]-e[0],y=X[3*i+1]-e[1],q=X[3*i+2]-e[2],w=max(.05,x*f[0]+y*f[1]+q*f[2]);sz[i]=w;sx[i]=G/2+s*(x*r[0]+y*r[1]+q*r[2])/w;sy[i]=G/2+s*(x*u[0]+y*u[1]+q*u[2])/w;}
    for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],d=I[t+2],ar=(sx[b]-sx[a])*(sy[d]-sy[a])-(sx[d]-sx[a])*(sy[b]-sy[a]);if(Math.abs(ar)<1e-7)continue;const x0=max(0,Math.ceil(min(sx[a],sx[b],sx[d])-.5)),x1=min(G-1,Math.floor(max(sx[a],sx[b],sx[d])-.5)),y0=max(0,Math.ceil(min(sy[a],sy[b],sy[d])-.5)),y1=min(G-1,Math.floor(max(sy[a],sy[b],sy[d])-.5));
     for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x+.5,py=y+.5,w1=((px-sx[a])*(sy[d]-sy[a])-(sx[d]-sx[a])*(py-sy[a]))/ar,w2=((sx[b]-sx[a])*(py-sy[a])-(px-sx[a])*(sy[b]-sy[a]))/ar;if(w1<0||w2<0||w1+w2>1)continue;const q=sz[a]+w1*(sz[b]-sz[a])+w2*(sz[d]-sz[a]),o=y*G+x;if(q<z[o]){z[o]=q;kind[o]=ar>0?1:RF[3*a+1]<-.04?2:RF[3*a+1]<.13?5:3;}}}
    lined(sx,sy,sz,e,f,r,u,s);
    let all=0,ins=0,deep=0;for(let i=0;i<G*G;i++)if(kind[i]){all++;if(kind[i]===2)ins++;if(kind[i]===5){ins++;deep++;}}return[body,h,all?ins/all:0,dist,HEMSAFE.was,all?deep/all:0,typeof LINING!=='undefined'&&LINING.on&&DRESSWIND.on&&LINING.sh?1:0];};
   // the dark underskirt that closes the skirt from the hem (src/27q_lining.js) hides what is above it. It is drawn a little deeper (uUnder)
   const lined=(sx,sy,sz,e,f,r,u,s)=>{if(typeof LINING==='undefined'||!LINING.on||!DRESSWIND.on||!LINING.sh)return;const X=LINING.sh.P,I=LINING.sh.idx,N=X.length/3,q=new Float32Array(3*N);for(let i=0;i<N;i++){const x=X[3*i]-e[0],y=X[3*i+1]-e[1],k=X[3*i+2]-e[2],w=max(.05,x*f[0]+y*f[1]+k*f[2]);q[3*i]=G/2+s*(x*r[0]+y*r[1]+k*r[2])/w;q[3*i+1]=G/2+s*(x*u[0]+y*u[1]+k*u[2])/w;q[3*i+2]=w+.012;}
    for(let t=0;t<I.length;t+=3){const a=3*I[t],b=3*I[t+1],d=3*I[t+2],ar=(q[b]-q[a])*(q[d+1]-q[a+1])-(q[d]-q[a])*(q[b+1]-q[a+1]);if(Math.abs(ar)<1e-7)continue;const x0=max(0,Math.ceil(min(q[a],q[b],q[d])-.5)),x1=min(G-1,Math.floor(max(q[a],q[b],q[d])-.5)),y0=max(0,Math.ceil(min(q[a+1],q[b+1],q[d+1])-.5)),y1=min(G-1,Math.floor(max(q[a+1],q[b+1],q[d+1])-.5));
     for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const w1=((x+.5-q[a])*(q[d+1]-q[a+1])-(q[d]-q[a])*(y+.5-q[a+1]))/ar,w2=((q[b]-q[a])*(y+.5-q[a+1])-(x+.5-q[a])*(q[b+1]-q[a+1]))/ar;if(w1<0||w2<0||w1+w2>1)continue;const k=q[a+2]+w1*(q[b+2]-q[a+2])+w2*(q[d+2]-q[a+2]),o=y*G+x;if(k<z[o]){z[o]=k;kind[o]=4;}}}};
   window.under=n=>{let o=null;const dr=drawRider;drawRider=(it,cam)=>{if(it.kind==='rider2'&&(!it.cam||V.len(V.sub(it.cam.pos,cam.pos))<.01)&&!cam.armIn)o=look(it,cam);};try{if(FILM)drawFlight(n);else drawJourney(n);}finally{drawRider=dr;}return o;};},Q[0]);
  {const r=await p.evaluate(Q=>Q.map(n=>{try{return under(n);}catch(e){return 'error '+(e.message+' '+(e.stack||'').split('\n').slice(1,4).map(l=>l.trim().split(' ')[1]).join(' < ')).slice(0,160);}}),Q);Q.forEach((n,j)=>res.push([n,r[j]]));save();}
  await br.close();}}));
 save();
 const bad=res.filter(([n,r])=>Array.isArray(r)&&(r[6]?r[5]>DEEP:r[2]>IN||r[1]>DEG||r[4]>DEG)),G=[];for(const[n,r]of bad){const g=G.at(-1);if(g&&n-g.b<=3*+st){g.b=n;g.r.push([n,r]);}else G.push({a:n,b:n,r:[[n,r]]});}
 const no=res.filter(q=>!q[1]).length,er=res.filter(q=>typeof q[1]==='string');console.log(res.length+' pictures, '+no+' without her, '+er.length+' errors, '+((Date.now()-t0)/1000).toFixed(0)+' s'+(er[0]?' (first: '+er[0].join(' ')+')':'')+', '+bad.length+' named');
 for(const g of G){const w=g.r.reduce((a,b)=>b[1][2]>a[1][2]?b:a),q=i=>Math.max(...g.r.map(x=>x[1][i]));console.log(g.a+'-'+g.b+'  body up to '+q(0).toFixed(0)+'  hem up to '+q(1).toFixed(0)+' (eye alone '+q(4).toFixed(0)+')  inside seen up to '+(100*w[1][2]).toFixed(0)+' % at '+w[0]+'  past the underskirt up to '+(100*q(5)).toFixed(1)+' %'+'  eye '+w[1][3].toFixed(1)+' m');}
})();
