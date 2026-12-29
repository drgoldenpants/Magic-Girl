// Puts src/*.js and the baked files in assets/ into one self-contained page: node tools/build.mjs
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),js=readdirSync(join(root,'src')).filter(f=>f.endsWith('.js')).sort().map(f=>readFileSync(join(root,'src',f),'utf8')).join('\n');
const ad=join(root,'assets'),af=existsSync(ad)?readdirSync(ad).filter(f=>f==='flight.mp3'||/\.(webp|png|jpe?g|gz|bin)$/.test(f)).sort():[];
// bytes as text: 91 printable characters (all but " \\ <), 13 bits in two of them; unpackText in 05_assets.js reads it
const CH=Array.from({length:94},(_,i)=>String.fromCharCode(33+i)).filter(c=>!'"\\<'.includes(c)).join('');
function packText(b){const out=Buffer.alloc(Math.ceil(b.length*8/13)*2);let v=0,m=0,o=0;const put=x=>{out[o++]=CH.charCodeAt(x%91);out[o++]=CH.charCodeAt(x/91|0);};for(const x of b){v|=x<<m;m+=8;if(m>=13){put(v&8191);v>>=13;m-=13;}}if(m)put(v);return b.length+':'+out.toString('latin1',0,o);}
const assets='const ASSETS={'+af.map(f=>JSON.stringify(f)+':"'+packText(readFileSync(join(ad,f)))+'"').join(',\n')+'};';
// shader programs named in the sources ('name',FS_X or 'name',FS_X,VS_Y): the player lets the graphics driver translate them side by side before the scenes ask for them.
// One that is missing here is simply translated later, when its scene is made.
const known=n=>new RegExp('(?:const|let|,)\\s*'+n+'\\s*=').test(js),progs=[...js.matchAll(/'\w+'\s*,\s*(FS_\w+)\s*(?:,\s*((?:VS|G)_\w+)\s*)?[)\]]/g)].map(m=>[m[1],m[2]]).filter(([a,b])=>known(a)&&(!b||known(b)));
// The rider reads the light from a precomputed buffer. Cache the same transformed
// vertex text that initRider and the cat actually pass to the graphics driver.
for(const [,fs,vs] of js.matchAll(/'\w+'\s*,\s*(FS_\w+)\s*,\s*(RAIR\.vs\(VS_\w+\)|LEGDEEP\.vs\(RAIR\.vs\(VS_\w+\)\))/g)){
  progs.push([fs,vs]);
}
// some shader texts live inside a scene and cannot be reached from here: those are left out when the page asks
const list='function programList(){const L=[];for(const f of[/*programs*/'+[...new Set(progs.map(([a,b])=>'['+a+(b?','+b:'')+']'))].map(x=>'()=>'+x).join(',')+'/*end*/])try{L.push(f());}catch(e){}return L;}';
const cut=JSON.parse(readFileSync(join(root,'src','flight.json'),'utf8'));
if(cut.chapters[0]?.from!==0||!cut.chapters.every(({from,still},i)=>Number.isInteger(from)&&Number.isInteger(still)&&from<=still&&still<(cut.chapters[i+1]?.from??cut.frames)))throw new Error('Invalid chapter range');
const timeline='const FLIGHT_CUT='+JSON.stringify(cut)+';\n';
const html=readFileSync(join(root,'src','page.html'),'utf8').replace('/*__ASSETS__*/',()=>assets).replace('/*__APP__*/',()=>timeline+js+'\n'+list);writeFileSync(process.argv[2]||join(root,'index.html'),html);
const size=Buffer.byteLength(html);console.log('index.html',(size/1048576).toFixed(2)+' MiB, assets',(assets.length/1048576).toFixed(2)+' MiB,',progs.length+' programs ahead'+(size>30*1048576?'  WARNING: 32 MiB is the limit':''));
