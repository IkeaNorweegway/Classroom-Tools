// Tiny headless-Chrome driver for the Say It, Trace It tests (same approach as kids-games/tests).
// Serves public/materials/ on a free port and gives { ev, send, shot, size, go, close, errs }.
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const root = path.join(__dirname, '..', '..', 'public', 'materials');
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };

// Stops Chrome and every helper process, then removes its profile. It checks again after a moment, because
// a helper that is still shutting down can write part of the folder back.
function tidy(chrome, dir) {
  try { process.kill(-chrome.pid, 'SIGKILL'); } catch (e) { /* gone */ }
  for (let i = 0; i < 20; i++) {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* still being written */ }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    if (!fs.existsSync(dir)) return;
  }
}
// Chrome's own temp files go in the profile too, so they are removed with it. Chrome cannot start when its
// socket path passes 107 characters, so a profile with a long path keeps the normal temp folder.
const chromeEnv = dir => (dir.length <= 60 ? { ...process.env, TMPDIR: dir } : process.env);
// Tidy up when the test ends, crashes or is stopped (Ctrl-C, timeout).
const opened = [];
function tidyOnExit(chrome, dir) {
  opened.push([chrome, dir]);
  if (opened.length > 1) return;
  process.on('exit', () => { for (const [c, d] of opened) if (fs.existsSync(d)) tidy(c, d); });
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(1));
}

async function open(opts) {
  opts = opts || {};
  const server = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0].split('#')[0]));
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); } });
  });
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const dbg = 9400 + Math.floor(Math.random() * 400);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'stchrome-'));
  const chrome = spawn('google-chrome', ['--headless=new', '--remote-debugging-port=' + dbg, '--no-sandbox', '--disable-gpu', '--user-data-dir=' + prof, '--window-size=1024,768', 'about:blank'], { stdio: 'ignore', detached: true, env: chromeEnv(prof) });
  tidyOnExit(chrome, prof);
  const kill = () => tidy(chrome, prof);
  let targets = [];
  for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); if (targets.some(t => t.type === 'page')) break; } catch (e) { /* wait */ } await sleep(200); }
  const page = targets.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pend = {}; const errs = [];
  ws.addEventListener('message', m => {
    const d = JSON.parse(m.data);
    if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; }
    if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push(d.params.args.map(a => a.value || a.description).join(' '));
  });
  const send = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result.exceptionDetails) throw new Error(expr.slice(0, 80) + ' → ' + JSON.stringify(r.result.exceptionDetails.exception ? r.result.exceptionDetails.exception.description : r.result.exceptionDetails.text));
    return r.result.result.value;
  };
  const shot = async (dir, name) => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(dir, name + '.png'), Buffer.from(r.result.data, 'base64')); };
  const size = (width, height, scale) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale || 1, mobile: false });
  await send('Runtime.enable'); await send('Page.enable');
  await size(opts.width || 1024, opts.height || 768);
  const go = async (rel, wait) => { await send('Page.navigate', { url: `http://127.0.0.1:${port}/${rel}` }); await sleep(wait || 900); };
  // a pen stroke through points given in page pixels
  const pen = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'pen' });
  async function stroke(pts) {
    const dense = [];
    for (let i = 1; i < pts.length; i++) for (let t = 0; t < 1; t += 0.25) dense.push({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t });
    dense.push(pts[pts.length - 1]);
    await pen('mousePressed', dense[0].x, dense[0].y);
    for (const p of dense) await pen('mouseMoved', p.x, p.y);
    await pen('mouseReleased', dense[dense.length - 1].x, dense[dense.length - 1].y);
  }
  const close = () => { try { ws.close(); } catch (e) { /* fine */ } kill(); server.close(); };
  return { ev, send, shot, size, go, stroke, close, errs, sleep };
}
module.exports = { open, sleep };
