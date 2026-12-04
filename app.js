(() => {
  'use strict';

  // Single place to update WhatsApp booking number when switching to Pooja's live line
  const STUDIO_WHATSAPP_NUMBER = '35677106777';

  const buildWhatsAppUrl = (text) =>
    `https://wa.me/${STUDIO_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  const SERVICES = {
    'strengthening-gel': {
      name: 'Strengthening gel manicure',
      launchPrice: 21,
      regularPrice: 25,
      duration: 75,
      allowsFreshSetExtras: true
    },
    'gel-polish': {
      name: 'Gel polish manicure',
      launchPrice: 16,
      regularPrice: 20,
      duration: 60,
      allowsFreshSetExtras: true
    },
    'basic-manicure': {
      name: 'Basic manicure, no polish',
      launchPrice: 12,
      regularPrice: 12,
      duration: 40,
      allowsFreshSetExtras: false
    },
    'removal-only': {
      name: 'Soak-off gel polish removal only',
      launchPrice: 10,
      regularPrice: 10,
      duration: 30,
      allowsFreshSetExtras: false
    }
  };

  const LOOKS = {
    'pearl-fibre': {
      title: 'Pearl Glaze Fibre Base',
      desc: 'Strengthening fibre-base gel manicure over natural nails with detailed cuticle prep and a luminous sheer porcelain finish.',
      spec: 'Service: Strengthening gel manicure (€21 launch / €25 regular)',
      image: './assets/images/look-biab-chrome.jpg',
      alt: 'Strengthening fibre-base gel manicure on natural almond nails with sheer porcelain shine',
      preset: { service: 'strengthening-gel', removal: false, french: false, art: false }
    },
    'playing-cards': {
      title: 'Playing Card Monochrome',
      desc: 'Crisp hand-painted spades, crimson heart accents, and fine black pinstripes layered over milky white gel.',
      spec: 'Service: Strengthening gel manicure (€21 launch / €25 regular) + Simple nail art on two accent nails (+€3)',
      image: './assets/images/look-playing-cards.jpg',
      alt: 'Manicure with hand-painted black spades, crimson heart, and monochrome pinstripes',
      preset: { service: 'strengthening-gel', removal: false, french: false, art: true }
    },
    'aquarium-goldfish': {
      title: 'Aquarium Goldfish Art',
      desc: 'Translucent glass-gloss manicure featuring delicate miniature goldfish accents and subtle iridescent shimmer.',
      spec: 'Service: Strengthening gel manicure (€21 launch / €25 regular) + Accent art (+€3 for two nails, custom full-hand art quoted on request)',
      image: './assets/images/look-aquarium-goldfish.jpg',
      alt: 'Translucent glossy gel nails featuring miniature hand-painted orange goldfish accents',
      preset: { service: 'strengthening-gel', removal: false, french: false, art: true }
    },
    'amber-obsidian': {
      title: 'Amber Obsidian Swirl',
      desc: 'Rich burnt-amber glossy gel colour traced with delicate jet-black swirl linework and high-shine top coat.',
      spec: 'Service: Gel polish manicure (€16 launch / €20 regular) + Simple nail art on two accent nails (+€3)',
      image: './assets/images/look-amber-sculpture.jpg',
      alt: 'Glossy translucent burnt amber gel manicure accented with fine jet-black swirl linework',
      preset: { service: 'gel-polish', removal: false, french: false, art: true }
    }
  };

  const FINISHES = {
    milky: {
      name: 'Sheer Milky Glaze',
      suggestsFrench: false
    },
    pearl: {
      name: 'Pearl Glazed Chrome',
      suggestsFrench: false
    },
    cherry: {
      name: 'Cherry Lacquer',
      suggestsFrench: false
    },
    french: {
      name: 'Classic French Tip',
      suggestsFrench: true
    },
    espresso: {
      name: 'Espresso Obsidian',
      suggestsFrench: false
    }
  };

  const state = {
    pricingMode: 'launch',
    serviceId: 'strengthening-gel',
    finishId: 'milky',
    removal: false,
    french: false,
    art: false,
    activeLookId: null
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    document.documentElement.classList.add('has-motion');
  }

  // DOM References
  const header = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const heroMediaImg = document.querySelector('.hero-media img');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const tabButtons = document.querySelectorAll('[data-filter]');
  const lookItems = document.querySelectorAll('.look-item');
  const lookFrames = document.querySelectorAll('.look-frame');
  const rateTabs = document.querySelectorAll('[data-rate]');
  const serviceRows = document.querySelectorAll('[data-service-row]');
  const serviceRadios = document.querySelectorAll('input[name="base-service"]');

  // Finish Visualizer DOM
  const finishStudio = document.getElementById('finish-studio');
  const finishActiveName = document.getElementById('finish-active-name');
  const nailStage = document.getElementById('nail-stage');
  const swatchOptions = document.querySelectorAll('[data-swatch]');
  const finishRadios = document.querySelectorAll('input[name="nail-finish"]');

  // Animated Crest DOM
  const logoRevealVideo = document.getElementById('logo-reveal-video');
  const crestReplayBtn = document.getElementById('crest-replay-btn');

  const addonRemovalWrap = document.getElementById('addon-removal-wrap');
  const addonFrenchWrap = document.getElementById('addon-french-wrap');
  const addonArtWrap = document.getElementById('addon-art-wrap');
  const addonRemoval = document.getElementById('addon-removal');
  const addonFrench = document.getElementById('addon-french');
  const addonArt = document.getElementById('addon-art');

  const estRateLabel = document.getElementById('est-rate-label');
  const estServiceName = document.getElementById('est-service-name');
  const estDuration = document.getElementById('est-duration');
  const estTotal = document.getElementById('est-total');
  const printMenuBtn = document.getElementById('print-menu-btn');

  // Booking DOM
  const bookingForm = document.getElementById('booking-form');
  const clientNameInput = document.getElementById('client-name');
  const preferredSlotInput = document.getElementById('preferred-slot');
  const currentNailsInput = document.getElementById('current-nails');
  const designNotesInput = document.getElementById('design-notes');
  const formFeedback = document.getElementById('form-feedback');
  const briefRate = document.getElementById('brief-rate');
  const briefService = document.getElementById('brief-service');
  const briefFinish = document.getElementById('brief-finish');
  const briefAddons = document.getElementById('brief-addons');
  const briefTotal = document.getElementById('brief-total');
  const briefMessageWrap = document.getElementById('brief-message-wrap');
  const briefDirectLinks = document.getElementById('brief-direct-links');
  const generatedMessage = document.getElementById('generated-message');
  const copyMessageBtn = document.getElementById('copy-message-btn');
  const whatsappSendLink = document.getElementById('whatsapp-send-link');
  const briefWhatsappDirect = document.getElementById('brief-whatsapp-direct');

  // Lightbox DOM
  const lightbox = document.getElementById('look-lightbox');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxSpec = document.getElementById('lightbox-spec');
  const lightboxSelectBtn = document.getElementById('lightbox-select-btn');

  // 1. Header Scroll Separation, Progress Hairline & Hero Parallax
  let scrollTicking = false;
  const updateScrollEffects = () => {
    scrollTicking = false;
    const y = window.scrollY;

    if (y > 12) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }

    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (heroMediaImg && !prefersReducedMotion && y < window.innerHeight * 1.25) {
      const offsetY = Math.min(68, y * 0.14);
      const scale = 1.04 + Math.min(0.04, (y / Math.max(1, window.innerHeight)) * 0.04);
      heroMediaImg.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    }
  };

  updateScrollEffects();
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );

  // 1B. Editorial Curtain Reveals (IntersectionObserver)
  const revealTargets = document.querySelectorAll('.look-frame, .film-stage, .studio-portrait, .studio-figure');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    revealTargets.forEach((el) => el.classList.add('reveal-media'));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // 1C. Live Liquid-Gloss Specular Sheen on Lookbook Frames
  if (!prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    lookFrames.forEach((frame) => {
      frame.addEventListener('pointermove', (event) => {
        const rect = frame.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        frame.style.setProperty('--mx', `${x.toFixed(1)}%`);
        frame.style.setProperty('--my', `${y.toFixed(1)}%`);
      });
    });
  }

  // 1D. Scroll-Triggered Animated Hand-Drawn Logo Signature
  if (logoRevealVideo && !prefersReducedMotion && 'IntersectionObserver' in window) {
    let crestPlayedOnce = false;
    const crestObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !crestPlayedOnce) {
            crestPlayedOnce = true;
            logoRevealVideo.currentTime = 0;
            const p = logoRevealVideo.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        });
      },
      { threshold: 0.35 }
    );
    crestObserver.observe(logoRevealVideo);
  }

  if (crestReplayBtn && logoRevealVideo) {
    crestReplayBtn.addEventListener('click', () => {
      logoRevealVideo.currentTime = 0;
      const p = logoRevealVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    });
  }

  // Mobile Menu Toggle
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    mobileNav.hidden = isOpen;
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    });
  });

  // 2. Lookbook Filter Tabs
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      tabButtons.forEach((t) => {
        const active = t === btn;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      lookItems.forEach((item) => {
        const matches = filter === 'all' || item.dataset.category === filter;
        item.hidden = !matches;
      });
    });
  });

  // 2B. Campaign Films Playback (silent hover motion preview + click plays from 0:00 with sound)
  const filmStages = document.querySelectorAll('.film-stage');
  const allFilmVideos = document.querySelectorAll('.film-video');
  const canHoverPreview = !prefersReducedMotion && window.matchMedia('(hover: hover)').matches;

  filmStages.forEach((stage) => {
    const video = stage.querySelector('.film-video');
    const overlay = stage.querySelector('.film-play-overlay');
    if (!video || !overlay) return;

    let isFullPlayback = false;

    const pauseOthers = () => {
      allFilmVideos.forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    };

    if (canHoverPreview) {
      stage.addEventListener('pointerenter', () => {
        if (isFullPlayback) return;
        stage.classList.add('is-previewing');
        video.muted = true;
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      });

      stage.addEventListener('pointerleave', () => {
        if (isFullPlayback) return;
        stage.classList.remove('is-previewing');
        video.pause();
      });
    }

    overlay.addEventListener('click', () => {
      isFullPlayback = true;
      stage.classList.remove('is-previewing');
      pauseOthers();
      video.controls = true;
      video.currentTime = 0;
      video.muted = false;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    });

    video.addEventListener('play', () => {
      if (!isFullPlayback) return;
      pauseOthers();
      video.controls = true;
      stage.classList.add('is-playing');
    });

    video.addEventListener('pause', () => {
      if (!isFullPlayback) return;
      if (video.ended || video.currentTime < 0.05) {
        isFullPlayback = false;
        video.controls = false;
        stage.classList.remove('is-playing');
      }
    });

    video.addEventListener('ended', () => {
      isFullPlayback = false;
      video.controls = false;
      stage.classList.remove('is-playing');
    });
  });

  // 2C. Interactive Finish Studio Specular Light Glide
  if (nailStage && !prefersReducedMotion) {
    nailStage.addEventListener('pointermove', (event) => {
      const rect = nailStage.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width;
      const relY = (event.clientY - rect.top) / rect.height;
      nailStage.style.setProperty('--gx', `${(relX * 100).toFixed(1)}%`);
      nailStage.style.setProperty('--gy', `${(relY * 100).toFixed(1)}%`);
      const shift = (relX - 0.5) * 14;
      nailStage.style.setProperty('--gloss-shift', `${shift.toFixed(1)}px`);
    });

    nailStage.addEventListener('pointerleave', () => {
      nailStage.style.setProperty('--gx', '52%');
      nailStage.style.setProperty('--gy', '28%');
      nailStage.style.setProperty('--gloss-shift', '0px');
    });
  }

  finishRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state.finishId = radio.value;
      const fin = FINISHES[state.finishId];
      if (fin && fin.suggestsFrench && SERVICES[state.serviceId].allowsFreshSetExtras) {
        state.french = true;
      }
      syncUI();
    });
  });

  // 3. Pricing Tier & Session Estimator Logic
  const computeTotals = () => {
    const service = SERVICES[state.serviceId];
    const isLaunch = state.pricingMode === 'launch';
    const basePrice = isLaunch ? service.launchPrice : service.regularPrice;
    let total = basePrice;
    let duration = service.duration;
    const extras = [];

    const allowRemovalAddon = state.serviceId !== 'removal-only';
    const allowColorExtras = service.allowsFreshSetExtras;

    if (allowRemovalAddon && state.removal) {
      total += 5;
      duration += 20;
      extras.push('Soak-off removal with a fresh set (+€5)');
    }
    if (allowColorExtras && state.french) {
      total += 4;
      duration += 15;
      extras.push('Classic French tips (+€4)');
    }
    if (allowColorExtras && state.art) {
      total += 3;
      duration += 15;
      extras.push('Simple nail art on two accent nails (+€3)');
    }

    const rateText =
      service.launchPrice !== service.regularPrice
        ? isLaunch
          ? 'First-visit offer (first 15 clients)'
          : 'Regular studio price'
        : 'Standard studio price';

    return {
      service,
      rateText,
      total,
      duration,
      allowRemovalAddon,
      allowColorExtras,
      extrasText: extras.length > 0 ? extras.join(', ') : 'None selected'
    };
  };

  const syncUI = () => {
    document.body.dataset.pricingMode = state.pricingMode;

    rateTabs.forEach((tab) => {
      const active = tab.dataset.rate === state.pricingMode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    serviceRows.forEach((row) => {
      const isSelected = row.dataset.serviceRow === state.serviceId;
      row.classList.toggle('is-selected', isSelected);
      const radio = row.querySelector('input[type="radio"]');
      if (radio) radio.checked = isSelected;
    });

    const calc = computeTotals();

    if (!calc.allowRemovalAddon) {
      state.removal = false;
    }
    if (!calc.allowColorExtras) {
      state.french = false;
      state.art = false;
    }

    addonRemoval.checked = state.removal;
    addonFrench.checked = state.french;
    addonArt.checked = state.art;

    addonRemovalWrap.classList.toggle('is-disabled', !calc.allowRemovalAddon);
    addonFrenchWrap.classList.toggle('is-disabled', !calc.allowColorExtras);
    addonArtWrap.classList.toggle('is-disabled', !calc.allowColorExtras);

    currentNailsInput.value = state.removal ? 'soakoff' : 'bare';

    const activeFinish = FINISHES[state.finishId] || FINISHES.milky;
    if (finishStudio) {
      finishStudio.dataset.finish = state.finishId;
    }
    if (finishActiveName) {
      finishActiveName.textContent = activeFinish.name;
    }
    swatchOptions.forEach((opt) => {
      const isSelected = opt.dataset.swatch === state.finishId;
      opt.classList.toggle('is-active', isSelected);
      const radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = isSelected;
    });

    estRateLabel.textContent = calc.rateText;
    estServiceName.textContent = calc.service.name;
    estDuration.textContent = `${calc.duration} min`;
    estTotal.textContent = `€${calc.total}`;

    briefRate.textContent = calc.rateText;
    briefService.textContent = calc.service.name;
    if (briefFinish) {
      briefFinish.textContent = activeFinish.name;
    }
    briefAddons.textContent = calc.extrasText;
    briefTotal.textContent = `€${calc.total} (${calc.duration} min)`;

    if (briefWhatsappDirect) {
      const quickLines = [
        'Hi Pooja, I would love to book an appointment at Glaze & Gloss:',
        `Rate: ${calc.rateText}`,
        `Service: ${calc.service.name}`,
        `Finish vibe: ${activeFinish.name}`,
        `Extras: ${calc.extrasText}`,
        `Estimated total: €${calc.total} (${calc.duration} min)`
      ];
      briefWhatsappDirect.href = buildWhatsAppUrl(quickLines.join('\n'));
    }
  };

  rateTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.pricingMode = tab.dataset.rate;
      syncUI();
    });
  });

  serviceRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        state.serviceId = radio.value;
        syncUI();
      }
    });
  });

  addonRemoval.addEventListener('change', () => {
    state.removal = addonRemoval.checked;
    syncUI();
  });

  addonFrench.addEventListener('change', () => {
    state.french = addonFrench.checked;
    syncUI();
  });

  addonArt.addEventListener('change', () => {
    state.art = addonArt.checked;
    syncUI();
  });

  currentNailsInput.addEventListener('change', () => {
    if (state.serviceId !== 'removal-only') {
      state.removal = currentNailsInput.value === 'soakoff';
      syncUI();
    }
  });

  printMenuBtn.addEventListener('click', () => {
    window.print();
  });

  // 4. Lightbox Inspection & Preset Selection
  document.querySelectorAll('[data-open-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const lookId = trigger.dataset.openLightbox;
      const look = LOOKS[lookId];
      if (!look) return;

      state.activeLookId = lookId;
      lightboxImg.src = look.image;
      lightboxImg.alt = look.alt;
      lightboxTitle.textContent = look.title;
      lightboxDesc.textContent = look.desc;
      lightboxSpec.textContent = look.spec;

      if (typeof lightbox.showModal === 'function') {
        lightbox.showModal();
      }
    });
  });

  lightboxClose.addEventListener('click', () => {
    lightbox.close();
  });

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      lightbox.close();
    }
  });

  lightboxSelectBtn.addEventListener('click', () => {
    const look = LOOKS[state.activeLookId];
    if (look && look.preset) {
      state.serviceId = look.preset.service;
      state.removal = look.preset.removal;
      state.french = look.preset.french;
      state.art = look.preset.art;
      syncUI();

      if (!designNotesInput.value.trim()) {
        designNotesInput.value = `Inspired by the "${look.title}" lookbook set.`;
      }
    }
    lightbox.close();
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
  });

  // 5. Booking Brief Generator
  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const clientName = clientNameInput.value.trim();

    if (!clientName) {
      formFeedback.textContent = 'Please enter your name to prepare your booking message.';
      clientNameInput.focus();
      return;
    }

    const calc = computeTotals();
    const activeFinish = FINISHES[state.finishId] || FINISHES.milky;
    const slot = preferredSlotInput.value;
    const notes = designNotesInput.value.trim() || 'Open to Pooja recommendation at the table.';

    const lines = [
      'Hi Pooja, I would love to book an appointment at Glaze & Gloss:',
      `Name: ${clientName}`,
      `Rate: ${calc.rateText}`,
      `Service: ${calc.service.name}`,
      `Finish vibe: ${activeFinish.name}`,
      `Extras: ${calc.extrasText}`,
      `Preferred window: ${slot}`,
      `Estimated total: €${calc.total} (${calc.duration} min)`,
      `Notes: ${notes}`
    ];

    const messageText = lines.join('\n');
    const waUrl = buildWhatsAppUrl(messageText);

    generatedMessage.value = messageText;
    if (whatsappSendLink) {
      whatsappSendLink.href = waUrl;
    }
    briefMessageWrap.hidden = false;
    briefDirectLinks.hidden = true;
    formFeedback.textContent = 'Opening WhatsApp with your booking brief. You can also copy it for Instagram DM.';
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });

  copyMessageBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(generatedMessage.value);
      copyMessageBtn.textContent = 'Copied to clipboard';
      setTimeout(() => {
        copyMessageBtn.textContent = 'Copy message';
      }, 2200);
    } catch {
      generatedMessage.select();
      document.execCommand('copy');
      copyMessageBtn.textContent = 'Copied to clipboard';
    }
  });

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  syncUI();
})();
