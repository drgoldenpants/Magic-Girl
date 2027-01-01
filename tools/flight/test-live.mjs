// Exercise the original WebGL path with the real scenes and the full effects mix.
// DRIVER=mesa xvfb-run -a node tools/flight/test-live.mjs index.html review
import {chromium} from 'playwright';
import {launchOptions} from './chromium.mjs';
import {strict as assert} from 'node:assert';
import {join,resolve} from 'node:path';
import {mkdirSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const [file='index.html',review='review']=process.argv.slice(2);
const cut=JSON.parse(readFileSync(new URL('../../src/flight.json',import.meta.url)));
const href=file.startsWith('http://127.0.0.1:')?new URL(file).href:pathToFileURL(resolve(file)).href;
const browser=await chromium.launch(launchOptions);
const page=await browser.newPage({viewport:{width:800,height:600}});
const errors=[];
mkdirSync(review,{recursive:true});
const snapshot=name=>page.screenshot({path:join(review,name+'.jpg'),quality:94,timeout:120000});
page.on('pageerror',e=>errors.push(e.message));
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,500));});
page.setDefaultTimeout(180000);
try{
  await page.goto(href+'#live',{waitUntil:'domcontentloaded'});
  // On the static site, the application arrives after the small HTML loader.
  const status=await page.waitForFunction(()=>typeof film!=='undefined' &&
    (film?.st?.phase==='ready'||film?.st?.phase==='fail'||document.querySelector('#start')?.textContent.includes('Load again')),
                                          null,{timeout:3300000,polling:2000});
  await status.dispose();
  // The optimized site keeps only the shader pairs in web_programs.json.
  const prepared=await page.evaluate(()=>{
    const pairs=programList();
    return [[FS_GBODY,LEGDEEP.vs(RAIR.vs(VS_RMESH))],[FS_GFACE,RAIR.vs(VS_GFACE)],
      [FS_GDRESS,RAIR.vs(VS_RMESH)],[FS_RBOW,RAIR.vs(VS_RBOW)],[FS_RCAT,RAIR.vs(VS_RCAT)],
      [FS_PIGMENTS],[FS_GOUACHE_BASE]].every(([f,v])=>pairs.some(([a,b])=>f===a && v===b));
  });
  assert(prepared,'Missing rider or paint programs from the WebGL startup list');
  const ready=await page.evaluate(()=>({
    phase:film.st.phase, message:document.querySelector('#status').textContent,
    failed:Object.keys(film.dead), chapters:[...document.querySelector('#scene').options].map(o=>o.text),
    end:Number(document.querySelector('#seek').max)+1,
    pictures:document.querySelectorAll('#segs > div').length
  }));
  console.log('Live scene preparation',ready);
  assert.equal(ready.phase,'ready');assert.deepEqual(ready.failed,[]);
  assert.deepEqual(ready.chapters,cut.chapters.map(c=>c.name));
  assert.equal(ready.pictures,cut.chapters.length);assert.equal(ready.end,cut.frames);
  await snapshot('ready');
  await page.locator('#start').click();
  await page.waitForFunction(()=>film.st.playing && !film.st.hold && film.st.n>2);
  await page.keyboard.press('k');
  await page.waitForFunction(()=>!film.st.playing && !film.flight.length);
  const audio=await page.evaluate(()=>({duration:film.sound.buf?.duration,
    channels:film.sound.buf?.numberOfChannels,silent:film.sound.silent}));
  console.log('Decoded effects',audio);
  assert(!audio.silent && audio.channels===2 && Math.abs(audio.duration-cut.frames/cut.fps)<.1);
  await page.locator('#size').selectOption('360');
  for(const [i,c] of cut.chapters.entries()){
    await page.locator('#scene').selectOption({label:c.name});
    await page.waitForFunction(n=>film.st.n===n && film.st.shown?.n===n && !film.flight.length,c.from);
    assert.deepEqual(await page.evaluate(()=>[...Object.keys(film.dead)]),[]);
    console.log('Drew chapter',i+1,c.name,c.from);
  }
  await page.keyboard.press('End');
  await page.waitForFunction(n=>film.st.shown?.n===n && !film.flight.length,cut.frames-1);
  await page.keyboard.press('Home');
  await page.waitForFunction(()=>film.st.shown?.n===0 && !film.flight.length);
  await snapshot('return');
  assert.deepEqual(errors,[]);
  console.log('Real WebGL scenes, full effects, chapter selection and clock passed.');
}catch(e){
  console.error('Page errors',errors);
  await snapshot('error').catch(()=>{});
  throw e;
}finally{await browser.close();}
