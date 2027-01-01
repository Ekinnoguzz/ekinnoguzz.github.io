// Rules of Clans Of Ink: turns, dice and income follow classic Risk. No drawing in here, so they can be tested on their own.
const InkRules = (() => {
  const node = typeof process !== 'undefined' && !!process.versions?.node;
  const MAP = typeof INKMAP !== 'undefined' ? INKMAP : require('./data.js');
  const IDS = Object.keys(MAP.lands), ADJ = Object.fromEntries(IDS.map(k => [k, []]));
  for (const [a, b] of MAP.links) { ADJ[a].push(b); ADJ[b].push(a); }
  const REG = {}; for (const k of IDS) (REG[MAP.lands[k].r] ||= []).push(k);
  const HOME = { inky: 'eus', blotch: 'safrica', moss: 'japan', viola: 'andes', amber: 'anatolia', soot: 'nordics' };
  const ORDER = Object.keys(HOME);
  const MODES = { quick: { goal: 24, last: 12 }, long: { goal: 48, last: 0 } };
  const FIRST = Object.assign({ inky: 7, blotch: 7, moss: 7, viola: 7, amber: 7, soot: 7 }, node && process.env.FIRST ? JSON.parse(process.env.FIRST) : {});
  const DEAL = { 2: 40, 3: 35, 4: 30, 5: 25, 6: 20 };       // classic start: armies each, by number of players
  const SETS = { drop: 4, quill: 6, seal: 8, mix: 10 }, KINDS = ['drop', 'quill', 'seal'];
  const STYLE = {                                            // how each leader thinks: smallest win chance they accept, and what they like
    // hurt: how much a lost land angers them, fade: how much they forget every turn, grudge: how much anger steers them
    inky: {}, blotch: { sure: .56, go: 1.5, hurt: 1.4, fade: 1 }, moss: { sure: .74, go: .75, keep: 1.5, hurt: .7 }, viola: { grudge: 1.8, fade: .15 }, amber: { region: 1.8 }, soot: { weak: 4, grudge: .6, fade: .8 } };
  const BASE = { sure: .64, go: 1, keep: 1, grudge: 1, region: 1, weak: 0, hurt: 1, fade: .5 }, mind = c => ({ ...BASE, ...STYLE[c] }), ANGRY = 3, WARY = 12;
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);

  // exact chance that a armies free to attack beat d defenders, rolling to the end
  const ROLL = {}; for (const A of [1, 2, 3]) for (const D of [1, 2]) { // [attacker loses, defender loses, chance]
    const c = {}, all = 6 ** (A + D);
    for (let i = 0; i < all; i++) { let x = i; const r = []; for (let j = 0; j < A + D; j++) { r.push(x % 6); x = x / 6 | 0; } const a = r.slice(0, A).sort((p, q) => q - p), d = r.slice(A).sort((p, q) => q - p); let la = 0, ld = 0; for (let j = 0; j < Math.min(A, D); j++) a[j] > d[j] ? ld++ : la++; const k = la + ',' + ld; c[k] = (c[k] || 0) + 1 / all; }
    ROLL[A + '' + D] = Object.entries(c).map(([k, p]) => [...k.split(',').map(Number), p]);
  }
  const memo = new Map();
  function odds(a, d) { if (d <= 0) return 1; if (a <= 0) return 0; if (a > 80 || d > 80) { const q = 80 / Math.max(a, d); a = Math.max(1, Math.round(a * q)); d = Math.max(1, Math.round(d * q)); } const k = a * 100 + d; let v = memo.get(k); if (v === undefined) { v = 0; for (const [x, y, p] of ROLL[Math.min(3, a) + '' + Math.min(2, d)]) v += p * odds(a - x, d - y); memo.set(k, v); } return v; }
  const bestSet = h => { // the most valuable set in a hand, as indexes
    const by = Object.fromEntries(KINDS.map(k => [k, h.map((c, i) => c.s === k ? i : -1).filter(i => i >= 0)])); const o = [];
    if (KINDS.every(k => by[k].length)) o.push({ v: SETS.mix, i: KINDS.map(k => by[k][0]) });
    for (const k of KINDS) if (by[k].length > 2) o.push({ v: SETS[k], i: by[k].slice(0, 3) });
    return o.sort((a, b) => b.v - a.v)[0] || null;
  };

  class Game {
    constructor(o = {}) {
      if (o.save) { Object.assign(this, JSON.parse(JSON.stringify(o.save))); this.rnd = Math.random; return; }
      this.v = 2; this.rnd = o.rnd || Math.random; this.me = o.me === undefined ? 'inky' : o.me; this.mode = o.mode || 'quick'; this.start = o.start || 'one';
      const rest = this.mix(ORDER.filter(c => c !== this.me)); this.clans = this.mix([this.me, ...rest].filter(Boolean).slice(0, (o.rivals ?? 5) + 1));
      if (this.me) this.clans = [this.me, ...this.clans.filter(c => c !== this.me)]; // you open the game
      this.land = Object.fromEntries(IDS.map(k => [k, { o: null, n: 1 }])); this.hand = {}; for (const c of this.clans) this.hand[c] = [];
      if (this.start === 'one') { for (const k of IDS) this.land[k].n = this.rnd() < .15 ? 2 : 1; for (const c of this.clans) this.land[HOME[c]] = { o: c, n: FIRST[c] }; }
      else { // the whole world is dealt out, then everybody spreads the rest of their armies
        this.mix([...IDS]).forEach((k, i) => { this.land[k] = { o: this.clans[i % this.clans.length], n: 1 }; });
        for (const c of this.clans) { let n = (DEAL[this.clans.length] || 40) - this.of(c).length; const own = this.of(c); while (n-- > 0) { const e = own.filter(k => this.edge(k)); const p = e.length ? e : own; this.land[p[this.rnd() * p.length | 0]].n++; } }
      }
      this.deck = this.mix(IDS.map((k, i) => ({ k, s: KINDS[i % 3] }))); this.round = 1; this.at = 0; this.grudge = {}; this.scar = {}; this.out = []; this.won = null; this.begin();
    }
    mix(a) { for (let i = a.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
    toJSON() { const { rnd, ...s } = this; return s; }
    get c() { return this.clans[this.at]; }
    of(c) { return IDS.filter(k => this.land[k].o === c); }
    edge(k) { return ADJ[k].some(j => this.land[j].o !== this.land[k].o); }
    regions(c) { return Object.keys(REG).filter(r => REG[r].every(k => this.land[k].o === c)); }
    income(c) { const n = this.of(c).length; return n ? Math.max(3, Math.floor(n / 3)) + sum(this.regions(c), r => MAP.regions[r].b) : 0; }
    armies(c) { return sum(this.of(c), k => this.land[k].n); }
    // ---- memory: every clan keeps count of who hurt it (0 to 6) and which land it lost last
    anger(a, b) { return this.grudge[a]?.[b] || 0; }
    hurt(a, b, n, k) { const v = Math.min(6, this.anger(a, b) + n * mind(a).hurt); (this.grudge[a] ||= {})[b] = v; if (k) ((this.scar ||= {})[a] ||= {})[b] = k; }
    soothe(a, b, n) { const v = this.anger(a, b) - n; if (v > .3) this.grudge[a][b] = v; else if (this.grudge[a]) { delete this.grudge[a][b]; if (this.scar?.[a]) delete this.scar[a][b]; } }
    foe(a) { return this.clans.filter(b => b !== a && !this.out.includes(b) && this.anger(a, b) >= ANGRY).sort((x, y) => this.anger(a, y) - this.anger(a, x))[0] || null; }
    lead() { // a clan that is running away with the game: the others watch it (not forever, or long games never end)
      if (this.round > WARY) return null;
      const live = this.clans.filter(c => !this.out.includes(c)).map(c => [c, this.of(c).length]).sort((a, b) => b[1] - a[1]); return live.length > 2 && live[0][1] >= 11 && live[0][1] >= live[1][1] * 1.35 ? live[0][0] : null;
    }
    begin() { this.fought = false; this.phase = 'place'; this.took = 0; this.put = []; this.adv = this.fort = null; this.reserve = this.income(this.c); }
    must() { return this.hand[this.c].length >= 5; }        // five cards: a set has to be traded
    place(k, n = 1) { const l = this.land[k]; if (this.won || this.phase !== 'place' || l.o !== this.c || n < 1 || n > this.reserve) return false; l.n += n; this.reserve -= n; this.put.push([k, n]); return true; }
    unplace() { const p = this.put.pop(); if (!p) return null; this.land[p[0]].n -= p[1]; this.reserve += p[1]; if (this.phase === 'attack') this.phase = 'place'; return p; }
    // cards can be traded until the first attack of the turn, and again right after knocking a clan out (its cards are yours)
    canTrade() { return !this.won && (this.phase === 'place' || (this.phase === 'attack' && !this.fought)) ? bestSet(this.hand[this.c]) : null; }
    trade() {
      const c = this.c, s = this.canTrade(); if (!s) return null; const cs = s.i.map(i => this.hand[c][i]);
      this.hand[c] = this.hand[c].filter((_, i) => !s.i.includes(i)); this.deck.unshift(...this.mix([...cs])); this.reserve += s.v; this.phase = 'place';
      const own = cs.find(x => this.land[x.k].o === c); if (own) this.land[own.k].n += 2; return { v: s.v, bonus: own ? own.k : null };
    }
    ready() { if (this.phase === 'place' && !this.reserve && !this.must()) { this.phase = 'attack'; return true; } return false; }
    get truce() { return this.start === 'one' && this.round <= 2; }  // first two rounds: only free land
    can(from, to) { const a = this.land[from], b = this.land[to]; return !this.won && this.phase === 'attack' && a.o === this.c && b.o !== this.c && !(b.o && this.truce) && a.n > 1 && ADJ[from].includes(to); }
    odds(from, to) { return odds(this.land[from].n - 1, this.land[to].n); }
    die() { return 1 + (this.rnd() * 6 | 0); }
    roll(from, to) {
      if (!this.can(from, to)) return null; this.adv = null; this.put = []; this.fought = true;
      const a = this.land[from], b = this.land[to], dice = n => Array.from({ length: n }, () => this.die()).sort((x, y) => y - x);
      const da = dice(Math.min(3, a.n - 1)), dd = dice(Math.min(2, b.n)); let la = 0, ld = 0; for (let i = 0; i < Math.min(da.length, dd.length); i++) da[i] > dd[i] ? ld++ : la++;
      a.n -= la; b.n -= ld; const r = { from, to, a: da, d: dd, la, ld, c: this.c, foe: b.o };
      if (b.n === 0) {
        const old = b.o, min = Math.min(da.length, a.n - 1), n = a.n - 1; b.o = this.c; b.n = n; a.n = 1; this.took++; r.taken = true; this.adv = { from, to, min, sum: n + 1 };
        if (old) { const q = MAP.lands[to].r, whole = REG[q].every(j => j === to || this.land[j].o === old); this.hurt(old, this.c, whole ? 3 : 2, to); this.soothe(this.c, old, 2); if (!this.of(old).length) { this.out.push(old); this.hand[this.c].push(...this.hand[old]); this.hand[old] = []; r.out = old; this.fought = false; } }
        this.judge();
      } else if (b.o && a.n === 1) this.hurt(b.o, this.c, 1);
      return r;
    }
    advance(n) { const v = this.adv; if (!v || n < v.min || n > v.sum - 1) return false; this.land[v.to].n = n; this.land[v.from].n = v.sum - n; return true; }
    stop() { if (this.phase !== 'attack' || this.won) return false; this.phase = 'move'; this.adv = null; this.put = []; return true; }
    reach(from) { const c = this.land[from].o, seen = new Set([from]), q = [from]; while (q.length) for (const j of ADJ[q.pop()]) if (this.land[j].o === c && !seen.has(j)) { seen.add(j); q.push(j); } seen.delete(from); return [...seen]; }
    move(from, to, n) { // one move a turn, along your own lands; can be changed until the turn ends
      if (this.phase !== 'move' || this.won) return false; const f = this.fort; if (f) { this.land[f.to].n -= f.n; this.land[f.from].n += f.n; this.fort = null; }
      if (!n) return !!f; const a = this.land[from]; if (a.o !== this.c || n > a.n - 1 || !this.reach(from).includes(to)) { if (f) { this.land[f.to].n += f.n; this.land[f.from].n -= f.n; this.fort = f; } return false; }
      a.n -= n; this.land[to].n += n; this.fort = { from, to, n }; return true;
    }
    next() {
      if (this.won) return null; let card = null; const c = this.c; if (this.took && this.deck.length) { card = this.deck.pop(); this.hand[c].push(card); } for (const b of Object.keys(this.grudge[c] || {})) this.soothe(c, b, mind(c).fade);
      do { this.at++; if (this.at >= this.clans.length) { this.at = 0; this.round++; if (MODES[this.mode].last && this.round > MODES[this.mode].last) { this.judge(true); if (this.won) return card; } } } while (this.out.includes(this.c));
      this.begin(); return card;
    }
    judge(time) {
      const m = MODES[this.mode], live = this.clans.filter(c => !this.out.includes(c)), top = [...live].sort((a, b) => this.of(b).length - this.of(a).length || this.armies(b) - this.armies(a))[0], n = this.of(top).length;
      if (n >= m.goal || (live.length === 1 && this.clans.length > 1) || time) { this.won = top; this.why = n >= m.goal ? 'goal' : time ? 'time' : 'alone'; }
    }
    // ---- a computer leader's whole turn. Yields after every visible step so the screen can show it.
    *bot() {
      const c = this.c, W = mind(c), L = this.land; let lead = this.lead();
      const threat = k => Math.max(0, ...ADJ[k].filter(j => L[j].o && L[j].o !== c).map(j => L[j].n - 1));
      const share = r => sum(REG[r], k => L[k].o === c ? 1 : 0) / REG[r].length;
      const doors = r => REG[r].filter(k => ADJ[k].some(j => MAP.lands[j].r !== r)).length;
      const size = {}; const count = () => { for (const x of this.clans) size[x] = this.of(x).length; }; count();
      const worth = to => {
        const r = MAP.lands[to].r, b = L[to], left = REG[r].filter(k => L[k].o !== c).length; let v = 2 + share(r) * 5 * W.region + MAP.regions[r].b / doors(r) + (left === 1 ? 6 * W.region : 0) + (L[to].o ? 0 : 1.5);
        if (b.o) { v += W.grudge * Math.min(4, this.anger(c, b.o)) + (lead && lead !== c ? (b.o === lead ? 4 : -1) : 0) + (b.n <= 2 ? W.weak : 0); if (REG[r].every(k => L[k].o === b.o)) v += 5; const goal = MODES[this.mode].goal; if (size[b.o] > goal * .55) v += 5; if (size[b.o] <= 2) v += 4 + this.hand[b.o].length; }
        return v - ADJ[to].filter(j => L[j].o && L[j].o !== c && L[j].o !== b.o).length * .4;
      };
      const best = extra => { let m = null; for (const from of this.of(c)) for (const to of ADJ[from]) if (L[to].o !== c && !(L[to].o && this.truce)) { const a = L[from].n - 1 + extra; if (a < 1) continue; const p = odds(a, L[to].n), v = p * worth(to) - (L[to].n * .25); if (p >= W.sure - (L[to].o && this.anger(c, L[to].o) >= 3 ? .07 : 0) && (!m || v > m.v)) m = { from, to, p, v }; } return m; };
      const fill = () => { // new armies: behind the best attack, or on the border that needs them most
        while (this.reserve > 0) {
          const own = this.of(c), e = own.filter(k => this.edge(k)); const hold = (e.length ? e : own).map(k => ({ k, v: (threat(k) * W.keep - L[k].n) + (this.regions(c).includes(MAP.lands[k].r) ? 3 : 0) })).sort((a, b) => b.v - a.v)[0];
          const m = best(this.reserve); if (m && (hold.v < 3 || this.round < 3 || this.rnd() < .5 * W.go)) this.place(m.from, this.reserve); else this.place(hold.k, Math.max(1, Math.min(this.reserve, Math.ceil(hold.v / 2))));
        }
      };
      const self = this, arm = function* () {
        while (self.hand[c].length >= 3) { const t = self.trade(); if (!t) break; yield { type: 'trade', c, ...t }; }
        const was = Object.fromEntries(IDS.map(k => [k, L[k].n])); fill(); for (const k of IDS) if (L[k].n > was[k]) yield { type: 'place', c, k, n: L[k].n - was[k] }; self.put = []; self.phase = 'attack';
      };
      if (this.phase === 'place') yield* arm();
      let tries = 0;
      while (this.phase === 'attack' && !this.won && tries++ < 14) {
        count(); lead = this.lead(); const m = best(0); if (!m) break; const left = L[m.from].n - 1 - L[m.to].n; // after the first capture, only good deals: a card is already earned
        if (this.took && m.v < 4.6 / W.go && !(left > 4)) break; if (this.took >= 2 + 2 * W.go && m.v < 7) break;
        const n0 = [L[m.from].n, L[m.to].n], foe = L[m.to].o, why = !foe ? null : this.anger(c, foe) >= ANGRY ? 'revenge' : foe === lead ? 'lead' : null, scar = this.scar?.[c]?.[foe] || null, rolls = []; let r; do { r = this.roll(m.from, m.to); rolls.push(r); } while (!r.taken && L[m.from].n > 1 && this.odds(m.from, m.to) > .42);
        if (r.taken && !this.won) { const f = threat(m.from) * W.keep, t = threat(m.to), s = this.adv.sum; let stay = 1; if (this.edge(m.from) && f + t > 0) stay = Math.round(s * f / (f + t + 3)); this.advance(Math.max(this.adv.min, Math.min(s - 1, s - stay))); }
        yield { type: 'battle', c, from: m.from, to: m.to, foe, why, scar, n0, rolls, taken: !!r.taken, out: r.out, end: [L[m.from].n, L[m.to].n] };
        if (r.out && !this.won && this.canTrade()) yield* arm(); // the captured cards make a set
      }
      if (this.won) return; if (this.phase === 'attack') this.stop();
      const idle = this.of(c).filter(k => L[k].n > 1 && !ADJ[k].some(j => L[j].o !== c)).sort((a, b) => L[b].n - L[a].n)[0];
      if (idle) { const to = this.reach(idle).filter(k => this.edge(k)).sort((a, b) => (threat(b) - L[b].n) - (threat(a) - L[a].n))[0]; if (to) { const n = L[idle].n - 1; this.move(idle, to, n); yield { type: 'move', c, from: idle, to, n }; } }
    }
  }
  return { ANGRY, Game, MAP, IDS, ADJ, REG, HOME, FIRST, ORDER, MODES, SETS, KINDS, odds, bestSet, sum };
})();
if (typeof module !== 'undefined') module.exports = InkRules;
