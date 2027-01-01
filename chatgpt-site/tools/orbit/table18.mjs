// Writes site/dist/orbit.js: where she is in every picture and how far the lens may go, for turning the view while the film plays.
// node runner/table18.mjs <scene.js> <folder with probes.json and wood-*.json> <out orbit.js>
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const [scene,dir,out]=process.argv.slice(2),src=readFileSync(scene,'utf8');
const cut=(a,b)=>{const i=src.indexOf(a);return src.slice(i,src.indexOf(b,i))};
const M=(()=>{const m=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};return{mul:m,tr:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],ry:a=>[Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1],rz:a=>[Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1,0,0,0,0,1],rx:a=>[1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1],pt:(a,p)=>[0,1,2].map(r=>a[r]*p[0]+a[4+r]*p[1]+a[8+r]*p[2]+a[12+r]),id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}})();
const sstep=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const {pausedView,orbitLean}=new Function('M','sstep','ORBITSWELL',cut('const orbitLean','// In the wood the lens')+'return{pausedView,orbitLean}')(M,sstep,+src.match(/const ORBITSWELL=([\d.]+)/)[1]);
const A=JSON.parse(readFileSync(dir+'/probes.json')),K=32,STEP=4,T=Math.ceil(5562/STEP)+1,P=[-.75,-.375,0,.375,.75];
// the hole: nobody to be seen, the eye goes on round the way between the places before and after
const own=A.map(q=>q.pivot);let l=-1;for(let n=0;n<5562;n++)if(own[n]){if(l>=0&&n-l>1)for(let k=l+1;k<n;k++){const t=sstep(l,n,k);A[k].pivot=own[l].map((x,j)=>x+(own[n][j]-x)*t)}l=n}
for(let n=l+1;n<5562;n++)A[n].pivot=own[l];
const cap=[],same=n=>own[n];
for(let i=0;i<T;i++){const n=Math.min(5561,i*STEP),q=A[n],r=[];for(let k=0;k<K;k++){const yaw=k/K*2*Math.PI-Math.PI;r.push(q.camera?pausedView(n,q,yaw,.75,true/*asPitch*/):.75)}cap.push(r)}
const W0=816,W1=1704,woods=readdirSync(dir).filter(f=>/^wood-/.test(f)).flatMap(f=>JSON.parse(readFileSync(dir+'/'+f))),at=new Map();
// measured more often than the table has places: what passes in a picture or two must not be missed
for(const r of woods){const n=Math.floor(r.n/STEP)*STEP,o=at.get(n);at.set(n,o?o.map((x,i)=>[Math.min(x[0],r.o[i][0]),Math.min(x[1],r.o[i][1])]):r.o)}
// always on the safe side: first the least of what is near in time and direction, then softly from one to the next
const soft=(f,T,K,R,S)=>{const mn=[],o=[];for(let i=0;i<T;i++){const r=[];for(let k=0;k<K;k++){let m=1e9;for(let a=-R;a<=R;a++)for(let b=-1;b<=1;b++)m=Math.min(m,f[Math.min(T-1,Math.max(0,i+a))][(k+b+K)%K]);r.push(m)}mn.push(r)}
 for(let i=0;i<T;i++){const r=[];for(let k=0;k<K;k++){let s=0,w=0;for(let a=-R;a<=R;a++)for(let b=-1;b<=1;b++){const g=Math.exp(-a*a/(2*S*S))*(b?.5:1);s+=g*mn[Math.min(T-1,Math.max(0,i+a))][(k+b+K)%K];w+=g}r.push(s/w)}o.push(r)}return o};
const caps=soft(cap,T,K,4,2),WT=(W1-W0)/STEP+1,lift=[],share=[];
for(let p=0;p<5;p++){const L=[],H=[];for(let i=0;i<WT;i++){const n=W0+i*STEP,o=at.get(n);L.push(Array.from({length:K},(_,k)=>o?o[k*5+p][0]-P[p]:0));H.push(Array.from({length:K},(_,k)=>o?Math.min(1,o[k*5+p][1]):1))}lift.push(soft(L,WT,K,3,1.5));share.push(soft(H,WT,K,3,1.5))}
// in the streets: only how near
const C0=456,C1=4192,towns=readdirSync(dir).filter(f=>/^town-/.test(f)).flatMap(f=>JSON.parse(readFileSync(dir+'/'+f))),ct=new Map(),CT=(C1-C0)/STEP+1,town=[];
for(const r of towns){const n=Math.floor(r.n/STEP)*STEP,o=ct.get(n);ct.set(n,o?o.map((x,i)=>Math.min(x,r.o[i])):r.o)}
for(let p=0;p<3;p++){const H=[];for(let i=0;i<CT;i++){const o=ct.get(C0+i*STEP);H.push(Array.from({length:K},(_,k)=>o?Math.min(1,o[k*3+p]):1))}town.push(soft(H,CT,K,3,1.5))}
const n16=[],put=(x,s)=>n16.push(Math.round(Math.max(-32767,Math.min(32767,x*s))));
for(const q of A)for(const x of q.pivot)put(x,2500);for(const r of caps)for(const x of r)put(x,16000);
for(const F of[lift,share,town])for(const f of F)for(const r of f)for(const x of r)put(x,16000);
// how the film's lens leans and looks up; where nobody is seen, from one to the other
const lean=A.map(q=>q.camera?orbitLean([q.camera[1],q.camera[5],q.camera[9]]):null);l=-1;for(let n=0;n<5562;n++)if(lean[n]){if(l>=0&&n-l>1)for(let k=l+1;k<n;k++){const t=sstep(l,n,k);lean[k]={roll:lean[l].roll+(lean[n].roll-lean[l].roll)*t,rise:lean[l].rise+(lean[n].rise-lean[l].rise)*t}}l=n}
for(let n=l+1;n<5562;n++)lean[n]=lean[l];
// Where one scene hands over to the next, "up" can change from one picture to the next (out of the clouds and over the city at 3476: 0.4). The film's lens does not show it, the turned view jumps.
// So it goes over beforehand, while nothing is seen that it could be measured by: [picture, how many before it]
for(const[n,L]of[[2377,30],[2487,30],[3476,72]])for(const c of['roll','rise']){const d=lean[n][c]-(2*lean[n-1][c]-lean[n-2][c]);for(let k=n-L;k<n;k++)lean[k][c]+=d*sstep(n-L,n,k)}
for(const q of lean){put(q.roll,10000);put(q.rise,10000)}
const b=Buffer.from(new Int16Array(n16).buffer);
writeFileSync(out,`// For turning the view while the film plays (orbitLive, scene.js): where she is in every picture, and for ${K} directions how far down the lens may go;\n// in the wood also how much higher and nearer it has to be for five heights of the hand. Measured from the film itself and smoothed over time. Written by a tool: see README.md.\nconst ORBITDATA={K:${K},STEP:${STEP},T:${T},W0:${W0},WT:${WT},C0:${C0},CT:${CT},b:'${b.toString('base64')}'};\n`);
console.log(out,readFileSync(out).length,'bytes');
const q=(f)=>f.map((r,i)=>[i*STEP,Math.min(...r)]);const c=q(caps);console.log('lowest cap',c.filter((_,i)=>i%50===0).map(([n,x])=>n+':'+x.toFixed(2)).join(' '));console.log('share',share[2].map((r,i)=>[W0+i*4,Math.min(...r),r[16]]).filter((_,i)=>i%8===0).map(x=>x[0]+':'+x[1].toFixed(2)+'/'+x[2].toFixed(2)).join(' '));
