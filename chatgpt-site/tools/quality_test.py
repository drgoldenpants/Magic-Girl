# Draws places of the film with the graphics card of this machine in several sizes and measures how long the card needs for a picture.
import sys, json, base64, http.server, threading, functools, os, re, time, subprocess
from playwright.sync_api import sync_playwright
dist, out = sys.argv[1], sys.argv[2]
sizes = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '720,1080,1440,2160').split(',')]
PLACES = [(60, 'Farm'), (560, 'Steam train'), (1000, 'Lantern wood'), (1330, 'Wildflowers'), (1700, 'The cliffs'), (2080, 'Open sea'), (2500, 'Thunderstorm'),
          (2900, 'Cloud towers'), (3700, 'Moonlit harbor'), (4000, 'City'), (4500, 'The night race'), (4800, 'Fireworks'), (5150, 'Home again')]
if len(sys.argv) > 4: PLACES = [p for p in PLACES if str(p[0]) in sys.argv[4].split(',')]
os.makedirs(out, exist_ok=True)
data = sorted(f for f in os.listdir(os.path.join(dist, 'data')) if re.match(r'\d\d\.js$', f))
PAGE = '<!doctype html><script>const ASSETS={};</script>' + ''.join(f'<script src="data/{f}"></script>' for f in data) + '<script src="scene.js"></script>'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path == '/':
            b = PAGE.encode(); self.send_response(200); self.send_header('content-type', 'text/html'); self.send_header('content-length', str(len(b))); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=dist)); threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/'
WAYS = [['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface'], ['--use-gl=angle', '--use-angle=gl-egl'], ['--use-gl=angle', '--use-angle=gl'], []]
CARD = "()=>{const g=new OffscreenCanvas(8,8).getContext('webgl2');if(!g)return 'none';const x=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER))}"
SETUP = """async()=>{delete ASSETS['flight.mp3'];await loadAssets();window.cv=new OffscreenCanvas(1280,720);boot(cv,{q:.8,fg:1,sm:1024,keep:true});CITY.probeWidth=768;
 const Q=gl.getExtension('EXT_disjoint_timer_query_webgl2');const nap=ms=>new Promise(r=>setTimeout(r,ms));
 const done=async()=>{const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();while(gl.clientWaitSync(f,0,0)===gl.TIMEOUT_EXPIRED)await nap(1);gl.deleteSync(f)};
 window.measure=async(n,h,count)=>{resizeAll(Math.round(h*16/9),h,1);for(let k=-3;k<0;k++){drawFlight(n+k);await done()}
  const R=[];for(let k=0;k<count;k++){let q=null;if(Q){q=gl.createQuery();gl.beginQuery(Q.TIME_ELAPSED_EXT,q)}const t=performance.now();drawFlight(n+k);const cpu=performance.now()-t;if(q)gl.endQuery(Q.TIME_ELAPSED_EXT);await done();const all=performance.now()-t;
   let card=null;if(q){for(let i=0;i<200&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE);i++)await nap(2);if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)&&!gl.getParameter(Q.GPU_DISJOINT_EXT))card=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q)}
   R.push([cpu,all,card])}
  const m=a=>a.sort((x,y)=>x-y)[a.length>>1],c=R.map(r=>r[2]).filter(x=>x>0);return{cpu:m(R.map(r=>r[0])),all:m(R.map(r=>r[1])),card:c.length?m(c):null,error:gl.getError()}};
 window.photo=async n=>{drawFlight(n);const b=new Uint8Array(await(await cv.convertToBlob({type:'image/jpeg',quality:.93})).arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};}"""
with sync_playwright() as p:
    b = page = None
    for way in WAYS:
        try:
            b = p.chromium.launch(channel=os.environ.get('CHANNEL', 'chromium') or None, args=['--ignore-gpu-blocklist', '--no-sandbox', *way]); page = b.new_page(); page.goto('about:blank'); card = page.evaluate(CARD)
        except Exception as e: card = 'failed: ' + str(e).split('\n')[0][:120]
        print('Tried', ' '.join(way) or 'the default', '->', card, flush=True)
        if 'swiftshader' not in card.lower() and 'llvmpipe' not in card.lower() and not card.startswith(('failed', 'none')): break
        if b: b.close(); b = None
    if not b:
        if not os.environ.get('SOFTWARE'): sys.exit('\nThe browser could not use the graphics card of this machine, so there is nothing to measure. Copy the lines above into the chat.')
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); page = b.new_page(); card = 'software'
    page.set_default_timeout(0); page.on('pageerror', lambda e: print('PAGE ERROR', e, flush=True)); page.goto(url); t = time.time(); page.evaluate(SETUP); print(f'Film loaded in {time.time()-t:.0f} s. Drawing; the first picture of every scene takes a while.\n', flush=True)
    R = {'card': card, 'places': []}
    print('Scene'.ljust(16) + ''.join(f'{h}p'.rjust(12) for h in sizes) + '     (thousandths of a second for a picture; 33 is the limit for 30 pictures a second)', flush=True)
    for n, name in PLACES:
        row = {'n': n, 'name': name, 'sizes': {}}; line = name.ljust(16)
        for h in sizes:
            try: r = page.evaluate('([n,h])=>measure(n,h,7)', [n, h])
            except Exception as e: r = {'fault': str(e)[:200]}
            row['sizes'][h] = r; g = r.get('card') or (r['all'] if 'all' in r else None); line += (f'{g:.0f}' if g else 'failed').rjust(12)
        try:
            for h in {sizes[0], sizes[-1]}:
                page.evaluate('([n,h])=>measure(n,h,1)', [n, h]); open(f'{out}/{n}-{h}p.jpg', 'wb').write(base64.b64decode(page.evaluate('n=>photo(n)', n)))
        except Exception as e: print('No picture:', str(e)[:120])
        R['places'].append(row); print(line, flush=True); json.dump(R, open(out + '/result.json', 'w'))
    print('\nGraphics card:', card, '\nMeasured', 'by the card itself' if any((s.get('card') for q in R['places'] for s in q['sizes'].values())) else 'from the start of a picture to its end (the program\'s own time is in it)')
    for h in sizes:
        g = [s.get('card') or s.get('all') for q in R['places'] for k, s in q['sizes'].items() if k == h]; ok = sum(1 for x in g if x and x < 30); print(f'{h}p: smooth in {ok} of {len(g)} scenes')
    b.close()
