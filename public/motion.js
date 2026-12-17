/* ==========================================================
   ANIMATION ENGINE
   Controls the canvas particles, animated role, pause button,
   parallax/tilt, scroll reveals, counters and active navigation.
   CSS keyframes and timing live in style.css.
   ========================================================== */
(() => {
  const prefers = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('#motion-toggle');
  let paused = prefers.matches;
  let heroVisible = true;
  let starsFrame = 0;
  let scrollFrame = 0;
  let roleTimer = 0;

  const hero = document.querySelector('.hero');
  const visual = document.querySelector('.hero-visual');
  const portrait = document.querySelector('.portrait-stage');
  const progress = document.querySelector('.progress');
  const role = document.querySelector('.role-text');

  // EDIT THESE TITLES to change the rotating role in the hero section.
  const roles = [
    'Aspiring software engineer',
    'Full-stack developer',
    'Computer science student',
    'AI enthusiast'
  ];
  let roleIndex = 0;

  /* PARTICLE CANVAS: density, speed and colors for each theme. */
  const canvas = document.querySelector('#stars');
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, dpr = 1, particles = [], last = 0;
  const pointer = { x: -1000, y: -1000 };

  function resizeCanvas() {
    const bounds = hero.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Limit particle count to keep animations smooth on laptops and phones.
    const count = Math.min(80, Math.max(28, Math.round(width * height / 14500)));
    particles = Array.from({ length: count }, (_, i) => ({
      x: (Math.sin(i * 127.1 + 12) * 43758.5453 % 1 + 1) % 1 * width,
      y: (Math.sin(i * 31.7 + 3) * 9427.684 % 1 + 1) % 1 * height,
      vx: Math.sin(i * 5.3) * .25,
      vy: Math.cos(i * 3.7) * .18,
      r: .6 + (i % 5) * .17
    }));
    draw(0, false);
  }

  function draw(now, animate = true) {
    if (!ctx) return;
    const dt = Math.min(2, (now - last) / 16.67 || 1);
    last = now;
    ctx.clearRect(0, 0, width, height);

    // Dark theme has bronze particles; light theme has orange particles.
    const light = document.documentElement.dataset.theme === 'light';
    const dotColor = light ? '220,92,24' : '230,191,131';
    const lineColor = light ? '216,103,40' : '190,156,103';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (animate) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
      }

      // Increase particle brightness near the cursor.
      const proximity = Math.max(0, 1 - Math.hypot(pointer.x - p.x, pointer.y - p.y) / 150);
      ctx.fillStyle = 'rgba(' + dotColor + ',' + (.26 + proximity * .55) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + proximity, 0, Math.PI * 2);
      ctx.fill();

      // Draw connecting lines between nearby particles.
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 108) {
          ctx.strokeStyle = 'rgba(' + lineColor + ',' + ((1 - dist / 108) * .09) + ')';
          ctx.lineWidth = .7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }
  }

  // The canvas stops when hidden, paused, or scrolled out of view.
  function animate(now) {
    starsFrame = 0;
    if (paused || !heroVisible || document.hidden) return;
    draw(now);
    starsFrame = requestAnimationFrame(animate);
  }

  function startCanvas() {
    if (!paused && heroVisible && !document.hidden && !starsFrame) {
      last = performance.now();
      starsFrame = requestAnimationFrame(animate);
    }
  }

  /* ROTATING HERO ROLE */
  function nextRole() {
    if (paused || !heroVisible || document.hidden) return;
    role.classList.add('switching');
    setTimeout(() => {
      if (paused) {
        role.classList.remove('switching');
        return;
      }
      roleIndex = (roleIndex + 1) % roles.length;
      role.textContent = roles[roleIndex];
      role.classList.remove('switching');
    }, 300);
  }

  /* PAUSE / RESUME ALL ANIMATION — includes reduced-motion accessibility. */
  function setPaused(value) {
    paused = value;
    document.documentElement.classList.toggle('motion-paused', paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
    toggle.title = paused ? 'Resume animation' : 'Pause animation';
    toggle.querySelector('.motion-label').textContent = paused ? 'Paused' : 'Motion';
    clearInterval(roleTimer);

    if (paused) {
      cancelAnimationFrame(starsFrame);
      starsFrame = 0;
      pointer.x = -1000;
      pointer.y = -1000;
      portrait.style.removeProperty('--rx');
      portrait.style.removeProperty('--ry');
      portrait.style.removeProperty('--py');
      role.classList.remove('switching');
      document.querySelectorAll('[data-count]').forEach(el => {
        el.textContent = Number(el.dataset.count).toFixed(Number(el.dataset.decimals || 0));
      });
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    } else {
      startCanvas();
      // Adjust this interval (milliseconds) to change role rotation speed.
      roleTimer = setInterval(nextRole, 3400);
    }
  }

  toggle.addEventListener('click', () => setPaused(!paused));
  prefers.addEventListener('change', e => setPaused(e.matches));
  if (ctx) {
    resizeCanvas();
    new ResizeObserver(resizeCanvas).observe(hero);
    // Refresh particle colors even if animations are paused.
    window.addEventListener('portfolio-theme-change', () => draw(performance.now(), false));
  }
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    startCanvas();
  }).observe(hero);
  document.addEventListener('visibilitychange', startCanvas);

  /* PORTRAIT PARALLAX — mouse motion gives the portrait a 3D tilt. */
  hero.addEventListener('pointermove', e => {
    if (paused || e.pointerType !== 'mouse') return;
    const bounds = hero.getBoundingClientRect();
    pointer.x = e.clientX - bounds.left;
    pointer.y = e.clientY - bounds.top;
    const b = visual.getBoundingClientRect();
    const x = (e.clientX - b.left - b.width / 2) / (innerWidth / 2);
    const y = (e.clientY - b.top - b.height / 2) / (innerHeight / 2);
    portrait.style.setProperty('--ry', Math.max(-10, Math.min(10, x * 8)) + 'deg');
    portrait.style.setProperty('--rx', Math.max(-8, Math.min(8, -y * 8)) + 'deg');
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    pointer.x = -1000;
    pointer.y = -1000;
    portrait.style.removeProperty('--rx');
    portrait.style.removeProperty('--ry');
  });

  /* PROJECT CARD TILT — elements marked data-tilt follow the pointer. */
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (paused || e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--ty', ((e.clientX - r.left) / r.width - .5) * 5 + 'deg');
      card.style.setProperty('--tx', (-((e.clientY - r.top) / r.height - .5) * 5) + 'deg');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--ty', '0deg');
      card.style.setProperty('--tx', '0deg');
    });
  });

  /* SCROLL REVEALS — animate each .reveal element on first entering view. */
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .09, rootMargin: '0px 0px 20px 0px' });
  reveals.forEach(el => revealObserver.observe(el));
  document.documentElement.classList.add('js');

  /* ACHIEVEMENT COUNTERS — read final values from HTML data-count attributes. */
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      counterObserver.unobserve(target);
      if (paused) return;
      const value = Number(target.dataset.count);
      const decimals = Number(target.dataset.decimals || 0);
      const start = performance.now();

      function step(now) {
        if (paused) {
          target.textContent = value.toFixed(decimals);
          return;
        }
        const t = Math.min(1, (now - start) / 1000);
        target.textContent = (value * (1 - (1 - t) ** 3)).toFixed(decimals);
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: .5 });
  counters.forEach(el => counterObserver.observe(el));

  /* SCROLL PROGRESS — top progress bar, active menu and journey timeline. */
  const links = [...document.querySelectorAll('nav a')];
  const sections = links.map(a => document.querySelector(a.hash));
  const timeline = document.querySelector('.timeline');

  function scrollEffects() {
    scrollFrame = 0;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, y / Math.max(1, max))) + ')';

    const marker = document.querySelector('header').offsetHeight + Math.min(160, innerHeight * .25);
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= marker) active = i;
    });
    if (y + innerHeight >= document.documentElement.scrollHeight - 3) active = links.length - 1;

    links.forEach((a, i) => {
      a.classList.toggle('active', i === active);
      if (i === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });

    if (!paused && heroVisible) portrait.style.setProperty('--py', Math.min(y * .075, 28) + 'px');
    const r = timeline.getBoundingClientRect();
    const portion = Math.max(0, Math.min(1, (innerHeight - r.top) / Math.max(1, r.height + 80)));
    timeline.style.setProperty('--journey', paused ? '100%' : portion * 100 + '%');
  }

  function schedule() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(scrollEffects);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  scrollEffects();
  setPaused(paused);
})();
