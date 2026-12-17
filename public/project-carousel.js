/* ==========================================================
   PROJECT CAROUSEL
   Smooth infinite horizontal scrolling, drag/swipe, previous/
   next navigation, and pause/resume. Change SPEED to adjust the
   automatic scrolling speed (pixels per second).
   The two original cards in index.html are the only projects.
   Copies exist solely to make the visual loop seamless.
   ========================================================== */
(() => {
  const section = document.querySelector('#work');
  const viewport = section.querySelector('.project-window');
  const track = section.querySelector('#project-track');
  const toolbar = section.querySelector('.project-toolbar');
  const pauseButton = toolbar.querySelector('.carousel-toggle');
  const status = toolbar.querySelector('#carousel-status-text');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.querySelector('#project-dialog');
  const cards = [...track.children];
  if (cards.length < 2) return;

  // Copy cards to cover the loop's wraparound point. Copies are hidden
  // from assistive technologies and removed from keyboard tab order.
  cards.forEach(card => {
    const copy = card.cloneNode(true);
    copy.dataset.loopCopy = '';
    copy.setAttribute('aria-hidden', 'true');
    copy.removeAttribute('data-tilt');
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    copy.querySelectorAll('button, a, [tabindex]').forEach(el => el.tabIndex = -1);
    track.append(copy);
  });

  track.classList.add('carousel-track');
  toolbar.hidden = false;
  viewport.tabIndex = 0;

  const SPEED = 38;
  const SNAP_EASE_MS = 110;
  let stride = 0;
  let position = 0;
  let visible = false;
  let manuallyPaused = false;
  let hover = false;
  let keyboard = false;
  let dialogOpen = false;
  let drag = null;
  let frame = 0;
  let last = 0;
  let goal = null;
  let suppressClick = false;

  // Global pause and the user's reduced-motion setting take precedence.
  const globalPause = () => reduced.matches ||
    document.documentElement.classList.contains('motion-paused');

  const wrap = n => ((n % cards.length) + cards.length) % cards.length;

  function paint() {
    // Keep a stable position within the two-card repeating loop.
    position = wrap(position);
    track.style.transform = 'translate3d(' + (-position * stride) + 'px,0,0)';
  }

  function measure() {
    // offsetLeft does not include card transforms from hover effects.
    stride = cards[1].offsetLeft - cards[0].offsetLeft;
    paint();
  }

  function canAutoScroll() {
    return visible && !document.hidden && !manuallyPaused && !globalPause() &&
      !hover && !keyboard && !drag && !dialogOpen;
  }

  function updateControls() {
    const disabled = globalPause();
    pauseButton.disabled = disabled;
    pauseButton.textContent = manuallyPaused || disabled ? 'Play' : 'Pause';
    pauseButton.setAttribute('aria-pressed', String(manuallyPaused || disabled));
    pauseButton.setAttribute('aria-label', manuallyPaused || disabled
      ? 'Play automatic project scrolling' : 'Pause automatic project scrolling');
    pauseButton.title = disabled ? 'Automatic scrolling is disabled by motion preferences' : '';
    toolbar.classList.toggle('is-paused', manuallyPaused || disabled || hover || keyboard || dialogOpen);
    status.textContent = disabled ? 'Motion paused' : manuallyPaused ? 'Auto-scroll paused' :
      hover || keyboard || dialogOpen ? 'Paused while viewing' : 'Auto-scrolling';
  }

  function schedule() {
    if (frame || !visible || document.hidden || (!canAutoScroll() && goal === null)) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || !stride) return;
    const elapsed = Math.min(50, Math.max(0, now - last));
    last = now;

    // Buttons and released drags glide to the next card boundary.
    if (goal !== null) {
      const step = goal * (1 - Math.exp(-elapsed / SNAP_EASE_MS));
      position += step;
      goal -= step;
      if (Math.abs(goal) * stride < .4) {
        position += goal;
        goal = null;
      }
    } else if (canAutoScroll()) {
      position += SPEED * elapsed / 1000 / stride;
    } else {
      return;
    }

    paint();
    if (canAutoScroll() || goal !== null) frame = requestAnimationFrame(tick);
  }

  function advance(direction) {
    const target = position + (goal || 0);
    goal = (direction > 0 ? Math.floor(target + .001) + 1 : Math.ceil(target - .001) - 1) - position;
    if (globalPause()) {
      position += goal;
      goal = null;
      paint();
    } else {
      schedule();
    }
  }

  function settle() {
    goal = Math.round(position) - position;
    if (globalPause()) {
      position += goal;
      goal = null;
      paint();
    } else {
      schedule();
    }
  }

  // Pause motion when a visitor hovers, focuses a card or opens details.
  viewport.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hover = true;
    updateControls();
  });
  viewport.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hover = false;
    updateControls();
    schedule();
  });

  section.addEventListener('focusin', event => {
    if (!event.target.matches(':focus-visible')) return;
    keyboard = true;
    const index = cards.indexOf(event.target.closest('.project'));
    if (index >= 0) {
      goal = null;
      position = index;
      paint();
    }
    updateControls();
  });
  section.addEventListener('focusout', event => {
    if (!section.contains(event.relatedTarget)) {
      keyboard = false;
      updateControls();
      schedule();
    }
  });
  const dialogObserver = new MutationObserver(() => {
    dialogOpen = dialog.open;
    updateControls();
    schedule();
  });
  dialogObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] });

  // Observe visibility so the carousel does not use CPU off-screen.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      hover = false;
      keyboard = false;
    }
    updateControls();
    schedule();
  }, { threshold: .12 }).observe(viewport);
  new ResizeObserver(measure).observe(viewport);
  document.addEventListener('visibilitychange', schedule);

  // React to the global animation toggle and system-level motion setting.
  function motionChanged() {
    if (globalPause()) {
      // Align a full card instead of leaving content clipped when motion is off.
      position = Math.round(position + (goal || 0));
      goal = null;
      paint();
    }
    updateControls();
    schedule();
  }
  reduced.addEventListener('change', motionChanged);
  new MutationObserver(motionChanged).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  });

  pauseButton.addEventListener('click', () => {
    manuallyPaused = !manuallyPaused;
    if (manuallyPaused) settle();
    updateControls();
    schedule();
  });
  toolbar.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => advance(Number(button.dataset.step)));
  });
  section.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    advance(event.key === 'ArrowRight' ? 1 : -1);
  });

  // Drag the cards horizontally on desktop, or swipe on a phone.
  // Vertical gestures and pinch zoom are still handled by the browser.
  track.addEventListener('dragstart', event => event.preventDefault());
  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !stride) return;
    goal = null;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: position, active: false };
  });
  track.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
      track.setPointerCapture(event.pointerId);
      drag.active = true;
      track.classList.add('dragging');
    }
    position = drag.start - dx / stride;
    paint();
  });
  function finishDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const moved = drag.active;
    drag = null;
    track.classList.remove('dragging');
    if (moved) {
      // Block the click produced by a drag so it cannot open a modal.
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 250);
      settle();
    }
    schedule();
  }
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  track.addEventListener('lostpointercapture', finishDrag);
  track.addEventListener('click', event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  measure();
  updateControls();
  schedule();
})();
