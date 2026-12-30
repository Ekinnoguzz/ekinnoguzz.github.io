// Eko Studio audio engine. The same graph and scheduler run live and offline (for WAV export).
const EQ_BANDS = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000];
const DRUMS = ['Kick', 'Snare', 'Clap', 'Hat', 'Open Hat', 'Tom', 'Rim', 'Crash'];
const KITS = {
  'Dusty': { pitch: .92, decay: .9, grit: 3, noise: 5200, body: .8 },
  '808': { pitch: 1, decay: 1.6, grit: 0, noise: 8000, body: .5 },
  'Industrial': { pitch: .8, decay: 1.1, grit: 14, noise: 3600, body: 1 },
  'Tight': { pitch: 1.2, decay: .55, grit: 1, noise: 9500, body: .7 }
};
const CHANNELS = ['drums', 'bass', 'lead', 'voice'];
const hz = m => 440 * 2 ** ((m - 69) / 12);

const Engine = {
  noise(ctx) {
    if (ctx._noise) return ctx._noise;
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); let s = 12345;
    for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
    return ctx._noise = b;
  },
  impulse(ctx) {
    const n = Math.floor(ctx.sampleRate * 2.6), b = ctx.createBuffer(2, n, ctx.sampleRate); let s = 777;
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const t = i / n, x = (s / 1073741823.5 - 1) * (1 - t) ** 3.2; lp += (x - lp) * (.75 - t * .55); d[i] = lp; } }
    return b;
  },
  curve(a) { const n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = a ? Math.tanh(x * (1 + a)) / Math.tanh(1 + a) * (1 - Math.min(.45, a * .02)) : x; } return c; },
  graph(ctx, dest) {
    const G = { ctx, ch: {}, live: new Set() }, gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    G.bus = gain(1); G.pre = gain(1); G.bus.connect(G.pre); let n = G.pre;
    G.eq = EQ_BANDS.map((f, i) => { const b = ctx.createBiquadFilter(); b.type = i === 0 ? 'lowshelf' : i === 9 ? 'highshelf' : 'peaking'; b.frequency.value = f; b.Q.value = 1.1; n.connect(b); return n = b; });
    G.filter = ctx.createBiquadFilter(); G.filter.type = 'lowpass'; G.filter.frequency.value = 20000; n.connect(G.filter);
    G.comp = ctx.createDynamicsCompressor(); G.comp.threshold.value = -10; G.comp.ratio.value = 8; G.comp.attack.value = .004; G.comp.release.value = .16; G.filter.connect(G.comp);
    G.master = gain(.8);
    // soft limiter: clean up to about 0.7, then rounds off so nothing ever clips
    const half = gain(.25), lim = ctx.createWaveShaper(), n2 = 4097, cv = new Float32Array(n2); for (let i = 0; i < n2; i++) { const x = (i / (n2 - 1) * 2 - 1) * 4, m = Math.abs(x); cv[i] = Math.sign(x) * (m < .7 ? m : .7 + .27 * Math.tanh((m - .7) / .27)); } lim.curve = cv;
    G.comp.connect(G.master);
    G.an = ctx.createAnalyser(); G.an.fftSize = 2048; G.an.smoothingTimeConstant = .78; G.master.connect(half); half.connect(lim); lim.connect(G.an); lim.connect(dest);
    G.rev = ctx.createConvolver(); G.rev.buffer = this.impulse(ctx); G.rev.connect(G.bus);
    G.dly = ctx.createDelay(2); G.fb = gain(.4); const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 3200; G.dly.connect(dl); dl.connect(G.fb); G.fb.connect(G.dly); dl.connect(G.bus);
    for (const c of CHANNELS) {
      const k = G.ch[c] = { in: gain(1), drive: ctx.createWaveShaper(), vol: gain(1), pan: ctx.createStereoPanner(), rs: gain(0), ds: gain(0), an: ctx.createAnalyser(), d: -1 };
      k.an.fftSize = 256; k.in.connect(k.drive); k.drive.connect(k.vol); k.vol.connect(k.pan); k.pan.connect(G.bus); k.pan.connect(k.rs); k.rs.connect(G.rev); k.pan.connect(k.ds); k.ds.connect(G.dly); k.pan.connect(k.an);
    }
    return G;
  },
  apply(G, S) {
    const t = G.ctx.currentTime, set = (p, v) => p.setTargetAtTime(v, t, .015), solo = CHANNELS.some(c => S.ch[c].solo);
    for (const c of CHANNELS) { const s = S.ch[c], k = G.ch[c]; set(k.vol.gain, s.mute || (solo && !s.solo) ? 0 : s.vol ** 2 * 1.6); set(k.pan.pan, s.pan); set(k.rs.gain, s.rev * .9); set(k.ds.gain, s.dly * .8); if (k.d !== s.drv) { k.d = s.drv; k.drive.curve = this.curve(s.drv * 18); } }
    set(G.pre.gain, S.eq.on ? 10 ** (S.eq.pre / 20) : 1); G.eq.forEach((b, i) => set(b.gain, S.eq.on ? S.eq.bands[i] : 0));
    set(G.filter.frequency, 120 * (20000 / 120) ** S.fx.cut); G.filter.Q.value = S.fx.cut > .98 ? .5 : 2.5;
    set(G.dly.delayTime, Math.min(1.9, 60 / S.bpm * .75)); set(G.fb.gain, S.fx.fb); set(G.master.gain, S.vol ** 2);
  },
  // jump straight to values (offline render starts at time 0)
  snap(G, S) { this.apply(G, S); for (const p of [G.pre.gain, G.filter.frequency, G.dly.delayTime, G.fb.gain, G.master.gain, ...G.eq.map(b => b.gain), ...CHANNELS.flatMap(c => [G.ch[c].vol.gain, G.ch[c].pan.pan, G.ch[c].rs.gain, G.ch[c].ds.gain])]) p.cancelScheduledValues(0); const solo = CHANNELS.some(c => S.ch[c].solo);
    for (const c of CHANNELS) { const s = S.ch[c], k = G.ch[c]; k.vol.gain.value = s.mute || (solo && !s.solo) ? 0 : s.vol ** 2 * 1.6; k.pan.pan.value = s.pan; k.rs.gain.value = s.rev * .9; k.ds.gain.value = s.dly * .8; }
    G.pre.gain.value = S.eq.on ? 10 ** (S.eq.pre / 20) : 1; G.eq.forEach((b, i) => b.gain.value = S.eq.on ? S.eq.bands[i] : 0); G.filter.frequency.value = 120 * (20000 / 120) ** S.fx.cut; G.dly.delayTime.value = Math.min(1.9, 60 / S.bpm * .75); G.fb.gain.value = S.fx.fb; G.master.gain.value = S.vol ** 2;
  },
  track(G, src, t, end) { G.live.add(src); src.onended = () => { G.live.delete(src); if (src._tail) src._tail.disconnect(); }; src.start(t); if (end) src.stop(end); },
  drum(G, i, t, v, kitName) {
    const ctx = G.ctx, k = KITS[kitName] || KITS.Dusty, out = ctx.createGain(); out.gain.value = v; let dst = out;
    if (k.grit) { const w = ctx.createWaveShaper(); w.curve = k._c || (k._c = this.curve(k.grit)); w.connect(out); dst = w; } out.connect(G.ch.drums.in);
    const env = (a, d) => { const g = ctx.createGain(); g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); g.connect(dst); return g; };
    const osc = (f0, f1, sweep, a, d, type = 'sine') => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0 * k.pitch, t); o.frequency.exponentialRampToValueAtTime(f1 * k.pitch, t + sweep); o.connect(env(a, d)); o._tail = out; this.track(G, o, t, t + d + .02); };
    const nz = (type, f, q, a, d, at = 0) => { const s = ctx.createBufferSource(); s.buffer = this.noise(ctx); const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.setValueAtTime(a, t + at); g.gain.exponentialRampToValueAtTime(.0005, t + at + d); s.connect(b); b.connect(g); g.connect(dst); s.start(t, (i * .13 + at) % 1); s.stop(t + at + d + .02); G.live.add(s); s.onended = () => { G.live.delete(s); g.disconnect(); }; };
    const D = k.decay;
    [() => { osc(150, 46, .09, 1, .32 * D); nz('lowpass', 1800, .5, .25, .02); }, () => { osc(210, 150, .06, .55 * k.body, .14 * D, 'triangle'); nz('highpass', 1300, .6, .6, .19 * D); }, () => { for (const a of [0, .011, .023]) nz('bandpass', 1500, 1.3, .7, a === .023 ? .18 * D : .015, a); },
      () => nz('highpass', k.noise, .8, .38, .05 * D), () => nz('highpass', k.noise * .9, .8, .34, .32 * D), () => osc(190, 85, .16, .8, .34 * D), () => { osc(1750, 1500, .02, .4, .035, 'square'); nz('bandpass', 2600, 3, .3, .03); }, () => { nz('highpass', 4200, .4, .4, 1.4 * D); nz('bandpass', 7500, 1, .2, .7 * D); }][i]();
  },
  voice(G, name, midi, t, dur, P, v = 1) { // synth note; dur null = held until release()
    const ctx = G.ctx, f = hz(midi), flt = ctx.createBiquadFilter(), a = ctx.createGain(); flt.type = 'lowpass';
    const top = Math.min(18000, Math.max(80, 90 * 180 ** P.cut)), at = .004 + P.att ** 2 * 1.5, rel = .03 + P.rel ** 2 * 2.5, lvl = (name === 'bass' ? .42 : .22) * v * ({ sine: 1.5, triangle: 1.5, sawtooth: .8, square: .65 }[P.wave]);
    flt.Q.value = P.res * 16; flt.frequency.setValueAtTime(Math.min(18000, top * (1 + P.env * 5)), t); flt.frequency.setTargetAtTime(top, t, .12);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(lvl, t + at); a.gain.setTargetAtTime(lvl * .7, t + at, .2);
    const os = (name === 'bass' ? [[1, 0], [.5, 0]] : [[1, -7], [1, 7]]).map(([m, det], i) => { const o = ctx.createOscillator(); o.type = name === 'bass' && i ? 'sine' : P.wave; o.frequency.value = f * m; o.detune.value = det; o.connect(flt); return o; });
    flt.connect(a); a.connect(G.ch[name].in); os[0]._tail = a; os.forEach(o => this.track(G, o, t));
    const n = { release: (w = ctx.currentTime) => { if (n.done) return; n.done = 1; if (dur == null) { a.gain.cancelScheduledValues(w); a.gain.setTargetAtTime(0, w, rel / 4); } else a.gain.setTargetAtTime(0, w, rel / 4); os.forEach(o => o.stop(w + rel * 1.6 + .05)); } };
    if (dur != null) n.release(t + Math.max(dur, at + .01));
    return n;
  },
  stepDur: S => 60 / S.bpm / 4,
  patAt: (S, bar) => S.songMode ? S.song[bar % S.song.length] : S.pat,
  step(G, S, bar, st, t, clips) {
    const d = this.stepDur(S), p = S.patterns[this.patAt(S, bar)], at = t + (st % 2 ? S.swing * d * .6 : 0);
    p.drums.forEach((r, i) => { if (r[st] && !S.dmute[i]) this.drum(G, i, at, (r[st] === 2 ? 1 : .68) * S.dvol[i], S.kit); });
    for (const n of ['bass', 'lead']) for (const m of p[n][st]) { if (st && p[n][st - 1].includes(m)) continue; let l = 1; while (st + l < 16 && p[n][st + l].includes(m)) l++; this.voice(G, n, m, at, l * d * .94, S.synth[n]); }
    if (st === 0) for (const c of clips) {
      const rel = bar - c.start; if (!c.on || rel < 0 || (c.every ? rel % c.every : rel)) continue;
      const s = G.ctx.createBufferSource(), g = G.ctx.createGain(); s.buffer = c.rev ? this.reversed(c.buf) : c.buf; s.playbackRate.value = c.rate; g.gain.value = c.gain * 1.4; s.connect(g); g.connect(G.ch.voice.in); s._tail = g;
      this.track(G, s, t, c.every ? t + c.every * 16 * d : 0);
    }
  },
  // Bring a voice take up to a strong, even level: measure the loud parts, boost, then round off peaks.
  louden(b) {
    const ch = Array.from({ length: b.numberOfChannels }, (_, c) => b.getChannelData(c)), n = Math.floor(b.sampleRate * .05), blocks = [];
    for (let i = 0; i + n <= b.length; i += n) { let s = 0; for (const d of ch) for (let j = i; j < i + n; j++) s += d[j] * d[j]; blocks.push(s / n / ch.length); }
    const top = Math.max(0, ...blocks), loud = blocks.filter(x => x > top * .05); if (top < 1e-8) return b;
    const rms = Math.sqrt(loud.reduce((a, x) => a + x, 0) / loud.length), k = Math.max(1, Math.min(20, .22 / rms));
    for (const d of ch) for (let i = 0; i < d.length; i++) { const x = d[i] * k, m = Math.abs(x); d[i] = m < .7 ? x : Math.sign(x) * (.7 + .27 * Math.tanh((m - .7) / .27)); }
    return b;
  },
  reversed(b) { if (b._rev) return b._rev; const r = new AudioBuffer({ length: b.length, numberOfChannels: b.numberOfChannels, sampleRate: b.sampleRate }); for (let c = 0; c < b.numberOfChannels; c++) r.copyToChannel(Float32Array.from(b.getChannelData(c)).reverse(), c); return b._rev = r; },
  async render(S, clips, bars) {
    const sr = 44100, d = this.stepDur(S), len = bars * 16 * d, ctx = new OfflineAudioContext(2, Math.ceil((len + 2.5) * sr), sr), G = this.graph(ctx, ctx.destination); this.snap(G, S);
    for (let b = 0; b < bars; b++) for (let s = 0; s < 16; s++) this.step(G, S, b, s, .02 + (b * 16 + s) * d, clips);
    return ctx.startRendering();
  },
  wav(b) {
    const n = b.length, ab = new ArrayBuffer(44 + n * 4), v = new DataView(ab), str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, b.sampleRate, true); v.setUint32(28, b.sampleRate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 4, true);
    const L = b.getChannelData(0), R = b.getChannelData(1); let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); const k = pk > .98 ? .98 / pk : 1;
    for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, L[i] * k * 32767, true); v.setInt16(46 + i * 4, R[i] * k * 32767, true); }
    return new Blob([ab], { type: 'audio/wav' });
  }
};
