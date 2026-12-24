// Small helpers shared by every page: mobile menu, header border on scroll, footer year,
// scroll reveal, count-up numbers and the reading-progress bar. Motion is off for reduced motion.
{
  const nav = document.querySelector('.nav');
  const btn = document.querySelector('.menu-btn');
  if (nav && btn) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
    });
  }

  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canObserve = 'IntersectionObserver' in window;

  // Soft fade-up for sections and cards as they scroll into view.
  if (!reduce && canObserve) {
    const items = document.querySelectorAll('main .section, main .card, .detail article > section');
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        io.unobserve(el);
        el.classList.add('in');
        setTimeout(() => el.classList.remove('reveal', 'in'), 450);
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  // Count-up numbers on the home page. The final number is already in the HTML.
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && !reduce && canObserve) {
    const fmt = n => n.toLocaleString('en-US');
    const run = el => {
      const end = Number(el.dataset.count);
      const start = performance.now();
      const step = now => {
        const p = Math.min(1, (now - start) / 1200);
        el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const co = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        co.unobserve(entry.target);
        run(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(el => {
      // Screen readers always get the final number, never the moving one.
      const link = el.closest('a');
      if (link) link.setAttribute('aria-label', link.textContent.replace(/\s+/g, ' ').trim());
      el.textContent = '0';
      co.observe(el);
    });
  }

  // Thin reading-progress bar on research detail pages.
  if (document.querySelector('.detail')) {
    const bar = document.createElement('div');
    bar.className = 'progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    const onProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    window.addEventListener('scroll', onProgress, { passive: true });
    window.addEventListener('resize', onProgress);
    onProgress();
  }
}
