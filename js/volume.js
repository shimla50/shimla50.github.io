// Decorative 3D "scan volume" for the home hero: a stack of elliptical dot slices
// that turns slowly while one brighter slice moves up and down like a scanner.
// Plain canvas 2D, no library. Still frame for reduced motion. Pauses when hidden.
(() => {
  const canvas = document.querySelector('.volume');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const accent = (getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#2B4C7E');
  const hex = accent.replace('#', '');
  const rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',');

  // Build the point cloud once: SLICES rings, fewer dots near the top and bottom.
  const SLICES = 14;
  const pts = [];
  for (let i = 0; i < SLICES; i++) {
    const y = -0.86 + (1.72 * i) / (SLICES - 1);
    const r = Math.sqrt(1 - y * y);
    const n = Math.round(46 * r) + 10;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + i * 0.37;
      pts.push({ x: Math.cos(a) * r, y: y * 0.92, z: Math.sin(a) * r * 0.82, s: i });
    }
  }

  let w = 0, h = 0, dpr = 1;
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, Math.round(box.width * dpr));
    h = Math.max(1, Math.round(box.height * dpr));
    canvas.width = w;
    canvas.height = h;
  };

  let spin = 0.6, tiltX = 0, tiltY = 0, aimX = 0, aimY = 0, scan = 0.3;

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * 0.44;
    const cx = w / 2, cy = h / 2;
    const cs = Math.cos(spin), sn = Math.sin(spin);
    const pitch = 0.42 + tiltY, ct = Math.cos(pitch), st = Math.sin(pitch);
    const cr = Math.cos(tiltX), sr = Math.sin(tiltX);
    const glow = scan * (SLICES - 1);
    for (const p of pts) {
      // Turn around the vertical axis, then tip toward the viewer, then a little roll.
      let x = p.x * cs - p.z * sn;
      let z = p.x * sn + p.z * cs;
      let y = p.y * ct - z * st;
      z = p.y * st + z * ct;
      const x2 = x * cr - y * sr;
      y = x * sr + y * cr;
      x = x2;
      const persp = 3 / (3 + z);
      const depth = (1 - z) / 2; // 1 = front, 0 = back
      const boost = Math.max(0, 1 - Math.abs(p.s - glow));
      const alpha = 0.12 + depth * 0.5 + boost * 0.35;
      const size = (1.15 + depth * 0.9 + boost * 0.8) * persp * dpr;
      ctx.fillStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx + x * R * persp, cy + y * R * persp, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  resize();
  draw();
  window.addEventListener('resize', () => { resize(); draw(); });
  if (reduce) return;

  if (finePointer) {
    window.addEventListener('pointermove', e => {
      aimX = (e.clientX / window.innerWidth - 0.5) * 0.25;
      aimY = (e.clientY / window.innerHeight - 0.5) * 0.2;
    }, { passive: true });
  }

  let onScreen = true, raf = 0, last = 0, t = 0;
  const frame = now => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    t += dt;
    spin += dt * 0.16;
    scan = (Math.sin(t * 0.45) + 1) / 2;
    tiltX += (aimX - tiltX) * 0.04;
    tiltY += (aimY - tiltY) * 0.04;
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
