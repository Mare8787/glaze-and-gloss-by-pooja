(() => {
  'use strict';

  // app.js adds html.has-motion when the visitor has not asked for reduced motion
  const motionOn = document.documentElement.classList.contains('has-motion');
  const canHover = window.matchMedia('(hover: hover)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // 1. Section headings: split into words that rise in sequence
  const headingTargets = document.querySelectorAll('.section-head h2, .studio-copy h2');
  headingTargets.forEach((heading) => {
    if (heading.children.length) return; // only plain-text headings
    const words = heading.textContent.trim().split(/\s+/);
    heading.setAttribute('aria-label', heading.textContent.trim());
    heading.textContent = '';
    words.forEach((word, i) => {
      const outer = document.createElement('span');
      outer.className = 'split-word';
      outer.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.className = 'split-word-inner';
      inner.style.setProperty('--wi', String(i));
      inner.textContent = word;
      outer.appendChild(inner);
      heading.appendChild(outer);
      if (i < words.length - 1) heading.appendChild(document.createTextNode(' '));
    });
    heading.classList.add('split-heading');
  });

  if (motionOn && hasIO) {
    const headObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          const parentHead = entry.target.closest('.section-head');
          if (parentHead) parentHead.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.2 }
    );
    headingTargets.forEach((h) => headObserver.observe(h));
  } else {
    headingTargets.forEach((h) => {
      h.classList.add('is-in');
      const parentHead = h.closest('.section-head');
      if (parentHead) parentHead.classList.add('is-in');
    });
  }

  // 2. Ribbon marquee speeds up with scroll velocity, then glides back
  const ribbonTrack = document.querySelector('.ribbon-track');
  if (motionOn && ribbonTrack && typeof ribbonTrack.getAnimations === 'function') {
    let lastY = window.scrollY;
    let boost = 0;
    let rafId = 0;

    const settle = () => {
      const anim = ribbonTrack.getAnimations()[0];
      boost *= 0.92;
      if (anim) anim.playbackRate = 1 + boost;
      rafId = boost > 0.02 ? requestAnimationFrame(settle) : 0;
      if (!rafId && anim) anim.playbackRate = 1;
    };

    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        const delta = Math.abs(y - lastY);
        lastY = y;
        boost = Math.min(6, boost + delta * 0.04);
        if (!rafId) rafId = requestAnimationFrame(settle);
      },
      { passive: true }
    );
  }

  // 3. Lookbook frames tilt toward the cursor
  if (motionOn && canHover) {
    document.querySelectorAll('.look-trigger').forEach((trigger) => {
      const frame = trigger.querySelector('.look-frame');
      if (!frame) return;
      trigger.addEventListener('pointermove', (event) => {
        const rect = frame.getBoundingClientRect();
        const rx = (event.clientX - rect.left) / rect.width - 0.5;
        const ry = (event.clientY - rect.top) / rect.height - 0.5;
        frame.classList.add('is-tilting');
        frame.style.setProperty('--tilt-y', `${(rx * 7).toFixed(2)}deg`);
        frame.style.setProperty('--tilt-x', `${(-ry * 6).toFixed(2)}deg`);
      });
      trigger.addEventListener('pointerleave', () => {
        frame.classList.remove('is-tilting');
        frame.style.setProperty('--tilt-y', '0deg');
        frame.style.setProperty('--tilt-x', '0deg');
      });
    });
  }

  // 4. Finish visualizer: replay the "fresh coat" every time a colour is picked
  const nailTrio = document.querySelector('.nail-trio');
  if (motionOn && nailTrio) {
    document.querySelectorAll('input[name="nail-finish"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        nailTrio.classList.remove('is-painting');
        void nailTrio.offsetWidth; // restart the animation
        nailTrio.classList.add('is-painting');
      });
    });
    nailTrio.addEventListener('animationend', (event) => {
      if (event.target === nailTrio.lastElementChild) nailTrio.classList.remove('is-painting');
    });
  }

  // 5. Estimated total counts up/down to the new price
  const totalEl = document.getElementById('est-total');
  if (totalEl) {
    let shown = parseInt(totalEl.textContent.replace(/\D/g, ''), 10) || 0;
    let rafId = 0;
    let settleTimer = 0;
    let observer = null;

    // Write a frame of the count, then drop the mutation records our own write created
    const render = (value) => {
      totalEl.textContent = `€${value}`;
      if (observer) observer.takeRecords();
    };

    observer = new MutationObserver(() => {
      const target = parseInt(totalEl.textContent.replace(/\D/g, ''), 10);
      if (Number.isNaN(target) || target === shown) return;
      if (!motionOn || document.hidden) {
        shown = target;
        return;
      }
      const from = shown;
      shown = target;
      render(from);
      cancelAnimationFrame(rafId);
      const start = performance.now();
      const duration = 480;
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        render(Math.round(from + (target - from) * eased));
        if (t < 1) rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
      // Safety net: always land on the real price even if frames are throttled
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        if (shown === target) render(target);
      }, duration + 150);
      totalEl.classList.remove('is-bumped');
      void totalEl.offsetWidth;
      totalEl.classList.add('is-bumped');
    });
    observer.observe(totalEl, { childList: true, characterData: true, subtree: true });
  }

  // 6. Floating "Book with Pooja" pill: visible after the hero, hidden near booking & footer
  const floatBook = document.getElementById('float-book');
  const hero = document.getElementById('top');
  const bookingSection = document.getElementById('booking');
  const footer = document.querySelector('.site-footer');
  if (floatBook && hero && hasIO) {
    const inView = new Map();
    const update = () => {
      const heroVisible = inView.get(hero);
      const bookingVisible = inView.get(bookingSection) || inView.get(footer);
      floatBook.classList.toggle('is-visible', !heroVisible && !bookingVisible);
    };
    const floatObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => inView.set(entry.target, entry.isIntersecting));
        update();
      },
      { threshold: 0.08 }
    );
    [hero, bookingSection, footer].forEach((el) => el && floatObserver.observe(el));
  }
})();
