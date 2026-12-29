// Artwork for Inkya, all drawn by code: rolling carved balls, stone temples, the golden skull, Inky and the logo.
Inkya.Art = (() => {
  const { W, H, R } = Inkya, TAU = Math.PI * 2;
  const RGB = [[226, 44, 36], [40, 108, 236], [44, 172, 58], [246, 196, 26], [164, 58, 218], [236, 233, 222]];
  const rgb = (c, k = 1, a = 1) => { const m = i => Math.round(k > 1 ? c[i] + (255 - c[i]) * (k - 1) : c[i] * k); return `rgba(${m(0)},${m(1)},${m(2)},${a})`; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  /* ---------- balls: real spheres with a carved band, one quarter turn in 20 frames ---------- */
  const FR = 20, S = 72; let balls, lit;
  const glyph = [ // a different carving per colour, so colour is never the only clue (u and v run from -1 to 1)
    (u, v) => Math.abs(v - (Math.abs(u) - .5) * 1.1) < .24,
    (u, v) => { const d = Math.hypot(u, v); return d < .3 || (d > .55 && d < .8); },
    (u, v) => { const a = Math.max(Math.abs(u), Math.abs(v)); return (a < .82 && a > .5 && !(u > 0 && Math.abs(v) < .25)) || a < .2; },
    (u, v) => { const d = Math.hypot(u, v), a = Math.atan2(v, u); return d < .36 || (d < .88 && Math.cos(a * 8) > .45); },
    (u, v) => { const d = Math.abs(u) + Math.abs(v); return d < .32 || (d > .6 && d < .9); },
    (u, v) => Math.abs(u) < .16 || Math.abs(v) < .16 || (Math.abs(u) < .52 && Math.abs(v) < .52)
  ];
  const makeBalls = () => {
    balls = RGB.map((col, c) => Array.from({ length: FR }, (_, f) => {
      const cv = canvas(S, S), g = cv.getContext('2d'), im = g.createImageData(S, S), th = f / FR * Math.PI / 2, h = S / 2;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const nx = (x + .5 - h) / (h - 1), ny = (y + .5 - h) / (h - 1), q = nx * nx + ny * ny; if (q > 1.03) continue; const nz = Math.sqrt(Math.max(0, 1 - q));
        let u = (Math.atan2(nx, nz) - th) / (Math.PI / 2); u = (u - Math.floor(u)) * 2 - 1; const v = Math.asin(Math.max(-1, Math.min(1, ny))), av = Math.abs(v); let k = 1;
        if (av > .6 && av < .72) k = .42; else if (av <= .6) k = glyph[c](u * 1.25, v / .56) ? .5 : 1.02; else if (av > 1.12 && av < 1.22) k = .6; else k = .86;
        const i = (y * S + x) * 4; im.data[i] = Math.min(255, col[0] * k); im.data[i + 1] = Math.min(255, col[1] * k); im.data[i + 2] = Math.min(255, col[2] * k); im.data[i + 3] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(q)) * h));
      }
      g.putImageData(im, 0, 0); return cv;
    }));
    lit = canvas(S, S); const g = lit.getContext('2d'), h = S / 2; g.beginPath(); g.arc(h, h, h - 1, 0, TAU); g.clip();
    let q = g.createRadialGradient(h * .72, h * .6, 0, h, h, h); q.addColorStop(0, '#ffffff80'); q.addColorStop(.35, '#ffffff14'); q.addColorStop(.62, '#0000'); q.addColorStop(1, '#000000c8'); g.fillStyle = q; g.fillRect(0, 0, S, S);
    q = g.createRadialGradient(h * .64, h * .46, 0, h * .64, h * .46, h * .3); q.addColorStop(0, '#fffffff0'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, S, S);
    q = g.createRadialGradient(h, h, h * .8, h * .9, h * .85, h * 1.12); q.addColorStop(0, '#fff0'); q.addColorStop(1, '#ffffff60'); g.fillStyle = q; g.fillRect(0, 0, S, S);
  };
  const POW = {
    slow: g => { g.beginPath(); g.moveTo(-5, -7); g.lineTo(5, -7); g.lineTo(-5, 7); g.lineTo(5, 7); g.closePath(); g.stroke(); },
    back: g => { for (const o of [-4, 3]) { g.beginPath(); g.moveTo(o + 3, -6); g.lineTo(o - 3, 0); g.lineTo(o + 3, 6); g.stroke(); } },
    acc: g => { g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(0, -9); g.lineTo(0, 9); g.stroke(); },
    bomb: g => { g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 4 : 9; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke(); g.fill(); }
  };
  const ball = (g, x, y, r, c, ang = 0, roll = 0, pow = null) => {
    if (!balls) makeBalls(); let f = Math.floor(roll / (Math.PI / 2) * FR) % FR; if (f < 0) f += FR;
    g.save(); g.translate(x, y); g.save(); g.rotate(ang); g.drawImage(balls[c][f], -r, -r, r * 2, r * 2); g.restore(); g.drawImage(lit, -r, -r, r * 2, r * 2);
    if (pow) { if (pow === 'back') g.rotate(ang); g.lineJoin = g.lineCap = 'round'; for (const [w, c] of [[6, '#150a04d0'], [2.7, '#fff']]) { g.lineWidth = w; g.strokeStyle = g.fillStyle = c; POW[pow](g); } }
    g.restore();
  };

  /* ---------- stone textures ---------- */
  const noise = seed => { const r = seeded(seed), n = 64, a = Float32Array.from({ length: n * n }, r), s = x => x * x * (3 - 2 * x); const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j), q = (p, o) => a[((o % n + n) % n) * n + (p % n + n) % n]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; return (x, y) => one(x, y) * .5 + one(x * 2.1, y * 2.1) * .3 + one(x * 4.3, y * 4.3) * .2; };
  const THEME = {
    jungle: { a: [112, 116, 92], b: [74, 82, 62], mortar: [30, 36, 24], moss: [66, 112, 36], rim: [168, 160, 122], groove: [54, 44, 30], cell: 88 },
    nazca: { a: [206, 152, 96], b: [172, 112, 66], mortar: [122, 74, 40], moss: [222, 178, 118], rim: [226, 188, 132], groove: [92, 52, 28], cell: 0 },
    sun: { a: [172, 112, 62], b: [132, 78, 44], mortar: [58, 28, 16], moss: [212, 156, 60], rim: [232, 188, 92], groove: [66, 30, 18], cell: 76 },
    sky: { a: [26, 28, 78], b: [10, 8, 36], mortar: [6, 5, 22], moss: [86, 58, 156], rim: [120, 120, 190], groove: [20, 18, 50], cell: 0 }
  };
  const floor = (g, th, seed) => {
    const T = THEME[th], w = 1000, h = 750, cv = canvas(w, h), c = cv.getContext('2d'), im = c.createImageData(w, h), N = noise(seed + 5), M = noise(seed + 77), r = seeded(seed + 9), cs = T.cell * 1.25, cols = cs ? Math.ceil(w / cs) + 3 : 0, rows = cs ? Math.ceil(h / cs) + 3 : 0;
    const P = Array.from({ length: cols * rows }, (_, i) => [((i % cols) - .5 + r() * .72 + (Math.floor(i / cols) % 2) * .4) * cs, (Math.floor(i / cols) - .5 + r() * .5) * cs, r()]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = N(x / 60, y / 60), m = M(x / 110, y / 110), fine = N(x / 5, y / 5) - .5; let col, k = 1;
      if (cs) {
        let d1 = 1e9, d2 = 1e9, p1, p2; const ci = Math.floor(x / cs), cj = Math.floor(y / cs);
        for (let j = Math.max(0, cj - 1); j <= Math.min(rows - 1, cj + 2); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(cols - 1, ci + 2); i++) { const p = P[j * cols + i], d = Math.hypot(p[0] - x, p[1] - y); if (d < d1) { d2 = d1; p2 = p1; d1 = d; p1 = p; } else if (d < d2) { d2 = d; p2 = p; } }
        const e = d2 - d1 + (n - .5) * 7; col = mix(T.b, T.a, p1[2] * .7 + n * .45); if (e < 5) col = mix(T.mortar, col, Math.max(0, e / 5) * .6); else if (e < 14 && p2) { const dx = p2[0] - p1[0], dy = p2[1] - p1[1], l = Math.hypot(dx, dy) || 1; k = 1 - (dx + dy) / l * .24 * (1 - (e - 5) / 9); }
        const ms = Math.max(0, m - .5) * 2.6 + (e < 9 ? .22 : 0); col = mix(col, T.moss, Math.min(.75, ms * n * 1.5));
      } else if (th === 'nazca') { col = mix(T.b, T.a, n * .8 + m * .3); k = 1 + Math.sin((y + n * 90 + m * 60) / 7) * .035; }
      else col = mix(mix(T.b, T.a, n), T.moss, Math.max(0, m - .42) * 1.7);
      k += fine * (th === 'sky' ? .06 : .26); const v = 1 - ((x / w - .5) ** 2 + (y / h - .5) ** 2) * .75, i = (y * w + x) * 4; for (let q = 0; q < 3; q++) im.data[i + q] = col[q] * k * v; im.data[i + 3] = 255;
    }
    c.putImageData(im, 0, 0); g.drawImage(cv, 0, 0, W, H);
  };
  const carve = (g, draw, light = '#fff5', dark = '#0009') => { g.save(); g.translate(1.2, 1.4); g.strokeStyle = g.fillStyle = light; draw(g); g.translate(-1.2, -1.4); g.strokeStyle = g.fillStyle = dark; draw(g); g.restore(); };
  const chakana = (g, x, y, s) => { const p = [[-1, -3], [1, -3], [1, -2], [2, -2], [2, -1], [3, -1], [3, 1], [2, 1], [2, 2], [1, 2], [1, 3], [-1, 3], [-1, 2], [-2, 2], [-2, 1], [-3, 1], [-3, -1], [-2, -1], [-2, -2], [-1, -2]]; g.beginPath(); p.forEach(([a, b]) => g.lineTo(x + a * s, y + b * s)); g.closePath(); };
  // a sun with straight and wavy rays, used for the coins and as a carving
  const sunFace = (g, x, y, r, gold) => {
    g.save(); g.translate(x, y); g.scale(r / 50, r / 50); g.lineJoin = 'round'; const line = gold ? '#6a2408' : '#000a', q = g.createRadialGradient(-8, -10, 2, 0, 0, 50); q.addColorStop(0, '#fff3a0'); q.addColorStop(.5, '#ffbf2e'); q.addColorStop(1, '#e08a12'); g.fillStyle = gold ? q : '#0003'; g.strokeStyle = line; g.lineWidth = gold ? 1.5 : 2;
    for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * TAU); g.beginPath(); if (i % 2) { g.moveTo(-3.4, -22); g.bezierCurveTo(-8, -31, 2, -34, -1.5, -44); g.bezierCurveTo(6, -36, 0, -31, 3.4, -22); } else { g.moveTo(-3.6, -22); g.lineTo(0, -50); g.lineTo(3.6, -22); } g.fill(); g.stroke(); g.restore(); }
    g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill(); g.stroke(); g.lineCap = 'round'; g.lineWidth = 2; const p = new Path2D('M-15 -8q5-5 11-1M15 -8q-5-5-11-1M-2.500 -7l-1 10q3.500 3 7 0l-1-10M-6 11q6-3 12 0M-4.500 14.500q4.500 2.500 9 0'); g.stroke(p); g.fillStyle = line; for (const e of [-9, 9]) { g.beginPath(); g.ellipse(e, -3, 3.6, 2.4, 0, 0, TAU); g.fill(); } g.restore();
  };
  // Inti, the Inca sun god, as a hammered gold disc: a wide face inside a ring of little symbols
  const inti = (g, x, y, r) => {
    g.save(); g.translate(x, y); g.scale(r / 300, r / 300); g.lineJoin = g.lineCap = 'round'; const dark = '#5a2606';
    const draw = (d, fill, w = 6) => { const p = typeof d === 'string' ? new Path2D(d) : d; if (fill) { g.fillStyle = fill; g.fill(p); } g.save(); g.translate(2.5, 3.5); g.strokeStyle = '#fff2a8a0'; g.lineWidth = w; g.stroke(p); g.restore(); g.strokeStyle = dark; g.lineWidth = w; g.stroke(p); };
    const disc = (a, b, k) => { const p = new Path2D(); p.arc(a, b, k, 0, TAU); return p; }, box = (a, b, w, h, k) => { const p = new Path2D(); p.roundRect(a - w / 2, b - h / 2, w, h, k); return p; };
    const lin = (a, b, y0, y1) => { const q = g.createLinearGradient(-60, y0, 60, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    g.fillStyle = '#0007'; g.beginPath(); g.arc(8, 14, 302, 0, TAU); g.fill(); draw(disc(0, 0, 298), lin('#fff0a0', '#9a5a0c', -300, 300), 9); draw(disc(0, 0, 284), lin('#f0b838', '#c07a14', -280, 280), 5);
    const mini = (k, a = 0) => { g.save(); g.scale(k, k); g.rotate(a); draw(disc(0, 0, 25), '#ffd75c', 6); draw('M-15 -5a5 5 0 1 0 10 0a5 5 0 1 0-10 0M5 -5a5 5 0 1 0 10 0a5 5 0 1 0-10 0M0 -14V4M-10 12q5-6 10 0q5-6 10 0', null, 4.5); g.restore(); };
    for (let i = 0; i < 16; i++) { g.save(); g.rotate((i + .5) / 16 * TAU); // the ring
      if (i % 2) { draw('M-24 -168L-36 -280Q0 -288 36 -280L24 -168Q0 -174 -24 -168z', '#ffd65a'); for (let j = 0; j < 4; j++) draw(`M${-26 - j * 1.6} ${-186 - j * 13}Q0 ${-194 - j * 13} ${26 + j * 1.6} ${-186 - j * 13}`, null, 5); draw(disc(0, -258, 10), i % 4 === 1 ? '#1f9a86' : '#c8321e', 5); }
      else if (i % 4 === 0) { g.save(); g.translate(0, -238); mini(1.05); g.restore(); draw('M0 -204l12 14l-12 14l-12-14z', '#1f9a86', 5); }
      else { draw(disc(-15, -256, 12), '#ffe384', 5); draw(disc(15, -256, 12), '#ffe384', 5); draw('M0 -240l13 17l-13 17l-13-17z', '#c8321e', 5); draw(disc(0, -188, 9), '#ffe384', 5); } g.restore(); }
    const q = g.createRadialGradient(-50, -70, 10, 0, 0, 175); q.addColorStop(0, '#fff6b4'); q.addColorStop(.5, '#ffcb40'); q.addColorStop(1, '#c47c14'); draw(disc(0, 0, 164), q, 9);
    for (let i = -4; i < 5; i++) if (i) { const a = i * .2 - Math.PI / 2; draw(disc(Math.cos(a) * 142, Math.sin(a) * 142, 5.5), dark, 2); }
    draw('M0 -158Q-26 -118 -15 -92L-20 -52L-26 8Q0 22 26 8L20 -52L15 -92Q26 -118 0 -158z', '#ffdf74'); draw('M-15 -92Q-76 -128 -126 -76M15 -92Q76 -128 126 -76', null, 8);
    for (const e of [-1, 1]) { g.save(); g.scale(e, 1); draw(box(72, -42, 88, 74, 34), '#ffe58c', 7); draw(box(72, -40, 60, 48, 23), '#3a1404', 6); g.fillStyle = '#ff7a1c'; g.beginPath(); g.arc(68, -38, 14, 0, TAU); g.fill(); g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(64, -43, 5, 0, TAU); g.fill(); draw(box(84, 32, 50, 46, 14), '#ffd75c', 6); g.save(); g.translate(84, 32); g.scale(.72, .72); draw('M-15 -5a5 5 0 1 0 10 0a5 5 0 1 0-10 0M5 -5a5 5 0 1 0 10 0a5 5 0 1 0-10 0M0 -16V4M-10 13q5-6 10 0q5-6 10 0', null, 6); g.restore(); draw(disc(135, 22, 14), '#1f9a86', 6); g.restore(); }
    draw(disc(0, 14, 25), '#ffd75c', 7); draw(disc(-9, 18, 6), dark, 2); draw(disc(9, 18, 6), dark, 2);
    draw('M-128 62Q0 50 128 62Q146 78 128 106Q0 118 -128 106Q-146 78 -128 62z', '#ffdc6c', 8); draw('M-104 73Q0 64 104 73V95Q0 103 -104 95z', '#4a1605', 5); g.fillStyle = '#fff7dc'; for (let i = -6; i < 6; i++) g.fillRect(i * 16.6 + 1.8, 72, 13, 9); for (let i = -6; i < 6; i++) g.fillRect(i * 16.6 + 1.8, 85, 13, 10); for (const e of [-50, 50]) draw(`M${e - 12} 70L${e} 99L${e + 12} 70z`, '#fff7dc', 4);
    for (let i = -4; i < 5; i++) { const a = i * 19, b = Math.sqrt(158 * 158 - a * a); draw(`M${a - 9} 116L${a} ${Math.min(b - 8, 148)}L${a + 9} 116z`, i % 2 ? '#c8321e' : '#ffe384', 4); } g.restore();
  };
  const leaf = (g, x, y, r, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#0005'; g.beginPath(); g.ellipse(r * .55, 4, r * .55, r * .17, 0, 0, TAU); g.fill(); const q = g.createLinearGradient(0, -r * .2, 0, r * .2); q.addColorStop(0, rgb(col, 1.25)); q.addColorStop(.5, rgb(col)); q.addColorStop(1, rgb(col, .55)); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .5, -r * .34, r, 0); g.quadraticCurveTo(r * .5, r * .34, 0, 0); g.fill(); g.strokeStyle = rgb(col, .45); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(r * .94, 0); g.stroke(); g.restore(); };
  const plant = (g, x, y, r, rnd) => { for (let i = 0; i < 11; i++) leaf(g, x, y, r * (1.05 - i * .05), rnd() * .5 + i * 2.4, [38 + rnd() * 40, 104 + rnd() * 46, 26 + rnd() * 20]); };
  const LINES = { // line drawings in the spirit of the Nazca desert figures
    bird: 'M0 0L-70 -26L-74 -18L-24 4L-78 2L-78 10L-22 12L-66 28L-62 35L-8 20L6 34L-4 74L4 76L14 44L22 76L30 74L22 32L32 16L62 34L66 27L36 8L70 6L70 -2L34 -2L60 -22L55 -29L22 -8L20 -22L60 -84L56 -87L10 -24Z',
    monkey: 'M-60 60q-30-40 6-64t62 2q24 20 60-4M8 -4q-4-26 22-28t26 24-26 22M-20 0l-14 44M0 6l-4 44M20 4l20 40M44 -30l14-20M66 -8q34-6 34 26t-34 34-36-24 24-28 24 16-14 18-14-10',
    spiral: 'M0 0q10-10 18 2t-8 24-36-4-8-46 56-18 44 62-60 50-78-44 18-92 104-24'
  };
  const trackPath = (p, a = 0, b = p.p.length - 1) => { const q = new Path2D(); for (let i = a; i <= b; i += 2) q.lineTo(...p.p[i]); q.lineTo(...p.p[b]); return q; };
  const track = (g, q, T, shadow) => {
    g.lineJoin = 'round'; g.lineCap = 'butt'; const st = (w, c, dx = 0, dy = 0, dash = []) => { g.save(); g.translate(dx, dy); g.lineWidth = w; g.strokeStyle = c; g.setLineDash(dash); g.stroke(q); g.restore(); };
    if (shadow) { st(56, '#0003', 3, 5); st(52, '#0004', 2, 3); } st(48, rgb(T.mortar)); st(45, rgb(T.rim, 1.35), -.8, -1); st(44, rgb(T.rim, .78), .8, 1); st(43, rgb(T.rim)); st(43, rgb(T.mortar, 1, .55), 0, 0, [2, 14]); st(36, rgb(T.rim, .5)); st(34.5, rgb(T.mortar, .8)); st(32, rgb(T.groove), .8, 1.2); st(20, rgb(T.groove, 1.12)); st(29, rgb(T.mortar, 1, .75), 0, 0, [1.8, 21]); st(29, rgb(T.rim, 1.1, .22), 1, 1.2, [1.4, 21.4]); st(3, rgb(T.mortar, 1, .3));
  };
  const cover = (g, p, a, b, T) => { const q = trackPath(p, a, b), st = (w, c, dash = []) => { g.lineWidth = w; g.strokeStyle = c; g.setLineDash(dash); g.stroke(q); g.setLineDash([]); }; g.lineCap = 'butt'; g.lineJoin = 'round'; st(54, rgb(T.mortar)); st(50, rgb(T.rim, .62)); st(42, rgb(T.rim, .82)); st(28, rgb(T.rim, .95)); st(12, rgb(T.rim, 1.12)); st(50, rgb(T.mortar, 1, .8), [2, 16]);
    for (const [i, s] of [[a, -1], [b, 1]]) { const [x, y] = p.p[i]; g.save(); g.translate(x, y); g.rotate(p.ang(i * 2)); g.fillStyle = rgb(T.rim, 1.15); g.strokeStyle = rgb(T.mortar); g.lineWidth = 2; g.fillRect(-5, -28, 10, 56); g.strokeRect(-5, -28, 10, 56); g.fillStyle = '#0006'; g.fillRect(s < 0 ? -9 : 5, -17, 4, 34); g.restore(); } };

  const COL = ['#c8281e', '#f0b323', '#1f7a6d', '#f3e3bd', '#3a1a10'];
  const tocapu = (g, x, y, s, k) => { // little woven squares from Inca cloth
    g.fillStyle = COL[k % 3]; g.fillRect(x, y, s, s); g.fillStyle = COL[(k + 1) % 4 === k % 3 ? 4 : (k + 1) % 4]; const u = s / 6;
    if (k % 4 === 0) { chakana(g, x + s / 2, y + s / 2, u * .85); g.fill(); } else if (k % 4 === 1) for (let i = 0; i < 3; i++) g.fillRect(x + i * 2 * u, y + (2 - i) * 2 * u, (3 - i) * 2 * u, 2 * u); else if (k % 4 === 2) { g.fillRect(x + u, y + u, u * 4, u * 4); g.fillStyle = COL[4]; g.fillRect(x + u * 2, y + u * 2, u * 2, u * 2); } else for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) g.fillRect(x + i * 2 * u, y + j * 2 * u, 2 * u, 2 * u);
    g.strokeStyle = '#1c0d06'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, s - 1, s - 1);
  };
  const plate = (g, x, y, w, h, down) => { const q = g.createLinearGradient(0, y, 0, y + h); if (down) { q.addColorStop(0, '#120a05'); q.addColorStop(1, '#3a2414'); } else { q.addColorStop(0, '#ffe79a'); q.addColorStop(.5, '#cf9222'); q.addColorStop(1, '#70400a'); } g.fillStyle = q; g.fillRect(x, y, w, h); g.strokeStyle = down ? '#0008' : '#3a1e05'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); };
  const HUD = 46;
  const frame = g => {
    const q = g.createLinearGradient(0, 0, 0, HUD); q.addColorStop(0, '#8d7c5c'); q.addColorStop(.5, '#6a5a40'); q.addColorStop(1, '#3f3322'); g.fillStyle = '#0006'; g.fillRect(0, HUD, W, 5); g.fillStyle = q; g.fillRect(0, 0, W, HUD);
    plate(g, 0, HUD - 5, W, 5); plate(g, 0, 0, W, 3);
    for (const [a, b] of [[160, 188], [345, 373], [527, 555]]) for (let x = a, k = a; x < b; x += 28) tocapu(g, x, 8, 28, (k++ / 28) | 0);
    for (const [x, w] of [[8, 146], [194, 145], [379, 142], [561, 231]]) { plate(g, x - 2, 7, w + 4, 30); plate(g, x, 9, w, 26, true); }
    for (const x of [0, W - 9]) { g.fillStyle = '#4a3a26'; g.fillRect(x, HUD, 9, H); for (let y = HUD + 2, k = 0; y < H; y += 9) { g.fillStyle = COL[k++ % 4]; g.fillRect(x + 1.5, y, 6, 7); } } g.fillStyle = '#4a3a26'; g.fillRect(0, H - 9, W, 9); for (let x = 2, k = 0; x < W; x += 9) { g.fillStyle = COL[k++ % 4]; g.fillRect(x, H - 7.5, 7, 6); } g.strokeStyle = '#d9a336'; g.lineWidth = 1.5; g.strokeRect(9.5, HUD, W - 19, H - HUD - 9.5);
  };

  const cache = new Map();
  const scene = n => { // { base, over }: the picture under the balls and the one above them
    if (cache.has(n)) return cache.get(n); if (cache.size > 3) cache.delete(cache.keys().next().value);
    const L = Inkya.LEVELS[n], T = THEME[L.th], rnd = seeded(311 + n * 97), base = canvas(W * 2, H * 2), over = canvas(W * 2, H * 2), g = base.getContext('2d'), o = over.getContext('2d'); g.scale(2, 2); o.scale(2, 2);
    const paths = L.tracks.map(t => t.path || (t.path = new Inkya.Path(t))); floor(g, L.th, 40 + n * 13);
    const far = (x, y) => Math.min(...paths.map(p => { let m = 1e9; for (let i = 0; i < p.p.length; i += 8) m = Math.min(m, Math.hypot(p.p[i][0] - x, p.p[i][1] - y)); return m; }));
    if (L.th === 'nazca') { const k = ['bird', 'monkey', 'spiral'][n % 3]; for (const [x, y, s, a, id] of [[400, 330, 1.75, -.3, k], [120, 330, .8, .5, 'spiral'], [690, 330, .8, 2.4, 'spiral']]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; const q = new Path2D(LINES[id]); g.lineWidth = 6 / s; g.strokeStyle = '#7a4a2466'; g.stroke(q); g.lineWidth = 3 / s; g.strokeStyle = '#ffe9c4b0'; g.stroke(q); g.restore(); } }
    if (L.th === 'sky') { for (let i = 0; i < 260; i++) { const r = rnd() ** 4 * 1.8 + .4; g.fillStyle = `hsla(${rnd() * 80 + 190},80%,88%,${.4 + rnd() * .6})`; g.beginPath(); g.arc(rnd() * W, rnd() * H, r, 0, TAU); g.fill(); } g.save(); g.globalAlpha = .3; inti(g, L.at[0], L.at[1], 262); g.restore(); }
    if (!L.hidden) for (const p of paths) track(g, trackPath(p), T, true);
    const spots = [...L.coins]; let tries = 0; // decorations fill the empty places, away from the track, Inky and the coins
    for (let k = 0; k < 12 && tries < 500; tries++) { const x = 24 + rnd() * (W - 48), y = HUD + 20 + rnd() * (H - HUD - 40), f = far(x, y) - 28; if (f < 20 || Math.hypot(x - L.at[0], y - L.at[1]) < 104 || spots.some(s => Math.hypot(s[0] - x, s[1] - y) < 62)) continue; spots.push([x, y]); k++; const r = Math.min(34, f);
      if (L.th === 'jungle') k % 3 ? plant(g, x, y, r * 1.1, rnd) : carve(g, c => { chakana(c, x, y, r / 4.2); c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(x, y, r / 5, 0, TAU); c.fill(); }); else if (L.th === 'sun') k % 2 ? sunFace(g, x, y, r * .9, false) : carve(g, c => { chakana(c, x, y, r / 3.8); c.lineWidth = 2.4; c.stroke(); chakana(c, x, y, r / 8); c.fill(); }); else if (L.th === 'nazca' && k % 2) { for (let i = 0; i < 4; i++) { const a = rnd() * TAU, q = r * .45 * rnd(), s = 5 + rnd() * 8; g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x + Math.cos(a) * q + 2, y + Math.sin(a) * q + 3, s, s * .7, 0, 0, TAU); g.fill(); g.fillStyle = rgb(T.b, .8 + rnd() * .5); g.beginPath(); g.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q, s, s * .7, 0, 0, TAU); g.fill(); } } }
    const [X, Y] = L.at; g.fillStyle = '#0006'; g.beginPath(); g.arc(X + 3, Y + 5, 69, 0, TAU); g.fill(); // Inky's round altar
    for (const [r, a, b] of [[67, 1.25, .5], [62, .62, 1.1], [58, 1.12, .7], [44, .55, 1], [41, .95, .72]]) { const q = g.createLinearGradient(X - r, Y - r, X + r, Y + r); q.addColorStop(0, rgb(T.rim, a)); q.addColorStop(1, rgb(T.rim, b)); g.fillStyle = q; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); }
    for (let i = 0; i < 16; i++) { g.save(); g.translate(X, Y); g.rotate(i / 16 * TAU); carve(g, c => { if (i % 2) { c.beginPath(); c.arc(0, -51, 3.4, 0, TAU); c.fill(); } else for (let j = 0; j < 3; j++) c.fillRect(-6 + j * 2, -46 - j * 3.4, 12 - j * 4, 2.6); }); g.restore(); }
    g.strokeStyle = '#e8b440'; g.lineWidth = 2.5; g.beginPath(); g.arc(X, Y, 62, 0, TAU); g.stroke(); g.fillStyle = '#0005'; g.beginPath(); g.arc(X, Y, 38, 0, TAU); g.fill();
    for (const p of paths) for (const [a, b] of p.tun) { const i = Math.max(1, a / 2 | 0), j = Math.min(p.p.length - 2, b / 2 | 0); cover(o, p, i, j, T); const near = []; for (let k = j + 30; k < p.p.length; k++) for (let m = i; m <= j; m += 6) if (Math.hypot(p.p[k][0] - p.p[m][0], p.p[k][1] - p.p[m][1]) < 40) { near.push(k); break; } if (near.length) track(o, trackPath(p, near[0], near[near.length - 1]), T, false); }
    frame(o); const r = { base, over, paths }; cache.set(n, r); return r;
  };

  /* ---------- characters ---------- */
  const skull = (g, x, y, open, t) => { // a gold burial mask: feather crown, turquoise inlay, ear discs and a jaw that drops
    g.save(); g.translate(x, y); g.lineJoin = 'round'; const line = '#331603', j = open * 14, glow = .75 + .25 * Math.sin(t * (4 + open * 10));
    const gold = (a, b, y0 = -30, y1 = 34) => { const q = g.createLinearGradient(-3, y0, 3, y1); q.addColorStop(0, '#fff6b8'); q.addColorStop(.38, a); q.addColorStop(1, b); return q; }, sh = (d, f, w = 1.5) => { const p = new Path2D(d); g.fillStyle = f; g.fill(p); g.strokeStyle = line; g.lineWidth = w; g.stroke(p); }, dot = (a, b, r, f, w = 1.4) => { g.beginPath(); g.arc(a, b, r, 0, TAU); g.fillStyle = f; g.fill(); g.strokeStyle = line; g.lineWidth = w; g.stroke(); };
    g.fillStyle = '#0007'; g.beginPath(); g.ellipse(3, 8, 37, 36, 0, 0, TAU); g.fill();
    for (let i = -5; i <= 5; i++) { g.save(); g.translate(0, -8); g.rotate(i * .29); const long = i % 2 ? 0 : 5; sh(`M-6.500 -20L-7.800 ${-42 - long}L0 ${-49 - long}L7.800 ${-42 - long}L6.500 -20z`, i % 2 ? gold('#e9ab2b', '#8a4c08', -50, -18) : i % 4 ? '#1c8f7d' : '#bf2a1c', 1.3); sh(`M0 ${-46 - long}L-3.500 ${-40 - long}L0 ${-34 - long}L3.500 ${-40 - long}z`, i % 2 ? '#bf2a1c' : '#ffd65a', 1); g.restore(); }
    for (const e of [-1, 1]) { dot(e * 34, 3, 10.5, gold('#efb230', '#8a4c08', -8, 14)); dot(e * 34, 3, 6.6, '#1c8f7d'); dot(e * 34, 3, 2.8, '#ffe27a', 1); sh(`M${e * 34 - 3} 13h6l-1 9h-4z`, '#bf2a1c', 1.1); }
    g.fillStyle = '#170402'; g.beginPath(); g.roundRect(-19, 10, 38, 18 + j, 7); g.fill(); if (open > .02) { const q = g.createRadialGradient(0, 22 + j / 2, 1, 0, 22 + j / 2, 20); q.addColorStop(0, `rgba(255,170,40,${open * glow})`); q.addColorStop(1, 'rgba(200,30,0,0)'); g.fillStyle = q; g.fillRect(-19, 12, 38, 14 + j); }
    g.save(); g.translate(0, j); sh('M-23 15L-20 30L-13 30L-13 36L-6 36L-6 41L6 41L6 36L13 36L13 30L20 30L23 15L16 20H-16z', gold('#e0a028', '#7a4006', 14, 42)); sh('M-3.500 28h7v9h-7z', '#1c8f7d', 1); g.fillStyle = '#fff3cf'; g.strokeStyle = line; g.lineWidth = 1; for (let i = -2; i < 2; i++) { g.fillRect(i * 6.4 + .4, 16.5, 5.6, 6); g.strokeRect(i * 6.4 + .4, 16.5, 5.6, 6); } for (const e of [-1, 1]) sh(`M${e * 13} 22.500l${e * 2.8}-11l${e * 2.8} 11z`, '#fff3cf', 1); g.restore();
    sh('M-31 -14Q-31 -31 -17 -34H17Q31 -31 31 -14L32 -2L25 7L21 9V17H-21V9L-25 7L-32 -2z', gold('#f5b930', '#8f5009', -36, 18), 1.8);
    sh('M-30 -24Q-28 -32 -17 -34H17Q28 -32 30 -24Q0 -19 -30 -24z', '#bf2a1c', 1.3); for (let i = -3; i <= 3; i++) if (i) sh(`M${i * 7.6 - 2.6} -25.500v-3h2.600v-2.500h2.600v5.500z`, '#ffd65a', .8); sh('M0 -35L7 -27L0 -19L-7 -27z', '#19a38c', 1.5); g.fillStyle = '#c9fff2'; g.fillRect(-2.5, -30.5, 2.5, 3);
    for (const e of [-1, 1]) { sh(`M${e * 4} -10L${e * 9} -17L${e * 25} -18L${e * 28} -8L${e * 21} 1L${e * 8} 0z`, '#ffe08a', 1.2); sh(`M${e * 7} -9L${e * 11} -13.500L${e * 22} -14.500L${e * 24.500} -8L${e * 19} -2.500L${e * 9.500} -3z`, '#170402', 1); const ex = e * 15.5, q = g.createRadialGradient(ex, -8, 0, ex, -8, 9); q.addColorStop(0, `rgba(255,${230 - open * 90},120,${(.55 + open * .45) * glow})`); q.addColorStop(.45, `rgba(255,${120 - open * 80},20,${(.5 + open * .5) * glow})`); q.addColorStop(1, 'rgba(255,40,0,0)'); g.fillStyle = q; g.fillRect(ex - 9, -17, 18, 17); sh(`M${e * 18} 3.500l${e * 6}-1l${e * -1.500} 8l${e * -4} 1z`, '#1c8f7d', 1); }
    sh('M0 -10L-3 -2H-6V6H-2.500V3.500H2.500V6H6V-2H3z', '#2a0d03', 1); g.fillStyle = '#fff3cf'; g.strokeStyle = line; g.lineWidth = 1; for (let i = -2; i < 2; i++) { g.fillRect(i * 6.4 + .4, 11.5, 5.6, 6.5); g.strokeRect(i * 6.4 + .4, 11.5, 5.6, 6.5); } for (const e of [-1, 1]) sh(`M${e * 13.200} 11.500h${e * 6}l${e * -3} 12z`, '#fff3cf', 1);
    g.restore();
  };
  // Inky points along +x: mouth in front, droplet tip and feathers behind
  const inky = (g, x, y, ang, col, o = {}) => {
    const { cur = null, next = null, recoil = 0, blink = 0, t = 0, size = 1 } = o; g.save(); g.translate(x, y); g.scale(size, size); g.save(); g.translate(4, 6); g.rotate(ang); g.fillStyle = '#0006'; g.beginPath(); g.ellipse(-4, 0, 40, 31, 0, 0, TAU); g.fill(); g.restore();
    g.rotate(ang); g.translate(-recoil * 9, 0); g.lineJoin = 'round';
    [[-.62, '#c8281e'], [.62, '#c8281e'], [-.36, '#f0b323'], [.36, '#f0b323'], [0, '#1f9a86']].forEach(([a, c], i) => { g.save(); g.translate(-20, 0); g.rotate(a * 1.25 + Math.sin(t * 2 + i) * .03); g.fillStyle = c; g.strokeStyle = '#1c0d06'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(-26, -9, -38, 0); g.quadraticCurveTo(-26, 9, 0, 4); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, 0); g.lineTo(-34, 0); g.strokeStyle = '#0006'; g.stroke(); g.restore(); });
    const body = () => { g.beginPath(); g.moveTo(-43, 0); g.bezierCurveTo(-30, -9, -24, -31, 2, -31); g.bezierCurveTo(23, -31, 32, -16, 32, 0); g.bezierCurveTo(32, 16, 23, 31, 2, 31); g.bezierCurveTo(-24, 31, -30, 9, -43, 0); };
    const lx = Math.cos(-ang - 2.2) * 15, ly = Math.sin(-ang - 2.2) * 15, q = g.createRadialGradient(lx, ly, 1, 0, 0, 42); q.addColorStop(0, rgb(col, 1.62)); q.addColorStop(.35, rgb(col, 1.05)); q.addColorStop(1, rgb(col, .36)); body(); g.fillStyle = q; g.fill(); g.strokeStyle = rgb(col, .18); g.lineWidth = 2; g.stroke();
    g.save(); body(); g.clip(); g.lineWidth = 8.5; g.strokeStyle = '#4a2804'; g.beginPath(); g.arc(24, 0, 34, Math.PI * .6, Math.PI * 1.4); g.stroke(); g.lineWidth = 6; const go = g.createLinearGradient(0, -30, 0, 30); go.addColorStop(0, '#fff0a0'); go.addColorStop(.5, '#d99a22'); go.addColorStop(1, '#8a5008'); g.strokeStyle = go; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#b3241b'; g.setLineDash([4, 6]); g.stroke(); g.setLineDash([]); g.restore();
    g.fillStyle = go; g.strokeStyle = '#4a2804'; g.lineWidth = 1.4; g.beginPath(); g.arc(-15, 0, 12.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1c0d06'; g.beginPath(); g.arc(-15, 0, 9.5, 0, TAU); g.fill(); if (next != null) ball(g, -15, 0, 8.8, next, -ang);
    g.save(); g.rotate(-ang); g.translate(Math.cos(ang) * 4, Math.sin(ang) * 4); g.fillStyle = '#ffffff70'; g.beginPath(); g.ellipse(-13, -17, 7, 3.6, -.6, 0, TAU); g.fill(); g.restore();
    for (const s of [-1, 1]) { g.save(); g.translate(8, s * 10.4); g.scale(1 - .9 * blink, 1); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 9, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(1.6, -s * 1.8, 3.5, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = rgb(col, .13); g.beginPath(); g.ellipse(27, 0, 8, cur != null ? 14 : 8, 0, 0, TAU); g.fill(); if (cur != null) ball(g, 32 + recoil * 9, 0, R, cur, 0, 0); g.restore();
  };

  // hand-cut letters: outline, holes and the groove carved down the middle (100 units tall)
  const FONT = {
    I: [32, 'M3 0L32 3L29 100L0 97z', 'M17 14L15 86'],
    N: [84, 'M1 3L31 0L56 50L54 2L84 0L81 98L55 100L28 51L30 97L0 100z', 'M15 86L16 15L22 15L62 85L68 85L69 14'],
    K: [88, 'M2 0L31 2L30 34L52 1L86 0L55 45L88 98L55 100L30 63L31 99L0 97z', 'M16 14L15 86M69 13L41 47L70 87'],
    Y: [92, 'M0 2L33 0L47 31L61 1L92 0L62 57L61 100L31 98L32 58z', 'M18 13L47 52L46 86M75 13L47 52'],
    A: [94, 'M31 1L64 0L94 98L63 100L58 82L35 81L30 100L0 98zM47 31L38 60L56 60z', 'M15 86L43 13L52 13L78 86M31 71L63 71']
  };
  const logo = (g, x, y, h, fancy) => {
    const k = h / 100, L = [...'INKYA'].map(c => FONT[c]), w = L.reduce((a, l) => a + l[0] + 13, -13), p = new Path2D(), inl = new Path2D(); let cx = -w / 2; for (const [lw, d, i] of L) { const m = new DOMMatrix([1, 0, 0, 1, cx, 0]); p.addPath(new Path2D(d), m); inl.addPath(new Path2D(i), m); cx += lw + 13; }
    g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round'; g.lineCap = 'butt';
    if (fancy) { // turquoise stones and gold blades under the word
      g.translate(0, 8);
      const q = g.createLinearGradient(0, 96, 0, 140); q.addColorStop(0, '#fff3a0'); q.addColorStop(.5, '#e39a1e'); q.addColorStop(1, '#7c4408'); for (const e of [-1, 1]) { g.save(); g.scale(e, 1); g.fillStyle = q; g.strokeStyle = '#3a1003'; g.lineWidth = 4; const b = new Path2D('M60 112L250 112L60 146z'); g.stroke(b); g.fill(b); g.restore(); }
      const u = g.createLinearGradient(0, 108, 0, 152); u.addColorStop(0, '#7ff0cf'); u.addColorStop(.35, '#22b392'); u.addColorStop(1, '#0b5f55'); for (const e of [-1, 1]) for (const [d, c] of [['M4 110L52 110L46 152L20 158L4 146z', 'M14 122L38 122L35 142L22 145L22 133'], ['M58 110L100 112L94 146L52 152z', 'M68 122L86 123L83 137L65 140z'], ['M106 112L136 112L148 124L128 142L100 145z', 'M113 122L130 122L134 126L122 133L111 135z']]) { g.save(); g.scale(e, 1); const a = new Path2D(d); g.strokeStyle = '#062f2c'; g.lineWidth = 6; g.stroke(a); g.fillStyle = u; g.fill(a); g.strokeStyle = '#063f3a'; g.lineWidth = 3.5; g.stroke(new Path2D(c)); g.restore(); }
    }
    if (fancy) g.translate(0, -8);
    g.save(); g.translate(0, 13); g.lineWidth = 34; g.strokeStyle = '#0007'; g.stroke(p); g.restore(); for (let i = 11; i > 0; i--) { g.save(); g.translate(0, i); g.lineWidth = 27; g.strokeStyle = i > 9 ? '#3a0610' : '#8e1226'; g.stroke(p); g.restore(); }
    g.lineWidth = 27; g.strokeStyle = '#e2503a'; g.stroke(p); g.lineWidth = 22; g.strokeStyle = '#c22a24'; g.stroke(p); g.lineWidth = 6; g.strokeStyle = '#7d1212'; g.stroke(p);
    const q = g.createLinearGradient(0, 0, 0, 100); q.addColorStop(0, '#ffd21a'); q.addColorStop(.3, '#ffe94a'); q.addColorStop(.52, '#fffbe0'); q.addColorStop(.62, '#ffee3c'); q.addColorStop(1, '#f7b500'); g.fillStyle = q; g.fill(p, 'evenodd');
    if (h > 40) { g.lineJoin = 'miter'; g.save(); g.translate(1.4, 1.6); g.lineWidth = 5; g.strokeStyle = '#fffce0'; g.stroke(inl); g.restore(); g.lineWidth = 4.6; g.strokeStyle = '#a3201a'; g.stroke(inl); } g.restore();
  };
  let titleCv; const title = () => {
    if (titleCv) return titleCv; const cv = titleCv = canvas(W * 2, H * 2), g = cv.getContext('2d'), rnd = seeded(99); g.scale(2, 2);
    let q = g.createLinearGradient(0, 0, 0, 430); q.addColorStop(0, '#24305f'); q.addColorStop(.4, '#a8485a'); q.addColorStop(.75, '#f59a3c'); q.addColorStop(1, '#ffe08a'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.save(); g.translate(400, 282); for (let i = 0; i < 28; i++) { g.rotate(TAU / 28); g.fillStyle = i % 2 ? '#ffe99a20' : '#ffe99a0c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-52, -640); g.lineTo(52, -640); g.fill(); } g.restore();
    const hill = (y, a, c1, c2, s) => { const n = noise(s); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 5) g.lineTo(x, y - n(x / 90, 3) * a - Math.max(0, 1 - Math.abs(x - 135) / 130) ** 1.6 * a * .9 - Math.max(0, 1 - Math.abs(x - 670) / 110) ** 1.6 * a * .8); g.lineTo(W, H); const k = g.createLinearGradient(0, y - a * 1.6, 0, y + 90); k.addColorStop(0, c1); k.addColorStop(1, c2); g.fillStyle = k; g.fill(); }; hill(400, 140, '#7a4560', '#c4683f', 5); hill(450, 100, '#3f3a4a', '#6d5a38', 17);
    for (let i = 0; i < 6; i++) { const w = 660 - i * 82, y = 540 - i * 34, x = 400 - w / 2, k = g.createLinearGradient(0, y, 0, y + 36); k.addColorStop(0, '#cda566'); k.addColorStop(.2, '#94703f'); k.addColorStop(1, '#4c351d'); g.fillStyle = k; g.fillRect(x, y, w, 36); g.fillStyle = '#ffe3a066'; g.fillRect(x, y, w, 2.5); g.save(); g.beginPath(); g.rect(x, y, w, 36); g.clip(); g.strokeStyle = '#2a190c77'; g.lineWidth = 1.3; for (let r = 0; r < 2; r++) for (let bx = x + r * 16; bx < x + w - 6; bx += 34) g.strokeRect(bx, y + 3 + r * 16, 34, 16); g.restore(); if (i % 2) for (let bx = x + 12, m = i; bx < x + w - 24; bx += 40) tocapu(g, bx, y + 9, 18, m++); }
    q = g.createLinearGradient(330, 0, 470, 0); q.addColorStop(0, '#5a3f22'); q.addColorStop(.5, '#b98f55'); q.addColorStop(1, '#5a3f22'); g.fillStyle = q; g.beginPath(); g.moveTo(362, 370); g.lineTo(438, 370); g.lineTo(470, H); g.lineTo(330, H); g.fill(); g.strokeStyle = '#2a190c88'; for (let y = 376; y < H; y += 9) { const k = (y - 370) / 230 * 32; g.beginPath(); g.moveTo(362 - k, y); g.lineTo(438 + k, y); g.stroke(); }
    inti(g, 400, 282, 126);
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, d = rnd() * 190; plant(g, s > 0 ? W - d * .9 : d * .9, H - rnd() * 60 + d * .25, 46 + rnd() * 44, rnd); } return cv;
  };
  return { ball, scene, skull, inky, logo, title, RGB, rgb, mix, HUD, plate, sunFace };
})();
