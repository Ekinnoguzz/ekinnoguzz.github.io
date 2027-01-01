// Desktop shell: audio, storage, windows, taskbar, start menu, boot.
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat(Infinity).filter(x => x != null && x !== false));
  return e;
};
const store = {
  get(k, d) { try { const v = localStorage.getItem('ekin.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ekin.' + k, JSON.stringify(v)); } catch { } }
};
const reducedMotion = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

const OS = {
  apps: {}, wins: [], z: 10, active: null, hooks: {},
  /* ---------- audio ---------- */
  audio() {
    if (!this.ac) {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.out = this.ac.createGain(); this.out.connect(this.ac.destination); this.setVolume(this.volume);
    }
    if (this.ac.state === 'suspended') this.ac.resume();
    return { ctx: this.ac, out: this.out };
  },
  volume: store.get('volume', 0.7),
  setVolume(v) { this.volume = v; store.set('volume', v); if (this.out) this.out.gain.value = v * v; const b = $('#volbtn img'); if (b) b.src = ICONS.url(v ? 'volume' : 'muted'); },
  // note = [frequency, start, length, level, wave]
  play(notes) {
    const { ctx, out } = this.audio(), t = ctx.currentTime + .01;
    for (const [f, s, d, g = .12, w = 'sine'] of notes) {
      const o = ctx.createOscillator(), a = ctx.createGain(); o.type = w; o.frequency.value = f;
      a.gain.setValueAtTime(0, t + s); a.gain.linearRampToValueAtTime(g, t + s + .012); a.gain.exponentialRampToValueAtTime(.0004, t + s + d);
      o.connect(a).connect(out); o.start(t + s); o.stop(t + s + d + .05);
      o.onended = () => a.disconnect();
    }
  },
  sounds: {
    startup: [[293.7, 0, 1.6, .1], [440, .16, 1.6, .1], [587.3, .32, 1.8, .1], [740, .55, 2.2, .1], [146.8, 0, 2.6, .12, 'triangle'], [880, .8, 2.4, .07], [1174.7, 1.05, 2.4, .04]],
    shutdown: [[740, 0, .9, .09], [587.3, .2, .9, .09], [440, .4, 1, .09], [293.7, .62, 1.6, .1]],
    click: [[1900, 0, .03, .03, 'square']], error: [[311, 0, .5, .12, 'triangle'], [233, .07, .6, .12, 'triangle']],
    ding: [[1046, 0, .7, .1], [1568, 0, .5, .04]], ach: [[523, 0, .3, .08], [659, .09, .3, .08], [784, .18, .3, .08], [1046, .27, .8, .09]]
  },
  sound(n) { if (this.ac) this.play(this.sounds[n]); },
  /* ---------- achievements ---------- */
  unlock(id) {
    const a = ACHIEVEMENTS.find(x => x.id === id), got = store.get('ach', {});
    if (!a || got[id]) return;
    got[id] = Date.now(); store.set('ach', got);
    this.toast('Achievement unlocked', a.name, a.text, a.icon); this.sound('ach');
    (this.hooks.ach || (() => { }))();
  },
  toast(head, title, text, icon = 'trophy') {
    const t = el('div', { class: 'toast' }, ICONS.img(icon, 44), el('div', {}, el('small', {}, head), el('b', {}, title), text));
    $('#toasts').append(t); setTimeout(() => t.remove(), 5500);
  },
  /* ---------- windows ---------- */
  register(id, app) { this.apps[id] = app; },
  open(id, arg) {
    const a = this.apps[id]; this.closeMenus();
    const old = this.wins.find(w => w.id === id);
    if (old && !a.multi) { this.focus(old); if (a.reopen) a.reopen(old, arg); return old; }
    const vw = $('#desktop').clientWidth, vh = $('#desktop').clientHeight;
    const w = Math.min(a.w || 480, vw - 10), h = Math.min(a.h || 360, vh - 10), off = this.wins.length % 6 * 22;
    const win = { id, app: a, title: a.title };
    const body = win.body = el('div', { class: 'wbody' });
    const tbtn = (c, label, fn) => el('button', { class: 'tbtn ' + c, 'aria-label': label, title: label, onclick: fn }, el('i'));
    win.el = el('section', { class: 'win', role: 'dialog', 'aria-label': a.title, tabIndex: -1, style: `width:${w}px;height:${h}px;left:${Math.max(4, Math.min(vw - w - 4, (vw - w) / 2 + off - 30))}px;top:${Math.max(4, Math.min(vh - h - 4, (vh - h) / 2.6 + off - 30))}px` },
      win.bar = el('div', { class: 'tbar' }, win.icon = ICONS.img(a.icon, 17), win.tt = el('b', {}, a.title),
        tbtn('min', 'Minimise', () => this.minimise(win)), a.fixed ? null : tbtn('max', 'Maximise', () => this.maximise(win)), tbtn('close', 'Close', () => this.close(win))),
      body, a.fixed ? null : ['e', 's', 'w', 'se', 'sw'].map(d => el('div', { class: 'rz ' + d, 'data-d': d })));
    win.task = el('button', { class: 'task', onclick: () => this.active === win ? this.minimise(win) : this.focus(win) }, ICONS.img(a.icon, 16), el('span', {}, a.title));
    $('#windows').append(win.el); $('#tasks').append(win.task); this.wins.push(win);
    win.el.addEventListener('pointerdown', () => this.focus(win, true), true);
    this.dragging(win);
    a.build(body, win, arg); this.focus(win);
    return win;
  },
  setTitle(win, t, icon) { win.tt.textContent = t; win.el.setAttribute('aria-label', t); $('span', win.task).textContent = t; if (icon) { win.icon.src = ICONS.url(icon); $('img', win.task).src = ICONS.url(icon); } },
  focus(win, soft) {
    if (this.active !== win) {
      this.active = win; win.el.style.zIndex = ++this.z;
      this.wins.forEach(w => { w.el.classList.toggle('inactive', w !== win); w.task.classList.toggle('on', w === win); });
    }
    const was = win.el.hidden; win.el.hidden = false; if (was && win.onshow) win.onshow();
    if (!soft) win.el.focus({ preventScroll: true });
  },
  blur() { this.active = null; this.wins.forEach(w => { w.el.classList.add('inactive'); w.task.classList.remove('on'); }); },
  nextTop() { const v = this.wins.filter(w => !w.el.hidden).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0]; this.active = null; v ? this.focus(v) : this.blur(); },
  minimise(win) { win.el.hidden = true; if (win.onhide) win.onhide(); this.nextTop(); },
  maximise(win) { win.el.classList.toggle('maxed'); if (win.onresize) win.onresize(); },
  close(win) { if (win.onclose) win.onclose(); win.el.remove(); win.task.remove(); this.wins = this.wins.filter(w => w !== win); this.nextTop(); },
  dragging(win) {
    const start = (e, d) => {
      if (e.button || win.el.classList.contains('maxed') || innerWidth <= 700) return;
      const r = { x: win.el.offsetLeft, y: win.el.offsetTop, w: win.el.offsetWidth, h: win.el.offsetHeight }, sx = e.clientX, sy = e.clientY, t = e.currentTarget, a = win.app;
      const mw = a.minW || 260, mh = a.minH || 160, D = $('#desktop');
      t.setPointerCapture(e.pointerId);
      const mv = ev => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy, s = win.el.style;
        if (!d) { s.left = Math.max(60 - r.w, Math.min(D.clientWidth - 60, r.x + dx)) + 'px'; s.top = Math.max(0, Math.min(D.clientHeight - 24, r.y + dy)) + 'px'; return; }
        if (d.includes('e')) s.width = Math.max(mw, r.w + dx) + 'px';
        if (d.includes('w')) { const w = Math.max(mw, r.w - dx); s.width = w + 'px'; s.left = r.x + r.w - w + 'px'; }
        if (d.includes('s')) s.height = Math.max(mh, r.h + dy) + 'px';
        if (win.onresize) win.onresize();
      };
      const up = () => { t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up); };
      t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
    };
    win.bar.addEventListener('pointerdown', e => { if (!e.target.closest('button')) start(e, ''); });
    if (!win.app.fixed) win.bar.addEventListener('dblclick', e => { if (!e.target.closest('button')) this.maximise(win); });
    win.el.querySelectorAll('.rz').forEach(z => z.addEventListener('pointerdown', e => start(e, z.dataset.d)));
  },
  dialog(title, text, icon = 'help', buttons = [['OK']]) {
    this.register('dialog', { title, icon, w: 340, h: 150, fixed: true, multi: true, build(b, win) {
      b.append(el('div', { style: 'flex:1;display:flex;gap:14px;align-items:center;padding:14px;line-height:1.45' }, ICONS.img(icon, 36), el('div', {}, text)),
        el('div', { class: 'wfoot', style: 'justify-content:center' }, buttons.map(([l, f]) => el('button', { class: 'btn', onclick() { OS.close(win); if (f) f(); } }, l))));
    } });
    this.sound('ding'); return this.open('dialog');
  },
  /* ---------- wallpaper ---------- */
  walls: { hill: ['Green Hill', 'url(assets/wallpaper.jpg)'], ...Object.fromEntries(DATA.photos.map(([f, n, ...spot]) => [f, [n, `url(assets/walls/${f}.jpg)`, spot]])), blue: ['Classic Blue', 'none'], live: ['Live Visualizer (reacts to your music)', 'none'] },
  // Fill the area with the picture while keeping its chosen spot as close to the middle as possible.
  placeWall(node, w = node.clientWidth, h = node.clientHeight) {
    const [x, y, r] = this.walls[this.wall][2] || [.5, .5, 1], W = Math.max(w, h * r), H = W / r;
    const pos = (full, view, at) => full - view < 1 ? 50 : Math.max(0, Math.min(1, (full * at - view / 2) / (full - view))) * 100;
    node.style.backgroundPosition = `${pos(W, w, x)}% ${pos(H, h, y)}%`;
  },
  setWall(k) {
    store.set('wall', k); this.wall = k; $('#desktop').style.backgroundImage = this.walls[k][1]; this.placeWall($('#desktop'));
    $('#livewall').hidden = k !== 'live'; if (this.hooks.wall) this.hooks.wall(k);
  },
  /* ---------- shell ---------- */
  closeMenus() { $('#startmenu').hidden = true; $('#startbtn').setAttribute('aria-expanded', false); document.querySelectorAll('.pop').forEach(p => p.remove()); },
  linkEl(l, cls, size) { return el('a', { class: cls, href: l.url, target: '_blank', rel: 'noopener', onclick: () => { this.closeMenus(); this.unlock('social'); } }, ICONS.img(l.id, size), el('span', {}, l.name)); },
  buildShell() {
    const D = $('#desktop');
    const items = [['about', 'About Me', 'system'], ['explorer', 'My Projects', 'projects', 'projects'], ['explorer', 'Games', 'games', 'games'], ['studio', 'Eko Studio', 'amp'], ['visual', 'Visualizer', 'vis'], ['ach', 'Achievements', 'trophy'], ['explorer', 'Recycle Bin', 'binfull', 'bin']];
    const tint = ic => `--ic:url("${ICONS.url(ic)}")`;
    $('#icons').append(...items.map(([id, n, ic, arg]) => el('button', { class: 'dicon', style: tint(ic), onclick: () => { this.sound('click'); this.open(id, arg); } }, ICONS.img(ic, 42), el('span', {}, n))),
      ...DATA.links.map(l => { const a = this.linkEl(l, 'dicon link', 42); a.style.cssText = tint(l.id); return a; }));
    const smi = (n, ic, fn, sub) => el('button', { class: 'smi', onclick: () => { this.closeMenus(); fn(); } }, ICONS.img(ic, 30), el('span', {}, sub ? [el('b', {}, n), el('small', {}, sub)] : n));
    $('#startmenu').append(
      el('div', { class: 'smhead' }, el('img', { src: 'assets/ekin.jpg', alt: '' }), DATA.name),
      el('div', { class: 'smcols' },
        el('div', {}, smi('Clans Of Ink', 'clans', () => this.open('clans'), 'Roll. Conquer. Gloat.'), smi('Inkya', 'inkya', () => this.open('inkya'), 'Aim. Match. Boom.'), smi('InkBall', 'ink', () => this.open('inkball'), 'Draw. Bounce. Panic.'), smi('Minesweeper', 'mines', () => this.open('mines')), smi('Solitaire', 'solitaire', () => this.open('solitaire')), smi('Eko Studio', 'amp', () => this.open('studio'), 'Make a beat'), smi('Visualizer', 'vis', () => this.open('visual'), 'Stare at it'), el('hr'),
          smi('Achievements', 'trophy', () => this.open('ach')), smi('Display Properties', 'display', () => this.open('display')), smi('Help from Inky', 'help', () => Eggs.inky(true))),
        el('div', {}, smi('About Me', 'user', () => this.open('about')), smi('My Projects', 'projects', () => this.open('explorer', 'projects')), smi('Games', 'games', () => this.open('explorer', 'games')), smi('My Pictures', 'pictures', () => this.open('explorer', 'pictures')), smi('My Computer', 'system', () => this.open('explorer', 'root')), el('hr'), DATA.links.map(l => this.linkEl(l, 'smi', 23)))),
      el('div', { class: 'smfoot' }, el('button', { onclick: () => location.reload() }, ICONS.img('logoff', 22), 'Log Off'), el('button', { onclick: () => this.shutdownDialog() }, ICONS.img('power', 22), 'Turn Off')));
    $('#startbtn').onclick = e => { e.stopPropagation(); const m = $('#startmenu'), o = m.hidden; this.closeMenus(); m.hidden = !o; $('#startbtn').setAttribute('aria-expanded', o); };
    const clock = el('span', { id: 'clock' });
    $('#tray').append(el('button', { title: 'Achievements', 'aria-label': 'Achievements', onclick: () => this.open('ach') }, ICONS.img('trophy', 18)),
      el('button', { id: 'volbtn', title: 'Volume', 'aria-label': 'Volume', onclick: e => { e.stopPropagation(); const had = $('.volpop'); this.closeMenus(); if (!had) document.body.append(el('div', { class: 'pop volpop' }, 'Volume', el('input', { type: 'range', min: 0, max: 1, step: .01, value: this.volume, 'aria-label': 'Volume', oninput: ev => this.setVolume(+ev.target.value), onchange: () => { this.audio(); this.sound('ding'); } }))); } }, ICONS.img(this.volume ? 'volume' : 'muted', 18)), clock);
    const tick = () => { const d = new Date(); clock.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); clock.title = d.toLocaleDateString([], { dateStyle: 'full' }); };
    tick(); setInterval(tick, 5000);
    document.addEventListener('pointerdown', e => { if (!e.target.closest('#startmenu,.pop,#startbtn,#volbtn')) this.closeMenus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') this.closeMenus(); });
    D.addEventListener('pointerdown', e => { if (!e.target.closest('.win')) this.blur(); this.marquee(e); });
    addEventListener('resize', () => this.placeWall(D));
    D.addEventListener('contextmenu', e => {
      if (e.target.closest('.win,a')) return; e.preventDefault(); this.closeMenus();
      const it = (l, f) => el('button', { onclick: () => { this.closeMenus(); f(); } }, l);
      const m = el('div', { class: 'pop ctx' }, it('Refresh', () => { const i = $('#icons'); i.style.opacity = 0; setTimeout(() => i.style.opacity = 1, 120); }), it('Next wallpaper', () => { const k = Object.keys(this.walls); this.setWall(k[(k.indexOf(this.wall) + 1) % k.length]); this.unlock('decor'); }), it('Start screensaver', () => Eggs.saver()), el('hr'), it('Properties', () => this.open('display')));
      document.body.append(m); m.style.left = Math.min(e.clientX, innerWidth - m.offsetWidth - 4) + 'px'; m.style.top = Math.min(e.clientY, innerHeight - m.offsetHeight - 34) + 'px';
    });
  },
  // XP drag-select rectangle: just for looks, icons it touches turn blue
  marquee(e) {
    const D = $('#desktop'), icons = [...document.querySelectorAll('.dicon')]; icons.forEach(i => i.classList.remove('sel'));
    if (e.button || !e.isPrimary || e.pointerType === 'touch' || e.target.closest('.win,.dicon')) return;
    const sx = e.clientX, sy = e.clientY, box = el('div', { class: 'marquee', hidden: true }), rects = icons.map(i => [...i.children].map(c => c.getBoundingClientRect()));
    $('#windows').before(box); D.setPointerCapture(e.pointerId);
    const mv = ev => {
      const x = Math.max(0, Math.min(D.clientWidth, ev.clientX)), y = Math.max(0, Math.min(D.clientHeight, ev.clientY)), l = Math.min(x, sx), t = Math.min(y, sy), r = Math.max(x, sx), b = Math.max(y, sy);
      if (box.hidden && r - l < 4 && b - t < 4) return; box.hidden = false;
      box.style.cssText = `left:${l}px;top:${t}px;width:${r - l}px;height:${b - t}px`;
      icons.forEach((i, n) => i.classList.toggle('sel', rects[n].some(q => q.left < r && q.right > l && q.top < b && q.bottom > t)));
    };
    const up = () => { box.remove(); D.removeEventListener('pointermove', mv); D.removeEventListener('lostpointercapture', up); };
    D.addEventListener('pointermove', mv); D.addEventListener('lostpointercapture', up);
  },
  shutdownDialog() {
    this.closeMenus();
    const o = (l, ic, f) => el('button', { onclick: () => { d.remove(); f(); } }, ICONS.img(ic, 44), l);
    const d = el('div', { class: 'shutdlg', role: 'dialog', 'aria-label': 'Turn off computer' }, el('div', {}, el('h2', {}, 'Turn off computer'),
      el('div', { class: 'opts' }, o('Stand By', 'logoff', () => Eggs.saver()), o('Turn Off', 'power', () => { this.sound('shutdown'); if (window.Studio) Studio.stop(); const b = $('#boot'); b.replaceChildren(el('p', { style: 'color:#ff9a2e;font-size:22px;text-align:center;padding:20px' }, 'It is now safe to close this tab.'), el('button', { class: 'btn', onclick: () => location.reload() }, 'Turn it back on')); this.unlock('off'); }), o('Restart', 'restart', () => { this.sound('shutdown'); setTimeout(() => location.reload(), 900); })),
      el('div', { class: 'cancel' }, el('button', { class: 'btn', onclick: () => d.remove() }, 'Cancel'))));
    document.body.append(d); $('.cancel button', d).focus();
  },
  boot() {
    $('#favicon').href = ICONS.url('ink'); this.buildShell();
    const w = store.get('wall', 'hill'); this.setWall(this.walls[w] ? w : 'hill');
    const b = $('#boot'), flag = () => el('span', { class: 'flag' }, el('i'), el('i'), el('i'), el('i'));
    const welcome = () => {
      b.onclick = null;
      b.replaceChildren(el('div', { class: 'welcome' }, el('div', {}, el('h1', {}, 'welcome'), el('p', {}, 'To begin, click the user name')), el('div', { class: 'sep' }),
        el('button', { class: 'usertile', onclick: () => this.login() }, el('img', { src: 'assets/ekin.jpg', alt: '' }), el('span', {}, DATA.name, el('small', {}, DATA.role)))));
      $('.usertile').focus();
    };
    b.replaceChildren(el('div', { class: 'blogo' }, flag(), el('br'), 'Ekin', el('sup', {}, 'xp')), el('div', { class: 'bbar' }, el('i')));
    const t = setTimeout(welcome, 2600); b.onclick = () => { clearTimeout(t); welcome(); };
  },
  login() {
    this.audio(); this.sound('startup'); $('#boot').replaceChildren(); $('#desktop').hidden = $('#taskbar').hidden = false; this.placeWall($('#desktop'));
    if (this.hooks.login) this.hooks.login();
  }
};
