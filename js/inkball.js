// InkBall tribute: draw ink to bounce balls into holes of the same colour.
// Written from scratch; rules follow the 2004 original.
const Ink = (() => {
  const T = 32, N = 15, SIZE = T * N, R = 11, HOLE = 1.15 * T;
  const COL = [['#f2f2f2', '#9a9a9a', '#4a4a4a'], ['#ffd6a0', '#ff8416', '#a83e00'], ['#b5d8ff', '#2a74ee', '#0a2a86'], ['#c8f7b0', '#35b02a', '#0c5a10'], ['#fff6b0', '#f5c211', '#8f6400']];
  const POINTS = [0, 200, 400, 800, 1600], BREAK = 50;
  const DIRS = { l: [-1, 0], r: [1, 0], u: [0, -1], n: [0, 1], '<': [-1, 0], '>': [1, 0], '^': [0, -1], v: [0, 1] };

  class Game {
    constructor(n) {
      this.n = n; this.L = LEVELS[n]; this.map = this.L.map.map(r => [...r]); this.holes = []; this.time = this.L.time; this.clock = 0; this.score = 0;
      this.map.forEach((r, y) => r.forEach((c, x) => { if (c === 'S') { this.spawn = [(x + .5) * T, (y + .5) * T]; } if (c >= '0' && c <= '4') { this.holes.push({ c: +c, x: (x + 1) * T, y: (y + 1) * T, glow: 0 }); } }));
      this.queue = [...this.L.balls]; this.balls = []; this.strokes = []; this.cur = null; this.fx = []; this.next = 1; this.state = 'play'; this.dirty = true; this.opened = new Set(); this.phase = 0; this.sfx = () => { };
    }
    clockShut(c) { return (c === 'T') === (this.phase === 0); }
    solid(x, y, b) {
      const c = (this.map[y] || [])[x]; if (c === undefined) return true;
      if (c === '#') return true;
      let i;
      if ('abcdABCD'.includes(c)) return true;
      if ((i = 'wxyz'.indexOf(c)) >= 0) return b.c !== i + 1;
      if ((i = 'WXYZ'.indexOf(c)) >= 0) return !this.opened.has(i + 1);
      if (c === 'T' || c === 't') return this.clockShut(c) && !b.pass.has(y * N + x);
      if ('lrun'.includes(c)) { const k = y * N + x; if (b.pass.has(k)) return false; const d = DIRS[c]; if (b.vx * d[0] + b.vy * d[1] > 0 && (b.x - (x + .5) * T) * d[0] + (b.y - (y + .5) * T) * d[1] < 0) { b.pass.add(k); return false; } return true; }
      return false;
    }
    hit(x, y, b) { // reactions to a wall being struck
      const c = this.map[y] && this.map[y][x]; if (!c) return;
      const p = 'abcd'.indexOf(c), d = 'ABCD'.indexOf(c);
      if (p >= 0 && b.c !== p + 1) { b.c = p + 1; this.sfx('paint'); this.burst(b.x, b.y, b.c); }
      else if (d >= 0 && b.c === d + 1) { this.map[y][x] = '.'; this.dirty = true; this.score += BREAK; this.sfx('break'); this.burst((x + .5) * T, (y + .5) * T, d + 1); }
      else this.sfx('wall');
    }
    burst(x, y, c) { for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, s = 30 + Math.random() * 90; this.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: .5, c }); } }
    walls(b) {
      for (let k = 0; k < 4; k++) {
        const cx = Math.floor(b.x / T), cy = Math.floor(b.y / T); let best = null;
        for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
          const px = Math.max(x * T, Math.min(b.x, x * T + T)), py = Math.max(y * T, Math.min(b.y, y * T + T)), dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy);
          if (d >= R || (best && d >= best.d) || !this.solid(x, y, b)) continue;
          best = { x, y, d, dx, dy };
        }
        if (!best) return;
        let nx, ny;
        if (best.d > .001) { nx = best.dx / best.d; ny = best.dy / best.d; } else { const s = Math.hypot(b.vx, b.vy) || 1; nx = -b.vx / s; ny = -b.vy / s; }
        b.x += nx * (R - best.d + .01); b.y += ny * (R - best.d + .01);
        const v = b.vx * nx + b.vy * ny;
        if (v < 0) { b.vx -= 2 * v * nx; b.vy -= 2 * v * ny; this.hit(best.x, best.y, b); }
      }
    }
    ink(b) {
      for (const s of this.strokes) {
        for (let i = 0; i < s.length; i++) {
          const a = s[i], c = s[i + 1] || a, ex = c[0] - a[0], ey = c[1] - a[1], l = ex * ex + ey * ey;
          const t = l ? Math.max(0, Math.min(1, ((b.x - a[0]) * ex + (b.y - a[1]) * ey) / l)) : 0;
          let nx = b.x - a[0] - ex * t, ny = b.y - a[1] - ey * t; const d = Math.hypot(nx, ny);
          if (d > R + 2 || d < .001) continue;
          nx /= d; ny /= d; const v = b.vx * nx + b.vy * ny;
          if (v >= 0) continue;
          b.vx -= 2 * v * nx; b.vy -= 2 * v * ny;
          this.strokes = this.strokes.filter(q => q !== s); if (this.cur === s) this.cur = null;
          this.fading = (this.fading || []).concat({ s, t: .25 }); this.sfx('ink'); return;
        }
      }
    }
    step(dt) {
      if (this.state !== 'play') return;
      this.time -= dt; this.clock += dt;
      if (this.time <= 0) { this.time = 0; this.state = 'lost'; this.why = 'Time ran out.'; this.sfx('lose'); return; }
      const ph = Math.floor(this.clock / 4) % 2;
      if (ph !== this.phase) { this.phase = ph; this.dirty = true; for (const b of this.balls) { b.pass = new Set(b.pass); this.map.forEach((r, y) => r.forEach((c, x) => { if ((c === 'T' || c === 't') && this.touch(b, x, y)) b.pass.add(y * N + x); })); } }
      this.next -= dt;
      if (this.queue.length && (this.next <= 0 || (!this.balls.length && this.next > .6))) {
        if (this.next > .6) this.next = .6; else {
          const a = (Math.floor(Math.random() * 4) + .5 + (Math.random() - .5) * .5) * Math.PI / 2, v = this.L.speed;
          this.balls.push({ x: this.spawn[0], y: this.spawn[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: this.queue.shift(), spin: 0, pass: new Set(), born: .4 }); this.next = 7; this.sfx('spawn');
        }
      }
      for (const b of [...this.balls]) {
        const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 3));
        for (let i = 0; i < n && !b.gone; i++) this.move(b, dt / n);
        if (this.state !== 'play') return;
      }
      for (const f of this.fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.t -= dt; } this.fx = this.fx.filter(f => f.t > 0);
      if (this.fading) { this.fading.forEach(f => f.t -= dt); this.fading = this.fading.filter(f => f.t > 0); }
      this.holes.forEach(h => h.glow = Math.max(0, h.glow - dt));
      if (!this.queue.length && !this.balls.length) { this.bonus = Math.floor(this.time); this.score += this.bonus; this.state = 'won'; this.sfx('win'); }
    }
    touch(b, x, y) { return Math.hypot(b.x - Math.max(x * T, Math.min(b.x, x * T + T)), b.y - Math.max(y * T, Math.min(b.y, y * T + T))) < R; }
    move(b, dt) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.born = Math.max(0, b.born - dt);
      for (const k of b.pass) if (!this.touch(b, k % N, Math.floor(k / N))) b.pass.delete(k);
      const base = this.L.speed, c = (this.map[Math.floor(b.y / T)] || [])[Math.floor(b.x / T)]; let sp = Math.hypot(b.vx, b.vy), ramp = false;
      if (c && '<>^v'.includes(c)) { // ramps only act on balls rolling along them
        const d = DIRS[c], along = b.vx * d[0] + b.vy * d[1];
        if (sp < 20 || Math.abs(along) / sp > .8) { ramp = true; b.vx += d[0] * 260 * dt; b.vy += d[1] * 260 * dt; sp = Math.hypot(b.vx, b.vy); }
      }
      let near = false;
      for (const h of this.holes) {
        const dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx, dy);
        if (d > HOLE || b.born) continue;
        if (d < 9) { this.sink(b, h); return; }
        near = true; const pull = 520 * (1 - d / HOLE) + 60; b.vx += dx / d * pull * dt; b.vy += dy / d * pull * dt; b.vx *= 1 - 1.1 * dt; b.vy *= 1 - 1.1 * dt; b.shrink = d / HOLE;
      }
      if (!near) {
        b.shrink = 1; sp = Math.hypot(b.vx, b.vy) || .01;
        const want = sp > base * 2.2 ? base * 2.2 : !ramp && sp < base ? base : sp > base && !ramp ? Math.max(base, sp - 45 * dt) : sp;
        b.vx *= want / sp; b.vy *= want / sp;
      }
      b.spin += Math.hypot(b.vx, b.vy) * dt / R * .5;
      this.walls(b); this.ink(b);
    }
    sink(b, h) {
      b.gone = true; this.balls = this.balls.filter(q => q !== b); h.glow = .6; this.burst(h.x, h.y, b.c);
      if (b.c !== h.c && b.c && h.c) { this.state = 'lost'; const n = ['grey', 'orange', 'blue', 'green', 'gold']; this.why = `The ${n[b.c]} ball fell into the ${n[h.c]} hole.`; this.sfx('lose'); return; }
      if (b.c === h.c) this.score += POINTS[b.c];
      if (b.c && !this.opened.has(b.c)) { this.opened.add(b.c); this.dirty = true; }
      this.next = Math.min(this.next, 1); this.sfx('sink');
    }
  }

  /* ---------- drawing ---------- */
  const ball = (g, x, y, r, c, spin = 0) => {
    const k = COL[c]; g.save(); g.translate(x, y);
    g.fillStyle = '#0004'; g.beginPath(); g.ellipse(2, 3, r, r, 0, 0, 7); g.fill();
    let q = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); q.addColorStop(0, k[0]); q.addColorStop(.55, k[1]); q.addColorStop(1, k[2]);
    g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.save(); g.clip(); g.rotate(spin); g.strokeStyle = '#ffffff70'; g.lineWidth = r * .28;
    g.beginPath(); g.arc(-r * .55, 0, r * .55, Math.PI, 0); g.arc(r * .55, 0, r * .55, Math.PI, 0, true); g.stroke(); g.restore();
    q = g.createRadialGradient(-r * .4, -r * .45, 0, -r * .4, -r * .45, r * .55); q.addColorStop(0, '#fffd'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
  };
  const block = (g, x, y, a, b, hi = '#fff8', lo = '#0007') => {
    const q = g.createLinearGradient(x, y, x + T, y + T); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x, y, T, T);
    g.fillStyle = hi; g.fillRect(x, y, T, 2.5); g.fillRect(x, y, 2.5, T); g.fillStyle = lo; g.fillRect(x, y + T - 2.5, T, 2.5); g.fillRect(x + T - 2.5, y, 2.5, T);
  };
  const arrow = (g, x, y, d, col) => { g.save(); g.translate(x + T / 2, y + T / 2); g.rotate(Math.atan2(d[1], d[0])); g.strokeStyle = col; g.lineWidth = 3.5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-5, -7); g.lineTo(4, 0); g.lineTo(-5, 7); g.stroke(); g.restore(); };
  const drawBoard = (g, G) => {
    g.fillStyle = '#d9d2bf'; g.fillRect(0, 0, SIZE, SIZE);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const n = (x * 73 + y * 151) % 7; g.fillStyle = `rgba(${n % 2 ? '255,255,255' : '90,70,30'},${.03 + n * .012})`; g.fillRect(x * T, y * T, T, T); g.strokeStyle = '#0000000d'; g.strokeRect(x * T + .5, y * T + .5, T, T); }
    G.map.forEach((r, y) => r.forEach((c, x) => {
      const X = x * T, Y = y * T; let i;
      if (c === '#') block(g, X, Y, '#aeb4bf', '#7d8494');
      else if ((i = 'abcd'.indexOf(c)) >= 0) { block(g, X, Y, '#aeb4bf', '#7d8494'); const q = g.createLinearGradient(X, Y, X, Y + T); q.addColorStop(0, COL[i + 1][0]); q.addColorStop(.5, COL[i + 1][1]); q.addColorStop(1, COL[i + 1][2]); g.fillStyle = q; g.fillRect(X + 6, Y + 6, T - 12, T - 12); }
      else if ((i = 'ABCD'.indexOf(c)) >= 0) { block(g, X, Y, COL[i + 1][1], COL[i + 1][2]); g.strokeStyle = '#0006'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X, Y + 16); g.lineTo(X + T, Y + 16); g.moveTo(X + 16, Y); g.lineTo(X + 16, Y + 16); g.moveTo(X + 8, Y + 16); g.lineTo(X + 8, Y + T); g.moveTo(X + 24, Y + 16); g.lineTo(X + 24, Y + T); g.stroke(); }
      else if ((i = 'wxyz'.indexOf(c)) >= 0) { g.fillStyle = COL[i + 1][1] + '55'; g.fillRect(X, Y, T, T); g.strokeStyle = COL[i + 1][1]; g.lineWidth = 3; for (let k = 4; k < T; k += 8) { g.beginPath(); g.moveTo(X + k, Y + 2); g.lineTo(X + k, Y + T - 2); g.stroke(); } }
      else if ((i = 'WXYZ'.indexOf(c)) >= 0) { if (G.opened.has(i + 1)) { g.strokeStyle = COL[i + 1][1] + '66'; g.lineWidth = 1; g.strokeRect(X + 3, Y + 3, T - 6, T - 6); } else { block(g, X, Y, '#aeb4bf', '#7d8494'); g.fillStyle = COL[i + 1][1]; g.beginPath(); g.arc(X + 16, Y + 13, 6, 0, 7); g.fill(); g.beginPath(); g.moveTo(X + 16, Y + 12); g.lineTo(X + 21, Y + 25); g.lineTo(X + 11, Y + 25); g.fill(); } }
      else if (c === 'T' || c === 't') { const s = G.clockShut(c); if (s) block(g, X, Y, '#c3b0d8', '#7d6a98'); else { g.strokeStyle = '#7d6a98aa'; g.setLineDash([4, 4]); g.lineWidth = 1.5; g.strokeRect(X + 3, Y + 3, T - 6, T - 6); g.setLineDash([]); } g.strokeStyle = s ? '#fff' : '#7d6a98aa'; g.lineWidth = 2; g.beginPath(); g.arc(X + 16, Y + 16, 8, 0, 7); g.moveTo(X + 16, Y + 11); g.lineTo(X + 16, Y + 16); g.lineTo(X + 20, Y + 18); g.stroke(); }
      else if ('lrun'.includes(c)) { block(g, X, Y, '#c9ced8', '#969dac'); arrow(g, X, Y, DIRS[c], '#20304f'); }
      else if ('<>^v'.includes(c)) { const d = DIRS[c], q = g.createLinearGradient(X + 16 - d[0] * 16, Y + 16 - d[1] * 16, X + 16 + d[0] * 16, Y + 16 + d[1] * 16); q.addColorStop(0, '#fff6dc'); q.addColorStop(1, '#b7a982'); g.fillStyle = q; g.fillRect(X, Y, T, T); arrow(g, X, Y, d, '#8a7440'); }
      else if (c === 'S') { g.strokeStyle = '#8a7f65'; g.lineWidth = 2; for (const k of [5, 9, 13]) { g.beginPath(); g.arc(X + 16, Y + 16, k, 0, 7); g.stroke(); } }
    }));
    for (const h of G.holes) {
      const k = COL[h.c], r = T * .78; let q = g.createRadialGradient(h.x, h.y, r * .3, h.x, h.y, r + 6); q.addColorStop(0, '#000'); q.addColorStop(.62, '#111'); q.addColorStop(.66, k[2]); q.addColorStop(.82, k[1]); q.addColorStop(1, k[0]);
      g.fillStyle = q; g.beginPath(); g.arc(h.x, h.y, r + 5, 0, 7); g.fill(); g.strokeStyle = '#0005'; g.lineWidth = 1; g.stroke();
    }
  };
  const path = (g, s) => { g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length - 1; i++) g.quadraticCurveTo(s[i][0], s[i][1], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); const e = s[s.length - 1]; g.lineTo(e[0], e[1] + .01); g.stroke(); };
  const draw = (g, G, bg) => {
    if (G.dirty) { const b = bg.getContext('2d'); b.setTransform(2, 0, 0, 2, 0, 0); drawBoard(b, G); G.dirty = false; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(2, 0, 0, 2, 0, 0);
    for (const h of G.holes) if (h.glow) { g.fillStyle = `rgba(255,255,255,${h.glow * .7})`; g.beginPath(); g.arc(h.x, h.y, T * .95, 0, 7); g.fill(); }
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#15152a'; g.lineWidth = 4; G.strokes.forEach(s => path(g, s));
    (G.fading || []).forEach(f => { g.globalAlpha = f.t * 4; path(g, f.s); }); g.globalAlpha = 1;
    for (const b of G.balls) ball(g, b.x, b.y, R * Math.max(.45, Math.min(1, b.shrink ?? 1)) * (1 - b.born * 1.5), b.c, b.spin);
    for (const f of G.fx) { g.fillStyle = COL[f.c][1]; g.globalAlpha = f.t * 2; g.fillRect(f.x - 2, f.y - 2, 4, 4); } g.globalAlpha = 1;
  };

  const SFX = { wall: [[180, 0, .06, .06, 'triangle']], ink: [[620, 0, .09, .07, 'sine'], [410, .03, .1, .05]], paint: [[330, 0, .12, .08, 'triangle'], [495, .05, .14, .07]], break: [[140, 0, .12, .09, 'square'], [90, .03, .16, .07, 'square']], spawn: [[500, 0, .08, .05], [750, .06, .1, .05]], sink: [[660, 0, .15, .1], [880, .08, .2, .1], [1320, .16, .3, .06]], win: [[523, 0, .2, .1], [659, .12, .2, .1], [784, .24, .2, .1], [1046, .36, .6, .1]], lose: [[330, 0, .3, .1, 'triangle'], [262, .2, .3, .1, 'triangle'], [196, .4, .7, .1, 'triangle']] };

  OS.register('inkball', {
    title: 'InkBall', icon: 'ink', w: 540, h: 620, minW: 300, minH: 360,
    build(body, win) {
      const cv = el('canvas', { width: SIZE * 2, height: SIZE * 2, 'aria-label': 'InkBall board. Draw lines to bounce the balls.' }), bg = el('canvas', { width: SIZE * 2, height: SIZE * 2 }), g = cv.getContext('2d');
      const q = el('canvas', { height: 56, width: 400, 'aria-hidden': 'true' }), qg = q.getContext('2d'), time = el('span', { class: 'led' }), score = el('span', { class: 'led' }), name = el('span', {});
      const board = el('div', { class: 'inkboard' }, cv), best = () => store.get('ink', {}), total = () => Object.values(best()).reduce((a, b) => a + b, 0);
      let G, msg = null, raf, last = 0, muted = store.get('inkmute', false), pid = null;
      const pauseB = el('button', { onclick: () => G.state === 'play' && (msg ? null : pause()) }, 'Pause'), soundB = el('button', { onclick: () => { muted = !muted; store.set('inkmute', muted); soundB.textContent = 'Sound: ' + (muted ? 'off' : 'on'); } }, 'Sound: ' + (muted ? 'off' : 'on'));
      body.append(el('div', { class: 'ink' }, el('div', { class: 'menubar' }, el('button', { onclick: () => menu() }, 'Levels'), el('button', { onclick: () => start(G.n) }, 'Restart'), pauseB, soundB, el('button', { onclick: () => help() }, 'Help')), el('div', { class: 'inktop' }, name, q, 'Time', time, 'Score', score), board));
      const close = () => { if (msg) msg.remove(); msg = null; last = 0; };
      const show = (...k) => { if (msg) msg.remove(); board.append(msg = el('div', { class: 'inkmsg' }, el('div', {}, k))); const b = $('.btn', msg); if (b) b.focus({ preventScroll: true }); };
      const btn = (t, f, dis) => el('button', { class: 'btn', onclick: f, disabled: !!dis }, t);
      const start = n => { G = new Game(n); G.sfx = s => { if (!muted && !win.el.hidden) OS.play(SFX[s]); }; close(); name.textContent = `Level ${n + 1}: ${LEVELS[n].name}`; };
      const pause = () => { if (G.state === 'play') show(el('h3', {}, 'Paused'), el('div', { class: 'row' }, btn('Resume', close))); };
      const menu = () => { const b = best(); show(el('h3', {}, 'Choose a level'), `Best total: ${total()} points`, el('div', { class: 'lvls' }, LEVELS.map((l, i) => { const x = btn(String(i + 1), () => start(i), i && b[i - 1] === undefined); x.title = `${l.name} (${l.tier})` + (b[i] !== undefined ? `, best ${b[i]}` : ''); if (b[i] !== undefined) x.append('★'); return x; })), G.state === 'play' ? el('div', { class: 'row' }, btn('Back to game', close)) : null); };
      const help = () => show(el('h3', {}, 'How to play'), el('p', {}, 'Draw ink lines with your mouse, pen or finger. Balls bounce off the ink, and each line works once.'), el('p', {}, 'Guide every ball into a hole of its own colour before time runs out. A wrong hole ends the level. Grey balls and grey holes are always safe, but score nothing.'), el('p', {}, 'Orange 200, blue 400, green 800, gold 1600. Every second left adds a point, and every broken brick adds 50.'), el('p', {}, 'Watch out for paint walls, colour filters, one-way walls, clock walls, keyholes and ramps.'), el('p', { style: 'color:#777' }, 'A tribute to the InkBall that came with Windows XP Tablet PC Edition.'), el('div', { class: 'row' }, btn('Play', close)));
      const finish = () => {
        const b = best();
        if (G.state === 'won') {
          const rec = b[G.n] === undefined || G.score > b[G.n]; if (rec) { b[G.n] = G.score; store.set('ink', b); }
          OS.unlock('ink1'); if (LEVELS.every((_, i) => b[i] !== undefined)) OS.unlock('inkall');
          const lastL = G.n === LEVELS.length - 1;
          show(el('h3', {}, lastL ? 'You finished InkBall!' : 'Level complete!'), `Score ${G.score}, including ${G.bonus} for time left.`, el('br'), rec ? 'New best for this level!' : `Your best is ${b[G.n]}.`, el('div', { class: 'row' }, lastL ? btn('Levels', menu) : btn('Next level', () => start(G.n + 1)), btn('Play again', () => start(G.n))));
        } else show(el('h3', {}, 'Game over'), G.why, el('div', { class: 'row' }, btn('Try again', () => start(G.n)), btn('Levels', menu)));
      };
      const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SIZE, (e.clientY - r.top) / r.height * SIZE]; };
      const add = p => { if (!G.cur) { G.cur = [p]; G.strokes.push(G.cur); return; } const l = G.cur[G.cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 4) G.cur.push(p); };
      cv.addEventListener('pointerdown', e => { if (e.button || G.state !== 'play' || msg) return; e.preventDefault(); pid = e.pointerId; cv.setPointerCapture(pid); G.cur = null; add(at(e)); });
      cv.addEventListener('pointermove', e => { if (e.pointerId === pid && G.state === 'play' && !msg) (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e).forEach(x => add(at(x))); });
      const up = e => { if (e.pointerId === pid) { pid = null; G.cur = null; } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      const fit = () => { const s = Math.max(120, Math.min(board.clientWidth - 8, board.clientHeight - 8)); cv.style.width = cv.style.height = s + 'px'; }; const ro = new ResizeObserver(fit); ro.observe(board);
      const frame = t => {
        raf = requestAnimationFrame(frame); if (win.el.hidden) { last = 0; return; }
        const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
        if (!msg) { const s = G.state; G.step(dt); if (s === 'play' && G.state !== 'play') finish(); }
        draw(g, G, bg); time.textContent = Math.ceil(G.time); score.textContent = G.score; qg.clearRect(0, 0, 400, 56); G.queue.forEach((c, i) => ball(qg, 28 + i * 46, 27, 18, c));
      };
      win.onhide = pause; const vis = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', vis);
      win.onclose = () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', vis); };
      const b = best(); let n = 0; while (n < LEVELS.length - 1 && b[n] !== undefined) n++;
      start(n); help(); raf = requestAnimationFrame(frame); win.game = () => G; win.start = start;
    }
  });
  return { Game, ball, COL };
})();
