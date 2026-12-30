// Solitaire (Klondike). Cards are drawn here: Inky plays the Jacks, Queens and Kings.
const Soli = (() => {
  const CW = 200, CH = 280, RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SUIT = ['spades', 'hearts', 'clubs', 'diamonds'], NAME = ['', 'Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'], red = s => s % 2 === 1;
  /* ---------- card art ---------- */
  const PIP = [new Path2D('M0-46C10-28 46-10 46 14 46 30 34 36 24 36 14 36 6 30 3 22 4 34 8 42 14 46H-14C-8 42-4 34-3 22-6 30-14 36-24 36-34 36-46 30-46 14-46-10-10-28 0-46z'), new Path2D('M0 44C-14 26-46 6-46-18-46-36-32-44-20-44-10-44-3-38 0-28 3-38 10-44 20-44 32-44 46-36 46-18 46 6 14 26 0 44z'), new Path2D('M0-47a21 21 0 0 1 15 35.500a21.500 21.500 0 1 1-10 33C6 34 9 42 14 46H-14C-9 42-6 34-5 21.500a21.500 21.500 0 1 1-10-33A21 21 0 0 1 0-47z'), new Path2D('M0-48C10-28 22-12 36 0 22 12 10 28 0 48-10 28-22 12-36 0-22-12-10-28 0-48z')];
  const pip = (g, s, x, y, k, flip) => { g.save(); g.translate(x, y); g.scale(k, flip ? -k : k); g.fillStyle = red(s) ? '#cf1d1d' : '#17172b'; g.fill(PIP[s]); g.restore(); };
  const plate = g => { g.fillStyle = '#fffdf6'; g.strokeStyle = '#7d8794'; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(1, 1, CW - 2, CH - 2, 14) : g.rect(1, 1, CW - 2, CH - 2); g.fill(); g.stroke(); };
  const L = 65, C = 100, R = 135, T = 52, SPOT = { 2: [[C, T], [C, 228]], 3: [[C, T], [C, 140], [C, 228]], 4: [[L, T], [R, T], [L, 228], [R, 228]], 5: [[L, T], [R, T], [C, 140], [L, 228], [R, 228]], 6: [[L, T], [R, T], [L, 140], [R, 140], [L, 228], [R, 228]] };
  SPOT[7] = [...SPOT[6], [C, 96]]; SPOT[8] = [...SPOT[7], [C, 184]]; SPOT[9] = [[L, T], [R, T], [L, 111], [R, 111], [C, 140], [L, 169], [R, 169], [L, 228], [R, 228]]; SPOT[10] = [[L, T], [R, T], [L, 111], [R, 111], [C, 81], [C, 199], [L, 169], [R, 169], [L, 228], [R, 228]];
  const DROP = new Path2D(Mines.drop), GOLD = '#f4c23a';
  const inky = (g, r, s) => { // one half of a court card, drawn upright around (0,0)-(84,84)
    const q = g.createRadialGradient(29, 25, 2, 40, 40, 58); (red(s) ? ['#ff9c8c', '#cf2a20', '#640a0c'] : ['#8d99ff', '#2f36b8', '#0e0f4a']).forEach((c, i) => q.addColorStop(i / 2, c)); g.lineJoin = g.lineCap = 'round'; g.fillStyle = q; g.strokeStyle = '#120a1c'; g.lineWidth = 2.2; g.fill(DROP); g.stroke(DROP);
    const p = (d, f, w) => { const P = new Path2D(d); if (f) { g.fillStyle = f; g.fill(P); } if (w) { g.lineWidth = w; g.stroke(P); } }; const ell = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    ell(32, 44, 7, 9, '#fff'); ell(53, 44, 7, 9, '#fff'); ell(34, 46, 3.5, 3.5, '#000'); ell(51, 46, 3.5, 3.5, '#000');
    if (r === 11) { p('M20 30Q22 6 48 8 66 10 65 29 42 20 20 30z', red(s) ? '#2c7a4b' : '#c8281e', 2); p('M19 31Q42 20 66 30L65 35Q42 26 21 36z', GOLD, 1.6); p('M60 14Q72-10 82 4 82 18 64 24z', '#fff6dc', 1.6); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(new Path2D('M35 60q9 6 16-1')); }
    if (r === 12) { p('M25 25L20 4 32 14 42-2 52 14 64 4 59 25Q42 19 25 25z', GOLD, 2); ell(42, 14, 3.2, 3.2, '#d8281e'); ell(21, 4, 2.6, 2.6, '#fff'); ell(42, -2, 2.6, 2.6, '#fff'); ell(63, 4, 2.6, 2.6, '#fff'); g.lineWidth = 2; g.strokeStyle = '#120a1c'; g.stroke(new Path2D('M25 40l-5-4M27 36l-4-5M60 40l5-4M58 36l4-5')); ell(24, 57, 4, 2.6, '#ff9fc0'); ell(61, 57, 4, 2.6, '#ff9fc0'); p('M37 60q5-3 5.500 0 .5-3 5.500 0-2 6-5.500 6T37 60z', '#ff4d6d', 0); }
    if (r === 13) { p('M20 24L16-2 29 9 42-8 55 9 68-2 64 24Q42 17 20 24z', GOLD, 2); p('M42 1l6 8-6 8-6-8z', '#d8281e', 1.2); p('M24 56Q32 60 42 56 53 60 61 56 64 76 42 84 20 76 24 56z', '#fff6e4', 2); p('M31 57Q38 50 42.500 56 47 50 55 57 48 62 42.500 58 37 62 31 57z', '#e8dcc0', 1.4); }
  };
  const court = (g, r, s) => {
    const x = 40, y = 20, w = 120, h = 240; g.fillStyle = red(s) ? '#fff1dc' : '#eaf0ff'; g.fillRect(x, y, w, h);
    for (let k = 0; k < 2; k++) { g.save(); g.translate(CW / 2, CH / 2); if (k) g.rotate(Math.PI); g.beginPath(); g.rect(-w / 2, -h / 2, w, h / 2); g.clip();
      g.save(); g.translate(-51, -98); g.scale(1.2, 1.2); inky(g, r, s); g.restore();
      g.fillStyle = red(s) ? '#a81a24' : '#23287e'; g.beginPath(); g.moveTo(-66, 0); g.lineTo(-66, -14); g.quadraticCurveTo(-44, -26, -28, -15); g.quadraticCurveTo(0, -5, 28, -15); g.quadraticCurveTo(44, -26, 66, -14); g.lineTo(66, 0); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3.5; g.stroke(); g.fillStyle = GOLD; for (let i = -2; i < 3; i++) { g.beginPath(); g.arc(i * 25, -5, 2.6, 0, 7); g.fill(); } g.restore(); }
    g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 140); g.lineTo(x + w, 140); g.stroke(); g.strokeStyle = '#34406e'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
  };
  const faces = {}, faceOf = (r, s) => faces[r + '-' + s] || (faces[r + '-' + s] = (() => {
    const c = el('canvas', { class: 'fc', width: CW, height: CH }), g = c.getContext('2d'); plate(g); if (r > 10) court(g, r, s); else if (r === 1) pip(g, s, C, 140, 1.05); else SPOT[r].forEach(([x, y]) => pip(g, s, x, y, .37, y > 140));
    for (let k = 0; k < 2; k++) { g.save(); if (k) { g.translate(CW, CH); g.rotate(Math.PI); } if (r > 10) { g.fillStyle = '#fffdf6'; g.fillRect(4, 14, 40, 76); } g.fillStyle = red(s) ? '#cf1d1d' : '#17172b'; g.font = 'bold 40px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; if (r === 10) { g.save(); g.translate(23, 44); g.scale(.72, 1); g.fillText('10', 0, 0); g.restore(); } else g.fillText(RANK[r], 23, 44); pip(g, s, 23, 66, .27); g.restore(); }
    return c; })());
  // large print for narrow screens: big number and suit on top, one big picture below
  const wide = {}, bigOf = (r, s) => wide[r + '-' + s] || (wide[r + '-' + s] = (() => {
    const c = el('canvas', { class: 'fc', width: CW, height: CH }), g = c.getContext('2d'); plate(g); g.fillStyle = red(s) ? '#cf1d1d' : '#17172b'; g.font = 'bold 92px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.save(); g.translate(r === 10 ? 60 : 52, 84); if (r === 10) g.scale(.88, 1); g.fillText(RANK[r], 0, 0); g.restore(); pip(g, s, 152, 52, .72);
    if (r > 10) { g.save(); g.translate(30, 116); g.scale(1.7, 1.7); inky(g, r, s); g.restore(); } else pip(g, s, 100, 186, 1.45); return c; })());
  const BACK = {
    inky: ['Inky', g => { const q = g.createLinearGradient(0, 0, CW, CH); q.addColorStop(0, '#3a45c8'); q.addColorStop(1, '#14165e'); g.fillStyle = q; g.fillRect(12, 12, CW - 24, CH - 24); g.save(); g.beginPath(); g.rect(12, 12, CW - 24, CH - 24); g.clip(); g.fillStyle = '#ffffff1f'; for (let y = 0; y < 9; y++) for (let x = 0; x < 7; x++) { g.save(); g.translate(x * 34 - (y % 2 ? 17 : 0) - 8, y * 34 - 6); g.scale(.32, .32); g.fill(DROP); g.restore(); } g.restore(); g.fillStyle = '#fffdf6'; g.beginPath(); g.ellipse(100, 140, 58, 64, 0, 0, 7); g.fill(); g.save(); g.translate(51, 88); g.scale(1.16, 1.16); inky(g, 0, 0); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(new Path2D('M34 60q9 7 17 0')); g.restore(); }],
    hill: ['Green Hill', g => { let q = g.createLinearGradient(0, 12, 0, 200); q.addColorStop(0, '#2565cf'); q.addColorStop(1, '#a9d4fb'); g.fillStyle = q; g.fillRect(12, 12, CW - 24, CH - 24); g.save(); g.beginPath(); g.rect(12, 12, CW - 24, CH - 24); g.clip(); g.fillStyle = '#ffffffd8'; for (const [x, y, r] of [[60, 66, 16], [80, 58, 21], [103, 66, 16], [130, 108, 12], [146, 102, 16], [163, 109, 12]]) { g.beginPath(); g.ellipse(x, y, r * 1.3, r * .75, 0, 0, 7); g.fill(); } g.fillStyle = '#3f8f35'; g.beginPath(); g.ellipse(30, 262, 120, 78, 0, 0, 7); g.fill(); q = g.createLinearGradient(0, 170, 0, 270); q.addColorStop(0, '#a4dc3c'); q.addColorStop(1, '#3d8a1c'); g.fillStyle = q; g.beginPath(); g.ellipse(140, 292, 150, 112, -.1, 0, 7); g.fill(); g.restore(); }],
    ruby: ['Ruby', g => { g.fillStyle = '#a81626'; g.fillRect(12, 12, CW - 24, CH - 24); g.save(); g.beginPath(); g.rect(12, 12, CW - 24, CH - 24); g.clip(); g.strokeStyle = '#ffd9a0a0'; g.lineWidth = 2.5; for (let i = -14; i < 26; i++) { g.beginPath(); g.moveTo(i * 20, 0); g.lineTo(i * 20 + CH, CH); g.moveTo(i * 20, 0); g.lineTo(i * 20 - CH, CH); g.stroke(); } g.restore(); g.strokeStyle = '#ffe2b0'; g.lineWidth = 4; g.strokeRect(20, 20, CW - 40, CH - 40); }]
  };
  const backs = {}, backOf = k => backs[k] || (backs[k] = (() => { const c = el('canvas', { width: CW, height: CH }), g = c.getContext('2d'); plate(g); BACK[k][1](g); return c; })());

  /* ---------- rules ---------- */
  // piles: 0 stock, 1 waste, 2-5 foundations, 6-12 columns. A card is {r, s, up}.
  class Game {
    constructor(draw = 1, rnd = Math.random) { this.draw = draw; this.p = Array.from({ length: 13 }, () => []); this.score = 0; this.time = 0; this.moves = 0; this.loops = 0; this.past = []; const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r < 14; r++) d.push({ r, s, up: false }); for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[d[i], d[j]] = [d[j], d[i]]; } for (let c = 0; c < 7; c++) for (let k = 0; k <= c; k++) { const x = d.pop(); x.up = k === c; this.p[6 + c].push(x); } this.p[0] = d; }
    pack() { return { p: this.p.map(a => a.map(c => (c.r + c.s * 13) * (c.up ? 1 : -1))), score: this.score, loops: this.loops }; }
    unpack(o) { const all = {}; this.p.flat().forEach(c => { all[c.r + c.s * 13] = c; }); this.p = o.p.map(a => a.map(v => { const n = Math.abs(v), c = all[n] || { r: (n - 1) % 13 + 1, s: Math.floor((n - 1) / 13) }; c.up = v > 0; return c; })); this.score = o.score; this.loops = o.loops || 0; }
    keep() { this.past.push(this.pack()); if (this.past.length > 400) this.past.shift(); this.moves++; }
    undo() { const o = this.past.pop(); if (!o) return false; this.unpack(o); this.moves++; return true; }
    add(v) { this.score = Math.max(0, this.score + v); }
    find(c) { for (let i = 0; i < 13; i++) { const k = this.p[i].indexOf(c); if (k >= 0) return [i, k]; } return null; }
    can(from, k, to) { // may the cards from position k of one pile go onto another?
      const a = this.p[from], c = a[k], t = this.p[to], top = t[t.length - 1]; if (!c || !c.up || from === to || !from || to < 2) return false; if (from < 6 && k !== a.length - 1) return false;
      if (to < 6) return k === a.length - 1 && (top ? top.s === c.s && top.r === c.r - 1 : c.r === 1); return top ? top.up && red(top.s) !== red(c.s) && top.r === c.r + 1 : c.r === 13;
    }
    move(from, k, to) { if (!this.can(from, k, to)) return false; this.keep(); this.p[to].push(...this.p[from].splice(k)); if (to < 6 && from >= 6 || to < 6 && from === 1) this.add(10); else if (from === 1) this.add(5); else if (from > 1 && from < 6 && to >= 6) this.add(-15); const a = this.p[from], top = a[a.length - 1]; if (from >= 6 && top && !top.up) { top.up = true; this.add(5); } return true; }
    deal() { const [s, w] = this.p; if (!s.length && !w.length) return false; this.keep(); if (s.length) for (let i = 0; i < this.draw && s.length; i++) { const c = s.pop(); c.up = true; w.push(c); } else { while (w.length) { const c = w.pop(); c.up = false; s.push(c); } this.loops++; if (this.draw === 1) this.add(-100); } return true; }
    get won() { return [2, 3, 4, 5].every(i => this.p[i].length === 13); }
    get easy() { return !this.won && !this.p[0].length && !this.p[1].length && this.p.slice(6).every(a => a.every(c => c.up)); }
    home(from) { const k = this.p[from].length - 1; for (let t = 2; t < 6; t++) if (this.can(from, k, t)) return t; return 0; }
    best(from, k) { const h = k === this.p[from].length - 1 && (from === 1 || from > 5) ? this.home(from) : 0; if (h) return h; let empty = 0; for (let t = 6; t < 13; t++) if (this.can(from, k, t)) { if (this.p[t].length) return t; if (!empty && !(from > 5 && k === 0)) empty = t; } return empty; }
    hint() { // a useful move: [from, position, to], 'deal' or null
      const srcs = [1, 6, 7, 8, 9, 10, 11, 12].filter(i => this.p[i].length); for (const f of srcs) { const h = this.home(f); if (h) return [f, this.p[f].length - 1, h]; }
      const runs = []; for (let f = 6; f < 13; f++) { const k = this.p[f].findIndex(c => c.up); if (k >= 0) runs.push([f, k]); } runs.sort((a, b) => b[1] - a[1]);
      for (const [f, k] of runs) for (let t = 6; t < 13; t++) if (this.can(f, k, t) && (k > 0 || this.p[t].length)) return [f, k, t];
      if (this.p[1].length) for (let t = 6; t < 13; t++) if (this.can(1, this.p[1].length - 1, t)) return [1, this.p[1].length - 1, t];
      return this.p[0].length || this.p[1].length ? 'deal' : null; }
    bonus() { return this.time > 30 ? Math.round(700000 / this.time) : 0; }
  }

  /* ---------- window ---------- */
  OS.register('solitaire', {
    title: 'Solitaire', icon: 'solitaire', w: 740, h: 600, minW: 320, minH: 360,
    build(body, win) {
      const opt = Object.assign({ draw: 1, back: 'inky', mute: false }, store.get('solopt', {})); if (!BACK[opt.back]) opt.back = 'inky'; const saveOpt = () => store.set('solopt', opt);
      let G, geo = {}, msg = null, tick = null, t0 = 0, drag = null, lastTap = [null, 0], auto = null, tipT = 0, fall = null, dead = false; const nodes = new Map();
      const felt = el('div', { class: 'felt' }), info = el('span', { role: 'status' }), sc = el('span'), tm = el('span');
      const undoB = el('button', { onclick: () => undo() }, 'Undo'), drawB = el('button', { title: 'Deal a new game turning this many cards at a time', onclick: () => { opt.draw = opt.draw === 1 ? 3 : 1; saveOpt(); fresh(); } }), soundB = el('button', { onclick: () => { opt.mute = !opt.mute; saveOpt(); menu(); } }), endB = el('button', { class: 'sel', onclick: () => finish() }, 'Finish!');
      body.append(el('div', { class: 'soli' }, el('div', { class: 'menubar' }, el('button', { onclick: () => fresh() }, 'Deal'), undoB, el('button', { onclick: () => tip() }, 'Hint'), drawB, el('button', { onclick: () => pickBack() }, 'Card backs'), soundB, el('button', { onclick: () => stats() }, 'Statistics'), el('button', { onclick: () => help() }, 'Help'), endB), felt, el('div', { class: 'sbar' }, info, sc, tm)));
      const menu = () => { drawB.textContent = opt.draw === 1 ? 'Draw one' : 'Draw three'; soundB.textContent = 'Sound: ' + (opt.mute ? 'off' : 'on'); };
      const sfx = n => { if (!opt.mute) OS.play(n); }, snap = () => sfx([[1500, 0, .025, .03, 'square'], [300, 0, .05, .05, 'triangle']]), swish = () => sfx([[900, 0, .03, .02, 'square'], [1300, .03, .03, .02, 'square']]);
      const hide = () => { if (msg) msg.remove(); msg = null; }, btn = (t, f) => el('button', { class: 'btn', onclick: f }, t), row = (...b) => el('div', { class: 'row' }, b), show = (...k) => { hide(); felt.append(msg = el('div', { class: 'inkmsg' }, el('div', {}, k))); const b = $('.btn', msg); if (b) b.focus({ preventScroll: true }); };
      const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, S = () => Object.assign({ played: 0, won: 0, time: 0, score: 0, run: 0, bestRun: 0 }, store.get('sol', {}));
      const stats = () => { const s = S(); show(el('h3', {}, 'Statistics'), el('dl', { class: 'facts2' }, [['Games played', s.played], ['Games won', s.won + (s.played ? ` (${Math.round(s.won / s.played * 100)}%)` : '')], ['Fastest win', s.time ? mmss(s.time) : 'not yet'], ['Best score', s.score || 'not yet'], ['Wins in a row', s.bestRun]].map(([a, b]) => [el('dt', {}, a), el('dd', {}, String(b))])), row(btn('OK', hide))); };
      const help = () => show(el('h3', {}, 'How to play'), el('p', {}, 'Move all 52 cards to the four piles at the top right, one suit each, from Ace up to King.'), el('p', {}, 'In the columns, build down in alternating colours, like a red 7 on a black 8. Only a King can go in an empty column.'), el('p', {}, el('b', {}, 'Mouse: '), 'drag cards, or double-click one to send it to its best place. ', el('b', {}, 'Touch: '), 'drag, or just tap a card.'), el('p', {}, el('b', {}, 'Keyboard: '), 'D deals, H gives a hint, Ctrl+Z undoes, Tab and Enter pick and play a card.'), el('p', {}, 'As in the original, a few deals cannot be won.'), row(btn('OK', hide)));
      const pickBack = () => show(el('h3', {}, 'Card backs'), el('div', { class: 'backs' }, Object.keys(BACK).map(k => { const c = el('canvas', { width: CW, height: CH }); c.getContext('2d').drawImage(backOf(k), 0, 0); return el('button', { class: k === opt.back ? 'sel' : '', 'aria-label': BACK[k][0], title: BACK[k][0], onclick: () => { opt.back = k; saveOpt(); wearBack(); pickBack(); } }, c); })), row(btn('OK', hide))); const wearBack = () => felt.style.setProperty('--back', `url(${backOf(opt.back).toDataURL()})`);

      /* table */
      const stockB = el('button', { class: 'slot', 'aria-label': 'Deal from the stock', onclick: e => { if (!e.detail) deal(); } }, '↻'), slots = [stockB, el('div', { class: 'slot' }), ...[0, 1, 2, 3].map(() => el('div', { class: 'slot' }, 'A')), ...Array.from({ length: 7 }, () => el('div', { class: 'slot' }))]; felt.append(...slots);
      const measure = () => { const W = felt.clientWidth, H = felt.clientHeight, m = Math.max(4, W * .014), w = Math.max(26, Math.min((W - m * 8) / 7, H / 4.3, 116)), h = w * 1.4, gap = Math.min((W - w * 7) / 8, w * .45), x0 = (W - w * 7 - gap * 6) / 2, top = Math.max(6, h * .1), xs = i => x0 + i * (w + gap); geo = { W, H, w, h, gap, top, big: w < 62, low: top + h * 1.16, x: [xs(0), xs(1), xs(3), xs(4), xs(5), xs(6), ...[0, 1, 2, 3, 4, 5, 6].map(xs)] };
        slots.forEach((s, i) => { Object.assign(s.style, { width: w + 'px', height: h + 'px', left: geo.x[i] + 'px', top: (i < 6 ? top : geo.low) + 'px', borderRadius: w * .07 + 'px', fontSize: w * .4 + 'px' }); }); };
      const spot = (i, k) => { const a = G.p[i]; if (i === 0) return [geo.x[0] + Math.min(4, Math.floor(k / 8)), geo.top - Math.min(4, Math.floor(k / 8))]; if (i === 1) { const n = G.draw === 3 ? Math.min(3, a.length) : 1, f = Math.max(0, k - (a.length - n)); return [geo.x[1] + f * geo.w * .24, geo.top]; } if (i < 6) return [geo.x[i], geo.top];
        const steps = a.map(c => geo.h * (c.up ? (geo.big ? .36 : .25) : .11)), sum = steps.slice(0, -1).reduce((p, q) => p + q, 0), f = Math.min(1, (geo.H - geo.low - geo.h - 6) / (sum || 1)); return [geo.x[i], geo.low + steps.slice(0, k).reduce((p, q) => p + q, 0) * Math.max(.2, f)]; };
      const face = c => geo.big ? bigOf(c.r, c.s) : faceOf(c.r, c.s);
      const node = c => { let n = nodes.get(c); if (!n) { n = el('div', { class: 'card', role: 'button' }, el('div', { class: 'cbk' }), face(c)); n.card = c; nodes.set(c, n); felt.append(n); } return n; };
      const place = (n, x, y) => { n.style.transform = `translate(${x}px,${y}px)`; };
      const paint = () => { G.p.forEach((a, i) => a.forEach((c, k) => { const n = node(c), top = k === a.length - 1, f = face(c); if (n.lastChild !== f) n.lastChild.replaceWith(f); const [x, y] = spot(i, k); n.style.width = geo.w + 'px'; n.style.height = geo.h + 'px'; n.style.zIndex = 10 + (i < 6 ? 0 : 60) + k; n.style.visibility = (i < 6 && k < a.length - 4) ? 'hidden' : ''; n.classList.toggle('up', c.up); n.tabIndex = c.up && (i > 5 || top) ? 0 : -1; n.setAttribute('aria-label', c.up ? `${NAME[c.r]} of ${SUIT[c.s]}` : 'Face-down card'); if (!drag || !drag.set.includes(n)) place(n, x, y); })); stockB.setAttribute('aria-label', G.p[0].length ? `Stock, ${G.p[0].length} cards. Deal` : 'Turn the waste over'); undoB.disabled = !G.past.length; endB.hidden = !G.easy || !!auto; sc.textContent = 'Score: ' + G.score; tm.textContent = 'Time: ' + mmss(G.time); };
      const say = t => { info.textContent = t || ''; };
      const clockOff = () => { clearInterval(tick); tick = null; }, clockOn = () => { if (tick || !G.live || G.won) return; t0 = performance.now() - G.time * 1000; tick = setInterval(() => { G.time = (performance.now() - t0) / 1000; tm.textContent = 'Time: ' + mmss(G.time); }, 500); };
      const saveGame = () => { store.set('solgame', G.live && !G.won ? { ...G.pack(), draw: G.draw, time: G.time, moves: G.moves } : null); };
      const began = () => { if (G.live) return; G.live = true; const s = S(); s.played++; store.set('sol', s); clockOn(); };
      const lose = () => { if (G && G.live && !G.won) { const s = S(); s.run = 0; store.set('sol', s); } }; // giving up a started game ends the streak
      const clean = () => { clockOff(); clearTimeout(auto); auto = null; if (fall) fall(); drag = null; untip(); hide(); say(''); };
      const fresh = () => { lose(); clean(); G = new Game(opt.draw); nodes.forEach(n => n.remove()); nodes.clear(); measure(); menu(); felt.classList.add('quick'); G.p.flat().forEach(c => { const n = node(c); place(n, geo.x[0], geo.top); n.style.width = geo.w + 'px'; n.style.height = geo.h + 'px'; }); void felt.offsetWidth; felt.classList.remove('quick'); paint(); saveGame(); swish(); };
      const done = () => { paint(); saveGame(); if (G.won) win_(); };
      const go = (f, k, t) => { const was = G.p[f].length; if (!G.move(f, k, t)) return false; began(); untip(); say(''); t < 6 ? sfx([[660 + G.p[t].length * 40, 0, .09, .05, 'triangle'], [1320 + G.p[t].length * 80, .03, .12, .03]]) : snap(); done(); return was; };
      const busy = () => !!(msg || auto || fall || G.won), deal = () => { if (busy()) return; if (G.deal()) { began(); untip(); say(''); swish(); done(); } }, undo = () => { if (msg || auto || fall || G.won) return; if (G.undo()) { untip(); say(''); swish(); done(); } };
      const send = c => { const at = G.find(c); if (!at || !c.up) return; const t = G.best(...at); if (t) go(at[0], at[1], t); else { say('No place for that card yet.'); sfx([[220, 0, .08, .05, 'triangle']]); } };
      const untip = () => { clearTimeout(tipT); felt.querySelectorAll('.tip').forEach(x => x.classList.remove('tip')); };
      const tip = () => { if (busy()) return; untip(); const h = G.hint(); if (!h) { say('No more moves. Undo a few, or deal again.'); return; } if (h === 'deal') { const s = G.p[0]; (s.length ? node(s[s.length - 1]) : stockB).classList.add('tip'); say(s.length ? 'Try turning over a card from the stock.' : 'Try turning the waste pile over.'); } else { const [f, k, t] = h, a = G.p[t]; node(G.p[f][k]).classList.add('tip'); (a.length ? node(a[a.length - 1]) : slots[t]).classList.add('tip'); say(`${NAME[G.p[f][k].r]} of ${SUIT[G.p[f][k].s]} can move.`); } tipT = setTimeout(untip, 2500); };
      const finish = () => { if (busy() || !G.easy) return; const step = () => { auto = null; if (G.won || dead) return; for (let f = 6; f < 13; f++) { const t = G.p[f].length && G.home(f); if (t) { auto = 1; const more = go(f, G.p[f].length - 1, t); if (more && !G.won) auto = setTimeout(step, 90); else auto = null; return; } } paint(); }; step(); };

      /* winning: the cards jump down and leave a trail, like the original */
      const cascade = end => {
        const k = Math.min(2, devicePixelRatio || 1), cv = el('canvas', { class: 'fall', width: geo.W * k, height: geo.H * k }), g = cv.getContext('2d'); g.scale(k, k); const list = []; for (let r = 13; r > 0; r--) for (let t = 2; t < 6; t++) list.push(G.p[t][r - 1]);
        nodes.forEach(n => { n.style.visibility = 'hidden'; }); const tops = [2, 3, 4, 5].map(t => ({ t, k: 12 })); for (const o of tops) g.drawImage(face(G.p[o.t][12]), geo.x[o.t], geo.top, geo.w, geo.h); felt.append(cv); say('Click to skip.');
        const fly = []; let raf, last = 0, acc = 0, n = 0, next = 0; const stop = () => { cancelAnimationFrame(raf); cv.remove(); fall = null; }; fall = () => { stop(); };
        const G0 = geo.H * 2.6, frame = now => { raf = requestAnimationFrame(frame); acc += last ? Math.min(.12, (now - last) / 1000) : 0; last = now; while (acc >= 1 / 60) { acc -= 1 / 60; next -= 1 / 60; if (next <= 0 && n < 52) { const c = list[n++], [t] = G.find(c), dir = Math.random() < .72 ? -1 : 1; fly.push({ c, x: geo.x[t], y: geo.top, vx: dir * geo.W * (.2 + Math.random() * .34), vy: -Math.random() * geo.H * .5 }); next = .15; if (c.r > 1) g.drawImage(face(G.p[t][c.r - 2]), geo.x[t], geo.top, geo.w, geo.h); }
          for (const f of fly) { f.vy += G0 / 60; f.x += f.vx / 60; f.y += f.vy / 60; if (f.y > geo.H - geo.h) { f.y = geo.H - geo.h; f.vy *= -.78; } g.drawImage(face(f.c), f.x, f.y, geo.w, geo.h); } for (let i = fly.length - 1; i >= 0; i--) if (fly[i].x < -geo.w || fly[i].x > geo.W) fly.splice(i, 1); }
          if (n >= 52 && !fly.length) { cancelAnimationFrame(raf); fall = stop; end(); } };
        cv.addEventListener('pointerdown', () => { cancelAnimationFrame(raf); fall = stop; end(); }, { once: true }); raf = requestAnimationFrame(frame);
      };
      const win_ = () => {
        clockOff(); const b = G.bonus(), total = G.score + b, s = S(), secs = Math.max(1, Math.round(G.time)), fast = !s.time || secs < s.time, high = total > s.score; s.won++; s.run++; s.bestRun = Math.max(s.bestRun, s.run); if (fast) s.time = secs; if (high) s.score = total; store.set('sol', s); saveGame();
        OS.unlock('sol1'); if (secs <= 240) OS.unlock('solfast'); if (G.draw === 3) OS.unlock('sol3'); sfx([[523, 0, .25, .08], [659, .12, .25, .08], [784, .24, .25, .08], [1046, .36, .3, .09], [1318, .5, .8, .08]]);
        const g = G; let told = false; const end = () => { if (told || G !== g || dead) return; told = true; say(''); show(el('h3', {}, 'You won!'), `Score ${total}${b ? `, including ${b} for speed` : ''}.`, el('br'), `Time ${mmss(secs)}${fast ? ', your fastest yet!' : ''}`, row(btn('Deal again', fresh))); }; setTimeout(() => { if (G !== g || dead) return; reducedMotion() ? end() : cascade(end); }, 350);
      };

      /* dragging */
      felt.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); });
      felt.addEventListener('pointerdown', e => {
        if (e.button || drag || busy()) return; if (e.target.closest('.slot') === stockB) { deal(); return; } const n = e.target.closest('.card'); if (!n) return; const c = n.card, at = G.find(c); if (!at) return; e.preventDefault(); const [i, k] = at; if (i === 0) { deal(); return; } if (!c.up || i < 6 && k !== G.p[i].length - 1) return;
        const r = felt.getBoundingClientRect(), set = G.p[i].slice(k).map(node); drag = { id: e.pointerId, i, k, c, set, sx: e.clientX, sy: e.clientY, r, from: set.map((_, j) => spot(i, k + j)), on: false, touch: e.pointerType !== 'mouse', dx: 0, dy: 0 }; try { felt.setPointerCapture(e.pointerId); } catch { }
      });
      felt.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; d.dx = e.clientX - d.sx; d.dy = e.clientY - d.sy; if (!d.on && Math.hypot(d.dx, d.dy) < 5) return; if (!d.on) { d.on = true; untip(); d.set.forEach((n, j) => { n.classList.add('drag'); n.style.zIndex = 200 + j; }); } d.set.forEach((n, j) => place(n, d.from[j][0] + d.dx, d.from[j][1] + d.dy)); });
      const release = (e, cancel) => {
        if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; d.set.forEach(n => n.classList.remove('drag')); if (cancel) { paint(); return; }
        if (!d.on) { const [c, t] = lastTap, now = performance.now(); if (d.touch || c === d.c && now - t < 420) { lastTap = [null, 0]; send(d.c); } else lastTap = [d.c, now]; return; }
        const x = d.from[0][0] + d.dx, y = d.from[0][1] + d.dy; let best = 0, area = 0; for (let t = 2; t < 13; t++) { if (!G.can(d.i, d.k, t)) continue; const a = G.p[t], [px, py] = a.length ? spot(t, a.length - 1) : [geo.x[t], t < 6 ? geo.top : geo.low], o = Math.max(0, geo.w - Math.abs(px - x)) * Math.max(0, geo.h * 1.25 - Math.abs(py - y)); if (o > area) { area = o; best = t; } }
        if (!best || !go(d.i, d.k, best)) paint();
      };
      felt.addEventListener('pointerup', e => release(e)); felt.addEventListener('pointercancel', e => release(e, true));
      const key = e => { if (OS.active !== win || win.el.hidden || e.altKey) return; const k = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); undo(); return; } if (e.ctrlKey || e.metaKey) return; if (k === 'd') deal(); else if (k === 'h') tip(); else if (k === 'escape' && msg && !G.won) hide(); else if ((k === 'enter' || k === ' ') && document.activeElement && document.activeElement.card) { e.preventDefault(); if (!busy()) send(document.activeElement.card); } }; addEventListener('keydown', key);
      const ro = new ResizeObserver(() => { if (!G || !felt.clientWidth) return; measure(); if (fall) return; felt.classList.add('quick'); paint(); void felt.offsetWidth; felt.classList.remove('quick'); }); ro.observe(felt);
      const rest = () => { clockOff(); saveGame(); }; win.onhide = rest; win.onshow = clockOn; const vis = () => { if (document.hidden) rest(); else if (!win.el.hidden) clockOn(); }; document.addEventListener('visibilitychange', vis);
      win.onclose = () => { dead = true; rest(); clearTimeout(auto); clearTimeout(tipT); if (fall) fall(); ro.disconnect(); removeEventListener('keydown', key); document.removeEventListener('visibilitychange', vis); };
      wearBack(); const old = store.get('solgame', null); if (old && old.p && old.p.flat().length === 52) { G = new Game(old.draw); opt.draw = old.draw; G.p = Array.from({ length: 13 }, () => []); G.unpack(old); G.time = old.time || 0; G.moves = old.moves || 0; G.live = true; measure(); menu(); paint(); say('Welcome back. Your last game is still here.'); clockOn(); } else fresh();
      win.game = () => G; win.api = { go, deal, undo, finish, send, paint, tip, fresh, node, spot, geo: () => geo, busy, win: win_ };
    }
  });
  return { Game, faceOf, bigOf, backOf, BACK };
})();
