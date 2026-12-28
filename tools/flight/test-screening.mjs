// Smoke-test the real H.264 player with a codec-enabled Chrome installation.
// node tools/flight/test-screening.mjs index.html screenshots
import {strict as assert} from 'node:assert';
import {readFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {chromium} from 'playwright';

const cut=JSON.parse(readFileSync(new URL('../../src/flight.json',import.meta.url)));
const url=pathToFileURL(resolve(process.argv[2]||'index.html')).href;
const folder=resolve(process.argv[3]||'screenshots');
mkdirSync(folder,{recursive:true});
const screenshot=(page,name)=>page.screenshot({path:join(folder,name+'.jpg'),quality:93});
const errors=[];
const browser=await chromium.launch({channel:'chrome',headless:true});
const open=async(width,height,href)=>{
  const p=await browser.newPage({viewport:{width,height}});
  p.setDefaultTimeout(20000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push('Nonlocal request '+r.url());});
  await p.goto(href,{waitUntil:'domcontentloaded'});
  return p;
};

try {
  const p=await open(1366,850,url);
  await p.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
  const actual=await p.locator('video').evaluate(v=>[v.videoWidth,v.videoHeight,v.duration]);
  assert.deepEqual(actual.slice(0,2),[1920,1080]);
  assert(Math.abs(actual[2]-cut.frames/cut.fps)<.025);
  assert.equal(await p.getByRole('navigation').getByRole('button').count(),cut.chapters.length);
  await p.waitForLoadState('load');
  await screenshot(p,'screen');
  await p.getByRole('button',{name:'Play film',exact:true}).click();
  await p.waitForFunction(()=>document.querySelector('video').currentTime>.2 && document.querySelector('#cover').hidden);
  for(const chapter of cut.chapters.slice(1)){
    await p.getByRole('button',{name:chapter.name+' at'}).click();
    await p.waitForFunction(({name,from,fps})=>{
      const v=document.querySelector('video');
      return !v.seeking && !v.paused && v.readyState>=2 &&
        v.currentTime>=from/fps-.01 && v.currentTime<from/fps+4 &&
        document.querySelector('[aria-current=true]')?.getAttribute('aria-label').startsWith(name+' at');
    },{...chapter,fps:cut.fps});
  }
  await p.locator('video').evaluate(v=>{v.currentTime=v.duration-.3});
  await p.getByRole('button',{name:'Play again',exact:true}).waitFor();
  await p.getByRole('button',{name:'Play again',exact:true}).click();
  await p.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>0&&v.currentTime<2;});
  await p.close();
  for(const [name,width,height] of [['phone',390,844],['landscape',844,390],['small',320,568],['large',3840,2160]]){
    const m=await open(width,height,url);
    await m.getByRole('button',{name:'Play film',exact:true}).waitFor();
    await m.waitForLoadState('load');
    await screenshot(m,name);
    for(const selector of ['#stage','#start','#legend']){
      const r=await m.locator(selector).boundingBox();
      assert(r && r.x>=-1 && r.y>=-1 && r.x+r.width<=width+1 && r.y+r.height<=height+1,
             name+' clips '+selector+' '+JSON.stringify(r));
    }
    await m.close();
  }
  if(!process.argv.includes('--static')){
    const render=await open(640,360,url+'?headless=1');
    assert.deepEqual(await render.evaluate(()=>[TEMPO.length(),FPS,film,document.querySelectorAll('video').length]),
                   [cut.frames,cut.fps,null,0]);
    await render.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Movie, all chapter jumps, replay, five viewports and frame renderer entry point passed.');
} catch(e){
  console.error('Page errors:',errors);
  for(const p of browser.contexts().flatMap(c=>c.pages())){
    await screenshot(p,'error').catch(()=>{});
    console.error(await p.locator('video').evaluateAll(v=>v.map(s=>[s.currentTime,s.readyState,s.error?.message])));
  }
  throw e;
} finally {
  await browser.close();
}
