// Clans Of Ink: all sound is made here, nothing is recorded. Music: a small lute, a flute, soft strings and a frame drum, in D dorian, 6/8.
const InkSound = (() => {
  const E = .232, BAR = E * 6, hz = m => 440 * 2 ** ((m - 69) / 12);
  const CH = { Dm: [38, 45, 50, 53, 57, 62], C: [36, 43, 48, 52, 55, 60], Am: [33, 45, 52, 57, 60, 64], F: [41, 48, 53, 57, 60, 65], G: [43, 50, 55, 59, 62, 67] };
  const PART = { // chords, then the tune as [note, eighths] (0 rests)
    A: ['Dm C Dm Am F C G Am', [[74, 2], [76, 1], [77, 3], [76, 2], [74, 1], [72, 3], [74, 2], [72, 1], [69, 3], [72, 1], [71, 1], [69, 1], [64, 3], [65, 2], [67, 1], [69, 3], [67, 2], [69, 1], [72, 3], [71, 2], [69, 1], [67, 2], [69, 1], [69, 5], [0, 1]]],
    a: ['Dm C Dm Am F C G Dm', [[74, 2], [76, 1], [77, 3], [76, 2], [74, 1], [72, 3], [74, 2], [72, 1], [69, 3], [72, 1], [71, 1], [69, 1], [64, 3], [69, 2], [72, 1], [77, 3], [76, 2], [74, 1], [72, 3], [74, 1], [72, 1], [71, 1], [69, 2], [71, 1], [74, 6]]],
    B: ['F C G Dm F C G Am', [[77, 3], [76, 1], [74, 1], [72, 1], [76, 3], [72, 3], [74, 3], [72, 1], [71, 1], [69, 1], [69, 6], [72, 3], [74, 1], [76, 1], [77, 1], [79, 3], [76, 3], [74, 2], [76, 1], [74, 2], [71, 1], [69, 5], [0, 1]]],
    C: ['Dm Dm C C G G Dm Dm', []], D: ['F F C C Dm Am G Dm', [[0, 36], [69, 1], [71, 1], [72, 1], [71, 2], [67, 1], [62, 6]]]
  };
  const FORM = { title: 'AaBaC', play: 'CADaCBaD' };

  function make(ac, out = ac.destination) {
    const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 6; lim.connect(out);
    const sfx = G(.8, lim), music = G(.5, lim), hall = ac.createConvolver(), wet = G(.3, music), dry = G(1, music), war = G(0, music), soft = ac.createBiquadFilter(); hall.connect(wet); soft.type = 'lowpass'; soft.frequency.value = 1100; soft.Q.value = .3; soft.connect(dry); soft.connect(G(.5, hall)); // plucked strings in the music are kept dull and far back
    { const n = ac.sampleRate * 2 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .45; d[i] = l * (1 - i / n) ** 3; } } hall.buffer = b; }
    const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const pluck = {}; function string(m) { // a plucked string: a burst of noise going round and round, losing its edge
      if (pluck[m]) return pluck[m]; const sr = ac.sampleRate, n = sr * 2 | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), p = sr / hz(m), N = Math.floor(p - .5), fr = p - .5 - N, r = new Float32Array(N + 1); let l = 0; for (let i = 0; i <= N; i++) { l += ((Math.random() * 2 - 1) - l) * .5; r[i] = l; }
      const keep = m < 50 ? .996 : m < 62 ? .994 : .99; let j = 0, last = 0, max = 0; for (let i = 0; i < n; i++) { const k = (j + 1) % (N + 1), v = r[j] * (1 - fr) + r[k] * fr; d[i] = v; max = Math.max(max, Math.abs(v)); r[j] = (v + last) * .5 * keep; last = v; j = k; } for (let i = 0; i < n; i++) d[i] = d[i] / max * Math.min(1, i / 40) * Math.min(1, (n - i) / 4000); return pluck[m] = b;
    }
    const lute = (m, t, v, to = dry) => { const o = ac.createBufferSource(), g = G(v, to); o.buffer = string(m); if (to !== soft) g.connect(hall); o.connect(g); o.start(t); };
    function flute(m, t, d, v) {
      const o = ac.createOscillator(), o2 = ac.createOscillator(), g = G(0, dry), h2 = G(.16, g), vib = ac.createOscillator(), dep = ac.createGain(), end = t + d; o.type = 'triangle'; o.frequency.value = hz(m); o2.frequency.value = hz(m) * 2; vib.frequency.value = 5.2; dep.gain.setValueAtTime(0, t); dep.gain.linearRampToValueAtTime(d > .5 ? hz(m) * .006 : 0, t + Math.min(d, .5)); vib.connect(dep); dep.connect(o.frequency);
      g.connect(hall); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.linearRampToValueAtTime(v * .75, Math.max(t + .06, end - .08)); g.gain.linearRampToValueAtTime(0, end + .06);
      const air = ac.createBufferSource(), f = ac.createBiquadFilter(), ag = G(.05, g); air.buffer = noise; air.loop = true; f.type = 'bandpass'; f.frequency.value = hz(m) * 2; f.Q.value = 3; air.connect(f).connect(ag); o.connect(g); o2.connect(h2); for (const x of [o, o2, vib, air]) { x.start(t); x.stop(end + .08); }
    }
    function strings(ms, t, d, v, to = dry, cut = 750, soft = .35) { const f = ac.createBiquadFilter(), g = G(0, to); f.type = 'lowpass'; f.frequency.value = cut; f.connect(g); g.connect(hall); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + soft); g.gain.setValueAtTime(v, Math.max(t + soft, t + d - .1)); g.gain.linearRampToValueAtTime(0, t + d + soft); for (const m of ms) for (const c of [-6, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = c; o.connect(f); o.start(t); o.stop(t + d + soft + .05); } }
    function drum(t, v, f = 95, to = dry) { const o = ac.createOscillator(), g = G(0, to); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .38); g.connect(hall); o.connect(g); o.start(t); o.stop(t + .4); }
    function puff(f, d, v, t, to, q = 2) { const o = ac.createBufferSource(), l = ac.createBiquadFilter(), g = G(0, to); o.buffer = noise; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(l).connect(g); o.start(t, Math.random() * .4, d + .05); }
    const tone = (f, f2, d, v, ty, t) => { const o = ac.createOscillator(), g = G(0, sfx); o.type = ty; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); o.start(t); o.stop(t + d); };

    let mood = 'title', bar = 0, next = 0, timer = 0, tune = [];
    function oneBar(t) { // everything that sounds in one bar
      const f = FORM[mood], n = bar % (f.length * 8), p = PART[f[n / 8 | 0]], i = n % 8, c = CH[p[0].split(' ')[i]], calm = mood === 'play', q = f[n / 8 | 0], turn = bar / 8 | 0;
      if (i === 0) { tune = []; let at = 0; for (const [m, l] of p[1]) { if (m) tune.push([at, m, l]); at += l; } }
      const pat = [[0, 2, 3, 4, 3, 2], [0, 3, 4, 5, 4, 3], [0, 2, 4, 3, 4, 2]][(i + turn) % 3]; pat.forEach((k, e) => { if (calm && (e % 2 || (i % 2 && e))) return; lute(Math.min(c[k], 62), t + e * E + Math.random() * .012, (e === 0 ? .26 : e === 3 ? .13 : .07) * (calm ? .8 : 1), soft); });
      strings([c[2], c[3], c[4]], t, BAR, calm ? .018 : .026); if (i % 2 === 0) lute(c[0] - (c[0] > 38 ? 12 : 0), t, .16, soft);
      for (const [at, m, l] of tune) if ((at / 6 | 0) === i) { const s = t + (at % 6) * E; if ((q === 'a' && calm) || (q === 'B' && turn % 2)) { lute(m, s, .26, soft); } else flute(m, s, l * E * .94, calm ? .085 : .12); }
      if (!calm || q === 'B' || q === 'a') { drum(t, .3, 88); drum(t + 3 * E, .17, 120); }
      for (const [e, v] of [[0, .9], [2, .45], [3, .75], [5, .5], [5.5, .4]]) drum(t + e * E, v * .8, e === 0 ? 62 : 80, war); for (let e = 0; e < 6; e++) strings([c[0], c[0] + 12], t + e * E, E * .4, e % 3 ? .05 : .09, war, 520, .02); // heard only in battle
      bar++;
    }
    const tick = () => { if (ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .08; while (next < ac.currentTime + .6) { oneBar(next); next += BAR; } };
    const api = {
      ac, oneBar, BAR,
      start() { if (!timer) { timer = setInterval(tick, 150); tick(); } }, stop() { clearInterval(timer); timer = 0; },
      mood(m) { if (m !== mood) { mood = m; bar = 0; } }, war(on) { war.gain.cancelScheduledValues(ac.currentTime); war.gain.setTargetAtTime(on ? .75 : 0, ac.currentTime, on ? .12 : .5); },
      volume(m, s) { music.gain.setTargetAtTime(m * m * 1.1, ac.currentTime, .05); sfx.gain.setTargetAtTime(s, ac.currentTime, .02); },
      play(t) {
        const n = ac.currentTime;
        if (t === 'tap') tone(520, 300, .07, .14, 'triangle', n); else if (t === 'dice') for (let i = 0; i < 4; i++) puff(1800 + Math.random() * 900, .04, .5, n + i * .035, sfx); else if (t === 'hit') { drum(n, .5, 70, sfx); puff(700, .12, .4, n, sfx); }
        else if (t === 'win') { puff(500, .35, .5, n, sfx); lute(62, n, .3, sfx); lute(69, n + .08, .3, sfx); lute(74, n + .16, .35, sfx); } else if (t === 'lose') { lute(57, n, .3, sfx); lute(53, n + .16, .3, sfx); drum(n + .16, .35, 60, sfx); } else if (t === 'turn') { drum(n, .5, 85, sfx); lute(62, n, .35, sfx); lute(69, n + .13, .35, sfx); lute(74, n + .26, .4, sfx); } else if (t === 'card') puff(3200, .12, .4, n, sfx);
        else if (t === 'out') { drum(n, .8, 48, sfx); drum(n + .3, .6, 44, sfx); strings([38, 45, 50], n, 1.2, .07, sfx, 600, .05); }
        else if (t === 'triumph') { [[62, 66, 69], [62, 66, 69], [67, 71, 74], [69, 73, 76], [74, 78, 81]].forEach((c, i) => { const at = n + [0, .3, .6, 1.05, 1.5][i], d = [.2, .2, .35, .35, 1.8][i]; strings(c, at, d, .06, sfx, 2400, .03); drum(at, .6, 80, sfx); c.forEach((m, j) => lute(m, at + j * .02, .25, sfx)); }); }
        else if (t === 'defeat') { [[57, 60, 64], [55, 59, 62], [53, 57, 60], [50, 53, 57]].forEach((c, i) => { strings(c, n + i * .55, .5, .05, sfx, 900, .08); lute(c[0], n + i * .55, .3, sfx); }); drum(n + 1.65, .6, 55, sfx); }
      }
    };
    return api;
  }
  // for checking: a few bars rendered as fast as possible
  async function render(mood, bars, war, from = 0) { const ac = new OfflineAudioContext(2, 44100 * (BAR * bars + 1), 44100), a = make(ac); a.volume(.6, .8); a.mood(mood); if (war) a.war(true); for (let i = 0; i < bars; i++) a.oneBar(.05 + i * BAR); return ac.startRendering(); }
  return { make, render };
})();
