// Eko Studio: beat maker, synth, mixer, EQ, voice recorder and WAV export in a skinned player.
// Each skin: name, colours (used by css/music.css), then extras: spectrum colours bottom to top, peak dots, clock, and "ink" for grid lines.
// The shapes and textures live in css/skins.css.
const SKINS = {
  classic: ['Classic', { bg1: '#40405f', bg2: '#26263b', hi: '#6f6f93', lo: '#0d0d18', led: '#19e619', ledbg: '#000000', acc: '#e0b050', txt: '#d6d9ea', btn1: '#dbe4ea', btn2: '#93a3ae' }, { bars: ['#28b414', '#d8c020', '#e85a14'], cap: '#c9cede' }],
  chrome: ['Chrome', { bg1: '#f4f6f9', bg2: '#aeb5c3', hi: '#ffffff', lo: '#4c566b', led: '#ffffff', ledbg: '#1c3d7d', acc: '#f08a1c', txt: '#1a2438', btn1: '#ffffff', btn2: '#a9b1c0' }, { bars: ['#9fb8e8', '#dfe8fa', '#ffffff'], cap: '#ffffff' }],
  telnet: ['Telnet', { bg1: '#000000', bg2: '#000000', hi: '#00e5e5', lo: '#000000', led: '#c3cf3a', ledbg: '#000000', acc: '#ffff28', txt: '#e2e2e2', btn1: '#000000', btn2: '#000000' }, { bars: ['#0a7f86', '#19c3cb', '#8ffaff'], cap: '#ffff28', clock: '#f2dfe6' }],
  inky: ['Inky', { bg1: '#ffffff', bg2: '#ffffff', hi: '#9e9e9e', lo: '#9e9e9e', led: '#3a42c8', ledbg: '#ffffff', acc: '#7f8cff', txt: '#1c2740', btn1: '#ffffff', btn2: '#e6e8ff' }, { bars: ['#b9c0ff', '#7f8cff', '#3a42c8'], cap: '#1c2740', ink: '20,40,80' }],
  boy: ['Eko Boy', { bg1: '#dcdcdc', bg2: '#c4c4c6', hi: '#f8f8f8', lo: '#6e6e70', led: '#1d2210', ledbg: '#8c9a66', acc: '#a8323c', txt: '#22222a', btn1: '#8d8d8f', btn2: '#6a6a6d' }, { bars: ['#3a4224', '#2a311a', '#1d2210'], cap: '#1d2210', ink: '20,26,8' }],
  xgreen: ['Eko X', { bg1: '#000000', bg2: '#000000', hi: '#83c820', lo: '#1c3208', led: '#a6f02a', ledbg: '#0a1405', acc: '#eef23c', txt: '#a4dc3c', btn1: '#f0f46a', btn2: '#7fb81c' }, { bars: ['#3f8a12', '#a5d820', '#eff168'], cap: '#ffffff', clock: '#e2f034' }],
  // Only worn after typing the magic word on the desktop.
  londinium: ['Londinium', { bg1: '#5e5142', bg2: '#2a231c', hi: '#b7a182', lo: '#120e0a', led: '#ffb14a', ledbg: '#130b03', acc: '#ff6f3c', txt: '#f1e3cc', btn1: '#d9c8ab', btn2: '#8f7a5c' }, { bars: ['#a8501c', '#ff8a3c', '#ffd08a'], cap: '#f1e3cc' }]
};
const EQ_PRESETS = { Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'Smiley face': [8, 6, 2, -3, -5, -4, 0, 4, 7, 8], 'Trip-hop': [7, 6, 3, 0, -2, -1, 0, 1, -2, -4], Rock: [5, 4, 1, -2, -1, 2, 4, 5, 5, 4], 'Old radio': [-14, -12, -4, 4, 8, 6, -3, -12, -14, -14], 'Bass boost': [10, 8, 5, 1, 0, 0, 0, 0, 0, 0], 'Vocal clarity': [-4, -3, -1, 1, 3, 5, 4, 2, 1, 0], Laptop: [4, 5, 4, 2, 0, 1, 2, 3, 3, 2] };

window.Studio = (() => {
  const blank = () => ({ drums: DRUMS.map(() => Array(16).fill(0)), bass: Array.from({ length: 16 }, () => []), lead: Array.from({ length: 16 }, () => []) });
  const pat = (d, b = '', l = '') => { const p = blank(); d.forEach((r, i) => [...r].forEach((c, k) => p.drums[i][k] = c === 'X' ? 2 : c === 'x' ? 1 : 0)); for (const [n, s] of [['bass', b], ['lead', l]]) s.split(' ').filter(Boolean).forEach(q => { const [st, m, len] = q.split(':').map(Number); for (let i = 0; i < len; i++) p[n][st + i].push(m); }); return p; };
  const o = '................';
  const ch = (vol, pan = 0, rev = 0, dly = 0, drv = 0) => ({ vol, pan, rev, dly, drv, mute: false, solo: false });
  const base = () => ({ bpm: 84, swing: .35, vol: .8, kit: 'Dusty', pat: 0, songMode: false, song: [0, 0, 1, 1], skin: 'classic', patterns: [blank(), blank(), blank(), blank()], dmute: Array(8).fill(false), dvol: Array(8).fill(1),
    synth: { bass: { wave: 'sawtooth', cut: .35, res: .15, att: 0, rel: .12, env: .3 }, lead: { wave: 'triangle', cut: .7, res: .1, att: .05, rel: .4, env: .1 } },
    ch: { drums: ch(.85, 0, .08), bass: ch(.8), lead: ch(.7, 0, .4, .3), voice: ch(.85, 0, .2, .1) }, eq: { on: true, pre: 0, bands: Array(10).fill(0) }, fx: { cut: 1, fb: .4 } });
  // original demo beats
  const DEMOS = {
    'Foggy Basement': () => Object.assign(base(), { bpm: 82, swing: .4, kit: 'Dusty', patterns: [
      pat(['X..x......X..x..', '....X.......X...', o, 'x.x.x.x.x.x.x.xx', '..............x.', o, '.......x........', o], '0:26:3 6:26:2 10:29:2 13:24:2', '0:65:4 0:69:4 8:64:3 12:62:4'),
      pat(['X..x......X..x..', '....X.......X..x', o, 'x.x.x.x.x.x.x.xx', '......x.........', '..............xx', '...x............', o], '0:34:3 6:34:2 10:33:2 13:31:2', '0:65:4 0:70:4 6:69:2 8:67:3 12:64:4'), blank(), blank()], eq: { on: true, pre: 0, bands: [...EQ_PRESETS['Trip-hop']] } }),
    'Dusty Loop': () => Object.assign(base(), { bpm: 91, swing: .5, kit: 'Tight', patterns: [
      pat(['X.....x.x.X.....', '....X.......X...', '............x...', 'x.xxx.x.x.xxx.x.', o, o, o, o], '0:33:2 6:33:1 8:36:2 10:31:3', '2:72:1 4:76:2 10:74:1 12:71:3'),
      pat(['X.....x.x.X...x.', '....X.......X...', '............x...', 'x.xxx.x.x.xxx.x.', '..............x.', o, '.x.....x........', o], '0:29:2 6:29:1 8:28:4 14:31:2', '2:72:1 4:69:2 10:71:1 12:68:4'), blank(), blank()] }),
    'Rust Factory': () => Object.assign(base(), { bpm: 118, swing: 0, kit: 'Industrial', synth: { bass: { wave: 'square', cut: .42, res: .5, att: 0, rel: .06, env: .5 }, lead: { wave: 'sawtooth', cut: .5, res: .4, att: .02, rel: .25, env: .6 } }, patterns: [
      pat(['X...X...X...X.x.', '....X.......X...', o, '..x...x...x...x.', o, '..........x..x..', 'x..x..x..x..x.x.', o], '0:28:1 2:28:1 3:28:1 6:29:1 8:28:1 10:28:1 11:28:1 14:34:2', '0:64:2 8:65:2 14:63:2'),
      pat(['X...X...X...X.x.', '....X.......X.xx', o, '..x...x...x...x.', o, 'x.....x...x..x..', 'x..x..x..x..x.x.', 'x...............'], '0:31:1 2:31:1 3:31:1 6:32:1 8:31:1 10:31:1 11:31:1 14:26:2', '0:67:4 8:63:4'), blank(), blank()] }),
    'Neon Drive': () => Object.assign(base(), { bpm: 106, swing: 0, kit: '808', patterns: [
      pat(['X...X...X...X...', '....X.......X...', '....x.......x...', 'x.x.x.x.x.x.x.x.', '..x...x...x...x.', o, o, o], '0:33:1 2:33:1 4:33:1 6:33:1 8:29:1 10:29:1 12:31:1 14:31:1', '0:69:2 3:72:2 6:76:3 10:74:2 13:71:3'),
      pat(['X...X...X...X...', '....X.......X...', '....x.......x...', 'x.x.x.x.x.x.x.x.', '..x...x...x...x.', '.............xxx', o, 'x...............'], '0:26:1 2:26:1 4:26:1 6:26:1 8:28:1 10:28:1 12:28:1 14:28:1', '0:77:2 3:74:2 6:69:3 10:71:2 13:68:3'), blank(), blank()] }),
    'Slow Drift': () => Object.assign(base(), { bpm: 68, swing: .2, kit: '808', synth: { bass: { wave: 'sine', cut: .5, res: 0, att: .3, rel: .5, env: 0 }, lead: { wave: 'sawtooth', cut: .38, res: .2, att: .55, rel: .75, env: .2 } }, patterns: [
      pat(['X.........x.....', o, o, '..x...x...x...x.', o, o, '........x.......', o], '0:31:14', '0:62:14 0:67:14 0:70:14'), pat(['X.........x.....', o, o, '..x...x...x...x.', o, o, '........x....x..', o], '0:27:14', '0:63:14 0:67:14 0:74:14'), blank(), blank()] })
  };
  const saved = store.get('studio', null);
  let S = base(); const load = d => { const b = base(); S = Object.assign(b, d, { synth: Object.assign(b.synth, d.synth), ch: Object.assign(b.ch, d.ch), eq: Object.assign(b.eq, d.eq), fx: Object.assign(b.fx, d.fx) }); if (!SKINS[S.skin]) S.skin = 'classic'; };
  try { load(saved && saved.patterns ? saved : DEMOS['Foggy Basement']()); } catch { load(DEMOS['Foggy Basement']()); }
  const clips = []; let G = null, timer = null, bar = 0, st = 0, tNext = 0, tStart = 0, marks = [], saveT, edits = 0, undo = [], audioEl = null;

  const api = {
    get S() { return S; }, get G() { return G; }, get playing() { return !!timer; }, clips, view: null,
    graph() { if (!G) { const { ctx, out } = OS.audio(); G = Engine.graph(ctx, out); } else OS.audio(); Engine.apply(G, S); return G; },
    changed() { if (G) Engine.apply(G, S); clearTimeout(saveT); saveT = setTimeout(() => store.set('studio', S), 400); },
    snap() { undo.push(JSON.stringify(S.patterns)); if (undo.length > 50) undo.shift(); edits++; if (timer && edits >= 4) OS.unlock('beat'); },
    undo() { const u = undo.pop(); if (u) { S.patterns = JSON.parse(u); this.changed(); } },
    play() { if (timer) return; this.graph(); bar = st = 0; marks = []; tNext = tStart = G.ctx.currentTime + .08; const tick = () => { const ahead = document.hidden ? 1.6 : .14; if (tNext < G.ctx.currentTime - .5) tNext = G.ctx.currentTime + .05; while (tNext < G.ctx.currentTime + ahead) { Engine.step(G, S, bar, st, tNext, clips); marks.push([tNext, bar, st]); tNext += Engine.stepDur(S); if (++st > 15) { st = 0; bar++; } } }; tick(); timer = setInterval(tick, 25); if (edits >= 4) OS.unlock('beat'); },
    stop() { clearInterval(timer); timer = null; marks = []; if (G) { for (const s of [...G.live]) { try { s.stop(); } catch { } } } },
    toggle() { timer ? this.stop() : this.play(); },
    pos() { if (!timer) return null; const n = G.ctx.currentTime; while (marks.length > 1 && marks[1][0] <= n) marks.shift(); return marks[0] && marks[0][0] <= n ? { bar: marks[0][1], st: marks[0][2], t: n - tStart } : null; },
    demo(n) { const skin = S.skin, vol = S.vol; undo = []; edits = 0; load(n ? DEMOS[n]() : base()); S.skin = skin; S.vol = vol; this.changed(); }, demos: Object.keys(DEMOS),
    clearPat() { this.snap(); S.patterns[S.pat] = blank(); this.changed(); }, copyTo(i) { this.snap(); S.patterns[i] = JSON.parse(JSON.stringify(S.patterns[S.pat])); this.changed(); },
    openFile(f) { this.graph(); if (!audioEl) { audioEl = new Audio(); G.ctx.createMediaElementSource(audioEl).connect(G.bus); } if (audioEl.src) URL.revokeObjectURL(audioEl.src); audioEl.src = URL.createObjectURL(f); audioEl.play().catch(() => OS.dialog('Eko Studio', 'This file could not be played. Try an MP3, WAV, OGG or M4A.', 'amp')); return audioEl; }, get file() { return audioEl; }
  };
  return api;
})();

OS.register('studio', {
  title: 'Eko Studio', icon: 'amp', w: 660, h: 700, minW: 330, minH: 260,
  build(body, win) {
    const St = Studio, S = () => St.S; win.el.classList.add('skin'); const subs = []; const sync = () => subs.forEach(f => f());
    const root = el('div', { class: 'amp' }); body.append(root);
    const look = () => SKINS[S().skin][2], ink = a => `rgba(${look().ink || '255,255,255'},${a})`; const skin = () => { const v = SKINS[S().skin][1]; win.el.dataset.skin = S().skin; for (const k in v) win.el.style.setProperty('--' + k, v[k]); };
    const mod = (id, title, tools, ...kids) => { const m = el('section', { class: 'mod mod-' + id, 'aria-label': title }, el('header', {}, el('i'), el('h2', {}, title), el('i'), tools), el('div', { class: 'mb' }, kids)); return m; };
    const b = (t, f, cls = '', label) => el('button', { class: 'ab ' + cls, onclick: f, title: label || null, 'aria-label': label || null }, t);
    const tog = (t, get, set, label) => { const x = b(t, () => { set(!get()); St.changed(); sync(); }, 'tg', label); subs.push(() => { x.classList.toggle('on', !!get()); x.setAttribute('aria-pressed', !!get()); }); return x; };
    const sl = (label, get, set, o = {}) => { const i = el('input', { type: 'range', min: o.min ?? 0, max: o.max ?? 1, step: o.step ?? .01, 'aria-label': o.aria || label, class: o.v ? 'v' : '', oninput: () => { set(+i.value); St.changed(); lcd(`${(o.aria || label).toUpperCase()}: ${o.fmt ? o.fmt(+i.value) : Math.round(i.value * 100) + '%'}`); if (o.after) o.after(); }, ondblclick: () => { if (o.def != null) { set(o.def); St.changed(); sync(); if (o.after) o.after(); } } }); const tint = () => i.style.setProperty('--c', `hsl(${Math.round(105 - 97 * (i.value - i.min) / (i.max - i.min))},78%,46%)`); i.addEventListener('input', tint); subs.push(() => { i.value = get(); tint(); }); return el('label', { class: 'sl2' + (o.v ? ' vert' : '') }, i, el('span', {}, label)); };
    const pick = (label, opts, get, set) => { const s = el('select', { 'aria-label': label, onchange: () => { set(s.value); St.changed(); sync(); } }, opts.map(([v, n]) => el('option', { value: v }, n))); subs.push(() => { s.value = get(); }); return s; };
    const db = v => (v > 0 ? '+' : '') + v.toFixed(0) + ' dB', pan = v => Math.abs(v) < .03 ? 'centre' : Math.round(Math.abs(v) * 100) + '% ' + (v < 0 ? 'left' : 'right');

    /* main display */
    const led = el('canvas', { class: 'led7', width: 250, height: 76, 'aria-hidden': 'true' }), mini = el('canvas', { class: 'mini', width: 300, height: 76, title: 'Click to switch between spectrum and scope' }); let scope = false; mini.onclick = () => { scope = !scope; };
    const mq = el('div', { class: 'marq' }, el('span')); let mt = 0; const idle = () => `EKO STUDIO *** ${S().songMode ? 'SONG MODE' : 'PATTERN ' + 'ABCD'[S().pat]} *** ${S().bpm} BPM *** ${S().kit.toUpperCase()} KIT *** IT REALLY WHIPS UP A BEAT ***`;
    const lcd = t => { mq.firstChild.textContent = t; mq.classList.add('still'); clearTimeout(mt); mt = setTimeout(() => { mq.classList.remove('still'); mq.firstChild.textContent = idle(); }, 1600); };
    const playB = b('▶', () => { St.play(); sync(); }, 'tr', 'Play'), stopB = b('■', () => { St.stop(); sync(); }, 'tr', 'Stop');
    const file = el('input', { type: 'file', accept: 'audio/*', hidden: true, onchange: () => { if (file.files[0]) { St.openFile(file.files[0]); fname.textContent = file.files[0].name; strip.hidden = false; } file.value = ''; } });
    const fname = el('b'), fseek = el('input', { type: 'range', min: 0, max: 1, step: .001, value: 0, 'aria-label': 'Song position', oninput: () => { const a = St.file; if (a && a.duration) a.currentTime = fseek.value * a.duration; } }), fplay = b('❚❚', () => { const a = St.file; OS.audio(); a.paused ? a.play() : a.pause(); }, '', 'Play or pause the file');
    const strip = el('div', { class: 'fstrip', hidden: true }, fplay, fname, fseek);
    const skinP = pick('Skin', Object.entries(SKINS).map(([k, v]) => [k, 'Skin: ' + v[0]]), () => S().skin, v => { S().skin = v; skin(); redraw(); drawClips(); }); subs.push(() => { const o = skinP.lastChild; o.hidden = o.disabled = S().skin !== 'londinium'; });
    const main = mod('main', 'EKO STUDIO', null, el('div', { class: 'mainrow' }, el('div', { class: 'lcd' }, led, mini), el('div', { class: 'mainr' }, mq, el('div', { class: 'sls' }, sl('BPM', () => S().bpm, v => { S().bpm = v; }, { min: 50, max: 180, step: 1, fmt: v => v }), sl('Swing', () => S().swing, v => { S().swing = v; }), sl('Volume', () => S().vol, v => { S().vol = v; }), sl('Filter', () => S().fx.cut, v => { S().fx.cut = v; }, { def: 1 })))),
      el('div', { class: 'transport' }, playB, stopB, b('⏏ Open file', () => file.click(), '', 'Play a song from your computer through the EQ and visuals'), file, el('span', { class: 'sp' }), ['eq', 'seq', 'syn', 'mix', 'rec'].map((id, i) => { const x = b(['EQ', 'Beat', 'Synth', 'Mixer', 'Voice'][i], () => { const v = store.get('mods', {}); v[id] = v[id] === undefined ? !DEF[id] : !v[id]; store.set('mods', v); showMods(); }, 'tg'); x.dataset.m = id; return x; }), b('Visuals', () => OS.open('visual')), b('Export WAV', () => exportDlg(), 'hot')), strip,
      el('div', { class: 'row2' }, pick('Load a beat', [['', 'Load a beat...'], ...St.demos.map(d => [d, d]), ['new', 'New empty project']], () => '', v => { if (!v) return; const was = St.playing; St.stop(); St.demo(v === 'new' ? '' : v); if (was) St.play(); lcd('LOADED: ' + (v === 'new' ? 'EMPTY PROJECT' : v.toUpperCase())); redraw(); }), skinP, el('small', {}, 'Your project saves itself in this browser.')));

    /* EQ */
    const curve = el('canvas', { width: 260, height: 50, class: 'eqc', 'aria-hidden': 'true' });
    const drawEq = () => { const g = curve.getContext('2d'), c = getComputedStyle(win.el), B = S().eq.bands; g.fillStyle = c.getPropertyValue('--ledbg'); g.fillRect(0, 0, 260, 50); g.strokeStyle = ink(.2); g.beginPath(); g.moveTo(0, 25); g.lineTo(260, 25); g.stroke(); g.strokeStyle = S().eq.on ? c.getPropertyValue('--led') : '#777'; g.lineWidth = 2; g.beginPath(); const y = i => 25 - B[Math.max(0, Math.min(9, i))] * 1.5; g.moveTo(0, y(0)); for (let i = 0; i < 10; i++) { const x = 13 + i * 26; g.quadraticCurveTo(x, y(i), x + 13, (y(i) + y(i + 1)) / 2); } g.stroke(); const e = B; if (e[0] >= 6 && e[1] >= 5 && e[8] >= 6 && e[9] >= 6 && e[4] <= -3) OS.unlock('smile'); };
    subs.push(drawEq);
    const eq = mod('eq', 'EQUALISER', null, el('div', { class: 'eqtop' }, tog('On', () => S().eq.on, v => { S().eq.on = v; }), pick('EQ preset', [['', 'Presets...'], ...Object.keys(EQ_PRESETS).map(k => [k, k])], () => '', v => { if (v) { S().eq.bands = [...EQ_PRESETS[v]]; S().eq.on = true; lcd('EQ: ' + v.toUpperCase()); } }), curve),
      el('div', { class: 'eqs' }, sl('Pre', () => S().eq.pre, v => { S().eq.pre = v; }, { min: -12, max: 12, step: .5, v: 1, fmt: db, def: 0, aria: 'Preamp' }), EQ_BANDS.map((f, i) => sl(f < 1000 ? f : f / 1000 + 'K', () => S().eq.bands[i], v => { S().eq.bands[i] = v; }, { min: -15, max: 15, step: .5, v: 1, fmt: db, def: 0, aria: (f < 1000 ? f + ' Hz' : f / 1000 + ' kHz'), after: drawEq }))));

    /* patterns + beat maker */
    const patB = 'ABCD'.split('').map((n, i) => { const x = b(n, () => { S().pat = i; S().songMode = false; St.changed(); redraw(); }, 'tg', 'Pattern ' + n); subs.push(() => { x.classList.toggle('on', S().pat === i); }); return x; });
    const song = el('span', { class: 'song' }), drawSong = () => { song.replaceChildren(...S().song.map((p, i) => b('ABCD'[p], () => { S().song[i] = (p + 1) % 4; St.changed(); drawSong(); }, '', `Bar ${i + 1}: pattern ${'ABCD'[p]}, click to change`)), b('+', () => { if (S().song.length < 16) S().song.push(S().pat); St.changed(); drawSong(); }, '', 'Add a bar'), b('−', () => { if (S().song.length > 1) S().song.pop(); St.changed(); drawSong(); }, '', 'Remove the last bar')); }; subs.push(drawSong);
    const cells = [], grid = el('div', { class: 'grid' }); let paint = null;
    DRUMS.forEach((d, r) => { cells[r] = []; const m = b(d, () => { S().dmute[r] = !S().dmute[r]; St.changed(); sync(); }, 'dn', `${d}: click to mute`); subs.push(() => m.classList.toggle('off', S().dmute[r]));
      const row = el('div', { class: 'drow' }, m); for (let s = 0; s < 16; s++) { const c = el('button', { class: 'cell' + (s % 8 < 4 ? '' : ' alt'), 'data-r': r, 'data-s': s, 'aria-label': `${d} step ${s + 1}` }); cells[r].push(c); row.append(c); } row.append(sl('', () => S().dvol[r], v => { S().dvol[r] = v; }, { aria: d + ' level', def: 1 })); grid.append(row); });
    const cell = (r, s) => { const v = S().patterns[S().pat].drums[r][s], c = cells[r][s]; c.classList.toggle('on', v > 0); c.classList.toggle('acc', v === 2); c.setAttribute('aria-pressed', v > 0); };
    const setC = (c, v) => { const r = +c.dataset.r, s = +c.dataset.s; if (S().patterns[S().pat].drums[r][s] === v) return; S().patterns[S().pat].drums[r][s] = v; cell(r, s); St.changed(); if (v && !St.playing) Engine.drum(St.graph(), r, G().ctx.currentTime + .01, (v === 2 ? 1 : .68) * S().dvol[r], S().kit); };
    const G = () => St.graph(); const nextV = c => (S().patterns[S().pat].drums[c.dataset.r][c.dataset.s] + 1) % 3;
    grid.addEventListener('pointerdown', e => { const c = e.target.closest('.cell'); if (!c || e.button) return; e.preventDefault(); St.snap(); paint = nextV(c); setC(c, paint); });
    grid.addEventListener('pointermove', e => { if (paint == null) return; const c = document.elementFromPoint(e.clientX, e.clientY); if (c && c.classList.contains('cell') && grid.contains(c)) setC(c, paint); });
    grid.addEventListener('keydown', e => { const c = e.target.closest('.cell'); if (c && (e.key === 'Enter')) { e.preventDefault(); St.snap(); setC(c, nextV(c)); } });
    const endPaint = () => { paint = null; roll = null; }; addEventListener('pointerup', endPaint); addEventListener('pointercancel', endPaint);
    const seq = mod('seq', 'BEAT MAKER', null, el('div', { class: 'tools' }, el('span', { class: 'lab' }, 'Pattern'), patB, b('Undo', () => { St.undo(); redraw(); }), b('Clear', () => { St.clearPat(); redraw(); }), pick('Copy pattern to', [['', 'Copy to...'], ...'ABCD'.split('').map((n, i) => [String(i), n])], () => '', v => { if (v !== '') { St.copyTo(+v); lcd('COPIED TO ' + 'ABCD'[v]); } }), pick('Drum kit', Object.keys(KITS).map(k => [k, k + ' kit']), () => S().kit, v => { S().kit = v; })),
      grid, el('div', { class: 'tools' }, tog('Song mode', () => S().songMode, v => { S().songMode = v; }, 'Play the bars below in order instead of looping one pattern'), song), el('p', { class: 'hint' }, 'Click a step for a hit, again for a loud hit, and again to clear it. Drag to paint.'));

    /* synth + piano roll */
    let trk = 'lead', arm = false, roll = null; const lo = { bass: 24, lead: 60 }, ROWS = 25, held = {}, NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const rollC = el('canvas', { class: 'roll', width: 1200, height: ROWS * 18, 'aria-label': 'Note grid. Click to add or remove notes, or use Record notes with the keyboard.' });
    const drawRoll = () => { const g = rollC.getContext('2d'), W = 1200, H = ROWS * 18, k = 60, cw = (W - k) / 16, css = getComputedStyle(win.el), p = S().patterns[S().pat][trk], ps = curPos(); g.fillStyle = css.getPropertyValue('--ledbg'); g.fillRect(0, 0, W, H);
      for (let r = 0; r < ROWS; r++) { const m = lo[trk] + ROWS - 1 - r, bk = NN[m % 12].includes('#'); g.fillStyle = ink(bk ? .03 : .08); g.fillRect(k, r * 18, W - k, 17); g.fillStyle = bk ? '#222' : '#ddd'; g.fillRect(0, r * 18, k - 4, 17); if (m % 12 === 0) { g.fillStyle = '#000'; g.font = 'bold 14px Tahoma'; g.fillText('C' + (m / 12 - 1), 26, r * 18 + 14); } }
      for (let s = 0; s <= 16; s++) { g.fillStyle = ink(s % 4 ? .11 : .33); g.fillRect(k + s * cw - 1, 0, 2, H); }
      if (ps != null) { g.fillStyle = ink(.17); g.fillRect(k + ps * cw, 0, cw, H); }
      p.forEach((a, s) => a.forEach(m => { const r = ROWS - 1 - (m - lo[trk]); if (r < 0 || r >= ROWS) return; const j = s && p[s - 1].includes(m); g.fillStyle = css.getPropertyValue(ps === s ? '--acc' : '--led'); g.fillRect(k + s * cw + (j ? -2 : 3), r * 18 + 1, cw - (j ? 1 : 6), 15); })); };
    const hitR = e => { const r = rollC.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1200 - 60, y = (e.clientY - r.top) / r.height; return x < 0 || x >= 1140 || y < 0 || y >= 1 ? null : [Math.floor(x / 71.25), lo[trk] + ROWS - 1 - Math.floor(y * ROWS)]; };
    const setN = (s, m, on) => { const a = S().patterns[S().pat][trk][s], i = a.indexOf(m); if (on && i < 0) a.push(m); else if (!on && i >= 0) a.splice(i, 1); else return; St.changed(); drawRoll(); };
    rollC.addEventListener('pointerdown', e => { const h = hitR(e); if (!h || e.button) return; e.preventDefault(); St.snap(); const on = !S().patterns[S().pat][trk][h[0]].includes(h[1]); roll = { on, m: h[1] }; setN(...h, on); if (on) Engine.voice(G(), trk, h[1], G().ctx.currentTime + .01, .2, S().synth[trk]); });
    rollC.addEventListener('pointermove', e => { if (!roll) return; const h = hitR(e); if (h) setN(h[0], roll.m, roll.on); });
    const keys = {}; const on = m => { if (held[m]) return; held[m] = Engine.voice(G(), trk, m, G().ctx.currentTime + .005, null, S().synth[trk]); if (keys[m]) keys[m].classList.add('on'); lcd(trk.toUpperCase() + ': ' + NN[m % 12] + (Math.floor(m / 12) - 1)); if (arm && St.playing) { const p = St.pos(); if (p) { St.snap(); setN(p.st, m, true); } } };
    const off = m => { if (held[m]) { held[m].release(); delete held[m]; } if (keys[m]) keys[m].classList.remove('on'); }, allOff = () => Object.keys(held).forEach(m => off(+m));
    const kb = el('div', { class: 'keys' }), LET = 'ZSXDCVGBHNJM'.split('').concat('Q2W3ER5T6Y7UI'.split('')); const drawKeys = () => { kb.replaceChildren(); let w = 0; for (let i = 0; i < 25; i++) { const m = lo[trk] + i, bk = NN[i % 12].includes('#'); const k = keys[m] = el('div', { class: bk ? 'bk' : 'wk', 'data-m': m, style: bk ? `left:${(w - .32) / 15 * 100}%` : '' }, LET[i]); if (!bk) w++; kb.append(k); } };
    let mk = null; kb.addEventListener('pointerdown', e => { const k = e.target.closest('[data-m]'); if (!k) return; e.preventDefault(); if (e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); mk = +k.dataset.m; on(mk); });
    const mv = e => { if (mk == null) return; const k = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.keys [data-m]'); const m = k ? +k.dataset.m : null; if (m !== mk && m != null) { off(mk); mk = m; on(m); } }, mu = () => { if (mk != null) { off(mk); mk = null; } }; addEventListener('pointermove', mv); addEventListener('pointerup', mu); addEventListener('pointercancel', mu);
    const CODE = {}; 'KeyZ KeyS KeyX KeyD KeyC KeyV KeyG KeyB KeyH KeyN KeyJ KeyM KeyQ Digit2 KeyW Digit3 KeyE KeyR Digit5 KeyT Digit6 KeyY Digit7 KeyU KeyI'.split(' ').forEach((c, i) => CODE[c] = i);
    const kd = e => { if (OS.active !== win || win.el.hidden || e.ctrlKey || e.metaKey || e.altKey || /SELECT|TEXTAREA/.test(e.target.tagName) || (e.target.tagName === 'INPUT' && e.target.type !== 'range')) return; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { St.toggle(); sync(); } return; } if (e.code in CODE && !e.repeat) on(lo[trk] + CODE[e.code]); };
    const ku = e => { if (e.code in CODE) off(lo[trk] + CODE[e.code]); }; const spaceUp = e => { if (e.code === 'Space' && OS.active === win && e.target.tagName === 'BUTTON') e.preventDefault(); };
    addEventListener('keydown', kd); addEventListener('keyup', ku); win.el.addEventListener('keyup', spaceUp); addEventListener('blur', allOff);
    const P = () => S().synth[trk], trB = ['lead', 'bass'].map(t => { const x = b(t === 'lead' ? 'Lead' : 'Bass', () => { allOff(); trk = t; drawKeys(); redraw(); }, 'tg'); subs.push(() => x.classList.toggle('on', trk === t)); return x; });
    const armB = b('● Record notes', () => { arm = !arm; armB.classList.toggle('on', arm); if (arm && !St.playing) { St.play(); sync(); } }, 'tg rec', 'Record what you play into the pattern');
    const syn = mod('syn', 'SYNTH', null, el('div', { class: 'tools' }, trB, pick('Wave', [['sawtooth', 'Saw'], ['square', 'Square'], ['triangle', 'Triangle'], ['sine', 'Sine']], () => P().wave, v => { P().wave = v; }), armB), el('div', { class: 'sls six' }, [['Cutoff', 'cut'], ['Reso', 'res'], ['Attack', 'att'], ['Release', 'rel'], ['Envelope', 'env']].map(([n, k]) => sl(n, () => P()[k], v => { P()[k] = v; }))), rollC, kb, el('p', { class: 'hint' }, 'Play with your computer keyboard (Z to M and Q to I). Notes next to each other join into one long note.'));

    /* mixer */
    const vus = {}; const mix = mod('mix', 'MIXER', null, el('div', { class: 'strips' }, CHANNELS.map(c => { const k = () => S().ch[c], vu = vus[c] = el('i'); return el('div', { class: 'strip' }, el('h3', {}, c), el('div', { class: 'fad' }, sl('Vol', () => k().vol, v => { k().vol = v; }, { v: 1, aria: c + ' volume' }), el('div', { class: 'vu' }, vu)), sl('Pan', () => k().pan, v => { k().pan = v; }, { min: -1, max: 1, aria: c + ' pan', fmt: pan, def: 0 }), sl('Reverb', () => k().rev, v => { k().rev = v; }, { aria: c + ' reverb', def: 0 }), sl('Delay', () => k().dly, v => { k().dly = v; }, { aria: c + ' delay', def: 0 }), sl('Drive', () => k().drv, v => { k().drv = v; }, { aria: c + ' drive', def: 0 }), el('div', { class: 'ms' }, tog('M', () => k().mute, v => { k().mute = v; }, 'Mute ' + c), tog('S', () => k().solo, v => { k().solo = v; }, 'Solo ' + c))); })), sl('Echo repeats', () => S().fx.fb, v => { S().fx.fb = v; }, { max: .85 }));

    /* voice recorder */
    let mr = null, stream = null, recT = 0, recAn = null, asking = false; const recV = el('canvas', { width: 300, height: 34, class: 'recv', 'aria-hidden': 'true' }), withBeat = el('input', { type: 'checkbox', checked: true }), list = el('div', { class: 'clips' }), recB = b('● Record', () => mr ? stopRec() : startRec(), 'rec tg');
    const stopRec = () => { if (mr && mr.state !== 'inactive') mr.stop(); };
    const startRec = async () => {
      if (asking) return; if (!navigator.mediaDevices || !window.MediaRecorder) { OS.dialog('Voice Recorder', 'Recording is not available in this browser. The page must be opened over https or localhost.', 'volume'); return; }
      const g = G(); asking = true; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch { OS.dialog('Voice Recorder', 'No microphone access. Allow the microphone for this page and try again.', 'volume'); return; } finally { asking = false; }
      if (!win.el.isConnected) { stream.getTracks().forEach(t => t.stop()); return; }
      const src = g.ctx.createMediaStreamSource(stream); recAn = g.ctx.createAnalyser(); recAn.fftSize = 1024; src.connect(recAn);
      const parts = []; mr = new MediaRecorder(stream, { audioBitsPerSecond: 128000 }); mr.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      mr.onstop = async () => { stream.getTracks().forEach(t => t.stop()); src.disconnect(); recAn = null; const type = mr.mimeType; mr = null; recB.textContent = '● Record'; recB.classList.remove('on'); if (!win.el.isConnected) return;
        try { const buf = await g.ctx.decodeAudioData(await new Blob(parts, { type }).arrayBuffer()); addClip(Engine.louden(buf), 'Take ' + (St.takes = (St.takes || 0) + 1)); OS.unlock('voice'); lcd('RECORDED ' + buf.duration.toFixed(1) + ' SECONDS'); } catch { OS.dialog('Voice Recorder', 'That recording was empty or could not be read. Please try again.', 'volume'); } };
      if (withBeat.checked) { St.stop(); St.play(); sync(); } mr.start(); recT = performance.now(); recB.textContent = '■ Stop'; recB.classList.add('on');
    };
    const addClip = (buf, name) => { St.clips.push({ buf, name, on: true, start: 0, every: Math.max(1, [1, 2, 4, 8].find(x => x * 16 * Engine.stepDur(S()) >= buf.duration - .3) || 8), gain: 1, rate: 1, rev: false }); drawClips(); };
    const opt = (label, a, v, f) => el('select', { 'aria-label': label, onchange: e => f(+e.target.value) }, a.map(([x, n]) => el('option', { value: x, selected: x === v }, n)));
    const drawClips = () => { list.replaceChildren(...St.clips.map(c => { const w = el('canvas', { width: 220, height: 34 }), g = w.getContext('2d'), d = c.buf.getChannelData(0), q = Math.max(1, Math.floor(d.length / 220)); g.fillStyle = getComputedStyle(win.el).getPropertyValue('--led'); for (let x = 0; x < 220; x++) { let m = 0; for (let i = 0; i < q; i += 8) m = Math.max(m, Math.abs(d[x * q + i] || 0)); g.fillRect(x, 17 - m * 16, 1, Math.max(1, m * 32)); }
        const onB = b('On', () => { c.on = !c.on; onB.classList.toggle('on', c.on); }, 'tg' + (c.on ? ' on' : '')), rv = b('Reverse', () => { c.rev = !c.rev; rv.classList.toggle('on', c.rev); }, 'tg' + (c.rev ? ' on' : ''));
        return el('div', { class: 'clip' }, el('b', {}, `${c.name} (${c.buf.duration.toFixed(1)}s)`), w, el('div', { class: 'tools' }, onB, b('▶', () => { const s = G().ctx.createBufferSource(), v = G().ctx.createGain(); s.buffer = c.rev ? Engine.reversed(c.buf) : c.buf; s.playbackRate.value = c.rate; v.gain.value = c.gain * 1.4; s.connect(v).connect(St.G.ch.voice.in); s._tail = v; Engine.track(St.G, s, St.G.ctx.currentTime); }, '', 'Listen'), opt('Starts at', [0, 1, 2, 3, 4, 8].map(x => [x, 'From bar ' + (x + 1)]), c.start, v => { c.start = v; }), opt('Repeats', [[0, 'Once'], [1, 'Every bar'], [2, 'Every 2 bars'], [4, 'Every 4 bars'], [8, 'Every 8 bars']], c.every, v => { c.every = v; }), opt('Voice', [[.7, 'Demon'], [.85, 'Deep'], [1, 'Normal'], [1.25, 'High'], [1.6, 'Chipmunk']], c.rate, v => { c.rate = v; }), rv, b('✕', () => { St.clips.splice(St.clips.indexOf(c), 1); drawClips(); }, '', 'Delete ' + c.name)), (() => { const i = el('input', { type: 'range', min: 0, max: 3, step: .01, value: c.gain, 'aria-label': c.name + ' level', oninput: () => { c.gain = +i.value; } }); return el('label', { class: 'sl2' }, i, el('span', {}, 'Level')); })()); })); };
    const rec = mod('rec', 'VOICE RECORDER', null, el('div', { class: 'tools' }, recB, recV, el('label', { class: 'chk' }, withBeat, 'Play the beat while recording')), list, el('p', { class: 'hint' }, 'Headphones keep the beat out of your recording. Takes are made louder automatically. Voice takes stay on your device and disappear when you close the page, so export your song first.'));

    /* export */
    const exportDlg = () => {
      const old = $('.expd', root); if (old) { old.remove(); return; } const songL = S().song.length; let bars = S().songMode ? songL : 4;
      const len = opt('Length', [...new Set([1, 2, 4, 8, 16, 32, songL])].sort((a, z) => a - z).map(x => [x, `${x} bar${x > 1 ? 's' : ''}${x === songL && S().songMode ? ' (whole song)' : ''}`]), bars, v => { bars = v; }), nm = el('input', { type: 'text', value: 'my eko beat', maxLength: 60, 'aria-label': 'File name' });
      const go = b('Save WAV', async () => { go.disabled = true; go.textContent = 'Rendering...'; try { const blob = Engine.wav(await Engine.render(S(), St.clips, bars)); St.lastWav = blob; const u = URL.createObjectURL(blob), a = el('a', { href: u, download: (nm.value.replace(/[\\/:*?"<>|]/g, '').trim() || 'eko') + '.wav' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); OS.unlock('wav'); lcd('EXPORTED ' + bars + ' BARS'); d.remove(); } catch (e) { console.error(e); go.disabled = false; go.textContent = 'Try again'; lcd('EXPORT FAILED'); } }, 'hot');
      const d = el('div', { class: 'expd' }, el('b', {}, 'Export as WAV'), nm, len, go, b('Cancel', () => d.remove())); main.after(d); d.scrollIntoView({ block: 'nearest' });
    };

    const mods = { eq, seq, syn, mix, rec }, DEF = { eq: true, seq: true, syn: innerWidth > 700, mix: false, rec: false };
    const showMods = () => { const v = store.get('mods', {}); for (const k in mods) { const s = v[k] === undefined ? DEF[k] : v[k]; mods[k].hidden = !s; const x = root.querySelector(`[data-m=${k}]`); x.classList.toggle('on', s); x.setAttribute('aria-pressed', s); } };
    root.append(main, seq, eq, syn, mix, rec);
    const shown = () => { const p = St.pos(); return p && Engine.patAt(S(), p.bar) === S().pat ? p.st : null; }; const curPos = shown;
    const redraw = () => { DRUMS.forEach((_, r) => { for (let s = 0; s < 16; s++) cell(r, s); }); drawRoll(); sync(); if (!mq.classList.contains('still')) mq.firstChild.textContent = idle(); };

    /* seven-segment clock and meters */
    const SEG = [119, 36, 93, 109, 46, 107, 123, 37, 127, 111], digit = (g, n, x, y, h, col) => { const w = h * .52, t = h * .11, q = [[x + t, y, w - 2 * t, t], [x, y + t * .6, t, h / 2 - t], [x + w - t, y + t * .6, t, h / 2 - t], [x + t, y + h / 2 - t / 2, w - 2 * t, t], [x, y + h / 2 + t * .3, t, h / 2 - t], [x + w - t, y + h / 2 + t * .3, t, h / 2 - t], [x + t, y + h - t, w - 2 * t, t]]; q.forEach((r, i) => { g.globalAlpha = SEG[n] >> i & 1 ? 1 : .08; g.fillStyle = col; g.fillRect(...r); }); g.globalAlpha = 1; };
    let raf, lastSt = -1, caps = []; const frame = () => {
      raf = requestAnimationFrame(frame); if (win.el.hidden) return; Vis.read(); const css = win.el.style, lc = css.getPropertyValue('--led'), lk = look(), ck = lk.clock || lc, p = St.pos();
      let g = led.getContext('2d'); g.clearRect(0, 0, 250, 76); const sec = p ? Math.floor(p.t) : 0; [Math.floor(sec / 600) % 10, Math.floor(sec / 60) % 10].forEach((n, i) => digit(g, n, 34 + i * 46, 10, 56, ck)); g.fillStyle = ck; g.fillRect(130, 26, 6, 6); g.fillRect(130, 46, 6, 6); [Math.floor(sec % 60 / 10), sec % 10].forEach((n, i) => digit(g, n, 146 + i * 46, 10, 56, ck)); g.fillStyle = St.playing ? lc : '#666'; g.beginPath(); if (St.playing) { g.moveTo(8, 28); g.lineTo(24, 38); g.lineTo(8, 48); g.fill(); } else g.fillRect(8, 30, 15, 15);
      g = mini.getContext('2d'); g.clearRect(0, 0, 300, 76); if (scope) { g.strokeStyle = lc; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < 300; x += 2) g.lineTo(x, 38 + (Vis.w[Math.floor(x * 3)] - 128) / 128 * 44); g.stroke(); } else for (let i = 0; i < 25; i++) { const v = Vis.band(i, 25) * 72; caps[i] = Math.max(v, (caps[i] || 0) - 1.2); for (let y = 0; y < v; y += 4) { g.fillStyle = lk.bars[y < 28 ? 0 : y < 52 ? 1 : 2]; g.fillRect(i * 12, 74 - y, 10, 3); } g.fillStyle = lk.cap; g.fillRect(i * 12, 72 - caps[i], 10, 2); }
      const s = shown(); if (s !== lastSt) { cells.forEach(r => { if (lastSt != null && lastSt >= 0) r[lastSt].classList.remove('now'); if (s != null) r[s].classList.add('now'); }); lastSt = s; if (!syn.hidden) drawRoll(); }
      if (!mix.hidden && St.G) for (const c of CHANNELS) { const a = St.G.ch[c].an, d = frame.d || (frame.d = new Float32Array(256)); a.getFloatTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); vus[c].style.height = Math.min(100, m * 110) + '%'; }
      playB.classList.toggle('on', St.playing);
      if (mr) { const el2 = (performance.now() - recT) / 1000; if (el2 > 60) stopRec(); g = recV.getContext('2d'); g.clearRect(0, 0, 300, 34); if (recAn) { const d = new Uint8Array(1024); recAn.getByteTimeDomainData(d); g.strokeStyle = '#ff5a4a'; g.beginPath(); for (let x = 0; x < 250; x++) g.lineTo(x, 17 + (d[x * 4] - 128) / 128 * 30); g.stroke(); g.fillStyle = lc; g.font = '13px Consolas,monospace'; g.fillText(el2.toFixed(1) + 's', 256, 22); } }
      const f = St.file; if (f && !strip.hidden) { fplay.textContent = f.paused ? '▶' : '❚❚'; if (f.duration && document.activeElement !== fseek) fseek.value = f.currentTime / f.duration; }
    };
    if (St.file) { strip.hidden = false; fname.textContent = 'Your file'; }
    skin(); drawKeys(); showMods(); redraw(); drawClips(); frame();
    win.refreshSkin = () => { skin(); redraw(); drawClips(); };
    win.onclose = () => { cancelAnimationFrame(raf); clearTimeout(mt); stopRec(); allOff(); St.stop(); if (St.file) St.file.pause(); removeEventListener('pointerup', endPaint); removeEventListener('pointercancel', endPaint); removeEventListener('pointermove', mv); removeEventListener('pointerup', mu); removeEventListener('pointercancel', mu); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', allOff); };
  }
});
