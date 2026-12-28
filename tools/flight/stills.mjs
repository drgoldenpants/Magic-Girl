// Render the same film frame numbers used by the MP4, including its edits and extra race lap.
// node tools/flight/stills.mjs out 1280 20 444 1148 3050 5400
import {chromium} from 'playwright';
import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve, join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {strict as assert} from 'node:assert';

const [dir, width, ...samples] = process.argv.slice(2);
const w = Number(width), h = w * 9 / 16;
assert(dir && Number.isInteger(h) && w >= 320 && samples.length);
mkdirSync(dir, {recursive: true});
const mesa = process.env.DRIVER === 'mesa';
const browser = await chromium.launch({
  headless: !mesa,
  args: [
    ...(mesa ? ['--use-gl=angle','--use-angle=gl', '--ozone-platform=x11']
             : ['--use-angle=swiftshader','--enable-unsafe-swiftshader']),
    '--ignore-gpu-blocklist','--disable-dev-shm-usage'
  ]
});
try {
  const page = await browser.newPage();
  page.on('pageerror', err => console.error(err));
  page.on('console', msg => {
    if (msg.type() !== 'debug') console.error(msg.text().slice(0, 900));
  });
  await page.goto(pathToFileURL(resolve(process.env.PAGE || 'index.html')).href + '?headless=1');
  const info = await page.evaluate(async ({w,h,scenery, quick}) => {
    await loadAssets();
    const canvas = document.getElementById('c');
    canvas.width = w;
    canvas.height = h;
    boot(canvas, {q:1, fg:1, ss:1, fine:0, sm:2048});
    if (scenery) drawRider = () => {};
    if (quick) CITY.part.houses.en = 1;
    console.log('Driver', gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL));
    window.still = n => {
      const start = performance.now();
      drawFlight(n);
      const data = canvas.toDataURL('image/jpeg', .96);
      if (gl.isContextLost()) throw new Error('WebGL context lost at ' + n);
      const err = gl.getError();
      if (err) throw new Error('WebGL error ' + err + ' at ' + n);
      return {jpg:data.split(',')[1], ms:Math.round(performance.now() - start)};
    };
    const chapters = [];
    for (let i=0; i<TEMPO.length(); i++) {
      const n = TEMPO.at(i), id = n>=7000 ? 'lap' : LEGS[journeyAt(n).i].id;
      if (chapters.at(-1)?.id !== id) chapters.push({frame:i, id});
    }
    return {length:TEMPO.length(), fps:FPS, chapters};
  }, {w,h,scenery:process.env.SCENERY === '1',quick:process.env.SKIP_PROBE === '1'});
  console.log(JSON.stringify(info));
  assert.equal(info.length, 5562);
  assert.equal(info.fps, 30);
  let previous = -1;
  for (const n of samples.map(Number)) {
    assert(Number.isInteger(n) && n >= 0 && n < info.length);
    if (previous < 0 || Math.abs(n-previous)>1) console.log('Warmup', n, await page.evaluate(n => still(n).ms, n), 'ms');
    const {jpg,ms} = await page.evaluate(n => still(n), n);
    const bytes = Buffer.from(jpg, 'base64');
    assert(bytes.length > 1000);
    writeFileSync(join(dir, String(n).padStart(5,'0')+'.jpg'), bytes);
    console.log('Frame', n, ms+'ms', bytes.length+' bytes');
    previous = n;
  }
} finally {
  await browser.close();
}
