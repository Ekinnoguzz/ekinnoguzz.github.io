// Clans Of Ink: the screen. Rules live in rules.js, leaders in leaders.js, lands in data.js, the painted chart in map.webp, all sound in sound.js.
const InkClans = (() => {
  const R = InkRules, L = R.MAP.lands, KEY = 'ekin.clans2', NS = 'http://www.w3.org/2000/svg';
  const C = {
    inky: { n: 'Inky', t: 'The Admiral', c: '#7d8df0', d: '#28308c', w: 'Cheerful and brave. Sure that every map looks better in blue.', say: ['For the blue!', 'Hoist the ink!', 'That land is on my chart.'] },
    blotch: { n: 'Blotch', t: 'The War Chief', c: '#e2604e', d: '#7d1a18', w: 'Leads from the very front, spear first. Never lets a challenge go unanswered.', say: ['Shields up. Forward!', 'I was here first.', 'Stand and face me!'] },
    moss: { n: 'Moss', t: 'The Samurai', c: '#80ba66', d: '#2c5a30', w: 'Patient. Takes a few lands, guards them well and lets the others tire.', say: ['You woke me up.', 'The bamboo bends. You will not.', 'Hm. No.'] },
    viola: { n: 'Viola', t: 'The Mountain Queen', c: '#b07ed2', d: '#4d2470', w: 'Ties a knot in her cord for every land you take. She always comes back for it.', say: ['I tied a knot for this.', 'I remember you.', 'Kneel to the sun.'] },
    amber: { n: 'Amber', t: 'The Sultan', c: '#f2b93c', d: '#8f5a10', w: 'Collects whole continents, because whole continents pay.', say: ['It completes my collection.', 'Name your price. No? Swords, then.', 'Mine, I believe.'] },
    soot: { n: 'Soot', t: 'The Raider', c: '#85818f', d: '#2b2935', w: 'His raven finds the weakest border. He arrives before the news does.', say: ['The raven saw you.', 'You left the door open.', 'Too late.'] }
  };
  const TALK = {
    inky: { hurt: ['{l} was on my chart, {f}!', 'I will want {l} back.'], revenge: ['This is for {l}, {f}!', 'Remember {l}? I do.'], lead: ['{f} is getting too big. All hands!', 'Stop {f}, or we all sink.'], even: ['Now we are even, {f}.'] },
    blotch: { hurt: ['You dare touch {l}?', '{l}! You will pay, {f}!'], revenge: ['{l} was MINE, {f}!', 'I said you would pay!'], lead: ['Nobody stands above me, {f}!', 'The biggest one falls loudest.'], even: ['Good fight, {f}. We are even.'] },
    moss: { hurt: ['{l}. I will remember.', 'Hm. That was a mistake, {f}.'], revenge: ['I waited. Now, {l}.', 'You had time to say sorry, {f}.'], lead: ['A tall tree catches the wind, {f}.', '{f} grows too fast.'], even: ['It is quiet again, {f}.'] },
    viola: { hurt: ['I tie a knot for {l}.', 'One more knot in my cord, {f}.'], revenge: ['I untie the knot of {l}.', 'My cord remembers {l}, {f}.'], lead: ['The sun shines on more than you, {f}.', '{f} casts too long a shadow.'], even: ['The knot is untied, {f}.'] },
    amber: { hurt: ['{l} was part of a set!', 'You owe me {l}, {f}.'], revenge: ['I came to collect for {l}.', 'Your debt is due, {f}.'], lead: ['{f} is buying up the whole world.', 'Too rich, {f}. Time for taxes.'], even: ['Your debt is paid, {f}.'] },
    soot: { hurt: ['The raven saw that, {f}.', 'Enjoy {l} while it lasts.'], revenge: ['The raven remembers {l}.', 'Knock knock, {f}. It is about {l}.'], lead: ['Big clan, many doors, {f}.', 'The raven circles over {f}.'], even: ['The raven is fed. Even, {f}.'] }
  };
  const face = Object.fromEntries(LEADERS.list.map(c => [c, 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="${NS}" width="160" height="160" viewBox="24 ${c === 'amber' ? 2 : 8} 152 152" stroke-linejoin="round" stroke-linecap="round"><defs>${LEADERS.defs}</defs>${LEADERS.art(c)}</svg>`)]));
  const h = (t, p = {}, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p)) a.startsWith('on') ? e[a] = v : a === 'html' ? e.innerHTML = v : v === false || v == null ? 0 : e.setAttribute(a, v === true ? '' : v); e.append(...k.filter(x => x != null)); return e; };
  const s = (t, p = {}) => { const e = document.createElementNS(NS, t); for (const [a, v] of Object.entries(p)) e.setAttribute(a, v); return e; };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P0 = 1600, near1 = (x, to) => x + Math.round((to - x) / P0) * P0; // Kamchatka is drawn again left of Alaska, and Alaska again right of Kamchatka
  const GHOST = { kamchatka: -P0, alaska: P0 }, spots = k => GHOST[k] ? [0, GHOST[k]] : [0], IMG = 'x="-256" y="-40" width="2064" height="1036"';
  // wet-ink lettering (inkart.js); a word that was never drawn stays ordinary text
  const inked = t => { const w = INKART.words[t]; return w ? `<span class="inkw" style="width:${((w[0] + 6) / 100).toFixed(2)}em"><svg viewBox="-3 -88 ${w[0] + 6} 130" aria-hidden="true"><path d="${w[1]}"/></svg><span class="sr">${t}</span></span>` : t;
  };
  const wait = ms => new Promise(r => setTimeout(r, ms)), many = (n, w) => `${n} ${n === 1 ? w : w.endsWith('army') ? w.replace('army', 'armies') : w + 's'}`;
  const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const die = (n, k) => `<span class="die ${k}" aria-label="${n}">${Array.from({ length: 9 }, (_, i) => `<i${PIPS[n].includes(i) ? ' class="p"' : ''}></i>`).join('')}</span>`;
  const SIGN = { drop: ['Drop', '<path d="M12 2C15 9 20 13 20 17A8 7 0 0 1 4 17C4 13 9 9 12 2z" fill="#3f51b8"/>'], quill: ['Quill', '<path d="M4 22L9 15C7 8 13 3 21 2 21 10 17 17 10 16L5 22z" fill="#97392a"/>'], seal: ['Seal', '<path d="M12 1l3 3 4-1 1 4 3 3-2 3 1 4-4 1-2 4-4-2-4 2-2-4-4-1 1-4-2-3 3-3 1-4 4 1z" fill="#b98a2c"/><circle cx="12" cy="12" r="5" fill="none" stroke="#21150f" stroke-width="1.500"/>'] };
  const sign = k => `<svg viewBox="0 0 24 24" class="sign" stroke="#21150f" stroke-width="1.500" stroke-linejoin="round" aria-hidden="true">${SIGN[k][1]}</svg>`;

  // one ink soldier, standing on a small base
  const soldier = c => { const a = c ? C[c].c : '#b99466', d = c ? C[c].d : '#5b3f28'; return `<ellipse cx="0" cy="3" rx="17" ry="6" fill="${d}" stroke="#21150f" stroke-width="2"/><ellipse cx="0" cy="0" rx="17" ry="6" fill="${a}" stroke="#21150f" stroke-width="2"/><path d="M15 2V-54" stroke="#21150f" stroke-width="5"/><path d="M15 2V-54" stroke="#8a5c34" stroke-width="2.400"/><path d="M15-68L20-55 15-50 10-55z" fill="#dfe3e4" stroke="#21150f" stroke-width="1.800"/><path d="M0-46C4-38 13-32 13-18 14-6 10 0 0 0S-14-6-13-18C-13-32-4-38 0-46z" fill="${a}" stroke="#21150f" stroke-width="2.600"/><path d="M4-2C10-4 12-14 9-24 12-14 14-4 4-2z" fill="${d}" opacity=".7"/><path d="M-11-27Q0-32 11-27L12-22Q0-27-12-22z" fill="${d}" stroke="#21150f" stroke-width="1.500"/><ellipse cx="-4.500" cy="-17" rx="3" ry="3.800" fill="#fff"/><ellipse cx="4.500" cy="-17" rx="3" ry="3.800" fill="#fff"/><circle cx="-4" cy="-16" r="1.500" fill="#111"/><circle cx="4" cy="-16" r="1.500" fill="#111"/><circle cx="14" cy="-13" r="4" fill="${a}" stroke="#21150f" stroke-width="1.800"/>`; };
  const ICON = { x: '<path d="M6 6L18 18M18 6L6 18"/>', ok: '<path d="M4 13L10 19 20 6"/>', go: '<path d="M5 5L12 12 5 19M12 5L19 12 12 19"/>', l: '<path d="M15 5L8 12 15 19"/>', r: '<path d="M9 5L16 12 9 19"/>' };
  const icon = k => `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true">${ICON[k]}</svg>`;

  function mount(root, opt = {}) {
    const base = opt.base || '', host = root; root = h('div'); host.classList.add('clansbox'); host.replaceChildren(root); // the box tells the layout how big the window is
    let g = null, sel = null, busy = false, skip = false, dead = false, run = 0, blitz = true, news = [], fast = false, atTitle = true, fightOn = null, wheelOn = null, dragged = false;
    const vol = { music: .3, sfx: .4 }, pick = { me: 'inky', rivals: 5, mode: 'quick', start: 'one' };
    try { const o = JSON.parse(localStorage.getItem(KEY + '.set')) || {}; fast = !!o.fast; blitz = o.blitz !== false; if (o.v === 3) { for (const k of ['music', 'sfx']) if (typeof o[k] === 'number') vol[k] = o[k]; if (o.pick && C[o.pick.me] && R.MODES[o.pick.mode]) Object.assign(pick, o.pick); } } catch { }
    root.classList.add('clans'); root.tabIndex = -1; // so keys still work after a click on the map
    const map = s('svg', { class: 'cmap cm', role: 'group', 'aria-label': 'World map', preserveAspectRatio: 'xMidYMid slice' });
    const ghosts = (k, cls) => spots(k).map(dx => `<use href="#ik-${k}" class="${cls}"${dx ? ` x="${dx}"` : ''}/>`).join('');
    map.innerHTML = `<defs>${R.IDS.map(k => `<path id="ik-${k}" d="${L[k].d}"/><clipPath id="ic-${k}"><use href="#ik-${k}"/></clipPath>`).join('')}<clipPath id="ic-face"><circle r="17"/></clipPath>${Object.keys(R.MAP.regions).map(q => `<mask id="im-${q}" maskUnits="userSpaceOnUse" x="-56" y="-40" width="1712" height="1036"><rect x="-56" y="-40" width="1712" height="1036" fill="#fff"/>${R.IDS.filter(k => L[k].r === q).map(k => `<use href="#ik-${k}" fill="#000"/>`).join('')}</mask>`).join('')}</defs>
      <image href="${base}map.webp" ${IMG}/><g class="sea">${R.MAP.routes.map(d => `<path d="${d}"/>`).join('')}<path d="M1572 163Q1602 157 1633 167M-28 163Q2 157 33 167"/></g><g class="wash"></g><g class="flood"></g><g class="dim"></g><g class="lines">${R.IDS.map(k => ghosts(k, '')).join('')}</g><g class="held"></g><g class="glow"></g><g class="hit"></g><rect class="dark" x="-900" y="-900" width="3400" height="2800"/><g class="raise"></g>
      <g class="names">${R.IDS.map(k => spots(k).map(dx => `<text x="${L[k].l[0] + dx}" y="${L[k].l[1] + L[k].s * .35}" font-size="${L[k].s + 1}">${L[k].n}</text>`).join('')).join('')}</g><g class="tokens"></g>`;
    const sky = s('svg', { class: 'cmap cm sky', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid slice' }); sky.innerHTML = '<g class="arrows"></g><g class="men"></g><g class="fx"></g>'; // whatever moves has a layer of its own, so the map need not be drawn again
    const G = q => map.querySelector('.' + q) || sky.querySelector('.' + q), wash = {}, hit = {}, tok = {}, dim = {}, twins = [], shade = (k, v) => { for (const e of dim[k]) e.style.opacity = v; };
    for (const k of R.IDS) {
      wash[k] = []; dim[k] = []; tok[k] = [];
      for (const dx of spots(k)) {
        const w = s('g', { class: 'own', transform: `translate(${dx})` }); w.innerHTML = `<use href="#ik-${k}" class="f"/><use href="#ik-${k}" class="e" clip-path="url(#ic-${k})"/>`; w.style.display = 'none'; G('wash').append(w); wash[k].push(w);
        const m = s('use', { href: `#ik-${k}`, x: dx }); G('dim').append(m); dim[k].push(m);
        const p = s('path', { d: L[k].d, transform: `translate(${dx})`, ...(dx ? { 'aria-hidden': 'true' } : { tabindex: 0, role: 'button' }) }); p.onclick = () => { if (!dragged) tap(k, dx); }; p.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { if (wheelOn || fightOn) return; e.preventDefault(); e.stopPropagation(); tap(k); } }; p.addEventListener('pointerenter', () => { if (g && !atTitle) showLand(k); }); if (dx) twins.push(p); else { hit[k] = p; G('hit').append(p); }
        const t = s('g', { class: 'tok', transform: `translate(${L[k].p[0] + dx} ${L[k].p[1] - 2})` }); G('tokens').append(t); tok[k].push(t);
      }
    }
    const btn = (t, f, p = {}) => h('button', { type: 'button', onclick: f, ...p }, t), rbtn = (k, label, f, cl = '') => { const b = btn('', f, { class: 'rnd ' + cl, 'aria-label': label, title: label }); b.innerHTML = icon(k); return b; };
    const stage = h('div', { class: 'stage' }), title = h('div', { class: 'title', hidden: true }), flash = h('div', { class: 'flash', 'aria-live': 'polite' }), info = h('h3', { class: 'info' }), rail = h('div', { class: 'rail' }), plate = h('div', { class: 'plate' }), deck = btn('', () => cards(), { class: 'deck' }), wheelBox = h('div', { class: 'wheel', hidden: true }), fightBox = h('div', { class: 'fight', hidden: true }), over = h('div', { class: 'over' }), bubble = h('div', { class: 'bubble', 'aria-live': 'polite', hidden: true });
    const titleBox = h('div', { class: 'front' }), ribbon = h('div', { class: 'ribbon', 'aria-hidden': 'true' }), keepSet = () => { try { localStorage.setItem(KEY + '.set', JSON.stringify({ v: 3, fast, blitz, ...vol, pick })); } catch { } };
    const panel = h('div', { class: 'cside' }), turnBox = h('section', { class: 'box hot' }), railBox = h('section', { class: 'box clanbox' }, h('h3', {}, 'Clans'), rail), landBox = h('section', { class: 'box landbox' }), field = h('div', { class: 'field' }), mbar = h('div', { class: 'mbar', role: 'menubar' }), stat = h('div', { class: 'stat' }, h('div'), h('div'), h('div'));
    const free = () => !fightOn && !wheelOn, MENU = { // the same things as the buttons, where a Windows program keeps them
      Game: () => [['New game', setup, true], ['Settings', settings, true], ['Main menu', () => front(), true], ...(opt.exit ? [['Exit', opt.exit, true]] : [])],
      Turn: () => [[g.phase === 'move' ? 'End turn' : 'Done attacking', () => g.phase === 'attack' ? doneAttack() : endTurn(), mine() && free() && g.phase !== 'place'], [g.out.includes(g.me) ? 'Skip to the end' : 'Skip to my turn', () => { skip = true; }, busy && g.c !== g.me && !g.won]],
      Cards: () => [['Your cards', () => cards(), free()]],
      View: () => [['Whole map', () => look(), free()], ['My biggest army', () => { const k = home(); k && near([k], 640, 120); }, free() && !!home()]],
      Help: () => [['How to play', help, true]]
    };
    let menuOpen = null; const shutMenu = () => { if (menuOpen) { menuOpen.classList.remove('open'); menuOpen.querySelector('.drop')?.remove(); menuOpen = null; } };
    const openMenu = e => { const was = menuOpen; shutMenu(); if (was === e || !g) return; menuOpen = e; e.classList.add('open'); e.append(h('div', { class: 'drop', role: 'menu' }, ...MENU[e.dataset.m]().map(([t, f, on]) => btn(t, ev => { ev.stopPropagation(); shutMenu(); f(); }, { role: 'menuitem', disabled: !on })))); };
    mbar.append(...Object.keys(MENU).map(m => { const e = h('div', { class: 'mi', 'data-m': m }); e.append(btn(m, () => openMenu(e), { 'aria-haspopup': 'true' })); e.onpointerenter = () => { if (menuOpen && menuOpen !== e) openMenu(e); }; return e; }));
    root.addEventListener('pointerdown', e => { if (menuOpen && !menuOpen.contains(e.target)) shutMenu(); }, true);
    G('tokens').append(...Object.keys(L).sort((a, b) => L[b].p[0] + L[b].p[1] - L[a].p[0] - L[a].p[1]).flatMap(k => tok[k])); // a number box is never under the next icon
    turnBox.append(info, plate, deck); panel.append(turnBox, railBox, landBox);
    G('hit').append(...twins); stage.append(map, sky); field.append(stage, title, flash, ribbon, fightBox, wheelBox); root.append(mbar, panel, field, stat, bubble, titleBox, over);

    let au = null, out = null, away = false; const snd = t => { if (au && !skip) au.play(t); }, setVol = () => { if (au) { au.volume(vol.music, vol.sfx); vol.music ? au.start() : au.stop(); } };
    const hush = () => { if (!au) return; const off = away || document.hidden; out.gain.setTargetAtTime(off ? 0 : 1, au.ac.currentTime, .05); off ? au.stop() : setVol(); };
    const wake = () => { try { const o = opt.audio && opt.audio(); if (!au && typeof InkSound !== 'undefined') { const ac = o ? o.ctx : new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.connect(o ? o.out : ac.destination); au = InkSound.make(ac, out); au.mood(atTitle ? 'title' : 'play'); setVol(); } if (au.ac.state === 'suspended' && !document.hidden) au.ac.resume(); } catch { } }; // browsers only allow sound after a first click or key
    root.addEventListener('pointerdown', wake, true); root.addEventListener('keydown', wake, true); document.addEventListener('visibilitychange', hush);
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ g })); } catch { } };
    const name = k => L[k].n, who = c => !c ? 'Locals' : c === g.me ? 'You' : C[c].n, mine = () => g && !busy && !g.won && g.c === g.me;

    // ---- camera: a rectangle of the map, always in the shape of the window
    let cam = { x: 800, y: 470, w: 1600 }, camRun = 0; const size = () => [stage.clientWidth || 1, stage.clientHeight || 1], ratio = () => { const [w, q] = size(); return q / w; };
    const widest = () => Math.max(size()[0] >= 1000 ? 2064 : 1590, 1036 / ratio()), most = () => Math.max(2064, widest()), whole = () => { const tall = ratio() > 1.15; return tall ? { x: cam.x, y: 470, w: 900 / ratio() } : { x: 805, y: 468, w: widest() }; };
    function clamp(v) { const w = Math.min(v.w, most()), q = w * ratio(), one = (c, half, a, b) => b - a < half * 2 ? (a + b) / 2 : Math.max(a + half, Math.min(b - half, c)); return { w, x: one(v.x, w / 2, -256, 1808), y: one(v.y, q / 2, -40, 996) }; }
    const both = f => { f(map); f(sky); }, box = v => { const q = v.w * ratio(), b = `${(v.x - v.w / 2).toFixed(2)} ${(v.y - q / 2).toFixed(2)} ${v.w.toFixed(2)} ${q.toFixed(2)}`; both(e => e.setAttribute('viewBox', b)); }, tokens = v => { const t = Math.max(1.1, Math.min(1.4, 1.15 * Math.sqrt(v.w / size()[0]))).toFixed(3); if (map.style.getPropertyValue('--ts') !== t) map.style.setProperty('--ts', t); };
    const show = (all, c) => { const [px] = size(), k = all.w / c.w, u = px / all.w, t = `translate(${((all.x - c.x) * u * k).toFixed(2)}px,${((all.y - c.y) * u * k).toFixed(2)}px) scale(${k.toFixed(5)})`; both(e => { e.style.transform = t; }); };
    let sheetOf = null, settle = 0; function setCam(v) { clearTimeout(settle); sheetOf = null; cam = v; box(v); tokens(v); both(e => { e.style.transform = ''; }); }
    function glide(v) { // dragging and zooming by hand: slide a picture drawn a bit too large, draw it sharp once the hand rests
      cam = v = clamp(v); camRun++; const r = ratio(), a = sheetOf, fits = a && Math.abs(v.x - a.x) + v.w / 2 <= a.w / 2 + 1 && Math.abs(v.y - a.y) + v.w * r / 2 <= a.w * r / 2 + 1 && a.w / v.w < 2.2;
      if (!fits) { sheetOf = { x: v.x, y: v.y, w: v.w * 1.5 }; box(sheetOf); } show(sheetOf, v); clearTimeout(settle); settle = setTimeout(() => { if (!dead) setCam(cam); }, 180);
    }
    // A move draws the map once, wide enough for start and end, and only slides and scales that picture; it is drawn sharp on arrival.
    function fly(v, ms = 420, free = false) {
      const id = ++camRun, a = cam, b = free ? { ...v } : clamp(v); if (!ms || skip || calm()) { setCam(b); return Promise.resolve(); }
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) < 1) { setCam(b); return Promise.resolve(); }
      clearTimeout(settle); sheetOf = null; const r = ratio(), x0 = Math.min(a.x - a.w / 2, b.x - b.w / 2), x1 = Math.max(a.x + a.w / 2, b.x + b.w / 2), y0 = Math.min(a.y - a.w * r / 2, b.y - b.w * r / 2), y1 = Math.max(a.y + a.w * r / 2, b.y + b.w * r / 2), all = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: Math.max(x1 - x0, (y1 - y0) / r) };
      box(all); tokens(b); show(all, a);
      return new Promise(done => { let t0 = 0; const step = t => { if (id !== camRun || dead) return done(); t0 ||= t; const q = Math.min(1, (t - t0) / ms), e = q < .5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2; if (q === 1) { setCam(b); return done(); } const w = a.w * (b.w / a.w) ** e, m = Math.abs(b.w - a.w) < 1 ? e : (w - a.w) / (b.w - a.w); cam = { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m, w }; show(all, cam); requestAnimationFrame(step); }; requestAnimationFrame(step); });
    }
    const look = (ms = 420, k = null) => { const v = whole(); if (k) v.x = L[k].p[0]; return fly(v, ms); };
    function near(ks, least, pad, ms, down = .06, dx = 0) { // bring these lands close; a little above the middle, so the controls don't cover them
      const X = ks.map(k => near1(L[k].p[0], L[ks[0]].p[0])), Y = ks.map(k => L[k].p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y), w = Math.max(ratio() > 1.15 ? least * .42 : least, b - a + pad * 2, (d - c + pad * 2) / ratio()); return fly({ x: (a + b) / 2 + dx, y: (c + d) / 2 + w * ratio() * down, w }, ms);
    }
    { // drag to move, wheel or pinch to zoom
      const P = new Map(); let gap = 0; const at = (cx, cy) => { const r = stage.getBoundingClientRect(), q = cam.w / r.width; return [cam.x + (cx - r.left - r.width / 2) * q, cam.y + (cy - r.top - r.height / 2) * q]; };
      const zoom = (cx, cy, f) => { const [x, y] = at(cx, cy), w = Math.max(260, Math.min(most(), cam.w * f)), q = w / cam.w; glide({ w, x: x + (cam.x - x) * q, y: y + (cam.y - y) * q }); };
      stage.addEventListener('wheel', e => { e.preventDefault(); if (!fightOn) zoom(e.clientX, e.clientY, Math.exp(Math.max(-80, Math.min(80, e.deltaY)) * .0022)); }, { passive: false });
      stage.addEventListener('pointerdown', e => { if (P.size === 0) dragged = false; P.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()]; gap = Math.hypot(a[0] - b[0], a[1] - b[1]); dragged = true; } });
      const mv = e => { const p = P.get(e.pointerId); if (!p || fightOn) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (!dragged && Math.hypot(e.clientX - p[2], e.clientY - p[3]) < 8) return; dragged = true; p[0] = e.clientX; p[1] = e.clientY; if (P.size === 1) { const q = cam.w / stage.clientWidth; glide({ w: cam.w, x: cam.x - dx * q, y: cam.y - dy * q }); } else { const [a, b] = [...P.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, gap / n); gap = n; } }, up = e => { P.delete(e.pointerId); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      var unhook = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); ro.disconnect(); };
      var ro = new ResizeObserver(() => { if (dead || !stage.clientWidth) return; if (fightOn) fightCam(0); else if (sel && g) aim(0); else look(0, g && ratio() > 1.15 ? home() : null); }); ro.observe(stage);
    }

    function owner(k, c) { for (const w of wash[k]) { w.style.display = c ? '' : 'none'; if (c) { w.style.setProperty('--c', C[c].c); w.style.setProperty('--d', C[c].d); } } }
    function token(k, c = g.land[k].o, n = g.land[k].n) { for (const t of tok[k]) token1(t, k, c, n); }
    function token1(t, k, c, n) {
      const v = `${c}${n}`; if (t.dataset.v === v) return; const same = t.dataset.c === String(c); t.dataset.v = v; t.dataset.c = String(c);
      hit[k].setAttribute('aria-label', `${name(k)}, ${c ? who(c) : 'free, guarded by locals'}, ${many(n, 'army')}`);
      const wide = 8 + String(n).length * 8.6; if (same) { t.querySelector('text').textContent = n; const q = t.querySelector('.num'); q.setAttribute('width', wide); q.setAttribute('x', (c ? 15 : 0) - wide / 2); if (!calm()) { t.classList.remove('bump'); t.getBoundingClientRect(); t.classList.add('bump'); } return; }
      const tag = (x, y) => `<rect class="num" x="${x - wide / 2}" y="${y - 9}" width="${wide}" height="18"/><text x="${x}" y="${y + 5.4}">${n}</text>`;
      t.innerHTML = c ? `<g class="in"><rect x="-16" y="-16" width="35" height="35" rx="3" fill="#1c110b" opacity=".3"/><rect x="-18" y="-18" width="35" height="35" rx="3" fill="#f6efdc" stroke="${C[c].d}" stroke-width="2.600"/><image href="${face[c]}" x="-16.500" y="-16.500" width="32" height="32"/>${tag(15, 13)}</g>` : `<g class="in free">${tag(0, 0)}</g>`;
    }
    function float(k, t, cl) { if (skip || calm()) return; const [x, y] = L[k].p, e = s('text', { x: x + 2, y: y - 24, class: 'fl ' + cl }); e.textContent = t; G('fx').append(e); setTimeout(() => e.remove(), 900); }
    function ends(a, b, aim) { let [x, y] = L[a].p, [u, v] = L[b].p; u = near1(u, x); const q = Math.hypot(u - x, v - y) || 1, e = Math.min(24, q * .3), o = aim ? Math.min(42, q * .45) : e; return [x + (u - x) * e / q, y + (v - y) * e / q, u - (u - x) * o / q, v - (v - y) * o / q]; }
    function line(a, b, c, cl = '') { const [x, y, u, v] = ends(a, b, cl === 'aim'), mx = (x + u) / 2 - (v - y) * .12, my = (y + v) / 2 + (u - x) * .12, r = Math.atan2(v - my, u - mx) * 57.3, d = `M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${u.toFixed(1)} ${v.toFixed(1)}`; return `<g class="${cl}" style="--d:${C[c].d}"><path d="${d}" class="o"/><path d="${d}" class="i"/><path d="M4 0L-10-8-6 0-10 8z" transform="translate(${u.toFixed(1)} ${v.toFixed(1)}) rotate(${r.toFixed(0)})" class="h"/></g>`; }

    const goals = () => { if (!mine() || !sel || g.land[sel].o !== g.me) return []; if (g.phase === 'attack') return R.ADJ[sel].filter(k => g.can(sel, k)); if (g.phase === 'move') return g.land[sel].n > 1 ? g.reach(sel) : []; return []; };
    const usable = () => { const own = g.of(g.me); return g.phase === 'place' ? (g.reserve ? own : []) : g.phase === 'attack' ? own.filter(k => R.ADJ[k].some(j => g.can(k, j))) : own.filter(k => g.land[k].n > 1 && g.reach(k).length); };
    let heldNow = '';
    function held() { // a continent in one hand gets a glowing edge
      const a = Object.keys(R.MAP.regions).map(q => { const ks = R.IDS.filter(k => L[k].r === q), c = g.land[ks[0]].o; return c && ks.every(k => g.land[k].o === c) ? [q, c, ks] : null; }).filter(Boolean), v = a.map(x => x[0] + x[1]).join(); if (v === heldNow) return; heldNow = v;
      G('held').innerHTML = a.map(([q, c, ks]) => `<g mask="url(#im-${q})">${[[15, C[c].c, .4], [9, C[c].c, .9], [4, '#fff3c4', 1]].map(([w, f, o]) => `<g stroke="${f}" stroke-width="${w}" opacity="${o}">${ks.map(k => `<use href="#ik-${k}"/>`).join('')}</g>`).join('')}</g>`).join('');
    }
    const tale = () => g.tale ||= { won: 0, lost: 0, held: 0, taken: 0, slain: 0, fell: 0, best: 0 };
    function draw() {
      tale().best = Math.max(tale().best, g.of(g.me).length);
      for (const k of R.IDS) { owner(k, g.land[k].o); token(k); }
      const my = mine(), can = goals(), lit = !my ? null : sel ? new Set([sel, ...can]) : new Set(usable()); // bright: what you can use now
      for (const k of R.IDS) shade(k, !lit || lit.has(k) ? 0 : sel ? .5 : .16);
      G('glow').innerHTML = (sel ? ghosts(sel, 'sel') : '') + can.map(k => ghosts(k, 'can')).join('');
      G('arrows').innerHTML = my && sel && g.phase === 'attack' ? can.map(k => line(sel, k, g.me, 'aim')).join('') : ''; hud();
    }
    function hud() {
      held();
      const m = R.MODES[g.mode], my = mine(), c = g.won || g.c, set = my && g.canTrade();
      const top = g.lead(), most1 = Math.max(12, ...g.clans.map(x => g.of(x).length)); info.textContent = g.won ? 'The end' : c === g.me ? 'Your turn' : `${C[c].n}’s turn`;
      rail.replaceChildren(...g.clans.map(x => { const n = g.of(x).length, mad = mood(x), gone = g.out.includes(x), b = btn('', () => say(gone ? `${C[x].n} has dried up` : `${x === g.me ? 'You' : C[x].n}: ${many(n, 'land')}, ${many(g.armies(x), 'army')}, +${g.income(x)} a turn, ${many(g.hand[x].length, 'card')}${mad ? `. ${['', 'Annoyed', 'Angry', 'Furious'][mad]} with you${g.scar?.[x]?.[g.me] ? ` over ${name(g.scar[x][g.me])}` : ''}` : ''}${x === top ? '. Everyone is wary of the biggest clan' : ''}`, x), { class: `head${!g.won && g.c === x ? ' on' : ''}${gone ? ' gone' : ''}`, style: `--c:${C[x].c};--d:${C[x].d}`, 'aria-label': `${who(x)}, ${many(n, 'land')}${mad ? ', angry with you' : ''}${x === top ? ', in the lead' : ''}` }); b.innerHTML = `<span class="pic"><img src="${face[x]}" alt="">${x === top ? '<svg class="crown" viewBox="0 0 24 16" aria-hidden="true"><path d="M2 14L1 3 7 8 12 1 17 8 23 3 22 14z"/></svg>' : ''}${mad ? `<svg class="mad m${mad}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M10 4Q10 9 4 10M14 4Q14 9 20 10M10 20Q10 15 4 14M14 20Q14 15 20 14"/></svg>` : ''}</span><b>${x === g.me ? 'You' : C[x].n}</b><span class="bar"><i style="width:${n / most1 * 100}%"></i></span><em>${n}</em>`; return b; }));
      deck.textContent = `${set ? 'Trade cards' : 'Your cards'} (${g.hand[g.me].length})`; deck.classList.toggle('hot', !!set); deck.disabled = !free();
      const P = ['place', 'attack', 'move'], W = { place: 'Place armies', attack: 'Attack', move: 'Move armies' }, i = P.indexOf(g.phase); let right = null, left = null; const main = (t, f, cl, on = free()) => btn(t, f, { class: 'big ' + cl, disabled: !on });
      if (g.won) right = main('Play again', () => setup(), 'ok', true);
      else if (!my) right = busy && g.c === g.me ? main(g.phase === 'attack' ? 'Done attacking' : 'End turn', () => {}, '', false) : main(g.out.includes(g.me) ? 'Skip to the end' : 'Skip to my turn', () => { skip = true; }, '', true);
      else if (g.phase === 'place') { left = h('div', { class: 'count' }, h('b', {}, String(g.reserve)), ' to place'); if (!g.reserve && g.must()) right = main('Trade cards first', () => cards(), ''); }
      else right = main(g.phase === 'attack' ? 'Done attacking' : 'End turn', () => g.phase === 'attack' ? doneAttack() : endTurn(), 'ok');
      plate.style.setProperty('--c', C[c].c); plate.style.setProperty('--d', C[c].d); turnBox.classList.toggle('mine', !!my);
      plate.replaceChildren(h('img', { src: face[c], alt: '' }), h('div', { class: 'mid2' }, h('b', {}, g.won ? `${c === g.me ? 'You' : C[c].n} won` : W[g.phase]), h('span', {}, `Round ${m.last ? `${Math.min(g.round, m.last)} of ${m.last}` : g.round}`), h('span', {}, `${g.of(g.me).length} of ${m.goal} lands`), h('div', { class: 'seg3' }, ...P.map((_, j) => h('i', { class: !g.won && j <= i ? 'on' : '' })))), ...[left, right].filter(Boolean));
      stat.children[1].textContent = `Lands: ${g.of(g.me).length} of ${m.goal}`; stat.children[2].textContent = `Armies: ${g.armies(g.me)}`; showLand(sel || landNow);
      status();
    }
    let note = '', noteT = 0;
    const todo = () => {
      if (g.won) return 'The game is over.';
      if (fightOn) return fightOn.auto ? `${C[fightOn.c].n} attacks ${name(fightOn.to)}.` : 'Roll the dice, or call it off.';
      if (g.c !== g.me) return `${C[g.c].n} is playing.`;
      if (g.phase === 'place') return g.reserve ? 'Pick one of your lands to place armies.' : 'Trade a set of cards first.';
      if (g.phase === 'attack') return sel ? 'Pick a neighbour to attack.' : usable().length ? 'Pick one of your lands, then a neighbour to attack.' : 'Nothing left to attack.';
      return sel ? 'Pick where the armies go.' : 'Move armies once between two connected lands, or end your turn.';
    };
    const status = () => { if (g) stat.children[0].textContent = title.hidden ? !g.won && note || todo() : title.textContent; }, tell = t => { note = t; clearTimeout(noteT); noteT = setTimeout(() => { note = ''; if (!dead) status(); }, 5000); status(); };
    let landNow = null; function showLand(k) { // what the pointer is on
      if (!k) k = home(); if (!k) return; landNow = k; const l = g.land[k], q = R.MAP.regions[L[k].r]; landBox.style.setProperty('--c', l.o ? C[l.o].c : '#b99466'); landBox.replaceChildren(h('h3', {}, name(k)), h('p', {}, 'Owner: ', h('b', {}, who(l.o))), h('p', {}, `Armies: ${l.n}`), h('p', {}, `${q.n} (+${q.b})`));
    }
    function say(t, c) { flash.textContent = t; tell(t); flash.style.setProperty('--c', c ? C[c].c : '#d6a94a'); flash.classList.remove('go2'); flash.getBoundingClientRect(); flash.classList.add('go2'); }
    function banner(a, b, c) { ribbon.replaceChildren(h('img', { src: face[c], alt: '' }), h('div', {}, h('b', { html: inked(a) }), h('span', {}, b))); ribbon.style.setProperty('--c', C[c].c); ribbon.style.setProperty('--d', C[c].d); ribbon.classList.remove('go'); ribbon.getBoundingClientRect(); ribbon.classList.add('go'); }
    // ---- rivals talk: a bubble beside their face, in the row on the right or in the close-up. It never holds up the game.
    let bubT = 0, wasLead = null; const said = {};
    function talk(c, kind, f, land) {
      if (skip || dead || g.out.includes(c) || c === g.me) return false; const a = TALK[c][kind].filter(t => land || !t.includes('{l}')); if (!a.length) return false;
      const i = said[c + kind] = ((said[c + kind] ?? Math.random() * a.length | 0) + 1) % a.length, box = root.getBoundingClientRect(), m = fightOn && (fightOn.c === c ? '.at' : fightOn.foe === c ? '.de' : ''), who1 = m ? fightBox.querySelector(m + '>div') : rail.children[g.clans.indexOf(c)]; if (!who1) return false;
      bubble.replaceChildren(h('b', {}, C[c].n), h('span', {}, a[i].replaceAll('{l}', land ? name(land) : '').replaceAll('{f}', C[f].n))); bubble.style.setProperty('--c', C[c].c); bubble.style.setProperty('--d', C[c].d); bubble.hidden = false; bubble.className = 'bubble';
      const p = who1.getBoundingClientRect(), w = bubble.offsetWidth, tall = bubble.offsetHeight, left = !m || p.left - box.left < (box.width + field.offsetLeft) / 2; // the tail points at the face
      bubble.classList.add(left ? 'l' : 'r', 'go'); bubble.style.left = `${Math.max(6, Math.min(box.width - w - 6, left ? p.right - box.left + 14 : p.left - box.left - w - 16))}px`; bubble.style.top = `${Math.max(6, Math.min(box.height - tall - 6, p.top - box.top + p.height / 2 - tall / 2))}px`;
      clearTimeout(bubT); bubT = setTimeout(() => { bubble.hidden = true; }, 3200); return true;
    }
    const quiet = () => { clearTimeout(bubT); bubble.hidden = true; };
    const mood = c => c === g.me || g.out.includes(c) ? 0 : Math.min(3, Math.max(0, Math.floor(g.anger(c, g.me)) - 1)); // 0 calm, 3 furious with you
    const head = t => { note = ''; title.textContent = t || ''; title.hidden = !t; status(); };

    // ---- number wheel with cancel and confirm
    function wheel({ min, max, val, text, ok, no, change }) {
      let v = val, x0 = null, v0 = 0; const N = max - min + 1, ring = n => min + ((n - min) % N + N) % N, slots = N > 4 ? [-2, 2] : N === 4 ? [-1, 2] : N === 3 ? [-1, 1] : N === 2 ? [0, 1] : [0, 0]; const nums = h('div', { class: 'nums', role: 'slider', tabindex: 0, 'aria-label': text, 'aria-valuemin': min, 'aria-valuemax': max });
      const set = n => { n = ring(n); if (n !== v) { v = n; snd('tap'); } show(); }, show = () => { nums.setAttribute('aria-valuenow', v); nums.replaceChildren(...[-2, -1, 0, 1, 2].map(d => { const n = ring(v + d), no = d < slots[0] || d > slots[1]; return h('button', { type: 'button', tabindex: -1, class: d ? 'd' + Math.abs(d) : 'now', disabled: no, onclick: () => { if (x0 !== 'moved') set(n); } }, no ? '' : String(n)); })); change && change(v); };
      const end = f => { wheelBox.hidden = true; wheelOn = null; head(''); f(v); };
      nums.onpointerdown = e => { x0 = e.clientX; v0 = v; }; const mv = e => { if (typeof x0 !== 'number' || !wheelOn) return; const d = Math.round((x0 - e.clientX) / 26); if (d || v !== v0) set(v0 + d); }, up = () => { x0 = typeof x0 === 'number' && v !== v0 ? 'moved' : null; setTimeout(() => { x0 = null; }); };
      wheelBox.onpointermove = mv; wheelBox.onpointerup = up; wheelBox.onpointerleave = up; wheelBox.onwheel = e => { e.preventDefault(); set(v + (e.deltaY < 0 ? 1 : -1)); };
      flash.classList.remove('go2'); wheelOn = { ok: () => end(ok), no: no ? () => end(no) : null, set: d => set(v + d) };
      wheelBox.replaceChildren(...[no && rbtn('x', 'Cancel', () => wheelOn.no(), 'big bad'), nums, rbtn('ok', 'Confirm', () => wheelOn.ok(), 'big ok')].filter(Boolean)); wheelBox.hidden = false; head(text); show(); hud(); wheelBox.querySelector('.ok').focus({ preventScroll: true });
    }
    const dropWheel = () => { if (wheelOn) { wheelBox.hidden = true; wheelOn = null; head(''); } };

    // ---- your turn
    const aim = ms => { const t = goals(); return near([sel, ...(g.phase === 'attack' ? t : [])], g.phase === 'move' ? 900 : 640, ratio() > 1.15 ? 40 : 120, ms); };
    function tap(k, dx = 0) {
      if (!mine() || fightOn) return; const l = g.land[k], about = () => say(`${name(k)}: ${l.o ? who(l.o) : 'free land'}, ${many(l.n, 'army')}`, l.o);
      if (wheelOn && (g.phase !== 'place' || l.o !== g.me)) { wheelOn.no && wheelOn.no(); return; }
      if (g.phase === 'place') {
        if (l.o !== g.me) return about(); if (!g.reserve) return cards(); dropWheel(); sel = k; snd('tap'); draw(); near([k], 640, 120, undefined, .06, dx);
        return wheel({ min: 1, max: g.reserve, val: g.reserve, text: `Place armies in ${name(k)}`, change: n => token(k, g.me, l.n + n), no: () => { sel = null; draw(); look(); }, ok: n => { g.place(k, n); float(k, '+' + n, 'up'); snd('win'); sel = null; if (!g.reserve) g.ready(); save(); draw(); look(); if (g.phase === 'attack') say(g.canTrade() ? 'Attack, or trade your cards first' : 'Now attack: pick one of your bright lands'); else if (g.must()) cards(); } });
      }
      if (g.phase === 'attack') {
        if (sel && g.can(sel, k)) return openFight(sel, k); if (l.o !== g.me) { if (sel) { sel = null; draw(); look(); } else about(); return; }
        if (sel === k || !usable().includes(k)) { const why = sel !== k; sel = null; draw(); look(); if (why) say(l.n < 2 ? `${name(k)}: one army has to stay home` : g.truce && R.ADJ[k].some(j => g.land[j].o && g.land[j].o !== g.me) ? 'Truce: clans cannot attack each other until round 3' : `${name(k)}: nothing to attack next to it`); return; }
        sel = k; snd('tap'); draw(); aim(); return;
      }
      if (sel && goals().includes(k)) { const from = sel, max = g.land[from].n - 1; near([from, k], 640, 130); G('arrows').innerHTML = line(from, k, g.me); return wheel({ min: 1, max, val: max, text: `${name(from)} to ${name(k)}`, change: n => { token(from, g.me, max + 1 - n); token(k, g.me, l.n + n); }, no: () => { sel = null; draw(); look(); }, ok: n => { g.move(from, k, n); snd('win'); endTurn(); } }); }
      if (l.o !== g.me) { if (sel) { sel = null; draw(); look(); } else about(); return; } sel = sel === k || !usable().includes(k) ? null : k; snd('tap'); draw(); sel ? aim() : look();
    }
    map.addEventListener('click', e => { if (dragged || !mine() || fightOn || e.target.closest('.hit')) return; if (wheelOn) wheelOn.no && wheelOn.no(); else if (sel) { sel = null; draw(); look(); } });
    function doneAttack() { if (!mine() || !g.stop()) return; sel = null; save(); draw(); look(); if (usable().length) say('One last move, or end your turn'); else endTurn(); }

    // ---- the close-up
    const pause = async ms => { const r = run; for (let t = 0; (t < ms || !over.hidden) && !skip && !dead && r === run; t += 25) await wait(25); };
    function fightCam(ms) { const { from, to } = fightOn, a = L[from].p, b = L[to].p, q = Math.hypot(a[0] - near1(b[0], a[0]), a[1] - b[1]); return near([from, to], Math.max(330, Math.min(620, q * 2.1)), 95, ms, .04); }
    function raise(k, c) { const a = c ? C[c].c : '#d9c596', d = c ? C[c].d : '#6b4a2f'; return `<g transform="translate(${fightOn ? near1(L[k].p[0], L[fightOn.from].p[0]) - L[k].p[0] : 0})">${[14, 11, 8, 5, 2].map(y => `<use href="#ik-${k}" transform="translate(0 ${y - 6})" fill="${d}" stroke="${d}" stroke-width="1"/>`).join('')}<g transform="translate(0 -6)" style="isolation:isolate"><image href="${base}map.webp" ${IMG} clip-path="url(#ic-${k})"/>${c ? `<use href="#ik-${k}" fill="${a}" style="mix-blend-mode:multiply"/><use href="#ik-${k}" fill="${a}" opacity=".32"/>` : ''}<use href="#ik-${k}" fill="none" stroke="#fff6dc" stroke-width="2.400" stroke-linejoin="round"/></g></g>`; }
    const SPOT = { at: [[-24, 4], [2, -14], [26, 8]], de: [[-14, 2], [16, -6]] };
    function men(k, c, n, side) { // soldiers who fight now: up to three attackers, two defenders
      const box = G('men').querySelector('.' + side) || G('men').appendChild(s('g', { class: side })), [x, y] = [near1(L[k].p[0], L[fightOn.from].p[0]), L[k].p[1]], z = cam.w / 640, want = Math.min(SPOT[side].length, n);
      if (!box.childNodes.length) { box.innerHTML = SPOT[side].map(([a, b], i) => `<g transform="translate(${x + a * z * 1.2} ${y + 8 + b * z}) scale(${z * .9})"><g class="man">${soldier(c)}</g></g>`).sort().join(''); }
      [...box.querySelectorAll('.man')].forEach((m, i) => m.classList.toggle('down', i >= want));
    }
    const side = c => c ? LEADERS.full(c) : `<svg class="leader" viewBox="-40 -78 80 90">${soldier(null)}</svg>`;
    function stageFight(from, to, c, foe, auto) {
      quiet(); flash.classList.remove('go2'); note = ''; fightOn = { from, to, c, foe, auto }; const left = L[from].p[0] <= near1(L[to].p[0], L[from].p[0]);
      G('dark').classList.add('on'); G('names').style.opacity = 0; G('raise').innerHTML = [[from, c], [to, foe]].sort((a, b) => L[a[0]].p[1] - L[b[0]].p[1]).map(([k, x]) => raise(k, x)).join(''); G('tokens').style.opacity = 0; G('arrows').innerHTML = ''; G('glow').innerHTML = ''; G('men').replaceChildren();
      const med = (x, k, cl) => `<div class="med ${cl}" style="--c:${x ? C[x].c : '#c4a878'};--d:${x ? C[x].d : '#5b3f28'}"><div>${side(x)}</div><i>${g.land[k].n}</i><b>${inked(who(x))}</b><small>${name(k)}</small></div>`;
      fightBox.innerHTML = `<div class="chance"><small>${auto ? `${who(c)} ${c === g.me ? 'attack' : 'attacks'}` : 'Chance to win'}</small><b></b></div>${med(c, from, 'at ' + (left ? 'L' : 'R'))}${med(foe, to, 'de ' + (left ? 'R' : 'L'))}<div class="cast ${left ? '' : 'flip'}"><div class="a"></div><div class="d"></div></div><div class="ctl"></div>`;
      fightBox.hidden = false; au && au.war(true); hud(); const p = fightCam(auto ? 330 : 450); return p;
    }
    const chance = () => { const f = fightOn, p = Math.round(g.odds(f.from, f.to) * 100), b = fightBox.querySelector('.chance b'); b.textContent = `${Math.min(99, Math.max(1, p))}%`; b.className = p >= 65 ? 'good' : p >= 45 ? 'even' : 'poor'; };
    function controls() {
      const flip = () => { blitz = !blitz; keepSet(); snd('tap'); controls(); }, roll = btn('', () => doRoll(), { class: 'throw', 'aria-label': blitz ? 'Roll to the end' : 'Roll once' }); const n = Math.min(3, g.land[fightOn.from].n - 1);
      roll.innerHTML = `<span class="trio">${[5, 6, 4].slice(0, n).map(x => die(x, '')).join('')}</span><b>${blitz ? 'Blitz' : 'One roll'}</b><small>${blitz ? 'fight to the end' : 'then decide again'}</small>`;
      fightBox.querySelector('.cast').classList.remove('on'); const back = rbtn('x', 'Call it off', () => closeFight(), 'bad'); back.classList.add('off'); fightBox.querySelector('.ctl').replaceChildren(rbtn('l', 'Other dice', flip, 'sm'), roll, rbtn('r', 'Other dice', flip, 'sm'), back); chance(); roll.focus({ preventScroll: true });
    }
    async function openFight(from, to) { busy = true; const r = run; snd('tap'); const p = stageFight(from, to, g.me, g.land[to].o, false); await p; if (r !== run || dead) return; busy = false; setMen(); controls(); }
    const setMen = () => { const f = fightOn; men(f.from, f.c, g.land[f.from].n - 1, 'at'); men(f.to, f.foe, g.land[f.to].n, 'de'); };
    function clearFight() { if (fightOn) quiet(); fightOn = null; au && au.war(false); fightBox.hidden = true; G('dark').classList.remove('on'); G('raise').replaceChildren(); G('men').replaceChildren(); G('names').style.opacity = ''; G('tokens').style.opacity = ''; }
    function closeFight() { if (busy) return; clearFight(); if (sel && !usable().includes(sel)) sel = null; draw(); sel ? aim() : look(); }
    async function play(rolls, n0, ms) { // show dice that have been rolled
      const f = fightOn; let [a, d] = n0; const box = q => fightBox.querySelector(q); box('.ctl').replaceChildren(); box('.cast').classList.add('on');
      for (const r of rolls) {
        if (skip || dead || !fightOn) break; const rnd = n => Array.from({ length: n }, () => die(1 + (Math.random() * 6 | 0), 'spin')).join(''); box('.a').innerHTML = rnd(r.a.length); box('.d').innerHTML = rnd(r.d.length); snd('dice'); await pause(ms * .45); if (!fightOn) return;
        const m = Math.min(r.a.length, r.d.length); a -= r.la; d -= r.ld; box('.a').innerHTML = r.a.map((n, i) => die(n, i >= m ? 'idle' : r.a[i] > r.d[i] ? 'won' : 'lost')).join(''); box('.d').innerHTML = r.d.map((n, i) => die(n, i >= m ? 'idle' : r.a[i] > r.d[i] ? 'lost' : 'won')).join('');
        const hurt = (q, n, l) => { const e = box(q), i = e.querySelector('i'); i.textContent = n; if (l) { e.classList.remove('hit1'); e.getBoundingClientRect(); e.classList.add('hit1'); const t = h('em', {}, '−' + l); e.append(t); setTimeout(() => t.remove(), 800); } }; if (r.la + r.ld) snd('hit'); hurt('.at', a, r.la); hurt('.de', d, r.ld);
        men(f.from, f.c, a - 1, 'at'); men(f.to, f.foe, d, 'de'); const b = box('.chance b'); if (!f.auto && b) { const p = Math.round(R.odds(a - 1, d) * 100); b.innerHTML = d <= 0 ? inked('Won') : a < 2 ? inked('Lost') : `${Math.min(99, Math.max(1, p))}%`; b.className = p >= 65 ? 'good' : p >= 45 ? 'even' : 'poor'; } await pause(ms * .55);
      }
    }
    async function doRoll() {
      if (busy || !fightOn) return; busy = true; const r0 = run, { from, to, foe } = fightOn, n0 = [g.land[from].n, g.land[to].n], rolls = []; let r; do { r = g.roll(from, to); rolls.push(r); } while (blitz && !r.taken && g.land[from].n > 1); { const t = tale(); for (const x of rolls) { t.slain += x.ld; t.fell += x.la; } if (r.taken) t.won++; else if (g.land[from].n < 2) t.lost++; } save();
      await play(rolls, n0, rolls.length > 6 ? 300 : 460); if (r0 !== run || dead) return;
      if (!r.taken && g.land[from].n > 1) { busy = false; setMen(); return controls(); }
      if (r.taken) { snd('win'); G('raise').lastChild && (G('raise').innerHTML = [from, to].sort((a, b) => L[a].p[1] - L[b].p[1]).map(k => raise(k, g.me)).join('')); G('men').querySelector('.de')?.remove(); if (r.out) { banner(`${C[r.out].n} has dried up`, 'Their cards are yours', r.out); snd('out'); } await pause(380); }
      else { snd('lose'); await pause(500); } if (r0 !== run || dead) return;
      busy = false; clearFight(); if (g.won) { sel = null; draw(); return finish(); }
      if (r.taken && foe && !r.out) setTimeout(() => { if (r0 === run && !g.won && !fightOn) talk(foe, 'hurt', g.me, to); }, 350);
      if (!r.taken) { sel = null; draw(); look(); return say(`${name(to)} held. You are down to one army there.`); }
      const next = () => { sel = usable().includes(to) ? to : usable().includes(from) ? from : null; save(); draw(); sel ? aim() : look(); if (r.out && g.canTrade()) cards(); }, v = g.adv; sel = to; draw(); G('arrows').innerHTML = line(from, to, g.me); for (const k of R.IDS) shade(k, k === from || k === to ? 0 : .5); G('glow').innerHTML = ghosts(to, 'sel');
      if (v.sum - 1 <= v.min) return next(); wheel({ min: v.min, max: v.sum - 1, val: v.sum - 1, text: `${name(to)} is yours. How many move in?`, change: n => { g.advance(n); token(to); token(from); }, ok: next });
    }
    function flood(k, c, ms = 450) { // ink runs across the land from its middle, without holding anything up
      if (skip || calm()) { owner(k, c); return; } const [x, y] = L[k].p, id = 'fl-' + k + Math.random().toString(36).slice(2, 7), b = hit[k].getBBox(), max = Math.hypot(Math.max(x - b.x, b.x + b.width - x), Math.max(y - b.y, b.y + b.height - y)) + 8;
      const e = s('g'); e.innerHTML = `<defs><clipPath id="${id}"><path/></clipPath></defs><g clip-path="url(#${id})"><g class="own" style="--c:${C[c].c};--d:${C[c].d}"><use href="#ik-${k}" class="f"/><use href="#ik-${k}" class="e" clip-path="url(#ic-${k})"/></g></g>`; G('flood').append(e);
      const path = e.querySelector('path'), ph = Math.random() * 6, t0 = performance.now(); const step = t => { const q = Math.max(0, Math.min(1, (t - t0) / ms)); if (q >= 1 || dead) { owner(k, g.land[k].o); e.remove(); return; } const r = max * (1 - (1 - q) ** 2) * 1.15; let d = ''; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, rr = r * (1 + .13 * Math.sin(a * 5 + ph) + .08 * Math.sin(a * 11 + ph * 2)); d += `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`; } path.setAttribute('d', d + 'z'); requestAnimationFrame(step); }; requestAnimationFrame(step);
    }
    // ---- the rivals
    async function endTurn() {
      if (!mine()) return; sel = null; if (g.phase === 'attack') g.stop(); const c = g.next(); if (c) { snd('card'); say(`New card: ${name(c.k)}, ${SIGN[c.s][0]}`); } news = []; save(); draw(); look(); if (g.won) return finish(); rivals();
    }
    async function rivals() {
      const r0 = ++run; busy = true; skip = false; const stop = () => r0 !== run || dead, T = () => fast ? .3 : 1; draw();
      while (!g.won && g.c !== g.me && !stop()) {
        const c = g.c; hud(); await pause(260 * T()); if (stop()) return; let close = false, spoke = false;
        for (const e of g.bot()) {
          save(); const own = e.type === 'battle' && e.foe === g.me; if (close && !own) { close = false; clearFight(); look(300); }
          if (e.type === 'battle') {
            if (e.taken || own) news.push(e); const line1 = () => { if (!spoke && e.why && (own || Math.random() < .3)) spoke = talk(c, e.why, e.foe, e.scar); }; if (own) { const t = tale(); for (const x of e.rolls) { t.slain += x.la; t.fell += x.ld; } e.taken ? t.taken++ : t.held++; }
            if (own && !skip) { // you are under attack: come close and watch
              if (fightOn) clearFight(); const end = [g.land[e.from], g.land[e.to]].map(l => ({ ...l })); g.land[e.from].n = e.n0[0]; g.land[e.to].n = e.n0[1]; const p = stageFight(e.from, e.to, c, g.me, true); fightBox.querySelector('.chance b').textContent = name(e.to); men(e.from, c, e.n0[0] - 1, 'at'); men(e.to, g.me, e.n0[1], 'de'); [g.land[e.from].n, g.land[e.to].n] = [end[0].n, end[1].n]; await p; if (stop()) return; line1(); G('men').replaceChildren(); men(e.from, c, e.n0[0] - 1, 'at'); men(e.to, g.me, e.n0[1], 'de');
              await play(e.rolls, e.n0, (e.rolls.length > 5 ? 300 : 480) * (fast ? .6 : 1)); if (stop()) return; const b = fightBox.querySelector('.chance b'); b.textContent = e.taken ? `${name(e.to)} is lost` : `${name(e.to)} holds!`; b.className = e.taken ? 'poor' : 'good'; snd(e.taken ? 'lose' : 'win'); await pause(650 * (fast ? .6 : 1)); if (stop()) return; if (e.taken && e.why === 'revenge' && g.foe(c) !== g.me) { spoke = talk(c, 'even', g.me) || spoke; await pause(1100 * T()); if (stop()) return; } close = true; owner(e.to, g.land[e.to].o); token(e.from); token(e.to);
            } else { if (!skip) { line1(); G('arrows').innerHTML = line(e.from, e.to, c, 'war'); await pause((e.foe ? 260 : 150) * T()); if (stop()) return; const la = R.sum(e.rolls, r => r.la), ld = R.sum(e.rolls, r => r.ld); if (la) float(e.from, '−' + la, 'dn'); if (ld && !e.taken) float(e.to, '−' + ld, 'dn'); if (e.taken) flood(e.to, c, 400); snd('dice'); } token(e.from); token(e.to); if (!e.taken || skip) owner(e.to, g.land[e.to].o); hud(); await pause((e.foe ? 170 : 100) * T()); G('arrows').innerHTML = ''; if (e.out && !skip) { banner(`${C[e.out].n} has dried up`, `${C[c].n} takes their cards`, e.out); snd('out'); } }
            if (e.out === g.me && !skip && !g.won) { clearFight(); draw(); look(300); close = false; snd('defeat'); await fallen(c); if (stop()) return; }
          } else if (e.type === 'place') { token(e.k); float(e.k, '+' + e.n, 'up'); await pause(130 * T()); }
          else if (e.type === 'trade') { say(`${C[c].n} trades cards for ${e.v} armies`, c); await pause(300 * T()); }
          else if (e.type === 'move') { if (!skip) G('arrows').innerHTML = line(e.from, e.to, c); token(e.from); token(e.to); await pause(200 * T()); G('arrows').innerHTML = ''; }
          if (stop()) return;
        }
        if (close || fightOn) { clearFight(); look(300); }
        if (g.won) break; g.next(); save(); if (g.out.includes(g.me) && skip) { while (!g.won && g.round < 400) { for (const _ of g.bot()); if (!g.won) g.next(); } }
      }
      if (stop()) return; clearFight(); busy = false; skip = false; G('arrows').innerHTML = ''; draw(); save(); if (g.won) return finish(); snd('turn'); look(300, ratio() > 1.15 ? home() : null); report();
    }
    const home = () => g.of(g.me).sort((a, b) => g.land[b].n - g.land[a].n)[0] || null;
    function report() {
      banner('Your turn', R.MODES[g.mode].last ? g.round === R.MODES[g.mode].last ? 'The last round!' : `Round ${g.round} of ${R.MODES[g.mode].last}` : `Round ${g.round}`, g.me);
      const top = g.lead(), mad = g.clans.filter(c => c !== g.me && g.foe(c) === g.me && !g.out.includes(c)).sort((a, b) => g.anger(b, g.me) - g.anger(a, g.me))[0], newTop = top === g.me && wasLead !== g.me; wasLead = top;
      const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`, lost = news.filter(e => e.foe === g.me && e.taken && g.land[e.to].o !== g.me).map(e => name(e.to));
      say([`Your turn: ${many(g.reserve, 'new army')}.`, g.truce ? 'Truce: only free land until round 3.' : g.round === 3 && g.start === 'one' ? 'The truce is over!' : '', lost.length ? `You lost ${list([...new Set(lost)])}.` : '', g.canTrade() ? 'You have a card set to trade.' : '', newTop ? 'You are far ahead: the others will gang up on you!' : mad ? `${C[mad].n} is out for revenge.` : ''].filter(Boolean).join(' '), g.me); news = []; if (g.must()) cards();
    }
    function trade() { const t = g.trade(); if (!t) return; sel = null; look(); snd('card'); say(`+${t.v} armies to place${t.bonus ? `, and 2 more in ${name(t.bonus)}` : ''}`); if (t.bonus) float(t.bonus, '+2', 'up'); save(); draw(); }
    function reset() { quiet(); wasLead = null; sel = null; busy = false; skip = false; clearFight(); dropWheel(); G('arrows').innerHTML = ''; G('fx').replaceChildren(); G('flood').replaceChildren(); }
    const cover = on => { over.hidden = !on; for (const e of [mbar, panel, field, titleBox]) e.inert = on; };
    function sheet(...k) { const t = k.findIndex(x => x?.tagName === 'H2'), x = h('button', { type: 'button', class: 'xx', 'aria-label': 'Close', onclick: () => shut() }, '×'); if (t >= 0) { const e = k.splice(t, 1)[0]; e.append(x); k = [e, h('div', { class: 'body' }, ...k)]; } over.replaceChildren(h('div', { class: 'sheet' }, ...k)); cover(true); const b = over.querySelector('button.main'); b && b.focus({ preventScroll: true }); }
    let leave = null; const shut = () => { cover(false); (atTitle && titleBox.querySelector('.main') || root).focus({ preventScroll: true }); const f = leave; leave = null; f && f(); };
    function cards() {
      const H = g.hand[g.me], set = R.bestSet(H), ok = !!set && mine() && !!g.canTrade(), why = !set ? (H.length ? 'No set yet: you need three the same, or one of each.' : '') : ok ? '' : g.c !== g.me ? 'You have a set! Trade it when your turn starts.' : 'You have a set! Cards are traded before your first attack, or right after you knock a clan out. You can use it at the start of your next turn.';
      sheet(h('h2', {}, 'Your cards'), H.length ? h('div', { class: 'hand' }, ...H.map((c, i) => { const b = hit[c.k].getBBox(), e = h('div', { class: `ccard${set && set.i.includes(i) ? ' in3' + (ok ? '' : ' later') : ''}` }); e.innerHTML = `<svg viewBox="${b.x - 4} ${b.y - 4} ${b.width + 8} ${b.height + 8}" aria-hidden="true"><path d="${L[c.k].d}" fill="${g.land[c.k].o === g.me ? C[g.me].c : '#cdb98a'}" stroke="#21150f" vector-effect="non-scaling-stroke" stroke-width="1.500"/></svg><b>${name(c.k)}</b><span>${sign(c.s)} ${SIGN[c.s][0]}</span>`; return e; })) : h('p', {}, 'None yet. Take at least one land in a turn and you get a card.'),
        h('ul', { class: 'sets', html: `<li>3 ${sign('drop')} = 4</li><li>3 ${sign('quill')} = 6</li><li>3 ${sign('seal')} = 8</li><li>one of each = 10</li>` }), h('p', {}, 'If you hold a land shown on the set, it gets 2 extra armies.'), why ? h('p', { class: 'why' }, why) : null,
        h('div', { class: 'acts' }, ok ? btn(`Trade for ${set.v} armies`, () => { shut(); trade(); }, { class: 'main' }) : null, btn('Close', shut, { class: ok ? '' : 'main' })));
    }
    function finish() {
      const c = g.won, rank = [...g.clans].sort((a, b) => g.of(b).length - g.of(a).length), t = tale(), sure = c === g.me; if (sure) try { localStorage.setItem(KEY + '.wins', +(localStorage.getItem(KEY + '.wins') || 0) + 1); } catch { } snd(sure ? 'triumph' : 'defeat'); if (sure) splash();
      sheet(h('div', { class: 'big', html: LEADERS.full(c) }), h('h2', {}, 'The end'), h('p', { class: 'headline', style: `--d:${C[c].d}`, html: inked(c === g.me ? 'The world is yours!' : `${C[c].n} wins the world`) }), h('p', {}, g.why === 'goal' ? `${c === g.me ? 'You hold' : `${C[c].n} holds`} ${many(g.of(c).length, 'land')}.` : g.why === 'alone' ? 'Every other clan has dried up.' : 'The last round is over. Most lands wins.'),
        h('ol', { class: 'rank' }, ...rank.map(c => h('li', { style: `--c:${C[c].c}` }, h('img', { src: face[c], alt: '' }), h('b', {}, who(c)), h('span', {}, many(g.of(c).length, 'land'))))),
        h('ul', { class: 'tale' }, ...[[t.won, 'lands conquered'], [t.held, 'attacks held off'], [t.slain, 'armies beaten'], [t.fell, 'armies lost'], [t.best, 'lands at your peak']].map(([n, w]) => h('li', {}, h('b', {}, String(n)), w))), h('div', { class: 'acts' }, btn('Play again', () => setup(), { class: 'main' }), btn('Look at the map', shut), btn('Main menu', () => front())));
      opt.onend && opt.onend(c === g.me, g);
    }
    function help() {
      sheet(h('h2', {}, 'How to play'), h('ol', { class: 'rules', html: `<li><b>Place.</b> You get one new army for every 3 lands, at least 3, plus a bonus for each whole continent. Pick a land, choose how many, confirm.</li><li><b>Attack</b> as often as you like. Pick your land, then a neighbour. You see your chance before you roll. The attacker rolls up to 3 dice, the defender up to 2. Highest dice are compared in pairs, the lower one loses an army, and the defender wins ties.</li><li><b>Move</b> armies once between two of your connected lands. That ends your turn.</li>` }),
        h('p', {}, 'With one land each, the first two rounds are a truce: only free land can be taken. One army always stays behind. Dotted lines join lands across the sea. Take a land in your turn and you earn a card; three matching cards, or one of each, bring extra armies. Knock a clan out and you get their cards, and can trade a set at once.'), h('p', {}, 'Rivals remember. Take a clan’s land and it gets angry with you: a red mark shows on its face, and it will come for revenge. It forgets after a while, or once it has taken a land back. A clan that runs far ahead wears a crown, and in the first 12 rounds the others gang up on it.'), h('p', {}, 'Drag to move the map, scroll or pinch to zoom. The world is round: Russia is drawn again beside Alaska, and Alaska beside Russia.'), h('p', { class: 'cont' }, Object.values(R.MAP.regions).map(r => `${r.n} +${r.b}`).join(', ')), h('div', { class: 'acts' }, btn('Got it', shut, { class: 'main' })));
    }
    const radios = (t, now, opts, f) => h('fieldset', {}, h('legend', {}, t), ...opts.map(([v, l]) => { const i = h('input', { type: 'radio', name: 'cl-' + t }); i.checked = v === now; i.onchange = () => f(v); return h('label', {}, i, l); }));
    function setup() {
      const big = h('div', { class: 'portrait' }), goal = h('p', { class: 'goal' }), rows = LEADERS.list.map(c => btn('', () => { pick.me = c; show(); }, { html: `${LEADERS.full(c)}<span>${C[c].n}</span>` }));
      const show = () => { const c = pick.me, m = R.MODES[pick.mode]; rows.forEach((b, i) => b.setAttribute('aria-pressed', String(LEADERS.list[i] === c))); big.style.setProperty('--d', C[c].d); big.innerHTML = `<div>${LEADERS.full(c)}</div><section><b>${inked(C[c].n)}</b><small>${C[c].t}</small><p>${C[c].w}</p></section>`; goal.textContent = m.last ? `Hold ${m.goal} lands to win, or have the most after round ${m.last}.` : 'Conquer the whole world, however long it takes.'; };
      const set = key => v => { pick[key] = v; show(); }; show();
      sheet(h('h2', {}, 'New game'), h('p', { class: 'ask' }, 'Choose your clan:'), h('div', { class: 'choose' }, h('div', { class: 'who' }, ...rows), big),
        h('div', { class: 'opts' }, radios('Rivals', pick.rivals, [1, 2, 3, 4, 5].map(n => [n, String(n)]), set('rivals')), radios('Start', pick.start, [['one', 'One land each'], ['deal', 'World dealt out']], set('start')), radios('Length', pick.mode, [['quick', 'Quick'], ['long', 'Long']], set('mode'))), goal,
        g && !g.won ? h('p', { class: 'why' }, 'Starting a new game replaces the one you are playing.') : null,
        h('div', { class: 'acts end' }, btn('Start', () => { run++; reset(); g = new R.Game(pick); keepSet(); news = []; save(); shut(); enter(); }, { class: 'main' }), btn('Back', shut)));
    }
    // ---- start menu, settings, and what happens when you are knocked out
    function slider(label, key) { const out = h('output', {}, `${Math.round(vol[key] * 100)}%`), e = h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(vol[key] * 100), 'aria-label': label }); e.oninput = () => { vol[key] = e.value / 100; out.textContent = `${e.value}%`; setVol(); }; e.onchange = () => { keepSet(); if (key === 'sfx') snd('win'); }; return h('label', { class: 'slide' }, h('span', {}, label), e, out); }
    function settings() {
      const keep = f => v => { f(v); keepSet(); };
      sheet(h('h2', {}, 'Settings'), slider('Music', 'music'), slider('Sounds', 'sfx'), h('div', { class: 'opts' }, radios('Rivals’ speed', fast, [[false, 'Normal'], [true, 'Fast']], keep(v => { fast = v; })), radios('Dice', blitz, [[true, 'Fight to the end'], [false, 'One roll']], keep(v => { blitz = v; if (fightOn && !busy) controls(); }))),
        atTitle ? h('div', { class: 'acts' }, btn('Done', shut, { class: 'main' })) : h('div', { class: 'acts' }, btn('Back to the game', shut, { class: 'main' }), btn('How to play', help), btn('New game', setup), btn('Main menu', () => front())));
    }
    function front() { // the start menu; a game in progress is kept
      if (g && !g.won) save(); run++; leave = null; cover(false); if (g) reset(); atTitle = true; root.classList.add('attitle'); titleBox.hidden = false; au && au.mood('title'); let wins = 0; try { wins = +localStorage.getItem(KEY + '.wins') || 0; } catch { }
      const on = g && !g.won, m = on && R.MODES[g.mode], first = on ? g.me : pick.me, crew = [first, ...LEADERS.list.filter(c => c !== first)], item = (t, f, cl = '') => btn('', f, { class: cl, html: inked(t) });
      titleBox.replaceChildren(h('div', { class: 'chart' }, h('img', { src: base + 'map.webp', alt: '' })), h('div', { class: 'frame' }), h('div', { class: 'cover' },
        h('h1', { class: 'logo', 'aria-label': 'Clans Of Ink', html: `<svg viewBox="${INKART.title[0]}" aria-hidden="true">${INKART.title[1]}</svg>` }),
        h('nav', { class: 'menu' }, on ? item('Continue', () => enter(), 'main two') : null, item('New game', setup, on ? '' : 'main'), item('How to play', help), item('Settings', settings), opt.exit ? item('Exit', opt.exit) : null, wins ? h('small', {}, `Worlds conquered: ${wins}`) : null),
        h('div', { class: 'troop', 'aria-hidden': 'true' }, ...crew.map((c, i) => h('div', { class: 's' + i, html: LEADERS.full(c) }))))); // your clan stands in front
      if (on) titleBox.querySelector('.two').append(h('small', {}, `${C[g.me].n}, round ${g.round}${m.last ? ` of ${m.last}` : ''}, ${many(g.of(g.me).length, 'land')}`));
      titleBox.querySelector('.main').focus({ preventScroll: true });
    }
    function enter() { atTitle = false; titleBox.hidden = true; titleBox.replaceChildren(); root.classList.remove('attitle'); au && au.mood('play'); skip = false; draw(); look(0, ratio() > 1.15 ? home() : null); if (g.c !== g.me) rivals(); else { snd('turn'); report(); } }
    const fallen = by => new Promise(done => { sheet(h('div', { class: 'big', html: LEADERS.full(g.me) }), h('h2', {}, 'Out of the game'), h('p', { class: 'headline', style: `--d:${C[g.me].d}`, html: inked('You have dried up') }), h('p', {}, `${C[by].n} took your last land in round ${g.round}. The others fight on.`), h('div', { class: 'acts' }, btn('New game', () => { g.won = by; try { localStorage.removeItem(KEY); } catch { } front(); setup(); }, { class: 'main' }), btn('Watch the rest', shut), btn('Skip to the end', () => { skip = true; shut(); }))); leave = done; });
    function splash() { // ink drops for the winner
      if (calm()) return; const e = h('div', { class: 'crain', 'aria-hidden': 'true' }); for (let i = 0; i < 46; i++) { const c = C[LEADERS.list[i % 6]]; e.append(h('i', { style: `left:${Math.random() * 100}%;--c:${i % 3 ? C[g.me].c : c.c};--s:${8 + Math.random() * 16}px;animation-delay:${(Math.random() * 1.8).toFixed(2)}s;animation-duration:${(1.5 + Math.random() * 1.4).toFixed(2)}s` })); } root.append(e); setTimeout(() => e.remove(), 5200);
    }
    const keys = e => { const k = e.key; if (k === 'Escape' && menuOpen) return shutMenu(); if (!over.hidden) { if (k === 'Escape') shut(); return; } if (atTitle) return; if (wheelOn) { if (k === 'Enter' && e.target.tagName !== 'BUTTON') wheelOn.ok(); else if (k === 'ArrowRight' || k === 'ArrowUp') wheelOn.set(1); else if (k === 'ArrowLeft' || k === 'ArrowDown') wheelOn.set(-1); else if (k === 'Escape') wheelOn.no && wheelOn.no(); else return; e.preventDefault(); return; } if (k !== 'Escape') return; if (fightOn && !busy) closeFight(); else if (busy) skip = true; else if (sel) { sel = null; draw(); look(); } else settings(); }; root.addEventListener('keydown', keys);
    const loose = e => { if (e.target === document.body && !away && (!opt.active || opt.active())) { wake(); keys(e); } }; document.addEventListener('keydown', loose); // a button that disappears leaves the keys without an owner
    cover(false); setCam(clamp(whole())); let kept = null; try { kept = JSON.parse(localStorage.getItem(KEY)); } catch { }
    try { if (kept?.g && !kept.g.won) { g = new R.Game({ save: kept.g }); draw(); } } catch { g = null; }
    front(); if (opt.audio || navigator.userActivation?.hasBeenActive) wake(); // the site has been clicked already, so the music can start at once
    return { playing: () => !atTitle && !!g && !g.won, game: () => g, draw, tap, camera: () => cam, busy: () => busy, sound: () => au, skip: () => { skip = true; }, away: on => { away = on; hush(); }, close: () => { dead = true; run++; unhook(); document.removeEventListener('visibilitychange', hush); document.removeEventListener('keydown', loose); if (au) { au.stop(); out.disconnect(); if (!opt.audio) au.ac.close(); } host.replaceChildren(); } };
  }
  return { mount };
})();
