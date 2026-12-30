// The Inkya window: title screen, level pyramid, controls, effects and sound.
(() => {
  const { Game, LEVELS, TEMPLES, W, H, R, D, Art } = Inkya, TAU = Math.PI * 2;
  const SFX = {
    shoot: () => [[330, 0, .09, .07, 'triangle'], [196, .02, .12, .08, 'sine']], hit: () => [[720, 0, .05, .05, 'triangle'], [410, 0, .06, .05]], swap: () => [[620, 0, .05, .04], [830, .04, .06, .04]], knock: () => [[170, 0, .12, .11, 'triangle'], [95, 0, .14, .12]],
    clear: d => { const S = [440, 523, 587, 659, 784, 880, 1047, 1175, 1319], k = Math.min(5, d.combo * 2 + Math.max(0, d.streak - 3)); return [0, 1, 2].map(i => [S[k + i], i * .055, .32, .07, 'triangle']).concat([[S[k] / 2, 0, .25, .06]]); },
    coin: () => [[1319, 0, .5, .07], [1760, .07, .7, .07]], power: d => d.k === 'bomb' ? [[90, 0, .5, .2, 'triangle'], [60, .02, .7, .2], [140, 0, .2, .08, 'sawtooth']] : [[587, 0, .4, .07], [880, .08, .5, .07], [1175, .16, .6, .05]],
    full: () => [[440, 0, .5, .09, 'triangle'], [554, .1, .5, .09, 'triangle'], [659, .2, .5, .09, 'triangle'], [880, .32, 1, .1, 'triangle'], [110, 0, .8, .14]], win: () => [[523, 0, .4, .08, 'triangle'], [659, .13, .4, .08, 'triangle'], [784, .26, .4, .08, 'triangle'], [1047, .4, 1.1, .1, 'triangle']],
    lose: () => [[220, 0, .5, .12, 'triangle'], [207, .2, .5, .12, 'triangle'], [185, .4, .6, .12, 'triangle'], [110, .62, 1.3, .15, 'triangle']], flame: () => [[900, 0, .08, .03, 'triangle']], beat: () => [[62, 0, .16, .2], [58, .17, .16, .16]]
  };
  const TUNE = [440, 0, 523, 587, 659, 0, 587, 523, 440, 392, 440, 0, 0, 0, 0, 0, 659, 0, 784, 659, 587, 0, 523, 587, 659, 523, 440, 0, 392, 0, 440, 0]; // our own little pan flute line
  const save = () => store.get('inkya', { best: {}, open: 1, surv: {} }), keep = d => store.set('inkya', d);

  OS.register('inkya', {
    title: 'Inkya', icon: 'inkya', w: 812, h: 664, minW: 300, minH: 300,
    build(body, win) {
      const cv = el('canvas', { width: W * 2, height: H * 2, 'aria-label': 'Inkya board. Aim with the mouse, click to shoot, right click to swap balls.' }), g = cv.getContext('2d'), board = el('div', { class: 'inkboard' }, cv);
      const optB = (key, name, def) => { let on = store.get(key, def); const b = el('button', { onclick: () => { on = !on; store.set(key, on); t(); } }), t = () => { b.textContent = name + ': ' + (on ? 'on' : 'off'); }; t(); return [b, () => on]; };
      const [sndB, sound] = optB('inkyasound', 'Sound', true), [musB, music] = optB('inkyamusic', 'Music', true);
      let G = null, mode = 'title', msg = null, canClose = false, raf, last = 0, T = 0, run = { lives: 3, score: 0 }, fx = [], col = Art.RGB[1].slice(), recoil = 0, blinkT = 3, intro = 0, banner = null, shake = 0, shownBar = 0, lives0 = 0, nextNote = 0, step = 0, beatT = 0, touch = null, keyTurn = 0;
      body.append(el('div', { class: 'ink inkya' }, el('div', { class: 'menubar' }, el('button', { onclick: () => home() }, 'Main menu'), el('button', { onclick: () => pause() }, 'Pause'), sndB, musB, el('button', { onclick: () => help() }, 'Help')), board));
      const sfx = (k, d = {}) => { if (sound() && !win.el.hidden) OS.play(SFX[k](d)); };
      const btn = (t, f, o = {}) => el('button', { class: 'btn' + (o.big ? ' big' : ''), onclick: f, disabled: !!o.off, title: o.title || null }, t), row = (...k) => el('div', { class: 'row' }, k);
      const close = () => { if (msg) msg.remove(); msg = null; last = 0; win.el.focus({ preventScroll: true }); };
      const show = (cls, closable, ...k) => { if (msg) msg.remove(); canClose = closable; board.append(msg = el('div', { class: 'inkmsg ' + cls }, el('div', {}, k))); const b = $('.btn:not(:disabled)', msg); if (b) b.focus({ preventScroll: true }); };
      const playing = () => mode === 'game' && G;

      const home = () => { mode = 'title'; G = null; fx = []; const d = save(), n = Math.min(LEVELS.length, d.open);
        show('home', false, btn(n > 1 ? `Continue: level ${n}` : 'Start adventure', () => fresh(n - 1), { big: 1 }), row(btn('Choose level', levels), btn('Survival', survival), btn('How to play', help))); };
      const levels = () => { const d = save(); show('', false, el('h3', {}, 'Choose a level'), el('div', { class: 'pyramid' }, [[9], [7, 8], [4, 5, 6], [0, 1, 2, 3]].map(r => el('div', {}, r.map(i => { const b = btn(String(i + 1), () => fresh(i), { off: i >= d.open, title: `${LEVELS[i].name}, ${TEMPLES[LEVELS[i].th]}` + (d.best[i] ? `, best ${d.best[i]}` : '') }); if (d.best[i]) b.append(el('small', {}, '★')); return b; })))), el('p', {}, 'Finish a level to open the next one.'), row(btn('Back', home))); };
      const survival = () => { const d = save(); show('', false, el('h3', {}, 'Survival'), el('p', {}, 'One life and no finish line. Each time the bar fills, the balls speed up and new colours join in.'), el('div', { class: 'row' }, [0, 1, 2, 5, 6, 8].map(i => btn(LEVELS[i].name, () => begin(i, true), { title: d.surv[i] ? `Best ${d.surv[i]}` : 'No score yet' }))), el('p', {}, 'Best score: ' + Math.max(0, ...Object.values(d.surv))), row(btn('Back', home))); };
      const help = () => { if (playing() && G.state !== 'play') return; const back = playing() ? close : home; show('', !!playing(), el('h3', {}, 'How to play'), el('p', {}, 'Shoot balls into the chain. Three or more of the same colour explode. Do not let the chain reach the golden skull!'), el('p', {}, el('b', {}, 'Mouse: '), 'aim, left click to shoot, right click to swap. ', el('b', {}, 'Touch: '), 'drag to aim, let go to shoot, tap Inky to swap. ', el('b', {}, 'Keys: '), 'left and right to aim, up to shoot, space to swap, P to pause.'), el('p', {}, 'Fill the gold bar to stop new balls, then clear the rest. Combos, chains of hits, shots through gaps and gold suns all score extra.'), el('p', {}, 'Special balls: slow the chain, roll it backwards, aim better, or blow up everything nearby.'), el('p', { class: 'dim' }, 'A fan tribute to the original Zuma.'), row(btn(playing() ? 'Resume' : 'Back', back))); };
      const pause = () => { if (playing() && G.state === 'play' && !msg) show('', true, el('h3', {}, 'Paused'), row(btn('Resume', close), btn('Main menu', home))); };
      const fresh = n => { run = { lives: 3, score: 0 }; begin(n); };
      const begin = (n, endless) => {
        G = new Game(n, { endless }); G.scene = Art.scene(n); G.skullOpen = G.chains.map(() => 0); mode = 'game'; fx = []; intro = 1.5; shownBar = 0; lives0 = Math.floor(run.score / 25000); touch = null; keyTurn = 0; banner = { a: endless ? 'Survival' : `Level ${n + 1}`, b: LEVELS[n].name, t: 2.4 };
        G.fx = (k, d) => {
          if (k === 'pop') { const c = Art.RGB[d.c]; fx.push({ k: 'ring', x: d.x, y: d.y, c, t: 0, l: .38 }); for (let i = 0; i < 9; i++) { const a = Math.random() * TAU, v = 50 + Math.random() * 170; fx.push({ k: 'bit', x: d.x, y: d.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: 2 + Math.random() * 4.5, a, c, t: 0, l: .45 + Math.random() * .35 }); } return; }
          if (k === 'text') { fx.push({ k: 'text', ...d, t: 0, l: d.big ? 1.7 : 1.1 }); return; }
          if (k === 'coin' || k === 'flame') for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, v = 40 + Math.random() * 190; fx.push({ k: 'bit', x: d.x, y: d.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.5 + Math.random() * 3, a, c: [255, 200, 60], t: 0, l: .7 }); }
          if (k === 'power') { fx.push({ k: 'ring', x: d.x, y: d.y, c: [255, 240, 170], t: 0, l: .6, big: d.k === 'bomb' ? 92 : 46 }); fx.push({ k: 'text', x: d.x, y: d.y + 26, text: { slow: 'Slow down', back: 'Roll back', acc: 'Sharp aim', bomb: 'Boom!' }[d.k], t: 0, l: 1.3 }); if (d.k === 'bomb') shake = .35; }
          if (k === 'full') banner = { a: d.text, b: G.endless ? 'Faster!' : 'Clear the rest', t: 2 }; if (k === 'shoot') recoil = 1; if (k === 'lose') { shake = .6; run.lives--; }
          if (k === 'clear') { if (d.combo >= 2) OS.unlock('inkyacombo'); if (d.gap) OS.unlock('inkyagap'); } if (SFX[k]) sfx(k, d);
        }; close();
      };
      const ended = () => {
        const d = save(), n = G.n;
        if (G.endless) { const best = G.score > (d.surv[n] || 0); if (best) { d.surv[n] = G.score; keep(d); } show('', false, el('h3', {}, 'The skull wins'), `You reached level ${G.rank} with ${G.score} points.`, el('br'), best ? 'New best on this track!' : `Your best here is ${d.surv[n]}.`, row(btn('Try again', () => begin(n, true)), btn('Main menu', home))); return; }
        const st = G.stats, facts = el('dl', { class: 'facts' }, [['Level score', G.score], ['Time', `${Math.floor(G.time / 60)}:${String(Math.floor(G.time % 60)).padStart(2, '0')}` + (G.ace ? ` (ace bonus ${G.aceBonus})` : ` (ace time ${Math.floor(LEVELS[n].ace / 60)}:${String(LEVELS[n].ace % 60).padStart(2, '0')})`)], ['Best combo', 'x' + Math.max(1, st.combo)], ['Longest chain', st.streak], ['Gap shots', st.gaps], ['Gold suns', st.coins]].map(([a, b]) => [el('dt', {}, a), el('dd', {}, String(b))]));
        if (G.state === 'won') {
          run.score += G.score; const best = G.score > (d.best[n] || 0); if (best) d.best[n] = G.score; d.open = Math.max(d.open, Math.min(LEVELS.length, n + 2)); keep(d); OS.unlock('inkya1'); const end = n === LEVELS.length - 1; if (LEVELS.every((_, i) => d.best[i])) OS.unlock('inkyaall');
          show('', false, el('h3', {}, end ? 'Inti smiles upon you!' : 'Level complete!'), end ? el('p', {}, 'You finished Inkya. The golden skulls sleep again.') : null, facts, el('p', {}, best ? 'New best for this level!' : `Your best is ${d.best[n]}.`), row(end ? btn('Main menu', home) : btn('Next level', () => begin(n + 1)), btn('Play again', () => fresh(n))));
        } else if (run.lives > 0) show('', false, el('h3', {}, 'The skull got you'), run.lives === 1 ? 'Last life. Careful now!' : `${run.lives} lives left.`, row(btn('Try again', () => begin(n)), btn('Main menu', home)));
        else show('', false, el('h3', {}, 'Game over'), `Final score: ${run.score + G.score}`, row(btn(`Restart level ${n + 1}`, () => fresh(n)), btn('Main menu', home)));
      };

      /* controls */
      const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }, live = () => playing() && !msg && G.state === 'play';
      const aim = e => { const [x, y] = at(e), dx = x - G.x, dy = y - G.y; if (Math.hypot(dx, dy) > 8) G.aim = Math.atan2(dy, dx); };
      cv.addEventListener('pointermove', e => { if (live() && (e.pointerType !== 'touch' || touch)) { if (touch && !touch.moved && Math.hypot(e.clientX - touch.x, e.clientY - touch.y) < 6) return; if (touch) touch.moved = true; aim(e); } });
      cv.addEventListener('pointerdown', e => { if (!live()) return; e.preventDefault(); win.el.focus({ preventScroll: true }); if (e.pointerType === 'touch') { const [x, y] = at(e); touch = { x: e.clientX, y: e.clientY, inky: Math.hypot(x - G.x, y - G.y) < 64, moved: false }; cv.setPointerCapture(e.pointerId); if (!touch.inky) aim(e); return; } aim(e); if (e.button === 2) G.swap(); else if (e.button === 0) G.shoot(); });
      cv.addEventListener('pointerup', e => { if (!touch) return; const t = touch; touch = null; if (live()) t.inky && !t.moved ? G.swap() : G.shoot(); }); cv.addEventListener('pointercancel', () => { touch = null; });
      board.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); });
      win.el.addEventListener('keydown', e => { if (!playing()) return; if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && !e.repeat) { if (msg) { if (canClose) close(); } else pause(); return; } if (!live() || e.target.closest('button')) return; if (e.key === 'ArrowLeft') keyTurn = -1; else if (e.key === 'ArrowRight') keyTurn = 1; else if (e.key === 'ArrowUp') G.shoot(); else if (e.key === ' ') { if (!e.repeat) G.swap(); } else return; e.preventDefault(); });
      win.el.addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') keyTurn = 0; });
      const fit = () => { const w = board.clientWidth, h = board.clientHeight, s = Math.max(.1, Math.min(w / W, h / H)); cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px'; }, ro = new ResizeObserver(fit); ro.observe(board);

      /* drawing */
      const label = (t, x, y, size, a = 1, fill = '#ffe27a', align = 'center') => { g.globalAlpha = a; g.font = `900 ${size}px "Trebuchet MS",Tahoma,sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .28; g.strokeStyle = '#2a0f04'; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); g.globalAlpha = 1; };
      const drawFx = dt => { fx = fx.filter(f => (f.t += dt) < f.l); for (const f of fx) { const k = f.t / f.l;
        if (f.k === 'ring') { g.strokeStyle = Art.rgb(f.c, 1.5, 1 - k); g.lineWidth = 5 * (1 - k) + 1; g.beginPath(); g.arc(f.x, f.y, 8 + k * (f.big || 26), 0, TAU); g.stroke(); g.fillStyle = Art.rgb(f.c, 1.7, .5 * (1 - k) ** 2); g.fill(); }
        else if (f.k === 'bit') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 420 * dt; g.save(); g.translate(f.x, f.y); g.rotate(f.a + f.t * 9); g.fillStyle = Art.rgb(f.c, 1.2 - k * .5, 1 - k * k); g.fillRect(-f.r, -f.r * .7, f.r * 2, f.r * 1.4); g.restore(); }
        else { const L = f.text.split('\n'), s = f.big || L.length > 1 ? 21 : 17; L.forEach((t, i) => label(t, Math.max(90, Math.min(W - 90, f.x)), Math.max(70, f.y) - k * 34 + i * s * 1.15, s * Math.min(1, .5 + f.t * 6), Math.min(1, (1 - k) * 2.2), L.length > 1 && !i ? '#ff9d3c' : '#ffe27a')); } } };
      const lid = () => blinkT < .2 ? Math.sin(blinkT / .2 * Math.PI) : 0;
      const drawGame = dt => {
        const S = G.scene, still = reducedMotion(); g.save(); if (shake > 0 && !still) g.translate((Math.random() - .5) * shake * 16, (Math.random() - .5) * shake * 16);
        g.drawImage(S.base, 0, 0, W, H);
        if (intro > 0 && !G.lv.hidden) for (const p of S.paths) for (let i = 0; i < 26; i++) { const s = (1.5 - intro) / 1.3 * p.L - i * 11; if (s < 0 || s > p.L || p.under(s)) continue; const [x, y] = p.at(s); g.fillStyle = `rgba(255,${230 - i * 4},110,${1 - i / 26})`; g.beginPath(); g.arc(x, y, 7 - i * .22, 0, TAU); g.fill(); }
        G.chains.forEach((ch, i) => { const o = Math.max(0, Math.min(1, (ch.front / ch.path.L - .72) / .24)); G.skullOpen[i] += ((G.state === 'dying' ? 1 : ch.balls.length ? o : 0) - G.skullOpen[i]) * Math.min(1, dt * 6); });
        if (G.coin) { const c = G.coin, s = Math.min(1, (9 - c.t) * 4, c.t * 3); g.save(); g.translate(c.x, c.y); const p = still ? 0 : Math.sin(T * 2.1), z = s * (1 + .1 * p); g.scale(z, z); const q = g.createRadialGradient(0, 0, 8, 0, 0, 54); for (const [o, k] of [[0, .75], [.3, .5], [.55, .22], [.8, .05], [1, 0]]) q.addColorStop(o, `rgba(255,214,84,${k * (.85 + .15 * p)})`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.fill(); Art.sunFace(g, 0, 0, 24, true); g.restore(); }
        const items = [[], []]; for (const ch of G.chains) { const P = ch.path; for (const b of ch.balls) { if (b.s < -D * 2) continue; const deep = P.tun.some(t => b.s > t[0] + R && b.s < t[1] - R); if (deep) continue; const edge = P.tun.some(t => b.s > t[0] - R - 6 && b.s < t[1] + R + 6); items[edge ? 0 : 1].push([P, b]); } }
        const put = ([P, b], sh) => { let [x, y] = P.at(b.s); if (b.g < 1 && b.from) { const k = b.g * b.g * (3 - 2 * b.g); x = b.from[0] + (x - b.from[0]) * k; y = b.from[1] + (y - b.from[1]) * k; } if (sh) { g.fillStyle = '#0005'; g.beginPath(); g.arc(x + 3, y + 4.5, R, 0, TAU); g.fill(); } else Art.ball(g, x, y, R, b.c, P.ang(b.s), b.s / R, b.pow); };
        items[0].forEach(i => put(i, true)); items[0].forEach(i => put(i)); items[1].forEach(i => put(i, true)); if (S.paths.some(p => p.tun.length)) g.drawImage(S.over, 0, 0, W, H); items[1].forEach(i => put(i));
        G.chains.forEach((ch, i) => { const [x, y] = ch.path.at(ch.path.L); Art.skull(g, x, y, G.skullOpen[i], T); });
        if ((G.acc > 0 || touch) && G.state === 'play') { const h = G.ray(G.aim, 44), c = Art.RGB[G.cur]; g.strokeStyle = Art.rgb(c, 1.4, .85); g.lineWidth = 3; g.setLineDash([3, 9]); g.lineCap = 'round'; g.beginPath(); g.moveTo(G.x + Math.cos(G.aim) * 52, G.y + Math.sin(G.aim) * 52); g.lineTo(h.x, h.y); g.stroke(); g.setLineDash([]); g.lineCap = 'butt'; if (h.ch) { g.beginPath(); g.arc(h.x, h.y, R, 0, TAU); g.stroke(); } }
        for (const s of G.shots) Art.ball(g, s.x, s.y, R, s.c, G.aim, s.roll);
        const gone = G.state === 'dying' ? Math.max(0, 1 - G.spin / 16) : G.state === 'lost' ? 0 : 1; if (gone > .02) Art.inky(g, G.x, G.y, G.aim + G.spin, col, { cur: G.state === 'play' && G.load <= 0 ? G.cur : null, next: G.state === 'play' ? G.next : null, recoil, blink: lid(), t: still ? 0 : T, size: gone });
        drawFx(dt); if (!S.paths.some(p => p.tun.length)) g.drawImage(S.over, 0, 0, W, H); else g.drawImage(S.over, 0, 0, W * 2, Art.HUD * 2 + 10, 0, 0, W, Art.HUD + 5);
        /* top bar */
        if (G.endless) label('Rank ' + G.rank, 81, 22, 15); else for (let i = 0; i < Math.min(5, run.lives); i++) Art.inky(g, 27 + i * 27, 22, -Math.PI / 2, Art.RGB[1], { size: .3 });
        label(G.endless ? 'Survival' : `Level ${G.n + 1}`, 266, 22, 15); label((G.endless ? G.score : run.score + (G.state === 'won' && msg ? 0 : G.score)).toLocaleString('en-US'), 450, 22, 17, 1, '#fff3c4');
        shownBar += (G.bar - shownBar) * Math.min(1, dt * 7); const bw = 227 * shownBar; if (bw > 1) { const q = g.createLinearGradient(0, 11, 0, 33); q.addColorStop(0, '#fff6a8'); q.addColorStop(.45, G.full ? '#ff9a2a' : '#f5b81c'); q.addColorStop(1, '#8a4a04'); g.fillStyle = q; g.fillRect(563, 11, bw, 22); g.fillStyle = '#7a3c0444'; for (let x = 563; x < 563 + bw - 6; x += 12) g.fillRect(x, 11, 2, 22); } Art.logo(g, 676, 15, 13);
        if (banner && (banner.t -= dt) > 0) { const a = Math.min(1, banner.t * 2.5, (2.6 - banner.t) * 5), z = 1 + Math.max(0, banner.t - 1.8) * .35; if (banner.a === 'INKYA!') { g.globalAlpha = a; Art.logo(g, 400, 235, 95 * z); g.globalAlpha = 1; label(banner.b, 400, 372, 26, a); } else { label(banner.a, 400, 255, 52 * z, a); label(banner.b, 400, 306, 28, a, '#fff3c4'); } }
        g.restore(); const d = G.danger(); if (d > 0 && G.state === 'play') { const q = g.createRadialGradient(400, 320, 260, 400, 320, 520); q.addColorStop(0, '#f000'); q.addColorStop(1, `rgba(200,20,0,${d * .45 * (.7 + .3 * Math.sin(T * 7))})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }
      };
      const drawTitle = () => { g.drawImage(Art.title(), 0, 0, W, H); const still = reducedMotion(), c = Math.floor(T / 2.2) % 6; col = Art.mix(col, Art.RGB[c], .06); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + (still ? 0 : T * .22), x = 400 + Math.cos(a) * 149, y = 282 + Math.sin(a) * 149; Art.ball(g, x, y, 17, i % 6, a + Math.PI / 2, still ? 0 : T * 2); } Art.inky(g, 400, 428, -Math.PI / 2 + (still ? 0 : Math.sin(T * .8) * .35), col, { cur: c, t: still ? 0 : T, blink: lid(), size: 1.18 }); Art.logo(g, 400, 22, 96, true); };
      const frame = t => {
        raf = requestAnimationFrame(frame); if (win.el.hidden) { last = 0; return; } const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; T += dt; if ((blinkT -= dt) <= 0) blinkT = 2 + Math.random() * 4; g.setTransform(2, 0, 0, 2, 0, 0);
        if (mode === 'title' || !G) drawTitle();
        else {
          if (!msg) {
            if (keyTurn) G.aim += keyTurn * dt * 2.6; const was = G.state; for (let i = 0; i < 2; i++) G.step(dt / 2); intro = Math.max(0, intro - dt); shake = Math.max(0, shake - dt); recoil = Math.max(0, recoil - dt * 7);
            const L = Math.floor((run.score + G.score) / 25000); if (!G.endless && L > lives0 && G.state !== 'dying') { lives0 = L; run.lives++; fx.push({ k: 'text', x: G.x, y: G.y - 60, text: 'Extra life!', big: true, t: 0, l: 1.8 }); sfx('coin'); }
            if (G.danger() > .15 && G.state === 'play' && (beatT -= dt) <= 0) { beatT = 1.15 - G.danger() * .6; sfx('beat'); } if (was !== G.state && (G.state === 'won' || G.state === 'lost')) ended();
          }
          col = Art.mix(col, Art.RGB[G.cur], Math.min(1, dt * 14)); drawGame(msg ? 0 : dt);
        }
        tuneUp();
      };
      const tuneUp = () => { // drums and pan flute, a little ahead of time
        if (!music() || !OS.ac || (msg && mode === 'game') || (window.Studio && Studio.playing)) { nextNote = 0; return; } const now = OS.ac.currentTime; if (nextNote < now) nextNote = now + .05; const E = .29;
        while (nextNote < now + .2) { const at = nextNote - now, i = step % 64, n = [], f = TUNE[i % 32]; if (i % 8 === 0 || i % 8 === 3) n.push([82, at, .2, .09]); if (i % 8 === 6) n.push([123, at, .12, .06, 'triangle']); if (i % 2) n.push([2600, at, .025, .008, 'square']); if (f && i < 32) n.push([f, at, E * 1.9, .028, 'triangle'], [f * 2, at, E * 1.2, .009]); if (i % 16 === 0) n.push([[110, 98, 131, 110][i / 16], at, E * 12, .035, 'triangle']); if (n.length) OS.play(n); step++; nextNote += E; }
      };
      const vis = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', vis); win.onhide = pause; win.onclose = () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', vis); };
      home(); raf = requestAnimationFrame(frame); win.game = () => G; win.begin = begin;
    }
  });
})();
