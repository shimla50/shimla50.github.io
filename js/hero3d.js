// Decorative 3D dot cloud for the home hero. About 2,200 dots turn slowly and morph
// between three shapes built only from simple math (no scans, no images):
// an MRI-style brain with a sweeping scan plane, a chest X-ray rib cage and a
// breast ultrasound fan with a lesion. Plain canvas 2D, no library.
// Reduced motion: a still brain, and the chips switch shapes instantly.
// Drawing stops when the tab is hidden or the canvas is off-screen.
(() => {
  const canvas = document.querySelector('.morph');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const chips = [...document.querySelectorAll('.morph-chip')];
  const controls = document.querySelector('.morph-controls');
  if (controls) controls.hidden = false;

  const hex = (getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#2B4C7E').slice(1);
  const base = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  const RGB = base.join(',');
  const TINT = base.map(c => Math.round(c + (255 - c) * 0.38)).join(',');

  const N = 2200, TAU = Math.PI * 2;
  let seed = 20261225;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const jit = s => (rnd() - 0.5) * s;
  // Smooth pseudo-noise from a few sine waves: enough for soft folds and speckle.
  const noise = (x, y, z) =>
    Math.sin(x * 2.7 + Math.sin(z * 1.9)) * Math.sin(y * 3.1 + 1.3) * Math.sin(z * 2.3 + Math.sin(x * 1.7)) * 0.6 +
    Math.sin(x * 5.3 + y * 1.1) * Math.sin(z * 4.9 - y * 2.3 + 0.7) * 0.4;
  const sphere = () => {
    const y = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - y * y);
    return [r * Math.cos(a), y, r * Math.sin(a)];
  };

  // Shape 0: brain. Two folded hemispheres, a cerebellum at the back and a brainstem.
  const brain = () => {
    const p = [];
    for (let i = 0; i < N; i++) {
      if (i < 90) {
        const t = rnd(), a = rnd() * TAU, r = 0.08 * (1 - t * 0.3);
        p.push([Math.cos(a) * r, -0.2 - t * 0.6, -0.2 - t * 0.12 + Math.sin(a) * r]);
      } else if (i < 300) {
        const [x, y, z] = sphere(), f = 1 + 0.05 * Math.sin(y * 26);
        p.push([x * 0.4 * f, -0.28 + y * 0.17 * f, -0.58 + z * 0.24 * f]);
      } else {
        const [x, y, z] = sphere(), side = rnd() < 0.5 ? -1 : 1;
        const s = rnd() < 0.8 ? 1 + 0.07 * noise(x * 2.4 + side * 3, y * 2.4, z * 2.4) : Math.cbrt(rnd()) * 0.85;
        const yy = y < 0 ? y * 0.75 : y;
        p.push([side * 0.34 + x * 0.31 * s, 0.14 + yy * 0.5 * s, z * 0.8 * s]);
      }
    }
    return p;
  };

  // Shape 1: chest X-ray. Spine of stacked blocks, 10 pairs of ribs, two clavicles.
  const chest = () => {
    const p = [];
    for (let i = 0; i < 300; i++) {
      const k = Math.floor(rnd() * 17);
      p.push([jit(0.1), 0.82 - k * 0.1 + jit(0.06), -0.34 + jit(0.08)]);
    }
    for (let j = 0; j < 10; j++) {
      const s = Math.sin((Math.PI * (j + 1)) / 11), w = 0.36 + 0.32 * s, end = 1.9 + 0.7 * s, y0 = 0.66 - j * 0.13;
      for (let side = -1; side <= 1; side += 2) {
        for (let k = 0; k < 87; k++) {
          const th = 0.25 + rnd() * (end - 0.25);
          p.push([side * w * Math.sin(th) + jit(0.025), y0 - 0.16 * (th / end) + jit(0.025), -0.36 * Math.cos(th) + jit(0.025)]);
        }
      }
    }
    while (p.length < N) {
      const t = rnd(), side = p.length % 2 ? 1 : -1;
      p.push([side * (0.06 + 0.58 * t) + jit(0.02), 0.8 + 0.06 * t + 0.03 * Math.sin(t * TAU) + jit(0.02), 0.36 - 0.3 * t + jit(0.02)]);
    }
    return p;
  };

  // Shape 2: breast ultrasound. A fan-shaped slab with speckle and a darker oval lesion with a clear rim.
  const fan = () => {
    const p = [], A = 0.62, r0 = 0.12, r1 = 1.72, top = 0.86, lx = 0.05, ly = -0.2, ax = 0.3, ay = 0.19;
    for (let i = 0; i < 260; i++) {
      const a = rnd() * TAU, j = 1 + jit(0.06);
      p.push([lx + Math.cos(a) * ax * j, ly + Math.sin(a) * ay * j, jit(0.1)]);
    }
    while (p.length < N) {
      const r = Math.sqrt(r0 * r0 + rnd() * (r1 * r1 - r0 * r0)), a = (rnd() * 2 - 1) * A;
      const x = r * Math.sin(a), y = top - r * Math.cos(a);
      const e = ((x - lx) / ax) ** 2 + ((y - ly) / ay) ** 2;
      const keep = e < 0.85 ? 0.08 : 0.3 + 0.7 * (0.5 + 0.5 * noise(x * 7, y * 7, 1.3));
      if (rnd() < keep) p.push([x, y, jit(0.12)]);
    }
    return p;
  };

  // Sort every shape top to bottom, so dot i flows to a nearby place in the next shape.
  const pack = p => {
    p.sort((a, b) => b[1] - a[1]);
    const f = new Float32Array(N * 3);
    p.forEach((q, i) => f.set(q, i * 3));
    return f;
  };
  const shapes = [brain(), chest(), fan()].map(pack);
  const delay = Float32Array.from({ length: N }, () => rnd() * 0.35);

  const HOLD = [9, 4.5, 4.5], MORPH = 1.4;
  const cur = new Float32Array(shapes[0]), from = new Float32Array(shapes[0]);
  let target = 0, t0 = -99, t = 0, nextAuto = HOLD[0], spin = 0.55, anchor = 0.3;
  let amt = [1, 0, 0], fromAmt = amt;
  const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

  const goTo = (k, instant) => {
    from.set(cur);
    fromAmt = amt.slice();
    target = k;
    t0 = instant ? -99 : t;
    // The flat shapes (chest, fan) face the viewer at a slight angle instead of turning edge-on.
    if (k) anchor = Math.round((spin - 0.3) / Math.PI) * Math.PI + 0.3;
    chips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === k)));
  };

  const step = () => {
    const B = shapes[target], el = t - t0;
    for (let i = 0; i < N; i++) {
      let q = (el - delay[i]) / MORPH;
      q = q <= 0 ? 0 : q >= 1 ? 1 : ease(q);
      for (let j = i * 3, e = j + 3; j < e; j++) cur[j] = from[j] + (B[j] - from[j]) * q;
    }
    const k = ease(Math.min(1, el / (MORPH + 0.35)));
    amt = fromAmt.map((v, i) => v + ((i === target ? 1 : 0) - v) * k);
  };

  let w = 0, h = 0, dpr = 1;
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = Math.max(1, Math.round(box.width * dpr));
    h = canvas.height = Math.max(1, Math.round(box.height * dpr));
  };

  let tiltX = 0, tiltY = 0, aimX = 0, aimY = 0;
  let cs, sn, ct, st, cr, sr, R, cx, cy;
  const out = [0, 0, 0, 0];
  // Turn around the vertical axis, tip toward the viewer, a little roll, then perspective.
  const project = (x, y, z) => {
    const x1 = x * cs - z * sn, z1 = x * sn + z * cs;
    const y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
    const x2 = x1 * cr - y1 * sr, y2 = x1 * sr + y1 * cr;
    const p = 3.2 / (3.2 + z2);
    out[0] = cx + x2 * R * p;
    out[1] = cy - y2 * R * p;
    out[2] = z2;
    out[3] = p;
    return out;
  };

  const LV = 10;
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const yaw = spin + (1 - amt[0]) * (anchor - spin + (reduce ? 0 : 0.3 * Math.sin(t * 0.6)));
    cs = Math.cos(yaw); sn = Math.sin(yaw);
    const pitch = 0.32 + tiltY;
    ct = Math.cos(pitch); st = Math.sin(pitch);
    cr = Math.cos(tiltX); sr = Math.sin(tiltX);
    R = w * 0.37; cx = w / 2; cy = h / 2;
    const unit = w / 460;
    const scanY = reduce ? 0.12 : -0.05 + 0.67 * Math.cos((t * TAU) / 10);
    const mri = amt[0], bone = 1 + amt[1] * 0.3;

    // Very faint outline of the scan plane, only while the brain is showing.
    if (mri > 0.02) {
      ctx.beginPath();
      [[-0.8, -1.05], [0.8, -1.05], [0.8, 1.05], [-0.8, 1.05]].forEach(([x, z], i) => {
        const q = project(x, scanY, z);
        i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
      });
      ctx.closePath();
      ctx.strokeStyle = `rgba(${TINT},${(0.28 * mri).toFixed(3)})`;
      ctx.lineWidth = unit;
      ctx.stroke();
    }

    // Group dots by opacity so the whole cloud is a handful of fills.
    const paths = Array.from({ length: LV }, () => new Path2D());
    const glow = new Path2D(), halo = new Path2D();
    for (let i = 0; i < N; i++) {
      const y = cur[i * 3 + 1];
      const q = project(cur[i * 3], y, cur[i * 3 + 2]);
      const depth = Math.min(1, Math.max(0, (1 - q[2]) / 2));
      const band = mri * Math.max(0, 1 - Math.abs(y - scanY) / 0.05);
      const r = (0.55 + depth * 0.95) * q[3] * unit * (1 + band * 0.7);
      if (band > 0.25) {
        glow.moveTo(q[0] + r, q[1]);
        glow.arc(q[0], q[1], r, 0, TAU);
        halo.moveTo(q[0] + r * 2.6, q[1]);
        halo.arc(q[0], q[1], r * 2.6, 0, TAU);
        continue;
      }
      const a = Math.min(0.99, (0.12 + depth * 0.62) * bone);
      const path = paths[Math.floor(a * LV)];
      path.moveTo(q[0] + r, q[1]);
      path.arc(q[0], q[1], r, 0, TAU);
    }
    paths.forEach((path, b) => {
      ctx.fillStyle = `rgba(${RGB},${((b + 0.5) / LV).toFixed(2)})`;
      ctx.fill(path);
    });
    ctx.fillStyle = `rgba(${TINT},0.16)`;
    ctx.fill(halo);
    ctx.fillStyle = `rgba(${TINT},0.95)`;
    ctx.fill(glow);
  };

  chips.forEach((chip, i) => chip.addEventListener('click', () => {
    goTo(i, reduce);
    nextAuto = t + Math.max(10, HOLD[i]);
    if (reduce) { step(); draw(); }
  }));

  resize();
  draw();
  addEventListener('resize', () => { resize(); draw(); });
  if (reduce) return;

  if (finePointer) {
    addEventListener('pointermove', e => {
      aimX = (e.clientX / innerWidth - 0.5) * 0.22;
      aimY = (e.clientY / innerHeight - 0.5) * 0.18;
    }, { passive: true });
  }

  let onScreen = true, raf = 0, last = 0;
  const frame = now => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    t += dt;
    spin += ((dt * TAU) / 40) * (0.1 + 0.9 * amt[0]);
    tiltX += (aimX - tiltX) * 0.04;
    tiltY += (aimY - tiltY) * 0.04;
    if (t >= nextAuto) {
      const k = (target + 1) % 3;
      goTo(k);
      nextAuto = t + HOLD[k];
    }
    step();
    draw();
    raf = requestAnimationFrame(frame);
  };
  const update = () => {
    const run = onScreen && !document.hidden;
    if (run && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { onScreen = entries[0].isIntersecting; update(); }).observe(canvas);
  }
  update();
})();
