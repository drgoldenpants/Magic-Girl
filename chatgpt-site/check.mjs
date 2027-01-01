// Offline checks for the actual static files that the Sites helper packages.
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
const root=dirname(fileURLToPath(import.meta.url));
const config=JSON.parse(readFileSync(join(root,'.openai/hosting.json'),'utf8'));
// the official site, or a devel package (package.mjs): never one with the settings of the other
const sites=JSON.parse(readFileSync(join(root,'sites.json'),'utf8')),page=readFileSync(join(root,'dist/index.html'),'utf8'),devel=page.includes('<title>DEVEL');
assert.equal(sites.official.project_id,'appgprj_6b348f1f4c00819182d98ad7f8a74067');
assert.notEqual(sites.devel.project_id,sites.official.project_id);
assert.equal(config.project_id??null,sites[devel?'devel':'official'].project_id);
if(devel)assert(readFileSync(join(root,'dist/report.js'),'utf8').includes("const REPORTS='';"));
assert.equal(config.static.directory,'dist');
const dir=join(root,'dist'), read=name=>readFileSync(join(dir,name),'utf8');
const files=readdirSync(dir,{recursive:true}).filter(name=>statSync(join(dir,name)).isFile());
assert.deepEqual(files.filter(n=>/\.(?:mov|mp4|m4v|webm|m3u8|m4s)$/i.test(n)),['flight.mp4','opening.mp4']);
assert(statSync(join(dir,'flight.mp4')).size>1000000);
// the two loops of the start screen and the pause (tools/music/music.py); no other loose sound files
assert.deepEqual(files.filter(n=>/\.(?:mp3|wav|flac|ogg|m4a|aac)$/i.test(n)).sort(),['music/farm.mp3','music/pause.mp3']);
const coverage=gunzipSync(readFileSync(join(dir,'rider.bin')));
assert.equal(coverage.length,240*288*540/8);
assert(!coverage.subarray(0,19440).equals(coverage.subarray(30*19440,31*19440)));
const html=read('index.html');
assert(!/<(?:video|button)\b/i.test(html.split('</main>')[0]));
assert.match(html,/<video id="movie" hidden controls playsinline preload="none"/);
assert(read('start.js').includes("xhr.open('GET','flight.mp4')"));
assert(!read('flight.js').includes('.mp4'));
for(const m of html.matchAll(/\bsrc="([^"]+)"/g))assert(files.includes(m[1]),m[1]);
for(const name of ['start.jpg','rider.bin','worker.js','controls.js','flight.js','render.js','orbit.js','scene.js'])assert(files.includes(name),name);
assert.match(html, /id="load" role="progressbar"/);
assert(html.indexOf('src="controls.js"') < html.indexOf('src="data/00.js"'));
const keys=new Set();
for(const name of files.filter(n=>n.endsWith('.js'))){
 const s=read(name);
 new Script(s,{filename:name});
 if(!name.startsWith('data/'))continue;
 assert.equal(html.split('defer src="'+name+'"').length,2,name+' should load once');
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
// the speed reports: off, or sent to one address over https
assert.match(read('report.js'),/const REPORTS='(?:https:\/\/[a-z0-9.-]+\.chatgpt\.site)?';/);
console.log('Static checks passed for '+files.length+' files and '+keys.size+' assets.');
