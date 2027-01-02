// node sizes.mjs <out.json> <check at 1080> <check at 720> [<1080> <720> ...] : how each number of each painter goes with the height of the picture
// the class of a number: 0 stays, 1 grows with the height, -1 shrinks with it, 2 and -2 with its square; anything else is printed
import {readFileSync,writeFileSync,existsSync} from 'node:fs';const[out,...F]=process.argv.slice(2),J=f=>JSON.parse(readFileSync(f));
const size=(k,h)=>k.replace(/(\d+)x(\d+)/g,(_,a,b)=>Math.round(a/h*1e3)+':'+Math.round(b/h*1e3)),cls={},odd={};let pairs=0,lone=0;const lonely={};
for(let i=0;i<F.length;i+=2){const A=J(F[i]),B=J(F[i+1]),by=new Map(B.map(x=>[x[0]+size(x[1],720),x])),raw=new Map(B.map(x=>[x[0]+x[1],x]));for(const[n,k,nm,v,U]of A){const q=by.get(n+size(k,1080))||raw.get(n+k);if(!q){lone++;lonely[nm]=(lonely[nm]||0)+1;continue;}pairs++;
  for(const[u,o,c]of U)for(let j=o;j<o+c;j++){const a=v[j],b=q[3][j];let t=0;if(Math.abs(a-b)>1e-5*Math.abs(a)+1e-7){const r=Math.log(a/b)/Math.log(1.5);t=Number.isFinite(r)&&Math.abs(r-Math.round(r))<.02&&Math.abs(r)<2.1?Math.round(r):9;}
   const e=nm+'.'+u+'.'+(c>16?(j-o)%4:j-o),s=cls[e]||={};s[t]=(s[t]||0)+1;if(t===9){const x=odd[nm+'.'+u]||={n:0,a,b};x.n++;}}}}
const res={};for(const[e,s]of Object.entries(cls)){const t=Object.keys(s).filter(x=>x!=='0'&&x!=='9');if(t.length>1)console.log('two ways',e,JSON.stringify(s));else if(t.length){if(s[9])console.log('partly odd',e,JSON.stringify(s));res[e]=+t[0];}}
if(out!=='-')writeFileSync(out,JSON.stringify(res));const g={};for(const[e,t]of Object.entries(res)){const k=e.split('.').slice(0,2).join('.');(g[t]||=new Set).add(k);}
console.log('pairs',pairs,'alone',lone,JSON.stringify(lonely).slice(0,500));for(const t in g)console.log('class',t,[...g[t]].join(' '));console.log('odd',JSON.stringify(odd).slice(0,3500));
