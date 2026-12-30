// Offline checks for the actual static files that the Sites helper packages.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
const root=dirname(fileURLToPath(import.meta.url));
const config=JSON.parse(readFileSync(join(root,'.openai/hosting.json'),'utf8'));
assert.equal(config.project_id,'appgprj_6b348f1f4c00819182d98ad7f8a74067');
assert.equal(config.static.directory,'dist');
const dir=join(root,'dist'), read=name=>readFileSync(join(dir,name),'utf8');
const files=readdirSync(dir,{recursive:true}).filter(name=>statSync(join(dir,name)).isFile());
assert(!files.some(n=>/\.(?:mov|mp4|m4v|webm|m3u8|m4s)$/i.test(n)));
const html=read('index.html');
assert(!/<(?:video|button)\b/i.test(html));
for(const m of html.matchAll(/\bsrc="([^"]+)"/g))assert(files.includes(m[1]),m[1]);
for(const name of ['start.jpg','light.png','worker.js','controls.js','flight.js','render.js','scene.js'])assert(files.includes(name),name);
const keys=new Set();
for(const name of files.filter(n=>n.endsWith('.js'))){
 const s=read(name);
 new Script(s,{filename:name});
 if(!name.startsWith('data/'))continue;
 assert(html.includes('src="'+name+'"'),name);
 const assets=JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1));
 for(const key of Object.keys(assets)){
  assert(!keys.has(key),key);
  assert(!/\.(?:webm|mp4|mov|m4v)$/i.test(key),key);
  keys.add(key);
 }
}
assert.deepEqual([...keys].filter(k=>/\.(?:mp3|wav|flac|ogg|m4a)$/i.test(k)),['flight.mp3']);
assert(read('scene.js').includes("getContext('webgl2'"));
assert(read('render.js').includes('drawFlight(n)'));
console.log('Static checks passed for '+files.length+' files and '+keys.size+' assets.');
