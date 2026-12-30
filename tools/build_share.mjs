// A web page to share: a computer draws the full flight live, a phone plays it as a video.
// Usage: node tools/build_share.mjs <new site folder> <sound of the whole film .mp3> [length of a video piece, 6]
// The folder needs v/hd-000.mp4 ... (pieces of the film, each with its own header), v/film-light.mp4 (one small file) and poster.jpg beside the page; they are not in this repository. The sound is made by tools/sound/with_song.py.
import {readFileSync,writeFileSync,readdirSync,copyFileSync,rmSync,mkdtempSync,mkdirSync,statSync} from 'node:fs';import {dirname,join,resolve} from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';import {tmpdir} from 'node:os';
const here=dirname(fileURLToPath(import.meta.url)),[,,to,mp3,piece='6']=process.argv;if(!to||!mp3)throw new Error('which folder, which sound?');
const out=resolve(to),web=mkdtempSync(join(tmpdir(),'share-'));mkdirSync(join(out,'data'),{recursive:true});console.log(execFileSync('node',[join(here,'build_web.mjs'),web]).toString().trim());
const h=readFileSync(join(web,'index.html'),'utf8'),part=(a,b)=>{const i=h.indexOf(a),j=h.indexOf(b,i);if(i<0||j<0)throw new Error('page.html has changed: '+a);return h.slice(i,j+b.length);};
// the player starts at once, draws the full flight and takes its sound from the file beside the page
const film=readFileSync(join(web,'film.js'),'utf8'),last=/if\(!HEADLESS\)window\.addEventListener\('hashchange'[^\n]*\nconst film=[\s\S]*?startPlayer\(\);/;if(!last.test(film))throw new Error('the end of 70_player.js has changed');
let code=film.replace(last,()=>"ASSET['flight.mp3']=window.FILM_SOUND;window.FILM=startPlayer(true);document.getElementById('cover').querySelectorAll('#draw-back')[1]?.remove();");
writeFileSync(join(out,'film.js'),code);for(const f of readdirSync(join(out,'data')))if(/^\d\d\.js$/.test(f))rmSync(join(out,'data',f));
const files=readdirSync(join(web,'data')).sort().map(f=>{copyFileSync(join(web,'data',f),join(out,'data',f));return['data/'+f,statSync(join(web,'data',f)).size];});copyFileSync(mp3,join(out,'sound.mp3'));files.push(['film.js',Buffer.byteLength(code)],['sound.mp3',statSync(mp3).size]);rmSync(web,{recursive:true});
const cut=JSON.parse(readFileSync(join(here,'..','src','flight.json'),'utf8')),len=cut.frames/cut.fps,pieces=readdirSync(join(out,'v')).filter(f=>/^hd-\d+\.mp4$/.test(f)).length;if(pieces!==Math.ceil(len/piece-1e-6))console.log('WARNING: '+pieces+' pieces of video for '+len+' s');
const page=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Magic Delivery</title>
<meta name="claude:search" content="A short animated film, three minutes long, with music. A computer draws it live in the browser with its graphics card; a phone plays it as a video. A girl and her black cat fly on a broom over farmland, sea, storm, clouds and a night city in one continuous shot. A dark cinema page with a scene strip and a full-screen button.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
</head>
<body style="background:#0c1a1c">
<template id="t-live">
${part('<style>','</style>')}
${part('<main id="film"','</main>')}
</template>
<template id="t-video">
${readFileSync(join(here,'share_video.html'),'utf8')}</template>
<script>
const ASSETS={};
{
const FILES=${JSON.stringify(files)},PIECES=${pieces},SECONDS=${+piece},LENGTH=${len};
${readFileSync(join(here,'share_page.js'),'utf8')}}
</script>
</body>
</html>
`;writeFileSync(join(out,'index.html'),page);console.log('share page '+(page.length/1024).toFixed(0)+' KiB; live: '+(files.reduce((s,f)=>s+f[1],0)/1048576).toFixed(1)+' MiB in '+files.length+' files');
