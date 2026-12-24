// Minimal Chrome DevTools driver for the Valley Ranger tests (no packages; Node 22+ WebSocket).
//   const { open } = require('./cdp.cjs');
//   const p = await open(url, { w: 1366, h: 768 }); await p.eval('1+1'); await p.shot('a.png'); await p.close();
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const CHROME = ['google-chrome', 'chromium', 'chromium-browser'].find(c => {
  try { require('child_process').execSync('command -v ' + c, { stdio: 'ignore' }); return true; } catch (e) { return false; }
});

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

async function open(url, o = {}) {
  const w = o.w || 1366, h = o.h || 768;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vr-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--mute-audio',
    '--remote-debugging-port=0', '--user-data-dir=' + dir, '--window-size=' + w + ',' + h, 'about:blank'], { stdio: 'ignore', detached: true, env: chromeEnv(dir) });
  tidyOnExit(proc, dir);
  let list;
  for (let i = 0; i < 300; i++) {   // up to 30 s: Chrome starts slowly on a busy computer
    await sleep(100);
    // Chrome picks a free port and writes it here, so tests running side by side never share a browser
    try { const port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; list = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); if (list.some(t => t.type === 'page')) break; } catch (e) {}
  }
  const target = list && list.find(t => t.type === 'page');
  if (!target) throw new Error('Chrome did not start within 30 s');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0; const wait = new Map(); const logs = [];
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) logs.push(m.params.type + ' ' + m.params.args.map(a => a.value ?? a.description).join(' '));
  });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  if (o.touch) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  if (o.init) await send('Page.addScriptToEvaluateOnNewDocument', { source: o.init });
  await send('Page.navigate', { url });
  // Wait until the page has really loaded (up to 20 s): on a busy computer that can take longer than the settle time.
  for (let i = 0; i < 200; i++) {
    const r = await send('Runtime.evaluate', { expression: '(location.href !== "about:blank" || ' + (url === 'about:blank') + ') && document.readyState === "complete"', returnByValue: true });
    if (r.result && r.result.result && r.result.result.value === true) break;
    await sleep(100);
  }
  await sleep(o.settle || 900);
  const page = {
    logs,
    async eval(expr) {
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, timeout: 20000 });   // a page stuck in a loop fails here instead of hanging
      if (!r.result) throw new Error('eval failed: ' + JSON.stringify(r.error) + '\n  in: ' + expr.slice(0, 200));
      if (r.result.exceptionDetails) throw new Error('eval failed: ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text) + '\n  in: ' + expr.slice(0, 200));
      return r.result.result.value;
    },
    async shot(file) { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(file, Buffer.from(r.result.data, 'base64')); return file; },
    async key(key, type) {
      const code = { ' ': 'Space', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', Escape: 'Escape', Enter: 'Enter' }[key] || ('Key' + key.toUpperCase());
      const vk = { ' ': 32, ArrowLeft: 37, ArrowRight: 39, Escape: 27, Enter: 13 }[key] || key.toUpperCase().charCodeAt(0);
      const base = { key, code, windowsVirtualKeyCode: vk, text: key.length === 1 ? key : undefined };
      if (!type || type === 'down') await send('Input.dispatchKeyEvent', { type: 'keyDown', ...base });
      if (!type || type === 'up') await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
    },
    async click(x, y) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    },
    async move(x, y) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); },
    async resize(w2, h2) { await send('Emulation.setDeviceMetricsOverride', { width: w2, height: h2, deviceScaleFactor: 1, mobile: false }); await sleep(200); },
    sleep, send,
    async close() { try { ws.close(); } catch (e) {} tidy(proc, dir); }
  };
  return page;
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
module.exports = { open, sleep };
