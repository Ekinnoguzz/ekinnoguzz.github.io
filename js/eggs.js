// Easter eggs: Inky the helper, screensavers, blue screen, secret words and the Konami code.
const Eggs = {
  savers: {
    mystify: { name: 'Mystify', init: (w, h) => [0, 1].map(k => ({ hue: k * 150, hist: [], p: Array.from({ length: 4 }, () => [Math.random() * w, Math.random() * h, (Math.random() - .5) * w / 110 + 1, (Math.random() - .5) * h / 90 + 1]) })),
      draw(g, w, h, s) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.lineWidth = Math.max(1, w / 900); for (const q of s) { q.hue += .3; q.p.forEach(p => { p[0] += p[2]; p[1] += p[3]; if (p[0] < 0 || p[0] > w) p[2] = -p[2] * (p[0] < 0 === p[2] < 0 ? 1 : -1); if (p[1] < 0 || p[1] > h) p[3] = -p[3] * (p[1] < 0 === p[3] < 0 ? 1 : -1); }); q.hist.unshift(q.p.map(p => [p[0], p[1]])); q.hist.length = Math.min(q.hist.length, 42); q.hist.forEach((f, i) => { if (i % 6) return; g.strokeStyle = `hsla(${q.hue + i * 2},90%,60%,${1 - i / 42})`; g.beginPath(); f.forEach(p => g.lineTo(...p)); g.closePath(); g.stroke(); }); } } },
    pipes: { name: 'Pipes', init: () => ({ n: 0, pipes: [] }),
      draw(g, w, h, s) { const c = Math.max(12, w / 46); if (s.n % 4) { s.n++; return; } if (!s.n || s.n > 2600) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); s.n = 0; s.pipes = []; } s.n++; if (s.pipes.length < 5 && s.n % 60 === 1) s.pipes.push({ x: Math.floor(Math.random() * w / c), y: Math.floor(Math.random() * h / c), d: Math.floor(Math.random() * 4), hue: Math.random() * 360 });
        for (const p of s.pipes) { const turn = Math.random() < .22; if (turn) { p.d = (p.d + (Math.random() < .5 ? 1 : 3)) % 4; const X = p.x * c, Y = p.y * c, q = g.createRadialGradient(X - c * .15, Y - c * .15, 0, X, Y, c * .5); q.addColorStop(0, `hsl(${p.hue},80%,85%)`); q.addColorStop(1, `hsl(${p.hue},80%,30%)`); g.fillStyle = q; g.beginPath(); g.arc(X, Y, c * .48, 0, 7); g.fill(); }
          const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][p.d], x1 = p.x + dx, y1 = p.y + dy; if (x1 < 0 || y1 < 0 || x1 * c > w || y1 * c > h) { p.d = (p.d + 1) % 4; continue; } const X = Math.min(p.x, x1) * c, Y = Math.min(p.y, y1) * c, r = c * .3, q = dx ? g.createLinearGradient(0, Y - r, 0, Y + r) : g.createLinearGradient(X - r, 0, X + r, 0); q.addColorStop(0, `hsl(${p.hue},75%,28%)`); q.addColorStop(.35, `hsl(${p.hue},85%,78%)`); q.addColorStop(1, `hsl(${p.hue},75%,22%)`); g.fillStyle = q; dx ? g.fillRect(X, Y - r, c, r * 2) : g.fillRect(X - r, Y, r * 2, c); p.x = x1; p.y = y1; } } },
    bounce: { name: 'Bouncing Ekin XP', init: (w, h) => ({ x: w * .2, y: h * .3, dx: w / 640, dy: w / 640, hue: 200 }),
      draw(g, w, h, s) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const f = w / 13, W = f * 3.1, H = f * 1.1; s.x += s.dx; s.y += s.dy; if (s.x < 0 || s.x + W > w) { s.dx = Math.abs(s.dx) * (s.x < 0 ? 1 : -1); s.hue += 70; } if (s.y < 0 || s.y + H > h) { s.dy = Math.abs(s.dy) * (s.y < 0 ? 1 : -1); s.hue += 70; } g.fillStyle = `hsl(${s.hue},85%,60%)`; g.font = `bold ${f}px "Trebuchet MS",Tahoma,sans-serif`; g.fillText('Ekin', s.x, s.y + f * .9); g.font = `bold ${f * .5}px "Trebuchet MS",Tahoma,sans-serif`; g.fillStyle = '#ff7a1c'; g.fillText('xp', s.x + f * 2.25, s.y + f * .5); } }
  },
  runSaver(cv, kind) {
    const s = this.savers[kind], g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); if (!s) return () => { };
    const st = s.init(cv.width, cv.height); let raf, n = 0; const f = () => { if (n++ > 5 && !cv.isConnected) return; raf = requestAnimationFrame(f); s.draw(g, cv.width, cv.height, st); }; f(); return () => cancelAnimationFrame(raf);
  },
  saver(kind = store.get('saver', 'mystify')) {
    if (kind === 'none') kind = 'mystify'; if ($('.saver')) return; OS.closeMenus();
    const cv = el('canvas', { width: innerWidth, height: innerHeight }), d = el('div', { class: 'saver' }, cv); document.body.append(d); const stop = this.runSaver(cv, kind), t0 = Date.now();
    const end = e => { if (Date.now() - t0 < 600) return; e.preventDefault(); stop(); d.remove(); removeEventListener('keydown', end, true); removeEventListener('pointerdown', end, true); removeEventListener('pointermove', mv, true); this.idle = Date.now(); };
    let sx = null; const mv = e => { if (sx == null) sx = e.clientX + e.clientY; else if (Math.abs(e.clientX + e.clientY - sx) > 30) end(e); };
    addEventListener('keydown', end, true); addEventListener('pointerdown', end, true); addEventListener('pointermove', mv, true);
  },
  bsod() {
    if (window.Studio) Studio.stop(); OS.unlock('bsod');
    const d = el('div', { class: 'bsod', role: 'alert' }, `A problem has been detected and Ekin XP has been shut down to prevent damage\nto your computer. (It was you. You were the problem.)\n\nDELETED_THE_WHOLE_SYSTEM_FOLDER\n\nIf this is the first time you've seen this screen, stop deleting system32.\nIf this screen appears again, follow these steps:\n\n  1. Think about what you did.\n  2. Listen to Londinium by Archive from start to finish.\n  3. Hire Ekin. It will not fix this, but it is a good idea.\n\nTechnical information:\n\n*** STOP: 0x000000EK (0xCAFEBABE, 0x00000404, 0xDEADBEEF, 0x00000048)\n***      common_sense.sys - not found\n\nPress any key or tap to restart _`);
    document.body.append(d); setTimeout(() => { const go = () => location.reload(); addEventListener('keydown', go, { once: true }); d.addEventListener('pointerdown', go, { once: true }); }, 1200);
  },
  tips: ['Hi, I\'m Inky! I live here. Click any icon once to open it.', 'In InkBall, short lines are quicker to draw than long ones. Trust me, I\'m made of ink.', 'Make a beat in Eko Studio, then set the Visualizer as your wallpaper.', 'It looks like you\'re trying to hire someone. Ekin\'s LinkedIn is right there on the desktop.', 'Never delete system32 from the Recycle Bin. I mean it.', 'Try typing the name of Ekin\'s favourite band. Just type it, right on the desktop.', 'There is a very old code: up, up, down, down... you know the rest.', 'You can open your own MP3 in Eko Studio and play it through the EQ.'],
  inky(force) {
    let n = store.get('tip', 0); const old = $('.inky'); if (old) { if (force) return; old.remove(); }
    const say = el('span', { 'aria-live': 'polite' }), next = () => { say.textContent = this.tips[n % this.tips.length]; store.set('tip', ++n); }, close = () => d.remove();
    const face = el('button', { 'aria-label': 'Inky, next tip', onclick: next }); face.innerHTML = '<svg viewBox="0 0 84 84"><defs><radialGradient id="ik" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7f8cff"/><stop offset=".5" stop-color="#2f36b8"/><stop offset="1" stop-color="#0e0f4a"/></radialGradient></defs><path d="M42 6C50 20 72 28 74 50c1 16-8 24-18 24-4 0-5 5-14 5s-10-5-14-5C17 74 9 65 10 50 12 28 34 20 42 6z" fill="url(#ik)" stroke="#0a0a33" stroke-width="2"/><path d="M27 30q5-8 11-12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/><g class="eye"><ellipse cx="32" cy="44" rx="7" ry="9" fill="#fff"/><ellipse cx="53" cy="44" rx="7" ry="9" fill="#fff"/><circle cx="34" cy="46" r="3.500"/><circle cx="51" cy="46" r="3.500"/></g><path d="M34 60q9 7 17 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    const d = el('div', { class: 'inky' }, el('div', { class: 'say' }, say, el('div', { class: 'row' }, el('button', { class: 'btn', onclick: next }, 'Another tip'), el('button', { class: 'btn', onclick: close }, 'Bye, Inky'))), face); document.body.append(d); next();
  },
  rain() {
    const cv = el('canvas', { class: 'rain', width: innerWidth, height: innerHeight }), g = cv.getContext('2d'), B = Array.from({ length: 70 }, () => ({ x: Math.random() * innerWidth, y: -Math.random() * innerHeight - 30, vx: (Math.random() - .5) * 5, vy: 0, r: 12 + Math.random() * 16, c: Math.floor(Math.random() * 5), s: 0 })), t0 = performance.now(); document.body.append(cv);
    const f = t => { const e = (t - t0) / 1000; if (e > 8) return cv.remove(); requestAnimationFrame(f); g.clearRect(0, 0, cv.width, cv.height); g.globalAlpha = Math.min(1, 8 - e); for (const b of B) { b.vy += .35; b.x += b.vx; b.y += b.vy; b.s += b.vx / b.r; if (b.y > cv.height - 30 - b.r && b.vy > 0) { b.y = cv.height - 30 - b.r; b.vy *= -.72; } if (b.x < b.r || b.x > cv.width - b.r) { b.x = Math.max(b.r, Math.min(cv.width - b.r, b.x)); b.vx *= -1; } Ink.ball(g, b.x, b.y, b.r, b.c, b.s); } }; requestAnimationFrame(f);
  },
  words: {
    archive() { OS.unlock('fog'); const f = el('div', { class: 'fog' }); document.body.append(f); setTimeout(() => f.remove(), 14000); Studio.S.skin = 'londinium'; Studio.changed(); const w = OS.wins.find(x => x.id === 'studio'); if (w) w.refreshSkin(); OS.play([[146.8, 0, 4, .09, 'triangle'], [220, .5, 4, .07], [261.6, 1, 4, .06], [349.2, 1.6, 4, .05], [73.4, 0, 5, .1, 'sine']]); OS.toast('A fog rolls in', 'Londinium', 'Eko Studio is now wearing the Londinium skin.', 'amp'); },
    fallout() { OS.unlock('wasteland'); const on = document.body.classList.toggle('pip'); OS.toast('Radio signal found', on ? 'Terminal mode on' : 'Back to normal', on ? 'Type it again to leave the wasteland.' : 'You survived.', 'system'); },
    creeper() { const n = OS.wins.length; OS.play([[90, 0, .9, .12, 'sawtooth'], [60, .3, 1, .14, 'square']]); [...OS.wins].forEach(w => OS.close(w)); OS.toast('Ssssss...', 'Boom', n ? `${n} window${n > 1 ? 's' : ''} did not make it.` : 'Luckily there was nothing nearby.', 'exe'); }
  }
};
OS.hooks.login = () => {
  setTimeout(() => OS.unlock('hello'), 1500); if (new Date().getHours() < 5) setTimeout(() => OS.unlock('night'), 7500);
  if (!store.get('metInky', false)) { store.set('metInky', true); setTimeout(() => { if (!OS.wins.length || innerWidth > 1000) Eggs.inky(); }, 7500); }
  Eggs.idle = Date.now(); ['pointermove', 'pointerdown', 'keydown', 'wheel'].forEach(e => addEventListener(e, () => { Eggs.idle = Date.now(); }, { passive: true }));
  setInterval(() => { if (Date.now() - Eggs.idle > 120000 && !document.hidden && !document.fullscreenElement && !reducedMotion() && !$('.saver,.bsod') && !Studio.playing && !(Studio.file && !Studio.file.paused) && store.get('saver', 'mystify') !== 'none' && !$('#boot').children.length) Eggs.saver(); }, 5000);
  const K = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let k = 0, buf = '';
  addEventListener('keydown', e => {
    if (/TEXTAREA|SELECT/.test(e.target.tagName) || (e.target.tagName === 'INPUT' && e.target.type === 'text')) return; const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    k = key === K[k] ? k + 1 : key === 'ArrowUp' ? (k === 2 ? 2 : 1) : 0; if (k === K.length) { k = 0; OS.unlock('konami'); Eggs.rain(); }
    if (key.length === 1) { buf = (buf + key).slice(-12); if (OS.active && OS.active.id === 'studio') return; for (const w in Eggs.words) if (buf.endsWith(w)) { buf = ''; Eggs.words[w](); } }
  });
};
