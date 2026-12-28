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
import {launchOptions, probeWidth} from './chromium.mjs';
const browser = await chromium.launch(launchOptions);
try {
  const page = await browser.newPage();
  page.on('pageerror', err => console.error(err));
  page.on('console', msg => {
    if (msg.type() !== 'debug') console.error(msg.text().slice(0, 900));
  });
  await page.goto(pathToFileURL(resolve(process.env.PAGE || 'index.html')).href + '?headless=1');
  const info = await page.evaluate(async ({w,h,scenery,probeWidth}) => {
    await loadAssets();
    const canvas = document.getElementById('c');
    canvas.width = w;
    canvas.height = h;
    boot(canvas, {q:1, fg:1, ss:1, fine:0, sm:2048});
    if (scenery) drawRider = () => {};
    CITY.probeWidth = probeWidth;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    console.log('Driver', gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
    // A separate coverage image lets the colour test measure the rider and
    // landscape independently. Read the resolved alpha, never a colour key.
    window.coverage = () => {
      const layer = POST.fg;
      const previous = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
      const pixels = new Float32Array(layer.w * layer.h * 4);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, layer.fb);
      const buffer = gl.getParameter(gl.READ_BUFFER);
      gl.readBuffer(gl.COLOR_ATTACHMENT0);
      gl.readPixels(0, 0, layer.w, layer.h, gl.RGBA, gl.FLOAT, pixels);
      gl.readBuffer(buffer);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, previous);
      const error = gl.getError();
      if (error) throw new Error('Foreground read error ' + error);
      const mask = document.createElement('canvas');
      mask.width = layer.w;
      mask.height = layer.h;
      const ctx = mask.getContext('2d');
      const p = ctx.createImageData(mask.width, mask.height);
      for (let y = 0; y < mask.height; y++) for (let x = 0; x < mask.width; x++) {
        const i = (y*mask.width+x)*4;
        const j = ((mask.height-1-y)*mask.width+x)*4;
        p.data[i] = p.data[i+1] = p.data[i+2] = 255*pixels[j+3];
        p.data[i+3] = 255;
      }
      ctx.putImageData(p,0,0);
      return mask.toDataURL('image/png').split(',')[1];
    };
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
  }, {w,h,scenery:process.env.SCENERY === '1',probeWidth});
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
    if (process.env.COVERAGE === '1') {
      const mask = await page.evaluate(() => coverage());
      writeFileSync(join(dir, String(n).padStart(5,'0')+'.png'), Buffer.from(mask,'base64'));
    }
    console.log('Frame', n, ms+'ms', bytes.length+' bytes');
    previous = n;
  }
} finally {
  await browser.close();
}
