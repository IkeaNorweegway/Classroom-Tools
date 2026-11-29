// The scroll piece behind a unit page's materials. 15000 points form one 3D
// object per section and morph to the next as the page scrolls. Raw WebGL, two
// attribute buffers and one uniform, so each frame is a single draw call.
const N = 15000;
const T = Math.PI * 2;
const r = (a = 1, b = 0) => b + Math.random() * (a - b);
const make = (f) => { const o = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const p = f(i, i / N); o[i * 3] = p[0]; o[i * 3 + 1] = p[1]; o[i * 3 + 2] = p[2]; } return o; };
const rot = ([x, y, z], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
const seg = (a, b, w, d) => { const t = Math.random(), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), k = r(w, -w); return [a[0] + dx * t - (dy / l) * k, a[1] + dy * t + (dx / l) * k, r(d, -d)]; };

const shapes = {
  // ridgelines, one behind another
  ready: () => { const rows = 60, per = N / rows; return make((i) => { const row = Math.floor(i / per), u = ((i % per) / per) * 2 - 1, v = row / rows * 2 - 1;
    const ridge = (x, z) => Math.abs(Math.sin(x * 2.3 + z * 1.2 + 0.6)) * 0.5 + Math.abs(Math.sin(x * 5.1 - z * 2.6)) * 0.2 + Math.abs(Math.sin(x * 11 + z * 6)) * 0.07;
    const env = Math.exp(-u * u * 1.1) * Math.exp(-v * v * 2.2); return [u * 1.75, (0.95 - ridge(u, v)) * env * 1.25 - 0.45, v * 1.25]; }); },
  // open book: page stacks whose rows read as lines of text
  notes: () => make((i, t) => { const side = i % 2 ? 1 : -1; const u = Math.random(), curve = (x) => 0.2 * Math.sin(x * Math.PI * 0.9) - 0.12 * x;
    if (t < 0.6) { const row = Math.floor(r(17)); const len = [0.86, 0.92, 0.8, 0.9, 0.62][row % 5]; const x = 0.1 + u * len * 0.86; return [side * x * 1.35, curve(x) + 0.12, (row / 16 - 0.5) * 1.55]; }
    const layer = Math.floor(r(7)) * 0.03; const e = Math.floor(r(4)); const x = e === 0 ? 0 : e === 1 ? 1 : u; const z = e === 2 ? 0.9 : e === 3 ? -0.9 : r(0.9, -0.9); return [side * x * 1.35, curve(x) + 0.12 - layer, z]; }),
  // a pencil and the line it is drawing
  practice: () => make((i, t) => { let p; const R = 0.15;
    const hex = (a, rad) => { const k = Math.PI / 3, m = ((a % k) + k) % k - k / 2; return rad * Math.cos(k / 2) / Math.cos(m); };
    if (t < 0.56) { const edge = Math.random() < 0.45; const a = edge ? Math.floor(r(6)) * T / 6 : r(T); const h = hex(a, R); p = [r(0.95, -0.6), Math.cos(a) * h, Math.sin(a) * h]; }
    else if (t < 0.7) { const s = Math.random(), a = r(T); p = [-0.6 - s * 0.42, Math.cos(a) * R * (1 - s), Math.sin(a) * R * (1 - s)]; }
    else if (t < 0.8) { const a = r(T); p = [r(1.22, 0.95), Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95]; }
    else { const s = Math.random(); return [-0.78 + s * 2.3, -0.72 + Math.sin(s * 22) * 0.11 * (1 - s * 0.6), 0.1 + r(0.012, -0.012)]; }
    return rot(p, 0.74); }),
  // flask with liquid and bubbles, a die orbiting it
  games: () => make((i, t) => { const prof = (y) => (y > 0.28 ? 0.2 : 0.2 + (0.28 - y) * 0.56);
    if (t < 0.5) { const y = r(0.95, -0.8), ringed = Math.random() < 0.35 ? Math.round(y * 9) / 9 : y, a = r(T), R = prof(ringed); return [Math.cos(a) * R, ringed, Math.sin(a) * R]; }
    if (t < 0.72) { const y = r(-0.25, -0.8), a = r(T), R = prof(y) * Math.sqrt(Math.random()) * 0.94; return [Math.cos(a) * R, y, Math.sin(a) * R]; }
    if (t < 0.8) { const b = i % 7, a = r(T), z = r(1, -1), q = Math.sqrt(1 - z * z), s = 0.035 + (b % 3) * 0.018; return [Math.sin(b * 2.1) * 0.1 + Math.cos(a) * q * s, -0.05 + b * 0.2 + z * s, Math.cos(b * 1.7) * 0.1 + Math.sin(a) * q * s]; }
    if (t < 0.88) { const a = r(T); return [Math.cos(a) * 1.35, Math.sin(a) * 0.28, Math.sin(a) * 1.35]; }
    const s = 0.2, f = Math.floor(r(3)), sg = Math.random() < 0.5 ? -s : s, c = [r(s, -s), r(s, -s), r(s, -s)]; if (Math.random() < 0.6) c[(f + 1) % 3] = Math.random() < 0.5 ? -s : s; c[f] = sg; const q = rot(c, 0.4); return [q[0] + 1.3, q[1] - 0.08, q[2] + 0.2]; }),
  // gear
  projects: () => make((i, t) => { const a = r(T); const R = 0.78 + 0.14 * Math.tanh(6 * Math.sin(a * 12)); if (t < 0.55) return [Math.cos(a) * R, Math.sin(a) * R, r(0.16, -0.16)]; if (t < 0.85) { const q = r(R, 0.3); return [Math.cos(a) * q, Math.sin(a) * q, Math.random() < 0.5 ? 0.16 : -0.16]; } return [Math.cos(a) * 0.3, Math.sin(a) * 0.3, r(0.16, -0.16)]; }),
  // check mark inside rings
  check: () => make((i, t) => { if (t < 0.62) return t < 0.2 ? seg([-0.5, 0.02], [-0.14, -0.36], 0.085, 0.1) : seg([-0.14, -0.36], [0.56, 0.44], 0.085, 0.1);
    const a = r(T), k = i % 4; const R = 0.96 + k * 0.035; return [Math.cos(a) * R, Math.sin(a) * R, (k - 1.5) * 0.07]; }),
};
const tilt = { ready: [0.3, 0], notes: [0.95, 0], practice: [0.1, 0], games: [0.12, 0], projects: [0.25, 0], check: [0, 0] };

const VS = `attribute vec3 a,b;attribute float s;uniform float m,t,asp,yaw,px;uniform vec2 tl;uniform vec2 off;uniform float sc;varying float d;
void main(){float k=clamp(m*1.5-s*.5,0.,1.);k=k*k*(3.-2.*k);vec3 p=mix(a,b,k);float w=sin(k*3.14159);
p+=w*.55*vec3(sin(s*91.+p.y*3.),cos(s*57.+p.x*3.),sin(s*33.+p.z*2.));p+=.008*vec3(sin(t+s*40.),cos(t*.9+s*63.),0.);
float c=cos(yaw),n=sin(yaw);p=vec3(p.x*c+p.z*n,p.y,-p.x*n+p.z*c);float e=mix(tl.x,tl.y,k),ce=cos(e),se=sin(e);p=vec3(p.x,p.y*ce-p.z*se,p.y*se+p.z*ce);
float z=3.4-p.z;vec2 q=p.xy*2.7*sc/z+off;gl_Position=vec4(q.x/asp,q.y,0.,1.);d=clamp((p.z+1.4)/2.8,0.,1.);gl_PointSize=px*(1.1+d*1.9)*(.7+s*.6);}`;
const FS = `precision mediump float;uniform vec3 col;uniform float lum;varying float d;void main(){float l=length(gl_PointCoord-.5);float o=smoothstep(.5,.28,l);gl_FragColor=vec4(col*o*(.3+d*.7)*lum,o);}`;

export function start(root) {
  const canvas = root.querySelector('canvas');
  const secs = [...root.querySelectorAll('[data-sec]')];
  const stage = root.querySelector('.fs-stage');
  const links = [...root.querySelectorAll('.fs-jump a')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rgb = (s) => s.split(' ').map(Number);
  const meta = secs.map((e) => ({ key: e.dataset.sec, bg: rgb(e.dataset.bg), glow: rgb(e.dataset.glow) }));
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  let prog, bufs, loc, pair = '';
  if (gl) {
    const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    bufs = meta.map((m) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, shapes[m.key](), gl.STATIC_DRAW); return b; });
    const sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N }, () => Math.random()), gl.STATIC_DRAW);
    const sl = gl.getAttribLocation(prog, 's'); gl.enableVertexAttribArray(sl); gl.vertexAttribPointer(sl, 1, gl.FLOAT, false, 0, 0);
    loc = { a: gl.getAttribLocation(prog, 'a'), b: gl.getAttribLocation(prog, 'b') }; gl.enableVertexAttribArray(loc.a); gl.enableVertexAttribArray(loc.b);
    for (const u of ['m', 't', 'asp', 'yaw', 'px', 'tl', 'off', 'sc', 'col', 'lum']) loc[u] = gl.getUniformLocation(prog, u);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  }
  const size = () => { const dpr = Math.min(devicePixelRatio || 1, 1.5); canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; if (gl) gl.viewport(0, 0, canvas.width, canvas.height); };
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  let on = false, raf = 0, last = '', active = -1;
  function frame(now) {
    raf = 0;
    const vh = innerHeight; let i = 0, m = 0;
    for (let k = 1; k < secs.length; k++) { const p = ease((vh * 0.95 - secs[k].getBoundingClientRect().top) / (vh * 0.75)); if (p > 0) { i = k - 1; m = p; } if (p >= 1) { i = k; m = 0; } }
    const j = Math.min(i + 1, meta.length - 1), A = meta[i], B = meta[j];
    const mix = (x, y) => x.map((v, n) => v + (y[n] - v) * m);
    const bg = mix(A.bg, B.bg).map(Math.round), gw = mix(A.glow, B.glow);
    const paint = bg.join(' ') + '|' + gw.map(Math.round).join(' ');
    if (paint !== last) { last = paint; stage.style.setProperty('--bg', paint.split('|')[0]); stage.style.setProperty('--gw', paint.split('|')[1]); }
    const cur = m > 0.5 ? j : i;
    if (cur !== active) { active = cur; links.forEach((l, n) => (n === cur ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'))); const l = links[cur], bar = l.parentElement; bar.scrollTo({ left: l.offsetLeft - (bar.clientWidth - l.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); }
    if (gl) {
      const key = i + '-' + j;
      if (key !== pair) { pair = key; gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i]); gl.vertexAttribPointer(loc.a, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[j]); gl.vertexAttribPointer(loc.b, 3, gl.FLOAT, false, 0, 0); }
      const asp = canvas.width / canvas.height, top = root.getBoundingClientRect().top;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(loc.m, still ? Math.round(m) : m); gl.uniform1f(loc.t, still ? 0 : now / 1000); gl.uniform1f(loc.asp, asp);
      gl.uniform1f(loc.yaw, still ? 0.35 : Math.sin(top / vh * 1.1) * 0.3); gl.uniform1f(loc.px, Math.min(canvas.height, canvas.width * 1.3) / 430);
      gl.uniform2f(loc.tl, tilt[A.key][0], tilt[B.key][0]); gl.uniform2f(loc.off, 0, asp < 1 ? -0.02 : 0.06); gl.uniform1f(loc.sc, Math.min(1.16, asp * 0.66)); gl.uniform1f(loc.lum, asp < 1 ? 0.9 : 0.95); gl.uniform3f(loc.col, gw[0] / 255, gw[1] / 255, gw[2] / 255);
      gl.drawArrays(gl.POINTS, 0, N);
    }
    if (on && !still) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; root.classList.toggle('is-on', on); if (on) kick(); }).observe(root);
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { size(); kick(); });
  size(); kick();
}
