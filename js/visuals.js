// Music visuals, shared by the Visualizer window and the live wallpaper.
const Vis = {
  modes: { tunnel: 'Ink Tunnel', ridges: 'Radio Waves', bars: 'Spectrum', orbit: 'Orbit', stars: 'Warp' },
  mode: store.get('vismode', 'tunnel'),
  f: new Uint8Array(1024), w: new Uint8Array(2048).fill(128),
  read() { // refresh the audio data at most once per frame
    const n = performance.now(); if (n - (this.at || 0) < 8) return; this.at = n;
    const G = window.Studio && Studio.G; if (G) { G.an.getByteFrequencyData(this.f); G.an.getByteTimeDomainData(this.w); }
    const avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += this.f[i]; return s / (b - a) / 255; };
    this.bass = avg(2, 9); this.mid = avg(12, 90); this.hi = avg(120, 420); this.lvl = (this.bass + this.mid + this.hi) / 3;
    this.kick = Math.max((this.kick || 0) * .88, this.bass > (this.pb || 0) * 1.12 && this.bass > .35 ? 1 : 0); this.pb = (this.pb || 0) * .9 + this.bass * .1;
    this.t = (this.t || 0) + .006 + this.lvl * .03;
  },
  band(i, n) { const a = 2 * 300 ** (i / n), b = Math.max(a + 1, 2 * 300 ** ((i + 1) / n)); let m = 0; for (let k = Math.floor(a); k < b; k++) m = Math.max(m, this.f[k] || 0); return m / 255; },
  attach(cv) { // returns stop()
    const g = cv.getContext('2d'), st = { rows: [], stars: [], caps: [] }; let raf, buf = document.createElement('canvas');
    const size = () => { const w = Math.min(1600, Math.round(cv.clientWidth * Math.min(devicePixelRatio, 1.5))), h = Math.round(w * cv.clientHeight / Math.max(1, cv.clientWidth)); if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } if (buf.width !== cv.width || buf.height !== cv.height) { buf.width = cv.width; buf.height = cv.height; } };
    const loop = () => { raf = requestAnimationFrame(loop); if (!cv.offsetParent && !document.fullscreenElement) return; size(); if (!cv.width) return; this.read(); this[this.mode](g, cv.width, cv.height, st, buf, cv); };
    loop(); return () => cancelAnimationFrame(raf);
  },
  tunnel(g, w, h, st, buf, cv) {
    const b = buf.getContext('2d'); b.globalCompositeOperation = 'copy'; b.drawImage(cv, 0, 0); b.globalCompositeOperation = 'source-over';
    g.fillStyle = '#04020a'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(Math.sin(this.t * .7) * .018); const z = 1.022 + this.bass * .035; g.scale(z, z); g.globalAlpha = .955; g.drawImage(buf, -w / 2, -h / 2); g.restore();
    const R = Math.min(w, h) * (.16 + this.bass * .16), hue = this.t * 60 % 360; g.save(); g.translate(w / 2, h / 2); g.rotate(this.t * .5); g.lineWidth = Math.max(2, h / 220) * (1 + this.kick); 
    for (let k = 0; k < 2; k++) { g.strokeStyle = `hsl(${hue + k * 140},95%,${58 + this.kick * 20}%)`; g.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 180 * Math.PI * 2, v = (this.w[(i % 180) * 8] - 128) / 128, r = R * (k ? .55 : 1) * (1 + v * .9 + .1 * Math.sin(a * 5 + this.t * 3)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
    g.restore();
  },
  ridges(g, w, h, st) {
    const n = 34, m = 64; st.c = (st.c || 0) + 1; if (st.c % 3 === 0 || !st.rows.length) { st.rows.unshift(Array.from({ length: m }, (_, i) => { const x = i / (m - 1), e = Math.exp(-(((x - .5) / .2) ** 2)); return e * (this.band(Math.abs(i - m / 2) * 1.4 | 0, 46) ** 2 * (.45 + .55 * Math.random()) + .05 * Math.random()) + .015 * Math.random(); })); st.rows.length = Math.min(st.rows.length, n); }
    g.fillStyle = '#050507'; g.fillRect(0, 0, w, h); g.lineWidth = Math.max(1.4, h / 420); g.lineJoin = 'round';
    for (let r = 0; r < n; r++) { const row = st.rows[n - 1 - r] || [], y = h * (.2 + .66 * r / n); g.beginPath(); g.moveTo(w * .18, y); for (let i = 0; i < m; i++) g.lineTo(w * (.18 + .64 * i / (m - 1)), y - (row[i] || 0) * h * .2); g.fillStyle = '#050507'; g.fill(); g.strokeStyle = `hsl(${200 + r * 4},${this.kick * 60}%,${72 + this.kick * 18}%)`; g.stroke(); }
  },
  bars(g, w, h, st) {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const n = 48, bw = w / n, seg = Math.max(4, h / 48);
    for (let i = 0; i < n; i++) { const v = this.band(i, n) * h * .92; st.caps[i] = Math.max(v, (st.caps[i] || 0) - h * .008); for (let y = 0; y < v; y += seg) { const p = y / h; g.fillStyle = `hsl(${130 - p * 135},90%,${42 + p * 16}%)`; g.fillRect(i * bw + 1, h - y - seg + 1, bw - 2, seg - 2); } g.fillStyle = '#d8dce8'; g.fillRect(i * bw + 1, h - st.caps[i] - 3, bw - 2, 3); }
  },
  orbit(g, w, h) {
    g.fillStyle = '#02040c30'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.globalCompositeOperation = 'lighter'; const n = 90, R = Math.min(w, h) * .3;
    for (let i = 0; i < n; i++) { const v = this.band(i % 45, 45), a = i / n * Math.PI * 2 + this.t * (i % 2 ? .6 : -.45), r = R * (.7 + v * .95 + .08 * Math.sin(this.t * 4 + i)); g.fillStyle = `hsla(${this.t * 40 + i * 4},90%,60%,.75)`; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 1.5 + v * h * .016, 0, 7); g.fill(); }
    const q = g.createRadialGradient(0, 0, 0, 0, 0, R * (.35 + this.bass * .5)); q.addColorStop(0, `hsla(${this.t * 40 + 180},90%,70%,.35)`); q.addColorStop(1, '#0000'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore();
  },
  stars(g, w, h, st) {
    g.fillStyle = '#00000840'; g.fillRect(0, 0, w, h); while (st.stars.length < 320) st.stars.push({ x: Math.random() - .5, y: Math.random() - .5, z: Math.random() });
    const sp = .002 + this.lvl * .02 + this.kick * .012; g.lineCap = 'round';
    for (const s of st.stars) { const x0 = s.x / s.z, y0 = s.y / s.z; s.z -= sp; if (s.z < .02 || Math.abs(s.x / s.z) > .8) { s.x = Math.random() - .5; s.y = Math.random() - .5; s.z = 1; continue; } g.strokeStyle = `hsl(${200 + this.mid * 160},80%,${40 + (1 - s.z) * 55}%)`; g.lineWidth = (1 - s.z) * h / 200 + .4; g.beginPath(); g.moveTo(w / 2 + x0 * w, h / 2 + y0 * h); g.lineTo(w / 2 + s.x / s.z * w, h / 2 + s.y / s.z * h); g.stroke(); }
  }
};
OS.hooks.wall = k => { if (Vis.wallStop) { Vis.wallStop(); Vis.wallStop = null; } if (k === 'live') Vis.wallStop = Vis.attach($('#livewall')); };
OS.register('visual', {
  title: 'Visualizer', icon: 'vis', w: 620, h: 440, minW: 280,
  build(b, win) {
    const cv = el('canvas', { class: 'viscv', 'aria-label': 'Music visuals' });
    const sel = el('select', { 'aria-label': 'Visual style', onchange: () => { Vis.mode = sel.value; store.set('vismode', sel.value); } }, Object.entries(Vis.modes).map(([k, n]) => el('option', { value: k, selected: k === Vis.mode }, n)));
    const play = el('button', { class: 'btn', onclick: () => { Studio.toggle(); sync(); } }), sync = () => play.textContent = Studio.playing ? 'Stop beat' : 'Play beat'; const iv = setInterval(sync, 400); sync();
    b.append(cv, el('div', { class: 'wfoot', style: 'justify-content:flex-start;flex-wrap:wrap' }, sel, play, el('button', { class: 'btn', onclick: () => { if (cv.requestFullscreen) cv.requestFullscreen(); } }, 'Full screen'), el('button', { class: 'btn', onclick: () => { OS.setWall('live'); OS.unlock('decor'); } }, 'Set as wallpaper'), el('button', { class: 'btn', onclick: () => OS.open('studio') }, 'Open studio')));
    const stop = Vis.attach(cv); win.onclose = () => { stop(); clearInterval(iv); };
  }
});
