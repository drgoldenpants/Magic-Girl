// node tools/verify.mjs flight/flight.bin [up to MB] : is everything in the shared data file still what was put there?
import {readFileSync,openSync,readSync} from 'node:fs';import {createHash} from 'node:crypto';
const f=process.argv[2],top=+(process.argv[3]||1e9)*1e6,H=JSON.parse(readFileSync(f+'.json','utf8')).in,fd=openSync(f,'r');let bad=0,n=0;const L=[];
for(const[h,o]of Object.entries(H).sort((a,b)=>a[1]-b[1])){if(o>top)break;const len=+h.slice(20),b=Buffer.alloc(len);for(let k=0;k<len;){const r=readSync(fd,b,k,Math.min(len-k,1<<30),o+k);if(!r)break;k+=r;}n++;if(createHash('sha1').update(b).digest('base64').slice(0,20)!==h.slice(0,20)){bad++;if(L.length<12)L.push([o,len]);}}
console.log(n+' things, '+bad+' wrong',JSON.stringify(L));
