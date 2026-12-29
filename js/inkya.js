// Inkya: a marble shooter with Inky, inspired by the original Zuma. This file holds the levels and the rules.
// Drawing lives in inkya-art.js, menus and controls in inkya-ui.js.
const Inkya = (() => {
  const W = 800, H = 600, R = 16, D = 32, SHOT = 1050;
  const spiral = (cx, cy, rx0, ry0, rx1, ry1, turns, from, n = 14) => Array.from({ length: Math.round(turns * n) + 1 }, (_, i, a) => { const k = i / Math.round(turns * n), t = from + k * turns * Math.PI * 2; return [cx + Math.cos(t) * (rx0 + (rx1 - rx0) * k), cy + Math.sin(t) * (ry0 + (ry1 - ry0) * k)]; });
  const flip = p => p.map(([x, y]) => [W - x, y]);
  const twinA = [[230, -40], [215, 70], [110, 110], [62, 210], [62, 400], [110, 500], [230, 545], [330, 500], [300, 410], [195, 390], [165, 300], [200, 215], [300, 175]];
  const twinB = [[-40, 100], [120, 92], [270, 88], [345, 130], [270, 180], [120, 180], [60, 235], [90, 300], [190, 320], [215, 395], [130, 430], [62, 480], [110, 548], [250, 550], [335, 505]];
  // theme, name, tracks, Inky's spot, colours, speed (px/s), points to fill the bar, ace time (s), coin spots
  const LEVELS = [
    { th: 'jungle', name: 'First Steps', tracks: [[[-40, 115], [150, 95], [400, 88], [620, 98], [728, 190], [738, 350], [660, 500], [420, 548], [190, 520], [80, 410], [95, 270], [220, 195], [400, 185], [560, 215]]], at: [400, 360], col: 4, speed: 27, goal: 1000, ace: 60, coins: [[45, 560], [755, 90], [640, 330]] },
    { th: 'jungle', name: 'Serpent Road', tracks: [[[840, 105], [600, 95], [350, 105], [120, 95], [62, 160], [130, 220], [330, 205], [560, 215], [710, 210], [745, 320], [710, 450], [560, 535], [360, 548], [160, 530], [75, 430], [120, 330], [230, 310]]], at: [430, 375], col: 4, speed: 29, goal: 1300, ace: 65, coins: [[755, 560], [45, 330], [235, 420]] },
    { th: 'jungle', name: 'Coiled Snake', tracks: [[[-40, 560], ...spiral(400, 325, 350, 232, 165, 118, 1.62, Math.PI * .8)]], at: [400, 325], col: 4, speed: 31, goal: 1600, ace: 75, coins: [[45, 80], [755, 80], [755, 565]] },
    { th: 'nazca', name: 'Two Rivers', tracks: [twinA, flip(twinA)], at: [400, 330], col: 4, speed: 22, goal: 2000, ace: 90, coins: [[400, 90], [45, 565], [755, 565]] },
    { th: 'nazca', name: 'The Knot', tracks: [[[-40, 480], [130, 500], [330, 540], [560, 540], [715, 460], [740, 300], [690, 150], [540, 90], [330, 95], [170, 130], [75, 240], [120, 370], [240, 440], [250, 555], [130, 575], [50, 550], [50, 420], [180, 300], [240, 215], [400, 175], [560, 200]]], at: [430, 340], col: 5, speed: 32, goal: 2200, ace: 95, coins: [[755, 565], [45, 90], [640, 340]] },
    { th: 'nazca', name: 'Mountain Zigzag', tracks: [[[-40, 230], [60, 130], [150, 95], [215, 200], [285, 210], [345, 95], [450, 92], [510, 205], [580, 205], [640, 95], [735, 130], [738, 260], [660, 330], [735, 420], [720, 530], [600, 545], [540, 480], [470, 540], [370, 552], [320, 480], [250, 540], [130, 548], [65, 470], [130, 390], [200, 330]]], at: [420, 345], col: 5, speed: 34, goal: 2500, ace: 100, coins: [[45, 80], [398, 160], [45, 330]] },
    { th: 'sun', name: 'Stone Steps', tracks: [[[400, -40], [400, 60], [300, 92], [110, 92], [62, 140], [62, 300], [62, 500], [110, 552], [400, 552], [690, 552], [740, 500], [740, 300], [740, 150], [690, 98], [560, 98], [500, 160], [400, 178], [200, 178], [150, 230], [150, 420], [200, 468], [400, 468], [600, 468], [650, 420], [650, 260]]], at: [400, 325], col: 5, speed: 40, goal: 2900, ace: 110, coins: [[610, 170], [100, 330], [695, 330]] },
    { th: 'sun', name: 'Twin Serpents', tracks: [twinB, flip(twinB)], at: [400, 330], col: 5, speed: 23, goal: 3200, ace: 120, coins: [[400, 80], [400, 560], [45, 360]] },
    { th: 'sun', name: 'Heart of the Sun', tracks: [[[840, 560], ...spiral(400, 328, 355, 236, 135, 98, 2.35, Math.PI * .2)]], at: [400, 328], col: 6, speed: 46, goal: 3600, ace: 130, coins: [[45, 80], [755, 80], [45, 565]] },
    { th: 'sky', name: 'Inti\'s Sky', tracks: [[[-40, 80], ...spiral(400, 328, 350, 236, 150, 105, 2.05, Math.PI * 1.2)]], at: [400, 328], col: 6, speed: 47, goal: 4500, ace: 160, coins: [], hidden: true }
  ];
  const TEMPLES = { jungle: 'Jungle Temple', nazca: 'Nazca Plain', sun: 'Temple of the Sun', sky: 'Beyond the Clouds' };

  // A smooth track with even spacing, so a distance s maps straight to a point
  class Path {
    constructor(pts) {
      const P = [pts[0], ...pts, pts[pts.length - 1]], raw = [];
      for (let i = 1; i < P.length - 2; i++) {
        const [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], k = (p, q) => Math.max(1, Math.hypot(p[0] - q[0], p[1] - q[1]) ** .5), t0 = 0, t1 = t0 + k(a, b), t2 = t1 + k(b, c), t3 = t2 + k(c, d);
        for (let j = 0; j < 60; j++) { const t = t1 + (t2 - t1) * j / 60, m = (p, q, x, y) => [0, 1].map(e => ((y - t) * p[e] + (t - x) * q[e]) / (y - x)), A = m(a, b, t0, t1), B = m(b, c, t1, t2), C = m(c, d, t2, t3); raw.push(m(m(A, B, t0, t2), m(B, C, t1, t3), t1, t2)); }
      }
      raw.push(pts[pts.length - 1]); this.p = [raw[0]]; let need = 2, last = raw[0];
      for (let i = 1; i < raw.length; i++) { let d = Math.hypot(raw[i][0] - last[0], raw[i][1] - last[1]); while (d >= need) { const k = need / d; last = [last[0] + (raw[i][0] - last[0]) * k, last[1] + (raw[i][1] - last[1]) * k]; this.p.push(last); d -= need; need = 2; } need -= d; last = raw[i]; }
      this.L = (this.p.length - 1) * 2; this.tun = [];
      // where the track crosses itself, the earlier pass goes underground
      const hit = []; for (let i = 0; i < this.p.length; i += 3) for (let j = i + 60; j < this.p.length; j += 3) if (Math.hypot(this.p[i][0] - this.p[j][0], this.p[i][1] - this.p[j][1]) < 40) { hit.push(i * 2); break; }
      for (const s of hit) { const t = this.tun[this.tun.length - 1]; if (t && s - t[1] < 60) t[1] = s + 14; else this.tun.push([s - 14, s + 14]); }
    }
    at(s) { const n = this.p.length - 1, k = s / 2; if (k <= 0) { const a = this.p[0], t = this.ang(0); return [a[0] + Math.cos(t) * s, a[1] + Math.sin(t) * s]; } if (k >= n) return this.p[n]; const i = Math.floor(k), f = k - i, a = this.p[i], b = this.p[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    ang(s) { const n = this.p.length - 1, i = Math.max(2, Math.min(n - 2, Math.round(s / 2))), a = this.p[i - 2], b = this.p[i + 2]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }
    under(s) { return this.tun.some(t => s > t[0] && s < t[1]); }
  }

  const sp = (a, b) => R * (a.g + b.g);
  class Chain {
    constructor(path) { this.path = path; this.balls = []; this.rush = true; this.kick = null; this.lastS = 0; this.lastC = -1; }
    get front() { return this.balls.length ? this.balls[this.balls.length - 1].s : 0; }
    joined(i) { const b = this.balls; return b[i].s - b[i - 1].s <= sp(b[i - 1], b[i]) + .6; }
    seg(i) { let a = i, z = i; while (a > 0 && this.joined(a)) a--; while (z < this.balls.length - 1 && this.joined(z + 1)) z++; return [a, z]; }
  }

  class Game {
    constructor(n, o = {}) {
      const L = this.lv = LEVELS[n]; this.n = n; this.rnd = o.rnd || Math.random; this.endless = !!o.endless; this.rank = 1;
      this.chains = L.tracks.map(t => new Chain(t.path || (t.path = new Path(t)))); this.colours = this.endless ? 4 : L.col; this.speed = this.endless ? L.speed * .85 : L.speed; this.goal = this.endless ? 1000 : L.goal;
      this.x = L.at[0]; this.y = L.at[1]; this.aim = -Math.PI / 2; this.score = 0; this.bar = 0; this.full = false; this.time = 0; this.state = 'play'; this.shots = []; this.coin = null; this.coinT = 9; this.powT = 7;
      this.slow = 0; this.back = 0; this.acc = 0; this.load = 0; this.streak = 0; this.stats = { combo: 0, streak: 0, gaps: 0, coins: 0 }; this.spin = 0; this.fx = () => { };
      this.cur = this.pick(); this.next = this.pick();
    }
    all() { return this.chains.flatMap(c => c.balls); }
    pick() { const seen = [...new Set(this.all().map(b => b.c))]; return seen.length ? seen[Math.floor(this.rnd() * seen.length)] : Math.floor(this.rnd() * this.colours); }
    swap() { if (this.state !== 'play' || this.load > 0) return; [this.cur, this.next] = [this.next, this.cur]; this.fx('swap'); }
    shoot() {
      if (this.state !== 'play' || this.load > 0 || this.chains.some(c => c.rush && c.front < c.path.L * .1)) return false;
      const c = Math.cos(this.aim), s = Math.sin(this.aim); this.shots.push({ x: this.x + c * 38, y: this.y + s * 38, vx: c, vy: s, c: this.cur, gaps: new Map(), roll: 0 });
      this.cur = this.next; this.next = this.pick(); this.load = this.acc > 0 ? .13 : .2; this.fx('shoot'); return true;
    }
    add(points, x, y, label) { this.score += points; if (!this.full) this.bar = Math.min(1, this.bar + points / this.goal); if (label !== null) this.fx('text', { x, y, text: label || '+' + points, big: !!label }); }
    spawn(ch) { const r = this.rnd(); let c = ch.lastC >= 0 && r < .42 ? ch.lastC : Math.floor(this.rnd() * this.colours); if (c === ch.lastC) ch.run = (ch.run || 1) + 1; else ch.run = 1; if (ch.run > 4) { c = (c + 1) % this.colours; ch.run = 1; } ch.lastC = c; return { c, g: 1, s: 0 }; }

    // what would a shot in this direction touch? used by the aim guide
    ray(ang, from = 38) { const c = Math.cos(ang), s = Math.sin(ang); for (let d = from; d < 1000; d += 6) { const x = this.x + c * d, y = this.y + s * d, h = this.touch(x, y); if (h) return { ...h, x, y, d }; if (x < -20 || y < 20 || x > W + 20 || y > H + 20) return { x, y, d }; } return { x: this.x, y: this.y, d: 0 }; }
    touch(x, y) {
      let best = null, bd = D * .88; for (const ch of this.chains) for (let i = 0; i < ch.balls.length; i++) { const b = ch.balls[i]; if (b.s < -R || ch.path.under(b.s)) continue; const p = ch.path.at(b.s), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = { ch, i }; } }
      if (best) { const b = best.ch.balls[best.i], p = best.ch.path.at(b.s), t = best.ch.path.ang(b.s); best.ahead = (x - p[0]) * Math.cos(t) + (y - p[1]) * Math.sin(t) > 0; }
      return best;
    }
    run(ch, i) { const b = ch.balls, c = b[i].c; let a = i, z = i; while (a > 0 && b[a - 1].c === c && ch.joined(a)) a--; while (z < b.length - 1 && b[z + 1].c === c && ch.joined(z + 1)) z++; return [a, z]; }

    match(ch, i, combo, shot) {
      const [a, z] = this.run(ch, i), n = z - a + 1; if (n < 3) return false;
      const gone = ch.balls.slice(a, z + 1), mid = ch.path.at((gone[0].s + gone[n - 1].s) / 2); let pts = n * 10; const notes = [];
      if (combo) { pts += combo * 100; notes.push('Combo x' + (combo + 1)); this.stats.combo = Math.max(this.stats.combo, combo + 1); }
      if (shot) { this.streak++; this.stats.streak = Math.max(this.stats.streak, this.streak); if (this.streak >= 5) { pts += this.streak * 10 + 50; notes.push('Chain x' + this.streak); }
        if (shot.gaps.size) { let g = 0; for (const v of shot.gaps.values()) g += Math.max(10, Math.round((500 - (v - 64) * 1.7) / 10) * 10); pts += g * shot.gaps.size; this.stats.gaps++; notes.push(shot.gaps.size > 1 ? 'Double gap!' : 'Gap bonus!'); } }
      this.fx('clear', { combo, n, streak: this.streak, gap: !!(shot && shot.gaps.size) }); this.remove(ch, gone, combo);
      this.add(pts, mid[0], mid[1], notes.length ? notes.join('  ') + '\n+' + pts : '+' + pts);
      for (const b of gone) if (b.pow) this.power(b.pow, b.at);
      return true;
    }
    remove(ch, gone, combo) {
      for (const b of gone) { const p = b.at = ch.path.at(b.s); if (!ch.path.under(b.s)) this.fx('pop', { x: p[0], y: p[1], c: b.c }); }
      ch.lastS = gone[gone.length - 1].s; const set = new Set(gone);
      ch.balls.forEach((b, i) => { if (i && !set.has(b) && set.has(ch.balls[i - 1])) { b.combo = combo + 1; b.pull = 0; } }); ch.balls = ch.balls.filter(b => !set.has(b));
    }
    power(k, at) {
      this.fx('power', { k, x: at[0], y: at[1] });
      if (k === 'slow') this.slow = 8; else if (k === 'back') this.back = 1.7; else if (k === 'acc') this.acc = 10;
      else for (const ch of this.chains) { const hit = ch.balls.filter(b => { const p = ch.path.at(b.s); return b.s > 0 && Math.hypot(p[0] - at[0], p[1] - at[1]) < 88; }); if (hit.length) { this.remove(ch, hit, 0); this.add(hit.length * 10, at[0], at[1], null); for (const b of hit) if (b.pow && b.pow !== 'bomb') this.power(b.pow, b.at); } }
    }

    stepChain(ch, dt) {
      const L = ch.path.L, start = L * (this.lv.tracks.length > 1 ? .24 : .3); let v = this.speed * (this.slow > 0 ? .4 : 1) * (ch.front > L * .8 ? .7 : 1);
      if (ch.rush) { v = Math.max(v, Math.min(620, (start - ch.front) * 3)); if (ch.front >= start - 8) ch.rush = false; }
      if (!this.full) while (!ch.balls.length || ch.balls[0].s >= -R) { const b = this.spawn(ch); b.s = ch.balls.length ? ch.balls[0].s - D : -D; ch.balls.unshift(b); }
      const B = ch.balls, n = B.length; if (!n) return; let held = false;
      if (this.back > 0) { const [a] = ch.seg(n - 1); for (let i = a; i < n; i++) B[i].s -= 135 * dt; for (let i = n - 2; i >= 0; i--) B[i].s = Math.min(B[i].s, B[i + 1].s - sp(B[i], B[i + 1])); held = a === 0; }
      if (ch.kick) { const k = ch.kick, i = B.indexOf(k.b); k.t -= dt; if (i >= 0) { const [a, z] = ch.seg(i); for (let j = a; j <= z; j++) B[j].s -= k.v * dt; for (let j = a - 1; j >= 0; j--) B[j].s = Math.min(B[j].s, B[j + 1].s - sp(B[j], B[j + 1])); if (a === 0) held = true; } if (k.t <= 0 || i < 0) ch.kick = null; }
      if (!held) B[0].s += v * dt;
      for (let i = 1; i < n; i++) B[i].s = Math.max(B[i].s, B[i - 1].s + sp(B[i - 1], B[i]));
      const met = [];
      for (let i = 1; i < n; i++) if (!ch.joined(i) && B[i].c === B[i - 1].c && B[i].g === 1 && B[i - 1].g === 1) {
        const b = B[i], [, z] = ch.seg(i), gap = b.s - B[i - 1].s - D; b.pull = Math.min(900, (b.pull || 140) + 1500 * dt); const m = Math.min(gap, b.pull * dt); for (let j = i; j <= z; j++) B[j].s -= m;
        if (gap - m < .5) { met.push(b); ch.kick = { b, t: .28, v: Math.min(210, b.pull * .35) }; b.pull = 0; }
      }
      const done = []; for (const b of B) if (b.g < 1 && (b.g = Math.min(1, b.g + dt / .11)) === 1) done.push(b);
      for (const b of met) { const i = ch.balls.indexOf(b), k = b.combo || 0; b.combo = 0; if (i >= 0) { this.fx('knock'); this.match(ch, i, k, null); } }
      for (const b of done) { const i = ch.balls.indexOf(b); if (i >= 0 && !this.match(ch, i, 0, b.shot)) this.streak = 0; b.shot = null; }
    }
    stepShot(s, dt) { // true while still flying
      const dist = SHOT * (this.acc > 0 ? 1.4 : 1) * dt, n = Math.ceil(dist / 7);
      for (let k = 0; k < n; k++) {
        s.x += s.vx * dist / n; s.y += s.vy * dist / n; s.roll += dist / n / R;
        if (this.coin && Math.hypot(this.coin.x - s.x, this.coin.y - s.y) < 30) { const v = 500 + this.n % 3 * 100; this.stats.coins++; this.add(v, this.coin.x, this.coin.y, 'Gold! +' + v); this.fx('coin', this.coin); this.coin = null; }
        const h = this.touch(s.x, s.y);
        if (h) {
          const b = h.ch.balls[h.i]; for (const [e] of [...s.gaps]) if (e === b || e === h.ch.balls[h.i + 1]) s.gaps.delete(e); // landing inside a gap does not count as passing through it
          h.ch.balls.splice(h.ahead ? h.i + 1 : h.i, 0, { c: s.c, g: 0, s: b.s + (h.ahead ? 1 : -1) * R * b.g, from: [s.x, s.y], shot: s }); this.fx('hit'); return false;
        }
        for (const ch of this.chains) for (let i = 1; i < ch.balls.length; i++) { const a = ch.balls[i - 1], b = ch.balls[i], w = b.s - a.s; if (w < D * 1.6 || s.gaps.has(b)) continue; for (let q = Math.max(0, a.s + R); q < b.s - R; q += 8) { if (ch.path.under(q)) continue; const p = ch.path.at(q); if (Math.abs(p[0] - s.x) < 9 && Math.abs(p[1] - s.y) < 9) { s.gaps.set(b, w); break; } } }
        if (s.x < -30 || s.y < 10 || s.x > W + 30 || s.y > H + 30) { this.streak = 0; return false; }
      }
      return true;
    }
    step(dt) {
      if (this.state === 'dying') { this.spin += dt * 14; for (const ch of this.chains) { ch.balls.forEach(b => { b.s += 760 * dt; }); ch.balls = ch.balls.filter(b => b.s < ch.path.L); } if (this.chains.every(c => !c.balls.length)) this.state = 'lost'; return; }
      if (this.state === 'bonus') { this.flame.t -= dt; if (this.flame.t <= 0) { this.flame.t = .07; const f = this.flame; let on = false; f.s.forEach((s, i) => { const P = this.chains[i].path; if (s < P.L) { on = true; const p = P.at(s); this.add(100, p[0], p[1], null); this.fx('flame', { x: p[0], y: p[1] }); f.s[i] += 62; } }); if (!on) this.state = 'won'; } return; }
      if (this.state !== 'play') return;
      this.time += dt; for (const k of ['slow', 'back', 'acc', 'load']) this[k] = Math.max(0, this[k] - dt);
      for (const ch of this.chains) this.stepChain(ch, dt);
      this.shots = this.shots.filter(s => this.stepShot(s, dt));
      const seen = new Set(this.all().map(b => b.c)); if (seen.size) for (const k of ['cur', 'next']) if (!seen.has(this[k])) this[k] = this.pick();
      if ((this.powT -= dt) <= 0) { this.powT = 6 + this.rnd() * 6; const ok = this.chains.flatMap(ch => ch.balls.filter(b => b.s > 40 && !b.pow && !ch.path.under(b.s))); if (ok.length) { const b = ok[Math.floor(this.rnd() * ok.length)]; b.pow = ['slow', 'back', 'acc', 'bomb'][Math.floor(this.rnd() * 4)]; b.powT = 15; } }
      for (const b of this.all()) if (b.pow && (b.powT -= dt) <= 0) b.pow = null;
      if (this.coin) { if ((this.coin.t -= dt) <= 0) this.coin = null; } else if (this.lv.coins.length && (this.coinT -= dt) <= 0) { this.coinT = 14 + this.rnd() * 10; const p = this.lv.coins[Math.floor(this.rnd() * this.lv.coins.length)]; this.coin = { x: p[0], y: p[1], t: 9 }; }
      if (this.bar >= 1 && !this.full) {
        if (this.endless) { this.rank++; this.bar = 0; this.goal = Math.min(4000, this.goal + 250); this.speed *= 1.1; this.colours = Math.min(6, 4 + Math.floor((this.rank - 1) / 3)); this.back = 1.7; this.fx('full', { text: 'Level ' + this.rank }); }
        else { this.full = true; if (this.chains.some(c => c.front > c.path.L * .5)) { this.back = 1.7; this.slow = 8; } this.fx('full', { text: 'INKYA!' }); }
      }
      if (this.chains.some(c => c.front >= c.path.L - 6)) { this.state = 'dying'; this.shots = []; this.fx('lose'); return; }
      if (this.full && this.chains.every(c => !c.balls.length)) { this.shots = []; this.ace = this.time < this.lv.ace; if (this.ace) this.score += this.aceBonus = 500 + Math.round((this.lv.ace - this.time) * 40); this.state = 'bonus'; this.flame = { t: 0, s: this.chains.map(c => Math.max(0, c.lastS)) }; this.fx('win'); }
    }
    danger() { return Math.max(...this.chains.map(c => (c.front / c.path.L - .72) / .28), 0); }
  }
  return { Game, Path, LEVELS, TEMPLES, W, H, R, D };
})();
