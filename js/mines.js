// Minesweeper, with Inky as the face button. First click is always safe and always opens an area.
const Mines = (() => {
  const LV = { beginner: ['Beginner', 9, 9, 10], intermediate: ['Intermediate', 16, 16, 40], expert: ['Expert', 30, 16, 99] };
  const drop = 'M42 6C50 20 72 28 74 50c1 16-8 24-18 24-4 0-5 5-14 5s-10-5-14-5C17 74 9 65 10 50 12 28 34 20 42 6z';
  const eyes = '<ellipse cx="32" cy="44" rx="7" ry="9" fill="#fff"/><ellipse cx="53" cy="44" rx="7" ry="9" fill="#fff"/>';
  const FACE = {
    ok: eyes + '<circle cx="34" cy="46" r="3.500"/><circle cx="51" cy="46" r="3.500"/><path d="M34 60q9 7 17 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    oh: eyes + '<circle cx="33" cy="42" r="3"/><circle cx="52" cy="42" r="3"/><ellipse cx="42.500" cy="62" rx="4.500" ry="5.500" fill="#fff"/>',
    dead: '<path d="M26 38l11 11M37 38L26 49M48 38l11 11M59 38L48 49" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M33 64q9-8 19 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    win: '<path d="M20 38h45l-2 11q-2 5-8 5-7 0-9-8h-7q-2 8-9 8-6 0-8-5z" fill="#0b0b1c" stroke="#fff" stroke-width="1.500"/><path d="M26 41l5 6M50 41l5 6" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M32 60h21q-2 10-10.500 10T32 60z" fill="#fff"/>'
  };
  const face = k => `<svg viewBox="4 2 76 80" aria-hidden="true"><defs><radialGradient id="mf${k}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7f8cff"/><stop offset=".5" stop-color="#2f36b8"/><stop offset="1" stop-color="#0e0f4a"/></radialGradient></defs><path d="${drop}" fill="url(#mf${k})" stroke="#0a0a33" stroke-width="2"/><path d="M27 30q5-8 11-12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/>${FACE[k]}</svg>`;
  // seven-segment counter, always three characters
  const SEG = { 0: 119, 1: 36, 2: 93, 3: 109, 4: 46, 5: 107, 6: 123, 7: 37, 8: 127, 9: 111, '-': 8 }, BAR = ['M3 1h8l-2 2.500H5z', 'M1 3l2.500 2v5L1 12z', 'M13 3l-2.500 2v5l2.500 2z', 'M3 13l2-1.300h4l2 1.300-2 1.300H5z', 'M1 14l2.500 2v5L1 23z', 'M13 14l-2.500 2v5l2.500 2z', 'M3 25h8l-2-2.500H5z'];
  const led = v => { const s = v < 0 ? '-' + String(Math.min(99, -v)).padStart(2, '0') : String(Math.min(999, v)).padStart(3, '0'); return `<svg viewBox="0 0 44 26" aria-hidden="true"><path fill="#000" d="M0 0h44v26H0z"/>${[...s].map((c, i) => `<g transform="translate(${1 + i * 14.500})">${BAR.map((d, b) => `<path d="${d}" fill="${SEG[c] >> b & 1 ? '#ff2a1c' : '#2b0402'}"/>`).join('')}</g>`).join('')}</svg>`; };

  class Game {
    constructor(w, h, m, rnd = Math.random) { Object.assign(this, { w, h, m, rnd, n: w * h, state: 'ready', opened: 0, flags: 0 }); this.mine = Array(this.n).fill(false); this.open = Array(this.n).fill(false); this.flag = Array(this.n).fill(false); this.num = Array(this.n).fill(0); }
    near(i) { const x = i % this.w, y = Math.floor(i / this.w), a = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if ((dx || dy) && X >= 0 && Y >= 0 && X < this.w && Y < this.h) a.push(Y * this.w + X); } return a; }
    lay(i) { const safe = new Set([i, ...this.near(i)]), a = []; for (let k = 0; k < this.n; k++) if (!safe.has(k)) a.push(k); for (let k = 0; k < this.m; k++) { const j = k + Math.floor(this.rnd() * (a.length - k));[a[k], a[j]] = [a[j], a[k]]; this.mine[a[k]] = true; } for (let k = 0; k < this.n; k++) this.num[k] = this.near(k).filter(q => this.mine[q]).length; this.state = 'play'; }
    // opens a square, or the squares around a number whose flags are all placed; returns what changed
    dig(i) {
      if (this.state === 'won' || this.state === 'lost') return []; if (this.state === 'ready') { if (this.flag[i]) return []; this.lay(i); }
      let todo; if (this.open[i]) { const a = this.near(i); if (!this.num[i] || a.filter(q => this.flag[q]).length !== this.num[i]) return []; todo = a.filter(q => !this.open[q] && !this.flag[q]); } else { if (this.flag[i]) return []; todo = [i]; }
      const did = [], bad = todo.filter(q => this.mine[q]); if (bad.length) { this.state = 'lost'; this.hit = bad; return bad; }
      while (todo.length) { const q = todo.pop(); if (this.open[q] || this.flag[q]) continue; this.open[q] = true; this.opened++; did.push(q); if (!this.num[q]) todo.push(...this.near(q)); }
      if (this.opened === this.n - this.m) { this.state = 'won'; this.flag = this.mine.slice(); this.flags = this.m; } return did;
    }
    mark(i) { if (this.open[i] || this.state === 'won' || this.state === 'lost') return false; this.flag[i] = !this.flag[i]; this.flags += this.flag[i] ? 1 : -1; return true; }
  }

  OS.register('mines', {
    title: 'Minesweeper', icon: 'mines', w: 320, h: 440, minW: 270, minH: 330,
    build(body, win) {
      let lv = store.get('minelv', 'beginner'), G, cells = [], time = 0, tick = null, t0 = 0, flagging = false, muted = store.get('minemute', false), press = null, hold = 0, cur = 0, msg = null; if (!LV[lv]) lv = 'beginner';
      const sfx = n => { if (!muted) OS.play(n); }, best = () => store.get('mines', {});
      const left = el('div', { class: 'mled', role: 'status' }), clock = el('div', { class: 'mled' }), inky = el('button', { class: 'mface', 'aria-label': 'New game', title: 'New game', onclick: () => fresh() });
      const grid = el('div', { class: 'mgrid', role: 'grid', 'aria-label': 'Minefield' }), wrap = el('div', { class: 'mwrap' }, el('div', { class: 'mbox' }, el('div', { class: 'mhead' }, left, inky, clock), grid));
      const lvB = Object.keys(LV).map(k => el('button', { onclick: () => { lv = k; store.set('minelv', k); fresh(); size(); } }, LV[k][0])), flagB = el('button', { title: 'When on, a click or tap places a flag', onclick: () => { flagging = !flagging; paintMenu(); } }), soundB = el('button', { onclick: () => { muted = !muted; store.set('minemute', muted); paintMenu(); } });
      body.append(el('div', { class: 'mines' }, el('div', { class: 'menubar' }, lvB, flagB, soundB, el('button', { onclick: () => scores() }, 'Best times'), el('button', { onclick: () => help() }, 'Help')), wrap));
      const paintMenu = () => { flagB.textContent = 'Flag mode: ' + (flagging ? 'on' : 'off'); flagB.classList.toggle('sel', flagging); flagB.setAttribute('aria-pressed', flagging); soundB.textContent = 'Sound: ' + (muted ? 'off' : 'on'); Object.keys(LV).forEach((k, i) => lvB[i].classList.toggle('sel', k === lv)); };
      const show = (...k) => { hide(); wrap.append(msg = el('div', { class: 'inkmsg' }, el('div', {}, k))); const b = $('.btn', msg); if (b) b.focus({ preventScroll: true }); }, hide = () => { if (msg) { msg.remove(); msg = null; } }, btn = (t, f) => el('button', { class: 'btn', onclick: f }, t), row = (...b) => el('div', { class: 'row' }, b);
      const help = () => show(el('h3', {}, 'How to play'), el('p', {}, 'Open every square that has no mine. A number tells you how many mines touch that square.'), el('p', {}, el('b', {}, 'Mouse: '), 'left click opens, right click places a flag. Click a number to open the squares around it once its flags are placed.'), el('p', {}, el('b', {}, 'Touch: '), 'tap opens, press and hold places a flag. Flag mode swaps them.'), el('p', {}, el('b', {}, 'Keyboard: '), 'arrows move, Enter opens, Space places a flag.'), el('p', {}, 'Your first click is always safe. Click Inky for a new game.'), row(btn('OK', hide)));
      const scores = () => { const b = best(); show(el('h3', {}, 'Best times'), el('dl', { class: 'facts2' }, Object.keys(LV).map(k => [el('dt', {}, LV[k][0]), el('dd', {}, b[k] ? b[k] + ' seconds' : 'not yet')])), row(btn('OK', hide))); };
      const mood = k => { if (inky.dataset.k !== k) { inky.dataset.k = k; inky.innerHTML = face(k); } };
      const counters = () => { left.innerHTML = led(G.m - G.flags); left.setAttribute('aria-label', `${G.m - G.flags} mines left`); clock.innerHTML = led(time); clock.setAttribute('aria-label', time + ' seconds'); };
      const paint = i => { const c = cells[i], o = G.open[i], over = G.state === 'lost'; let k = 'mc', txt = '', say = 'hidden';
        if (o) { k += ' op'; txt = G.num[i] || ''; if (txt) k += ' n' + txt; say = txt ? txt + ' nearby' : 'empty'; } else if (over && G.mine[i] && !G.flag[i]) { k += ' op bomb' + (G.hit.includes(i) ? ' hit' : ''); say = 'mine'; } else if (over && G.flag[i] && !G.mine[i]) { k += ' op bomb wrong'; say = 'wrong flag'; } else if (G.flag[i]) { k += ' fl'; say = 'flag'; }
        c.className = k; c.textContent = txt; c.setAttribute('aria-label', `Row ${Math.floor(i / G.w) + 1}, column ${i % G.w + 1}, ${say}`); };
      const stop = () => { clearInterval(tick); tick = null; }, run = () => { stop(); t0 = performance.now() - time * 1000; tick = setInterval(() => { const t = Math.min(999, Math.floor((performance.now() - t0) / 1000)); if (t !== time) { time = t; counters(); } }, 200); };
      const fresh = () => {
        stop(); hide(); time = 0; let [, w, h, m] = LV[lv]; if (w > h && wrap.clientWidth < wrap.clientHeight * .8) [w, h] = [h, w]; // tall screens get a tall field
        G = new Game(w, h, m); cur = 0; grid.style.setProperty('--w', w); cells = Array.from({ length: G.n }, (_, i) => el('button', { class: 'mc', tabIndex: i ? -1 : 0, 'data-i': i })); grid.replaceChildren(...cells); cells.forEach((_, i) => paint(i)); mood('ok'); counters(); paintMenu(); fit();
      };
      const after = (did, was) => {
        if (was === 'ready' && G.state === 'play' || was === 'ready' && G.state === 'won') { time = 0; run(); }
        if (G.state === 'lost') { stop(); cells.forEach((_, i) => paint(i)); mood('dead'); sfx([[90, 0, .5, .2, 'triangle'], [60, .02, .7, .2], [140, 0, .2, .08, 'sawtooth']]); OS.unlock('boom'); return; }
        did.forEach(paint); if (did.length) sfx(did.length > 1 ? [[520, 0, .06, .05, 'triangle'], [780, .04, .08, .04, 'triangle']] : [[620, 0, .05, .05, 'triangle']]);
        if (G.state === 'won') { stop(); const t = Math.max(1, Math.ceil((performance.now() - t0) / 1000)); time = Math.min(999, t); cells.forEach((_, i) => paint(i)); mood('win'); counters(); const b = best(), rec = !b[lv] || time < b[lv]; if (rec) { b[lv] = time; store.set('mines', b); } sfx([[523, 0, .2, .08], [659, .1, .2, .08], [784, .2, .2, .08], [1046, .3, .6, .09]]); OS.unlock('mine1'); if (lv === 'expert') OS.unlock('mineexp');
          const g = G; setTimeout(() => { if (G === g && win.el.isConnected) show(el('h3', {}, 'Field cleared!'), `${LV[lv][0]} in ${time} second${time > 1 ? 's' : ''}.`, el('br'), rec ? 'That is your best time!' : `Your best is ${b[lv]} seconds.`, row(btn('Play again', fresh), btn('Close', hide))); }, 700); }
      };
      const act = i => { if (msg) return; const was = G.state; after(G.dig(i), was); }, mark = i => { if (!msg && G.mark(i)) { paint(i); counters(); sfx([[G.flag[i] ? 880 : 440, 0, .07, .05, 'triangle']]); } };
      const over = () => G.state === 'won' || G.state === 'lost', at = e => { const c = document.elementFromPoint(e.clientX, e.clientY), m = c && c.closest && c.closest('.mc'); return m && grid.contains(m) ? +m.dataset.i : null; };
      const sink = i => { grid.querySelectorAll('.dn').forEach(c => c.classList.remove('dn')); if (i == null) return; (G.open[i] ? G.near(i) : [i]).forEach(q => { if (!G.open[q] && !G.flag[q]) cells[q].classList.add('dn'); }); };
      const drop1 = () => { clearTimeout(hold); press = null; sink(null); if (!over()) mood('ok'); };
      grid.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); });
      grid.addEventListener('pointerdown', e => { const i = at(e); if (i == null || over() || msg) return; focusOn(i, false); if (e.button === 2) { mark(i); return; } if (e.button) return; press = { i, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' }; sink(i); mood('oh'); if (press.touch) hold = setTimeout(() => { if (press) { const k = press.i; drop1(); flagging ? act(k) : mark(k); if (navigator.vibrate) navigator.vibrate(25); } }, 380); });
      const move = e => { if (!press) return; if (press.touch) { if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 14) drop1(); return; } const i = at(e); if (i !== press.i) { press.i = i; sink(i); } }, up = e => { if (!press || e.button) return; const i = press.i; drop1(); if (i != null) flagging && !G.open[i] ? mark(i) : act(i); };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', drop1);
      const focusOn = (i, go = true) => { cells[cur].tabIndex = -1; cur = i; cells[i].tabIndex = 0; if (go) cells[i].focus({ preventScroll: true }); };
      grid.addEventListener('keydown', e => { const x = cur % G.w, y = Math.floor(cur / G.w), k = { ArrowLeft: x ? cur - 1 : cur, ArrowRight: x < G.w - 1 ? cur + 1 : cur, ArrowUp: y ? cur - G.w : cur, ArrowDown: y < G.h - 1 ? cur + G.w : cur }[e.key]; if (k != null) { e.preventDefault(); focusOn(k); } else if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) act(cur); } else if (e.key === ' ' || e.key === 'f') { e.preventDefault(); if (!e.repeat) mark(cur); } });
      const fit = () => { if (!G) return; const s = Math.max(13, Math.min(40, Math.floor(Math.min((wrap.clientWidth - 30) / G.w, (wrap.clientHeight - 88) / G.h)))); grid.style.setProperty('--s', s + 'px'); }; const ro = new ResizeObserver(fit); ro.observe(wrap);
      const size = () => { if (innerWidth <= 700 || win.el.classList.contains('maxed')) return; const D = $('#desktop'), s = { beginner: 30, intermediate: 25, expert: 25 }[lv], w = Math.min(D.clientWidth - 8, Math.max(330, G.w * s + 40)), h = Math.min(D.clientHeight - 8, G.h * s + 88 + 60 + (w < 520 ? 22 : 0)); Object.assign(win.el.style, { width: w + 'px', height: h + 'px', left: Math.max(4, Math.min(win.el.offsetLeft, D.clientWidth - w - 4)) + 'px', top: Math.max(4, Math.min(win.el.offsetTop, D.clientHeight - h - 4)) + 'px' }); };
      win.onhide = () => { if (tick) { stop(); win.paused = true; } }; win.onshow = () => { if (win.paused) { win.paused = false; if (G.state === 'play') run(); } };
      const vis = () => { if (document.hidden) win.onhide(); else if (!win.el.hidden) win.onshow(); }; document.addEventListener('visibilitychange', vis);
      win.onclose = () => { stop(); clearTimeout(hold); ro.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', drop1); document.removeEventListener('visibilitychange', vis); };
      win.game = () => G; win.act = act; win.mark = mark; fresh(); size();
    }
  });
  return { Game, face, drop, LV };
})();
