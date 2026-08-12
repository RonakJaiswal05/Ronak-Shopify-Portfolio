/* ==========================================================================
   RONAK JAISWAL PORTFOLIO — main script
   Lenis (smooth scroll) + GSAP/ScrollTrigger (choreography) + a small
   custom-cursor / HUD layer, plus a handful of small, dependency-free
   interactive widgets (mini demos, node map, word cycler).
   ========================================================================== */
(function () {
  'use strict';

  var hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;

  if (reducedMotion) document.documentElement.classList.add('reduced-motion');
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------------------------------------------------------------------
     1. LENIS SMOOTH SCROLL
     --------------------------------------------------------------------- */
  var lenis = null;
  if (typeof window.Lenis !== 'undefined' && !reducedMotion) {
    lenis = new Lenis({
      duration: 1.05,
      easing: function (t) { return 1 - Math.pow(1 - t, 3); },
      smoothWheel: true,
      syncTouch: false
    });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      requestAnimationFrame(function raf(time) { lenis.raf(time); requestAnimationFrame(raf); });
    }
  }

  /* ---------------------------------------------------------------------
     2. NAV
     --------------------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var navMenu = document.getElementById('navMenu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var open = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------------------------------------------------------------
     3. CUSTOM CURSOR + MAGNETIC BUTTONS
     --------------------------------------------------------------------- */
  if (!isTouch) {
    var cursor = document.getElementById('cursor');
    var cursorLabel = document.getElementById('cursorLabel');
    if (cursor) {
      if (hasGSAP) {
        var moveX = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
        var moveY = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
        window.addEventListener('mousemove', function (e) { moveX(e.clientX); moveY(e.clientY); });
      } else {
        window.addEventListener('mousemove', function (e) {
          cursor.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
        });
      }
      document.querySelectorAll('[data-cursor]').forEach(function (el) {
        el.addEventListener('mouseenter', function () {
          cursor.classList.add('is-active');
          if (cursorLabel) cursorLabel.textContent = el.getAttribute('data-cursor') || '';
        });
        el.addEventListener('mouseleave', function () { cursor.classList.remove('is-active'); });
      });
    }
    document.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var relX = e.clientX - (r.left + r.width / 2);
        var relY = e.clientY - (r.top + r.height / 2);
        if (hasGSAP) gsap.to(el, { x: relX * 0.35, y: relY * 0.35, duration: 0.4, ease: 'power3.out' });
      });
      el.addEventListener('mouseleave', function () {
        if (hasGSAP) gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1,0.4)' });
      });
    });
  }

  /* ---------------------------------------------------------------------
     4. HUD — REC timecode, scene index (scroll-position driven), progress ring
     --------------------------------------------------------------------- */
  var startTime = Date.now();
  var hudTimecode = document.getElementById('hudTimecode');
  if (hudTimecode) {
    setInterval(function () {
      var elapsed = Math.floor((Date.now() - startTime) / 1000);
      var h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
      var m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
      var s = String(elapsed % 60).padStart(2, '0');
      hudTimecode.textContent = h + ':' + m + ':' + s;
    }, 1000);
  }

  var scenes = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
  var hudSceneNum = document.getElementById('hudSceneNum');
  var hudSceneLabel = document.getElementById('hudSceneLabel');
  var hudSceneTotal = document.getElementById('hudSceneTotal');
  if (hudSceneTotal) hudSceneTotal.textContent = String(scenes.length).padStart(2, '0');

  function setScene(el) {
    if (hudSceneNum) hudSceneNum.textContent = el.getAttribute('data-scene');
    if (hudSceneLabel) hudSceneLabel.textContent = el.getAttribute('data-scene-label') || '';
  }
  function updateSceneFromScroll() {
    if (!scenes.length) return;
    var probe = window.scrollY + window.innerHeight * 0.5;
    var current = scenes[0];
    for (var i = 0; i < scenes.length; i++) {
      if (scenes[i].offsetTop <= probe) current = scenes[i];
    }
    setScene(current);
  }
  window.addEventListener('scroll', updateSceneFromScroll, { passive: true });
  if (lenis) lenis.on('scroll', updateSceneFromScroll);
  updateSceneFromScroll();

  var hudProgressBar = document.getElementById('hudProgressBar');
  function updateProgressRing() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (hudProgressBar) hudProgressBar.style.strokeDashoffset = String(110 - 110 * progress);
  }
  window.addEventListener('scroll', updateProgressRing, { passive: true });
  if (lenis) lenis.on('scroll', updateProgressRing);
  updateProgressRing();

  /* ---------------------------------------------------------------------
     5. HERO TERMINAL TYPEWRITER
     --------------------------------------------------------------------- */
  var heroPromptText = document.getElementById('heroPromptText');
  if (heroPromptText) {
    var fullLine = 'whoami — Ronak Jaiswal, Shopify Ecommerce Developer';
    if (reducedMotion) {
      heroPromptText.textContent = fullLine;
    } else {
      var i = 0;
      (function typeNext() {
        heroPromptText.textContent = fullLine.slice(0, i);
        i++;
        if (i <= fullLine.length) setTimeout(typeNext, 26);
      })();
    }
  }

  /* ---------------------------------------------------------------------
     6. SIMPLE REVEALS + WORD CYCLER + MINI DEMOS + NODE MAP
        (independent of GSAP — these are small, dependency-free widgets)
     --------------------------------------------------------------------- */
  function initWordCycle(elId, interval) {
    var el = document.getElementById(elId);
    if (!el) return;
    var words = [];
    try { words = JSON.parse(el.getAttribute('data-cycle')); } catch (e) { return; }
    if (!words.length) return;
    var idx = 0;
    if (reducedMotion || !hasGSAP) {
      setInterval(function () { idx = (idx + 1) % words.length; el.textContent = words[idx]; }, interval);
      return;
    }
    setInterval(function () {
      idx = (idx + 1) % words.length;
      gsap.to(el, {
        opacity: 0, y: -6, duration: 0.25, ease: 'power2.in',
        onComplete: function () {
          el.textContent = words[idx];
          gsap.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
        }
      });
    }, interval);
  }

  function initWellnessDemo() {
    var demo = document.querySelector('[data-demo="wellness"]');
    if (!demo) return;
    var steps = demo.querySelectorAll('[data-step]');
    function show(n) {
      steps.forEach(function (s) { s.hidden = s.getAttribute('data-step') != n; });
    }
    demo.querySelectorAll('[data-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var current = btn.closest('[data-step]');
        var next = parseInt(current.getAttribute('data-step'), 10) + 1;
        show(next);
      });
    });
    var reset = demo.querySelector('[data-reset]');
    if (reset) reset.addEventListener('click', function () { show(1); });
  }

  function initJourneyDemo() {
    document.querySelectorAll('[data-demo="journey"]').forEach(function (demo) {
      var steps = demo.querySelectorAll('.journey-step');
      var fill = demo.querySelector('.journey-bar span');
      var detail = demo.querySelector('.process-detail');
      function activate(idx) {
        steps.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
        if (fill) fill.style.width = (((idx + 1) / steps.length) * 100) + '%';
        if (detail) {
          var desc = steps[idx].getAttribute('data-desc');
          if (desc) detail.textContent = desc;
        }
      }
      steps.forEach(function (step, i) {
        step.addEventListener('mouseenter', function () { activate(i); });
        step.addEventListener('focus', function () { activate(i); });
        step.addEventListener('click', function () { activate(i); });
      });
    });
  }

  function initNodeMap() {
    var detailTitle = document.querySelector('.node-detail-title');
    var detailDesc = document.querySelector('.node-detail-desc');
    var projectsList = document.getElementById('nodeDetailProjects');
    var nodes = document.querySelectorAll('.node[data-node]');
    var spokes = document.querySelectorAll('.spoke[data-node]');
    if (!nodes.length) return;

    var data = {
      shopify: ['SHOPIFY', 'Theme development, custom sections, apps & integrations, storefront performance — the core of every project on this page.', ['Biophoriaa', 'Ivoria', 'VJJ Global Bling', '+2 more']],
      javascript: ['JAVASCRIPT', 'Interactivity, custom storefront behaviour and the animation layer behind this portfolio itself.', ['This portfolio', 'All storefronts']],
      python: ['PYTHON', 'General-purpose backend scripting and application logic, used across non-Shopify web projects.', ['HR Management System']],
      django: ['DJANGO', 'Backend framework behind the HR Management System — models, auth, and admin-driven workflows.', ['HR Management System']],
      mern: ['MERN', 'MongoDB, Express, React and Node — used for full-stack JavaScript application work.', ['Technical projects']],
      mean: ['MEAN', 'MongoDB, Express, Angular and Node — an alternate full-stack JavaScript setup.', ['Technical projects']],
      sql: ['SQL', 'MySQL and PostgreSQL for relational data — product records and application data.', ['HR Management System']],
      seo: ['SEO', 'Technical and on-page SEO for ecommerce — product content, site structure and discoverability.', ['Buranshhh', 'Ivoria']],
      cro: ['CRO', 'Conversion-focused layout and content decisions across product and landing pages.', ['Ivoria', 'Biophoriaa']],
      marketing: ['DIGITAL MARKETING', 'Supporting campaigns and content alongside development, from a client-facing seat.', ['30+ brands as POC']]
    };

    function setActive(node) {
      nodes.forEach(function (n) { n.classList.toggle('is-active', n === node); n.setAttribute('aria-pressed', n === node ? 'true' : 'false'); });
      var key = node.getAttribute('data-node');
      spokes.forEach(function (s) { s.classList.toggle('is-active', s.getAttribute('data-node') === key); });
      var d = data[key];
      if (d && detailTitle && detailDesc) {
        detailTitle.textContent = d[0];
        detailDesc.textContent = d[1];
        if (projectsList && d[2]) projectsList.innerHTML = d[2].map(function (p) { return '<li>' + p + '</li>'; }).join('');
      }
    }
    nodes.forEach(function (node) {
      node.addEventListener('mouseenter', function () { setActive(node); });
      node.addEventListener('focus', function () { setActive(node); });
      node.addEventListener('click', function () { setActive(node); });
    });
  }

  initWordCycle('industryCycle', 2000);
  initWellnessDemo();
  initJourneyDemo();
  initNodeMap();

  if (hasGSAP && !reducedMotion) {
    var reveals = gsap.utils.toArray('.reveal-up');
    reveals.forEach(function (el, i) {
      var inHero = el.closest('.hero');
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
        delay: inHero ? 0.15 * i : 0,
        scrollTrigger: inHero ? null : { trigger: el, start: 'top 85%' }
      });
    });
  }
  if (!hasGSAP) {
    document.querySelectorAll('.reveal-up').forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; });
  }
  if (!hasGSAP) return; /* everything below depends on GSAP/ScrollTrigger */

  /* ---------------------------------------------------------------------
     7. HERO — page-load line wipe, then one scene transforming into the next
     --------------------------------------------------------------------- */
  if (!reducedMotion) {
    gsap.set('.hero-line', { yPercent: 115 });
    gsap.to('.hero-line', { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.12, delay: 0.5 });
  }
  var heroTl = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 }
  });
  heroTl
    .to('.hero-frame', { scale: 1.5, y: '-8%', rotateX: 14, opacity: 0, transformOrigin: '50% 100%', ease: 'none' }, 0)
    .to('.hero-title', { yPercent: -18, opacity: 0.15, ease: 'none' }, 0)
    .to('.hero-prompt, .hero-foot', { opacity: 0, y: -30, ease: 'none' }, 0)
    .to('.hero-icons', { opacity: 0, ease: 'none' }, 0)
    .to('.hero-scrollcue', { opacity: 0, ease: 'none' }, 0);

  /* ---------------------------------------------------------------------
     8. BIG-NUMBER COUNT (credibility)
     --------------------------------------------------------------------- */
  var bigNumber = document.getElementById('bigNumber');
  if (bigNumber) {
    var target = parseInt(bigNumber.getAttribute('data-count'), 10) || 0;
    var suffix = bigNumber.getAttribute('data-suffix') || '';
    var counter = { v: 0 };
    ScrollTrigger.create({
      trigger: '.credibility', start: 'top 70%', once: true,
      onEnter: function () {
        gsap.to(counter, {
          v: target, duration: 1.8, ease: 'power2.out',
          onUpdate: function () { bigNumber.textContent = Math.round(counter.v) + suffix; }
        });
      }
    });
  }

  /* ---------------------------------------------------------------------
     9. RESPONSIVE CHOREOGRAPHY
     --------------------------------------------------------------------- */
  ScrollTrigger.matchMedia({

    '(min-width: 821px)': function () {

      gsap.timeline({
        scrollTrigger: { trigger: '.credibility-pin', start: 'top top', end: '+=130%', pin: true, scrub: 0.6 }
      })
        .from('.brand-mark', { opacity: 0, y: 40, stagger: 0.04, ease: 'none' }, 0)
        .to('.brand-mark', { y: -70, ease: 'none' }, 0)
        .from('.credibility-stats li', { opacity: 0, y: 20, stagger: 0.08, ease: 'none' }, 0.15);

      /* -- selected work: ONE unified "terminal boot" reveal for every
         project — a top-down scanline wipe with a brief glow flash,
         identical treatment across all five so the shelf reads as one
         consistent system rather than five different tricks -- */
      function bootTimeline(frame, media, info) {
        var tl = gsap.timeline({ paused: true });
        tl.fromTo(frame,
            { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.4 },
            { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, ease: 'none' }, 0)
          .fromTo(frame, { boxShadow: '0 0 0 1px rgba(155,107,255,.9), 0 40px 90px -30px rgba(0,0,0,.7)' },
            { boxShadow: '0 0 0 1px rgba(155,107,255,.35), 0 40px 90px -30px rgba(0,0,0,.7)', ease: 'none' }, 0)
          .from(media, { scale: 1.08, ease: 'none' }, 0)
          .from(info, { opacity: 0, y: 45, ease: 'none' }, 0.35);
        return tl;
      }

      gsap.utils.toArray('.project').forEach(function (project) {
        var stage = project.querySelector('.project-stage');
        var frame = project.querySelector('.project-frame');
        var media = project.querySelector('.project-frame-media img');
        var info = project.querySelector('.project-info');
        var tl = bootTimeline(frame, media, info);

        ScrollTrigger.create({
          trigger: stage, start: 'top top', end: '+=90%',
          pin: true, scrub: 0.6, animation: tl
        });
      });

      /* -- process: gentle reveal for the interactive journey block -- */
      gsap.from('.process-demo', {
        opacity: 0, y: 30, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: '.process-demo', start: 'top 82%' }
      });

      /* -- beyond shopify: HR window + chips stagger in -- */
      gsap.from('.beyond-chips li', {
        opacity: 0, y: 14, stagger: 0.04, duration: 0.5, ease: 'power2.out',
        scrollTrigger: { trigger: '.beyond-chips', start: 'top 85%' }
      });
      gsap.from('.hr-window', {
        opacity: 0, x: 40, duration: 0.9, ease: 'power2.out',
        scrollTrigger: { trigger: '.hr-system', start: 'top 78%' }
      });
      gsap.from('.hr-system-info > *', {
        opacity: 0, y: 20, stagger: 0.08, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: '.hr-system', start: 'top 78%' }
      });

      /* -- skills: node map draws in, toolkit staggers --
         IMPORTANT: .spoke and .node are positioned with a CSS transform
         (rotate + translate for the radial layout). GSAP-animating scale/x/y
         on those same elements would set an inline transform and silently
         wipe out that positioning (and the click hit-box along with it) —
         so the reveal only touches width/opacity, never transform. */
      gsap.from('.spoke', {
        width: 0, stagger: 0.05, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: '.node-map', start: 'top 75%' }
      });
      gsap.from('.node, .node-center', {
        opacity: 0, stagger: 0.04, duration: 0.5, ease: 'power2.out',
        scrollTrigger: { trigger: '.node-map', start: 'top 75%' }
      });
      gsap.from('.toolkit-group', {
        opacity: 0, y: 24, stagger: 0.08, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: '.toolkit', start: 'top 85%' }
      });

      /* -- approach: chapters stagger in -- */
      gsap.from('.boe-chapter', {
        opacity: 0, y: 30, stagger: 0.12, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: '.approach-section', start: 'top 78%' }
      });

      /* -- experience -- */
      gsap.from('.exp-item', {
        opacity: 0, y: 30, stagger: 0.12, ease: 'power2.out', duration: 0.8,
        scrollTrigger: { trigger: '.exp-list', start: 'top 80%' }
      });

      /* -- contact -- */
      gsap.from('.contact-line', {
        yPercent: 110, stagger: 0.08, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.contact-headline', start: 'top 85%' }
      });
      gsap.from('.contact-links li', {
        opacity: 0, y: 14, stagger: 0.06, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: '.contact-links', start: 'top 90%' }
      });
    },

    '(max-width: 820px)': function () {
      gsap.utils.toArray('.project').forEach(function (project) {
        gsap.from(project.querySelector('.project-frame'), {
          opacity: 0, y: 40, duration: 0.8, ease: 'power2.out',
          scrollTrigger: { trigger: project, start: 'top 80%' }
        });
        gsap.from(project.querySelector('.project-info'), {
          opacity: 0, y: 24, duration: 0.7, ease: 'power2.out', delay: 0.1,
          scrollTrigger: { trigger: project, start: 'top 75%' }
        });
      });

      gsap.from('.credibility-stats li', {
        opacity: 0, y: 16, stagger: 0.08, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: '.credibility-stats', start: 'top 90%' }
      });
      gsap.from('.boe-chapter', {
        opacity: 0, y: 20, stagger: 0.1, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: '.approach-section', start: 'top 85%' }
      });
      gsap.from('.hr-window, .hr-system-info', {
        opacity: 0, y: 20, stagger: 0.1, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: '.hr-system', start: 'top 85%' }
      });
      gsap.from('.node, .node-center', {
        opacity: 0, stagger: 0.04, duration: 0.5, ease: 'power2.out',
        scrollTrigger: { trigger: '.skills-section', start: 'top 80%' }
      });
      gsap.from('.toolkit-group', {
        opacity: 0, y: 16, stagger: 0.06, duration: 0.5, ease: 'power2.out',
        scrollTrigger: { trigger: '.toolkit', start: 'top 85%' }
      });
      gsap.from('.exp-item', {
        opacity: 0, y: 20, stagger: 0.1, ease: 'power2.out', duration: 0.7,
        scrollTrigger: { trigger: '.exp-list', start: 'top 85%' }
      });
      gsap.from('.contact-line', {
        opacity: 0, y: 24, stagger: 0.08, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: '.contact-headline', start: 'top 85%' }
      });
    }
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
