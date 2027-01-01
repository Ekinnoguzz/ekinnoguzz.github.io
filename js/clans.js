// Clans Of Ink, a world conquest game with dice. The game itself is in games/clans and is only loaded when it is opened.
(() => {
  const DIR = 'games/clans/', FILES = ['data', 'leaders', 'rules', 'sound', 'inkart', 'game']; let ready = null;
  const LEFT = 226, TOP = 86; // what the window, the menu and the side panel take around the map
  const script = f => new Promise((ok, no) => document.head.append(el('script', { src: `${DIR}${f}.js`, onload: ok, onerror: () => no(new Error(f)) })));
  const load = () => ready = ready || (async () => {
    const css = new Promise((ok, no) => document.head.append(el('link', { rel: 'stylesheet', href: DIR + 'game.css', onload: ok, onerror: no }))), map = new Image(); map.src = DIR + 'map.webp';
    for (const f of FILES) await script(f);
    await Promise.all([css, map.decode()]);
    const defs = el('div', { style: 'position:absolute;width:0;height:0;overflow:hidden', 'aria-hidden': 'true' }); defs.innerHTML = `<svg width="0" height="0"><defs>${LEADERS.defs}</defs></svg>`; document.body.append(defs);
  })().catch(e => { ready = null; throw e; });
  OS.register('clans', {
    title: 'Clans Of Ink', icon: 'clans', minW: 360, minH: 440,
    get w() { return Math.round((this.h - TOP) * 2064 / 1036) + LEFT; }, get h() { const d = $('#desktop'), q = Math.min((Math.min(1400, d.clientWidth - 30) - LEFT) * 1036 / 2064, d.clientHeight - 30 - TOP); return Math.max(480, Math.round(q) + TOP); }, // as large as fits, in the shape of the map
    build(body, win) {
      const box = el('div', { style: 'flex:1;min-height:0;display:grid;place-items:center' }, 'Unrolling the map...'); let game = null, gone = false; body.append(box);
      const awake = setInterval(() => { if (game && game.playing() && !win.el.hidden) Eggs.idle = Date.now(); }, 20000); // no screensaver while you think about your move
      win.onclose = () => { gone = true; clearInterval(awake); if (game) game.close(); }; win.onhide = () => game && game.away(true); win.onshow = () => game && game.away(false);
      load().then(() => {
        if (gone) return; box.style.cssText = 'flex:1;min-height:0';
        game = InkClans.mount(box, { base: DIR, active: () => OS.active === win, audio: () => { const a = OS.audio(); return { ctx: a.ctx, out: a.out }; }, exit: () => OS.close(win), onend: (won, g) => { if (won) { OS.unlock('clans1'); if (g.mode === 'long') OS.unlock('clanslong'); } } });
        if (win.el.hidden) game.away(true);
      }).catch(() => { if (!gone) box.replaceChildren(el('div', { style: 'text-align:center' }, el('p', {}, 'The game could not be loaded. Check your connection and try again.'), el('button', { class: 'btn', onclick: () => { OS.close(win); OS.open('clans'); } }, 'Try again'))); });
    }
  });
})();
