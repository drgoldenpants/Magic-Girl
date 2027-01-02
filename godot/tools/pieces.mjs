// node tools/pieces.mjs <flight folder> : which pieces there are (flight/pieces.json), for flight.gd
import {readdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';import {join} from 'node:path';
const d=process.argv[2],D={pieces:[]};for(const n of readdirSync(d).sort()){const f=join(d,n,'piece.json');if(!existsSync(f))continue;const p=JSON.parse(readFileSync(f,'utf8'));
 if(n==='title')D.title={dir:'title',lead:'lead',pictures:p.film[1]-p.film[0]};else if(/^\d+$/.test(n)){D.pieces.push({dir:n,first:p.film[0],last:p.film[1],turned:!!p.turned});if(p.inside)D.inside={dir:n,first:p.inside[0],last:p.inside[1]};}}
if(!existsSync(join(d,'lead','piece.json')))delete D.title;
D.pieces.forEach((p,i)=>{const q=D.pieces[i+1];if(q&&q.first!==p.last)console.log('hole or overlap between',p.dir,p.last,'and',q.dir,q.first);});writeFileSync(join(d,'pieces.json'),JSON.stringify(D));console.log(D.pieces.length+' pieces, '+D.pieces[0]?.first+' to '+D.pieces.at(-1)?.last+(D.title?', title':'')+(D.inside?', offices':''));
