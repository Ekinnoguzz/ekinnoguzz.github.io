// Everyday windows: About Me, file explorer, Notepad, picture viewer, achievements, display settings.
const ACHIEVEMENTS = [
  { id: 'hello', name: 'Hello, World', text: 'Logged in for the first time.', icon: 'user' },
  { id: 'social', name: 'Networking', text: 'Opened one of Ekin\'s links.', icon: 'linkedin' },
  { id: 'recruiter', name: 'Due Diligence', text: 'Read about every project.', icon: 'projects' },
  { id: 'beat', name: 'Beat Maker', text: 'Built your own beat and pressed play.', icon: 'amp' },
  { id: 'voice', name: 'Is This Thing On?', text: 'Recorded your voice in the studio.', icon: 'volume' },
  { id: 'wav', name: 'Now Dropping', text: 'Exported a song as a WAV file.', icon: 'ytmusic' },
  { id: 'smile', name: 'Smiley Face EQ', text: 'Boosted the bass and treble, scooped the mids.', icon: 'vis' },
  { id: 'ink1', name: 'First Drops', text: 'Beat your first InkBall level.', icon: 'ink' },
  { id: 'inkall', name: 'Inkredible', text: 'Finished every InkBall level.', icon: 'trophy' },
  { id: 'inkya1', name: 'Temple Raider', text: 'Beat your first Inkya level.', icon: 'inkya' },
  { id: 'inkyacombo', name: 'Domino Effect', text: 'Made a triple combo in Inkya.', icon: 'inkya' },
  { id: 'inkyagap', name: 'Thread the Needle', text: 'Cleared balls through a gap in Inkya.', icon: 'inkya' },
  { id: 'inkyaall', name: 'Child of the Sun', text: 'Finished every Inkya level.', icon: 'trophy' },
  { id: 'mine1', name: 'Watch Your Step', text: 'Cleared a minefield.', icon: 'mines' },
  { id: 'mineexp', name: 'Nerves of Steel', text: 'Cleared Minesweeper on Expert.', icon: 'mines' },
  { id: 'boom', name: 'Kaboom', text: 'Found a mine the hard way.', icon: 'mines' },
  { id: 'sol1', name: 'Full Deck', text: 'Won a game of Solitaire.', icon: 'solitaire' },
  { id: 'solfast', name: 'Card Shark', text: 'Won Solitaire in four minutes or less.', icon: 'solitaire' },
  { id: 'sol3', name: 'Three of a Kind', text: 'Won Solitaire drawing three cards at a time.', icon: 'solitaire' },
  { id: 'clans1', name: 'World Domination', text: 'Won a game of Clans Of Ink.', icon: 'clans' },
  { id: 'clanslong', name: 'The Long Way Round', text: 'Won a long game of Clans Of Ink.', icon: 'clans' },
  { id: 'decor', name: 'Interior Designer', text: 'Changed the wallpaper.', icon: 'display' },
  { id: 'off', name: 'Touch Grass', text: 'Turned off the computer.', icon: 'power' },
  { id: 'bin', name: 'Dumpster Diver', text: 'Read something from the Recycle Bin.', icon: 'binfull', secret: 1 },
  { id: 'bsod', name: 'Why Would You Do That', text: 'Deleted system32.', icon: 'exe', secret: 1 },
  { id: 'konami', name: 'Old School', text: 'Entered the code.', icon: 'ink', secret: 1 },
  { id: 'fog', name: 'Londinium', text: 'Typed the name of the best band.', icon: 'amp', secret: 1 },
  { id: 'wasteland', name: 'War Never Changes', text: 'Typed the name of a wasteland.', icon: 'system', secret: 1 },
  { id: 'poke', name: 'Stop Poking Me', text: 'Clicked Ekin\'s photo ten times.', icon: 'picture', secret: 1 },
  { id: 'night', name: 'Night Owl', text: 'Visited between midnight and 5 am.', icon: 'logoff', secret: 1 }
];

const tabbed = (body, pages, foot) => {
  const bar = el('div', { class: 'tabs', role: 'tablist' }), page = el('div', { class: 'tabpage', role: 'tabpanel' });
  const btns = pages.map(([n, f]) => el('button', { role: 'tab', onclick: () => show(n, f) }, n));
  const show = (n, f) => { btns.forEach(b => b.setAttribute('aria-selected', b.textContent === n)); page.replaceChildren(...[f()].flat()); page.scrollTop = 0; };
  bar.append(...btns); body.append(bar, page, foot || ''); show(...pages[0]);
};
const chips = a => el('ul', { class: 'chips' }, a.map(x => el('li', {}, x)));

OS.register('about', {
  title: 'About Me', icon: 'system', w: 500, h: 460,
  build(body, win) {
    let pokes = 0;
    tabbed(body, [
      ['General', () => el('div', { class: 'about' },
        el('div', { class: 'aside' }, el('img', { src: 'assets/ekin.jpg', alt: 'Ekin Oğuz', onclick() { if (++pokes === 10) OS.unlock('poke'); } }), el('b', {}, DATA.name), el('span', {}, DATA.role), el('span', {}, DATA.place)),
        el('div', {}, DATA.bio.map((p, i) => el('p', i ? {} : { class: 'hi' }, p)), el('h3', {}, 'Education'), el('dl', {}, DATA.education.map(([a, b]) => [el('dt', {}, a), el('dd', {}, b)]))))],
      ['Favourites', () => [el('h3', {}, 'Games'), chips(DATA.games), el('h3', {}, 'Music'), chips(DATA.music),
        el('div', { class: 'favband' }, ICONS.img('amp', 40), el('div', {}, 'Favourite band: ', el('b', {}, DATA.favouriteBand), el('br'), 'Favourite album: ', el('b', {}, DATA.favouriteAlbum), el('br'), 'Favourite track: ', el('b', {}, DATA.favouriteTrack)))]],
      ['Contact', () => [el('p', {}, 'Open to work, projects and collaborations. Pick a place and say hi:'), el('div', { class: 'linkgrid' }, DATA.links.map(l => OS.linkEl(l, 'biglink', 36)))]]
    ], el('div', { class: 'wfoot' }, el('button', { class: 'btn', onclick: () => { OS.close(win); OS.open('explorer', 'projects'); } }, 'See my projects'), el('button', { class: 'btn', onclick: () => OS.close(win) }, 'OK')));
  }
});

/* ---------- pretend file system ---------- */
const shot = s => 'assets/projects/' + (s.includes('.') ? s : s + '.jpg');
const note = (n, text, bin) => ({ n, ic: 'notepad', open: () => { OS.open('notepad', { n, text }); if (bin) OS.unlock('bin'); } });
const FS = {
  root: { n: 'My Computer', ic: 'system', items: () => [
    { n: 'My Projects', ic: 'projects', go: 'projects' }, { n: 'Games', ic: 'games', go: 'games' }, { n: 'My Pictures', ic: 'pictures', go: 'pictures' }, { n: 'Recycle Bin', ic: 'binfull', go: 'bin' },
    { n: 'About Me', ic: 'user', open: () => OS.open('about') }, note('readme.txt', 'Welcome to Ekin XP!\n\nEverything opens with one click.\n\nThings to try:\n - make a beat in Eko Studio, then turn on the live wallpaper\n - beat all ten InkBall levels\n - help Inky keep the golden skull hungry in Inkya\n - conquer the world in Clans Of Ink\n - win at Solitaire and watch the cards jump\n - look through the Recycle Bin (nothing bad has ever come from that)\n - type the name of Ekin\'s favourite band on the desktop\n\nThere are ' + ACHIEVEMENTS.length + ' achievements. Some are secret.')] },
  projects: { n: 'My Projects', ic: 'projects', up: 'root', items: () => DATA.projects.map(p => ({ n: p.name, sub: p.kind, ic: 'folder', go: 'p:' + p.id })) },
  games: { n: 'Games', ic: 'games', up: 'root', items: () => [
    { n: 'Clans Of Ink', sub: 'World conquest', ic: 'clans', open: () => OS.open('clans') }, { n: 'Inkya', sub: 'Marble shooter', ic: 'inkya', open: () => OS.open('inkya') }, { n: 'InkBall', sub: 'Ink and bouncing balls', ic: 'ink', open: () => OS.open('inkball') },
    { n: 'Minesweeper', sub: 'Mind the mines', ic: 'mines', open: () => OS.open('mines') }, { n: 'Solitaire', sub: 'The classic card game', ic: 'solitaire', open: () => OS.open('solitaire') }] },
  pictures: { n: 'My Pictures', ic: 'pictures', up: 'root', items: () => [{ n: 'ekin.jpg', ic: 'picture', open: () => OS.open('picture', ['assets/ekin-full.jpg', 'ekin.jpg']) }, { n: 'green hill.jpg', ic: 'picture', open: () => OS.open('picture', ['assets/wallpaper.jpg', 'green hill.jpg']) },
    ...DATA.photos.map(([f, n]) => ({ n: n + '.jpg', ic: 'picture', open: () => OS.open('picture', [`assets/walls/${f}.jpg`, n]) })),
    ...DATA.projects.flatMap(p => p.shots.map((s, i) => ({ n: `${p.name} ${i + 1}.${s.split('.')[1] || 'jpg'}`, ic: 'picture', open: () => OS.open('picture', [shot(s), `${p.name} ${i + 1}`]) })))] },
  bin: { n: 'Recycle Bin', ic: 'binfull', up: 'root', items: () => [
    note('thesis_final_FINAL_v7(real).txt', 'Chapter 1: Introduction\n\n[TODO: write introduction]\n\nChapter 2:\n\n[TODO: one more InkBall level first]', 1),
    note('warband_diary.txt', 'Day 1: I have a horse, a rusty sword and a dream.\nDay 2: Chased by 34 looters. I had 4 recruits.\nDay 40: I own a castle. It is almost harvesting season.\nDay 41: I no longer own a castle.', 1),
    note('stardew_plan.txt', 'Plan for tonight:\n1. Play ONE day\n2. Sleep\n\nUpdate, 04:12: it is now Fall, year 2.', 1),
    note('elden_ring_attempts.txt', 'Malenia attempts:\n|||| |||| |||| |||| |||| |||| |||| |||| |||| |||| ||||\n\nNotes: "just dodge" is not a strategy.', 1),
    note('creeper.txt', 'Aw man.', 1),
    { n: 'system32', ic: 'folder', open: () => OS.dialog('Confirm Folder Delete', 'Are you sure you want to permanently delete "system32"? It looks kind of important.', 'exe', [['Yes', () => Eggs.bsod()], ['No']]) }] }
};
const seen = new Set(store.get('seen', []));

const projectPage = p => {
  seen.add(p.id); store.set('seen', [...seen]); if (DATA.projects.every(x => seen.has(x.id))) OS.unlock('recruiter');
  return el('article', { class: 'proj' }, el('h2', {}, p.name), el('p', { class: 'lead' }, p.line), el('p', { class: 'meta' }, [p.kind, p.context, p.year].filter(Boolean).join(' · ')),
    el('div', { class: 'shots' + (p.id === 'health' ? ' phone' : '') }, p.shots.map((s, i) => el('button', { onclick: () => OS.open('picture', [shot(s), `${p.name} ${i + 1}`]), 'aria-label': `Open ${p.name} screenshot ${i + 1}` }, el('img', { src: shot(s), class: s.includes('logo') ? 'logo' : '', alt: '', loading: 'lazy' })))),
    p.text.map(t => el('p', {}, t)), el('h3', {}, 'Built with'), chips(p.tech));
};

OS.register('explorer', {
  title: 'My Projects', icon: 'folder', w: 720, h: 500, minW: 340, minH: 240,
  reopen(win, arg) { win.go(arg || 'root'); },
  build(body, win, arg) {
    const hist = []; let pos = -1;
    const back = el('button', { class: 'nav', onclick: () => { pos--; render(); } }, '◀ Back'), fwd = el('button', { class: 'nav', 'aria-label': 'Forward', onclick: () => { pos++; render(); } }, '▶'), up = el('button', { class: 'nav', onclick: () => win.go(info(hist[pos]).up) }, 'Up');
    const addr = el('div', { class: 'addr' }), side = el('aside', { class: 'side' }), main = el('div', { class: 'files' });
    const info = k => k.startsWith('p:') ? { n: DATA.projects.find(p => p.id === k.slice(2)).name, ic: 'folder', up: 'projects', p: DATA.projects.find(p => p.id === k.slice(2)) } : FS[k];
    win.go = k => { hist.length = pos + 1; hist.push(k); pos++; render(); };
    const box = (t, ...k) => el('section', {}, el('h4', {}, t), el('div', {}, k));
    const sl = (n, ic, f) => el('button', { class: 'sl', onclick: f }, ICONS.img(ic, 16), n);
    const render = () => {
      const f = info(hist[pos]); OS.setTitle(win, f.n, f.ic);
      back.disabled = pos < 1; fwd.disabled = pos >= hist.length - 1; up.disabled = !f.up;
      addr.replaceChildren('Address', el('span', {}, ICONS.img(f.ic, 16), 'C:\\Ekin\\' + (hist[pos] === 'root' ? '' : f.n)));
      side.replaceChildren(
        f.p ? box('Other Projects', DATA.projects.filter(p => p !== f.p).map(p => sl(p.name, 'folder', () => win.go('p:' + p.id)))) : box('Other Places', Object.keys(FS).filter(k => FS[k] !== f).map(k => sl(FS[k].n, FS[k].ic, () => win.go(k)))),
        box('Details', el('b', {}, f.n), el('br'), f.p ? f.p.kind : `${f.items().length} objects`),
        box('Contact', DATA.links.slice(1, 3).map(l => OS.linkEl(l, 'sl', 16))));
      main.className = 'files' + (f.p ? ' page' : ''); main.scrollTop = 0;
      main.replaceChildren(...(f.p ? [projectPage(f.p)] : f.items().map(i => el('button', { class: 'file', onclick: () => i.go ? win.go(i.go) : i.open() }, ICONS.img(i.ic, 40), el('span', {}, i.n, i.sub && el('small', {}, i.sub))))));
    };
    body.append(el('div', { class: 'xbar' }, back, fwd, up), addr, el('div', { class: 'xmain' }, side, main));
    win.go(arg || 'root');
  }
});

OS.register('notepad', { title: 'Notepad', icon: 'notepad', w: 440, h: 320, multi: true, build(b, win, d) { OS.setTitle(win, d.n + ' - Notepad'); b.append(el('textarea', { class: 'np', value: d.text, spellcheck: false, 'aria-label': d.n })); } });
OS.register('picture', { title: 'Picture Viewer', icon: 'picture', w: 760, h: 540, multi: true, build(b, win, [src, n]) { OS.setTitle(win, n + ' - Picture Viewer'); b.append(el('div', { class: 'pv' }, el('img', { src, alt: n }))); } });

OS.register('ach', {
  title: 'Achievements', icon: 'trophy', w: 430, h: 470,
  build(b, win) {
    const draw = () => {
      const got = store.get('ach', {}), n = ACHIEVEMENTS.filter(a => got[a.id]).length;
      b.replaceChildren(el('div', { class: 'achwrap' }, el('div', { class: 'achtop' }, `${n} of ${ACHIEVEMENTS.length} unlocked`, el('div', { class: 'achbar' }, el('i', { style: `width:${n / ACHIEVEMENTS.length * 100}%` }))),
        ACHIEVEMENTS.map(a => { const h = got[a.id], hide = a.secret && !h; return el('div', { class: 'achrow' + (h ? '' : ' locked') }, ICONS.img(hide ? 'help' : a.icon, 38), el('div', {}, el('b', {}, hide ? 'Secret achievement' : a.name), hide ? 'Keep looking around.' : a.text, h ? el('small', {}, 'Unlocked ' + new Date(h).toLocaleDateString()) : null)); })));
    };
    draw(); OS.hooks.ach = draw; win.onclose = () => { OS.hooks.ach = null; };
  }
});

OS.register('display', {
  title: 'Display Properties', icon: 'display', w: 400, h: 470, fixed: true,
  build(b, win) {
    const mon = inner => el('div', { class: 'monitor' }, inner);
    const paper = scr => { scr.style.background = OS.wall === 'live' ? 'radial-gradient(circle,#8a2be2,#050010)' : `#3a6ea5 ${OS.walls[OS.wall][1]} 0 0/cover`; if (OS.wall !== 'live') OS.placeWall(scr, 182, 120); };
    tabbed(b, [
      ['Desktop', () => { const scr = el('div', { class: 'mscreen' }), set = () => paper(scr); set();
        return [mon(scr), el('p', {}, 'Background:'), el('div', { class: 'listbox' }, Object.entries(OS.walls).map(([k, v]) => el('label', {}, el('input', { type: 'radio', name: 'wall', checked: OS.wall === k, onchange: () => { OS.setWall(k); set(); OS.unlock('decor'); } }), v[0])))]; }],
      ['Screen Saver', () => { const cv = el('canvas', { width: 184, height: 122, class: 'mscreen' }); paper(cv); let kind = store.get('saver', 'bounce'), stop = Eggs.runSaver(cv, kind); const old = win.onclose; win.onclose = () => { stop(); if (old) old(); };
        return [mon(cv), el('p', {}, 'Screen saver (starts after two minutes idle):'), el('div', { style: 'display:flex;gap:6px' }, el('select', { style: 'flex:1', 'aria-label': 'Screen saver', onchange: e => { kind = e.target.value; store.set('saver', kind); stop(); stop = Eggs.runSaver(cv, kind); } }, Object.entries(Eggs.savers).map(([k, v]) => el('option', { value: k, selected: k === kind }, v.name)), el('option', { value: 'none', selected: kind === 'none' }, '(None)')), el('button', { class: 'btn', onclick: () => Eggs.saver(kind) }, 'Preview'))]; }]
    ], el('div', { class: 'wfoot' }, el('button', { class: 'btn', onclick: () => OS.close(win) }, 'OK')));
  }
});
