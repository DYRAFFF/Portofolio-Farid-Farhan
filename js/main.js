(function () {
  'use strict';

  var d = document;
  var h = d.documentElement;
  var $ = function (s, ctx) { return (ctx || d).querySelector(s); };
  var $$ = function (s, ctx) { return [].slice.call((ctx || d).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = window.requestAnimationFrame;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) { }
    return null;
  }

  /* ---------- Optional sections hiding if placeholder links remain ---------- */
  $$('a[href*="GANTI-"]').forEach(function (a) { a.hidden = true; });
  $$('[data-opt]').forEach(function (s) {
    if (!s.querySelector('a:not([hidden])')) s.hidden = true;
  });

  /* ---------- Cache original Indonesian HTML for i18n BEFORE text splitting ---------- */
  var i18nEls = $$('[data-i18n]');
  i18nEls.forEach(function (el) {
    el.setAttribute('data-id', el.innerHTML);
  });
  var idTitle = d.title;

  /* ---------- 1. Staggered Vertical Rolling Text ---------- */
  function splitRolling(el) {
    var target = el.querySelector('[data-i18n]') || el;
    var text = (target.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    el.setAttribute('aria-label', text);
    target.textContent = '';

    var idx = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === ' ') {
        var sp = d.createElement('span');
        sp.className = 'rt-space';
        sp.setAttribute('aria-hidden', 'true');
        sp.innerHTML = '&nbsp;';
        target.appendChild(sp);
      } else {
        var wrap = d.createElement('span');
        wrap.className = 'rt-char';
        wrap.setAttribute('aria-hidden', 'true');
        wrap.style.setProperty('--i', idx++);

        var top = d.createElement('span');
        top.className = 'rt-top';
        top.textContent = ch;

        var bot = d.createElement('span');
        bot.className = 'rt-bot';
        bot.textContent = ch;

        wrap.appendChild(top);
        wrap.appendChild(bot);
        target.appendChild(wrap);
      }
    }
  }

  function initRollingTexts() {
    if (reduce) return;
    $$('.rolling-text').forEach(splitRolling);
  }

  /* ---------- 2. Word-by-Word Scroll Scrub (Editorial Intro) ---------- */
  var introScrubST = null;

  function initWordScrub() {
    var el = $('#intro-scrub');
    if (!el) return;
    if (introScrubST) {
      introScrubST.kill();
      introScrubST = null;
    }

    // Wrap text nodes into word spans while preserving <span class="accent">
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = d.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(d.createTextNode(part));
              return;
            }
            var w = d.createElement('span');
            w.className = 'scrub-word';
            w.textContent = part;
            frag.appendChild(w);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1 && !child.classList.contains('scrub-word')) {
          walk(child);
        }
      });
    })(el);

    var words = $$('.scrub-word', el);
    if (!words.length) return;

    if (reduce || !hasGsap) {
      words.forEach(function (w) { w.style.opacity = '1'; });
      return;
    }

    gsap.set(words, { opacity: 0.16 });
    var tw = gsap.to(words, {
      opacity: 1,
      ease: 'none',
      stagger: 0.05,
      scrollTrigger: {
        trigger: el,
        start: 'top 84%',
        end: 'bottom 46%',
        scrub: 0.55
      }
    });
    introScrubST = tw.scrollTrigger;
  }

  /* ---------- 3. Lenis Smooth Scroll + Smart Anchor Navigation ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function loop(t) { lenis.raf(t); raf(loop); })(0);
    }
    $$('textarea').forEach(function (t) { t.setAttribute('data-lenis-prevent', ''); });
  }

  function scrollToTarget(href) {
    var footer = $('#kontak');
    var targetY = 0;

    if (href === '#top') {
      targetY = 0;
    } else if (href === '#kontak' && footer && getComputedStyle(footer).position === 'sticky') {
      targetY = d.documentElement.scrollHeight - window.innerHeight;
    } else {
      var targetEl = href && href.length > 1 ? $(href) : null;
      if (!targetEl) return;
      if (lenis) {
        lenis.scrollTo(targetEl, { offset: -16 });
        return;
      }
      targetEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      return;
    }

    if (lenis) {
      lenis.scrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  /* ---------- 4. Floating 3-Zone Logo & Glassmorphic Quick Menu ---------- */
  var floatWrap = $('#floating-logo');
  var floatBtn = $('#floating-logo-btn');
  var floatTip = $('#floating-logo-tip');
  var quickMenu = $('#quick-menu');
  var currentZone = 'hero';

  function setQuickMenu(open) {
    if (!floatWrap) return;
    floatWrap.classList.toggle('is-open', open);
    if (floatBtn) floatBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (quickMenu) quickMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    updateFloatTip();
  }

  function updateFloatTip() {
    if (!floatTip) return;
    if (floatWrap.classList.contains('is-open')) {
      floatTip.textContent = 'CLOSE';
    } else if (currentZone === 'hero') {
      floatTip.textContent = 'HOME';
    } else if (currentZone === 'footer') {
      floatTip.textContent = 'TOP';
    } else {
      floatTip.textContent = 'MENU';
    }
  }

  if (floatBtn) {
    floatBtn.addEventListener('click', function () {
      if (currentZone === 'hero' || currentZone === 'footer') {
        setQuickMenu(false);
        scrollToTarget('#top');
      } else {
        setQuickMenu(!floatWrap.classList.contains('is-open'));
      }
    });
  }

  d.addEventListener('click', function (e) {
    if (floatWrap && floatWrap.classList.contains('is-open') && !floatWrap.contains(e.target)) {
      setQuickMenu(false);
    }
  });

  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      setQuickMenu(false);
      setMobileDrawer(false);
    }
  });

  /* ---------- 5. Mobile Fullscreen Drawer ---------- */
  var mobToggle = $('#mobile-toggle');
  var mobDrawer = $('#mobile-drawer');

  function setMobileDrawer(open) {
    if (!mobToggle || !mobDrawer) return;
    mobToggle.classList.toggle('is-open', open);
    mobDrawer.classList.toggle('is-open', open);
    mobToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    d.body.classList.toggle('menu-open', open);
    if (lenis) {
      if (open) lenis.stop();
      else lenis.start();
    }
  }

  if (mobToggle) {
    mobToggle.addEventListener('click', function () {
      setMobileDrawer(!mobDrawer.classList.contains('is-open'));
    });
  }

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (!href || href === '#') return;
      e.preventDefault();
      setQuickMenu(false);
      setMobileDrawer(false);
      scrollToTarget(href);
    });
  });

  /* ---------- 6. Scroll Listener: Progress Bar, Hero Culling, 3-Zone Floating Logo & Nav Spy ---------- */
  var progressBar = $('#scroll-progress');
  var heroEl = $('.hero');
  var quickLinks = $$('.quick-nav a[href^="#"]');
  var spySections = quickLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);

  function onScroll() {
    var y = window.scrollY;
    var vh = window.innerHeight;
    var maxScroll = Math.max(1, d.documentElement.scrollHeight - vh);

    // Progress bar
    if (progressBar) {
      var pct = Math.min(100, Math.max(0, (y / maxScroll) * 100));
      progressBar.style.width = pct + '%';
    }

    // Hero visibility culling when completely covered by .layout__main (desktop sticky mode)
    if (heroEl && window.innerWidth >= 960) {
      heroEl.style.visibility = y > heroEl.offsetHeight + 80 ? 'hidden' : 'visible';
    } else if (heroEl) {
      heroEl.style.visibility = 'visible';
    }

    // Floating Logo 3 zones
    if (floatWrap) {
      var nextZone = 'floating';
      if (y < vh * 0.58) {
        nextZone = 'hero';
      } else if (y >= maxScroll - 220) {
        nextZone = 'footer';
      }

      if (nextZone !== currentZone) {
        currentZone = nextZone;
        floatWrap.classList.remove('is-hero', 'is-floating', 'is-footer');
        floatWrap.classList.add('is-' + currentZone);
        if (currentZone !== 'floating') setQuickMenu(false);
        updateFloatTip();
      }
    }

    // Quick Menu active section spy
    var activeId = '#top';
    var triggerY = vh * 0.4;
    if (y >= maxScroll - 140) {
      activeId = '#kontak';
    } else {
      spySections.forEach(function (sec) {
        if (sec.id === 'kontak') return;
        var rect = sec.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom > 80) {
          activeId = '#' + sec.id;
        }
      });
    }
    quickLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === activeId);
    });
  }

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- 7. Theme Toggle (View Transitions Circular Sweep) ---------- */
  var themeIcons = $$('.js-theme-icon');

  function syncThemeIcons() {
    var isDark = h.getAttribute('data-theme') !== 'light';
    themeIcons.forEach(function (ic) {
      ic.textContent = isDark ? 'light_mode' : 'dark_mode';
    });
  }

  function applyTheme(next) {
    h.setAttribute('data-theme', next);
    store('theme', next);
    syncThemeIcons();
  }

  $$('.js-theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = h.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      if (!d.startViewTransition || reduce) {
        applyTheme(next);
        return;
      }

      var rect = btn.getBoundingClientRect();
      var x = rect.left + rect.width / 2;
      var y = rect.top + rect.height / 2;
      var endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      var tr = d.startViewTransition(function () {
        applyTheme(next);
      });

      tr.ready.then(function () {
        d.documentElement.animate(
          {
            clipPath: [
              'circle(0px at ' + x + 'px ' + y + 'px)',
              'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'
            ]
          },
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      });
    });
  });
  syncThemeIcons();

  /* ---------- 8. Bilingual Language Switch (ID / EN) ---------- */
  function swapLang(lang) {
    i18nEls.forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = lang === 'en' && window.I18N && window.I18N.en[key] != null
        ? window.I18N.en[key]
        : el.getAttribute('data-id');
      if (val != null) el.innerHTML = val;
    });

    d.title = lang === 'en' && window.I18N ? window.I18N.en.title : idTitle;
    h.lang = lang;
    store('lang', lang);

    // Keep GPA formatted consistently as 3.97/4.00
    var gpaEl = $('[data-count="3.97"]');
    if (gpaEl) {
      gpaEl.textContent = '3.97/4.00';
    }

    initRollingTexts();
    initWordScrub();
    if (hasGsap) ScrollTrigger.refresh();
  }

  function setLang(lang, animate) {
    if (!animate || reduce) {
      swapLang(lang);
      return;
    }
    i18nEls.forEach(function (el) { el.classList.add('sw-out'); });
    setTimeout(function () {
      swapLang(lang);
      i18nEls.forEach(function (el) { el.classList.remove('sw-out'); });
    }, 150);
  }

  $$('.js-lang-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLang(h.lang === 'id' ? 'en' : 'id', true);
    });
  });

  /* ---------- 9. Scroll-Pinned Featured Work Switcher (#proyek) ---------- */
  var workItems = $$('.work-item');
  var workTabs = $$('.work-tab');
  var workCounter = $('#work-counter');
  var workBar = $('#work-bar-fill');
  var activeWorkIdx = 0;
  var workST = null;

  function setWorkSlide(idx) {
    idx = Math.max(0, Math.min(workItems.length - 1, idx));
    if (idx === activeWorkIdx && workItems[idx] && workItems[idx].classList.contains('is-active')) {
      return;
    }
    activeWorkIdx = idx;
    workItems.forEach(function (item, i) {
      item.classList.toggle('is-active', i === idx);
    });
    workTabs.forEach(function (tab, i) {
      tab.classList.toggle('is-active', i === idx);
      tab.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
    if (workCounter) {
      workCounter.textContent = '0' + (idx + 1) + ' / 0' + workItems.length;
    }
    if (workBar) {
      workBar.style.transform = 'scaleX(' + ((idx + 1) / workItems.length) + ')';
    }
  }

  if (workItems.length && hasGsap && !reduce && window.innerWidth >= 960) {
    workST = ScrollTrigger.create({
      trigger: '#work-pin',
      pin: true,
      scrub: 0.4,
      start: 'top top',
      end: '+=' + (workItems.length * 68) + '%',
      invalidateOnRefresh: true,
      onUpdate: function (self) {
        var idx = Math.min(workItems.length - 1, Math.floor(self.progress * workItems.length));
        setWorkSlide(idx);
      }
    });
  }

  workTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var idx = parseInt(tab.getAttribute('data-work-idx'), 10) || 0;
      setWorkSlide(idx);
      if (workST && lenis) {
        var span = workST.end - workST.start;
        var dest = workST.start + ((idx + 0.15) / workItems.length) * span;
        lenis.scrollTo(dest);
      }
    });
  });

  /* ---------- 10. Scroll-Pinned Auto-Expanding Services Accordion (#keahlian) ---------- */
  var serviceRows = $$('.service-row');
  var activeSvcIdx = 0;
  var manualOverrideUntil = 0;

  function openServiceRow(idx) {
    idx = Math.max(0, Math.min(serviceRows.length - 1, idx));
    activeSvcIdx = idx;
    serviceRows.forEach(function (row, i) {
      var open = i === idx;
      row.classList.toggle('is-open', open);
      var btn = $('.service-row__head', row);
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  serviceRows.forEach(function (row, idx) {
    var head = $('.service-row__head', row);
    if (!head) return;
    head.addEventListener('click', function () {
      manualOverrideUntil = Date.now() + 1800;
      if (row.classList.contains('is-open')) {
        row.classList.remove('is-open');
        head.setAttribute('aria-expanded', 'false');
      } else {
        openServiceRow(idx);
      }
    });
  });

  if (serviceRows.length && hasGsap && !reduce && window.innerWidth >= 960) {
    ScrollTrigger.create({
      trigger: '#services-pin',
      pin: true,
      scrub: 0.4,
      start: 'top top',
      end: '+=' + (serviceRows.length * 36) + '%',
      invalidateOnRefresh: true,
      onUpdate: function (self) {
        if (Date.now() < manualOverrideUntil) return;
        var idx = Math.min(serviceRows.length - 1, Math.floor(self.progress * serviceRows.length));
        if (idx !== activeSvcIdx) openServiceRow(idx);
      }
    });
  }

  /* Cursor-Following Floating Preview Card on Services Rows */
  var svcPreview = $('#svc-preview');
  var svcPreviewImg1 = $('#svc-preview-img-1');
  var svcPreviewImg2 = $('#svc-preview-img-2');
  var svcPreviewCap = $('#svc-preview-cap');

  if (svcPreview && !reduce && matchMedia('(hover: hover)').matches && window.innerWidth >= 960) {
    var px = 0, py = 0, ptx = 0, pty = 0, previewActive = false;

    serviceRows.forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        var raw = (row.getAttribute('data-preview') || '').trim();
        if (!raw) {
          previewActive = false;
          svcPreview.classList.remove('is-visible');
          return;
        }
        var srcs = raw.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
        var cap = row.getAttribute('data-preview-cap') || '';

        if (svcPreviewImg1 && srcs[0]) svcPreviewImg1.src = srcs[0];
        if (srcs.length > 1 && svcPreviewImg2) {
          svcPreviewImg2.src = srcs[1];
          svcPreviewImg2.hidden = false;
          svcPreview.classList.add('is-dual');
        } else if (svcPreviewImg2) {
          svcPreviewImg2.hidden = true;
          svcPreview.classList.remove('is-dual');
        }

        if (svcPreviewCap) svcPreviewCap.textContent = cap;
        previewActive = true;
        svcPreview.classList.add('is-visible');
      });
      row.addEventListener('mouseleave', function () {
        previewActive = false;
        svcPreview.classList.remove('is-visible');
      });
      row.addEventListener('mousemove', function (e) {
        var halfW = svcPreview.classList.contains('is-dual') ? 210 : 150;
        ptx = Math.min(window.innerWidth - halfW, e.clientX + halfW + 15);
        pty = Math.max(115, Math.min(window.innerHeight - 115, e.clientY - 24));
      });
    });

    (function trackPreview() {
      if (previewActive) {
        px += (ptx - px) * 0.14;
        py += (pty - py) * 0.14;
        svcPreview.style.left = px + 'px';
        svcPreview.style.top = py + 'px';
      }
      raf(trackPreview);
    })();
  }

  /* Copy Email Button in Footer */
  var copyBtn = $('#copy-email-btn');
  if (copyBtn) {
    var copyTimer = null;
    copyBtn.addEventListener('click', function () {
      var addr = copyBtn.getAttribute('data-email') || 'farid.farhan2019@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).catch(function () { });
      }
      copyBtn.classList.add('is-copied');
      copyBtn.textContent = h.lang === 'en' ? 'COPIED' : 'TERSALIN';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        copyBtn.classList.remove('is-copied');
        copyBtn.textContent = h.lang === 'en' ? 'COPY' : 'SALIN';
      }, 1800);
    });
  }

  /* ---------- 11. Reveal Observer (.rv) & Stats Count-Up ---------- */
  var rvEls = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    rvEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var rvIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          rvIo.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvEls.forEach(function (el) { rvIo.observe(el); });
  }

  $$('[data-count]').forEach(function (el) {
    var to = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var pad = parseInt(el.getAttribute('data-pad') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';

    function formatVal(v) {
      var str = dec > 0 ? v.toFixed(dec) : String(Math.round(v));
      if (pad > 0 && dec === 0) {
        while (str.length < pad) str = '0' + str;
      }
      return str + suffix;
    }

    if (reduce || !('IntersectionObserver' in window)) {
      el.textContent = formatVal(to);
      return;
    }

    el.textContent = formatVal(0);
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      var t0 = performance.now();
      (function step(now) {
        var p = Math.min((now - t0) / 1250, 1);
        var val = to * (1 - Math.pow(1 - p, 3));
        el.textContent = formatVal(val);
        if (p < 1) raf(step);
      })(t0);
    }, { threshold: 0.5 });
    io.observe(el);
  });

  /* ---------- 12. Adaptive Dual-Layer Custom Cursor ---------- */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth >= 960) {
    h.classList.add('has-custom-cursor');

    var ring = d.createElement('div');
    ring.className = 'cc-ring';
    var dot = d.createElement('div');
    dot.className = 'cc-dot';
    var label = d.createElement('div');
    label.className = 'cc-label';

    d.body.appendChild(ring);
    d.body.appendChild(dot);
    d.body.appendChild(label);

    var mx = -100, my = -100, rx = -100, ry = -100;

    addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
      ring.classList.add('on');
      dot.classList.add('on');

      var labeled = e.target.closest('[data-cursor]');
      var interactive = e.target.closest('a, button, input, textarea, .phys-tile');

      if (labeled) {
        label.textContent = labeled.getAttribute('data-cursor');
        label.classList.add('on');
        ring.classList.add('is-label');
        ring.classList.remove('is-link');
        dot.classList.add('is-label');
      } else if (interactive) {
        label.classList.remove('on');
        ring.classList.remove('is-label');
        ring.classList.add('is-link');
        dot.classList.remove('is-label');
      } else {
        label.classList.remove('on');
        ring.classList.remove('is-label', 'is-link');
        dot.classList.remove('is-label');
      }
    }, { passive: true });

    addEventListener('mousedown', function () { ring.classList.add('is-pressed'); });
    addEventListener('mouseup', function () { ring.classList.remove('is-pressed'); });
    d.addEventListener('mouseleave', function () {
      ring.classList.remove('on');
      dot.classList.remove('on');
      label.classList.remove('on');
    });

    (function cursorLoop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      label.style.left = rx + 'px';
      label.style.top = ry + 'px';
      raf(cursorLoop);
    })();
  }

  /* ---------- 13. Real-Time Jakarta Clock ---------- */
  var timeEl = $('#jkt-time');
  function updateClock() {
    if (!timeEl) return;
    var jkt = new Date().toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).replace('.', ':');
    timeEl.textContent = 'JKT ' + jkt + ' WIB';
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* ---------- 14. Formspree Contact Form ---------- */
  var cf = $('#cf');
  if (cf) {
    var endpoint = cf.getAttribute('data-endpoint') || '';
    var msgs = ['fm', 'fo', 'fx'].map(function (id) { return $('#' + id); }).filter(Boolean);
    function showMsg(id) {
      msgs.forEach(function (m) { m.hidden = m.id !== id; });
    }

    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = cf.elements;
      var name = f.n.value.trim();
      var email = f.e.value.trim();
      var msg = f.m.value.trim();

      if (!endpoint || endpoint.indexOf('GANTI-') > -1) {
        showMsg('fm');
        location.href = 'mailto:farid.farhan2019@gmail.com?subject=' +
          encodeURIComponent('Portofolio: ' + name) +
          '&body=' + encodeURIComponent(msg + '\n\n' + name + ' (' + email + ')');
        return;
      }

      var btn = cf.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name: name, email: email, message: msg })
      })
        .then(function (r) {
          if (!r.ok) throw new Error('failed');
          showMsg('fo');
          cf.reset();
        })
        .catch(function () {
          showMsg('fx');
        })
        .then(function () {
          if (btn) btn.disabled = false;
        });
    });
  }

  /* ---------- 15. Preloader + Hero Entrance Choreography & Parallax ---------- */
  function playHeroEntrance() {
    if (!hasGsap || reduce) return;
    gsap.from('.hero__masthead', {
      y: 36,
      opacity: 0,
      duration: 0.95,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
    gsap.from('.hero__subject img', {
      y: 44,
      opacity: 0,
      duration: 1.05,
      delay: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
    gsap.from('.hero__flank, .hero__actions', {
      y: 18,
      opacity: 0,
      duration: 0.8,
      stagger: 0.08,
      delay: 0.2,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  }

  /* Magazine-Cover Layered Scroll Parallax (Desktop) */
  if (hasGsap && !reduce && window.innerWidth >= 960 && $('.hero__masthead') && $('.hero__subject')) {
    gsap.to('.hero__masthead', {
      y: 64,
      ease: 'none',
      scrollTrigger: {
        trigger: '.layout__main',
        start: 'top bottom',
        end: 'top top',
        scrub: true
      }
    });
    gsap.to('.hero__subject', {
      y: -24,
      ease: 'none',
      scrollTrigger: {
        trigger: '.layout__main',
        start: 'top bottom',
        end: 'top top',
        scrub: true
      }
    });
  }

  function runPreloader() {
    var loader = $('#page-loader');
    var wall = $('.page-loader__wall');
    var countEl = $('#loader-count');

    if (!loader || reduce) {
      if (loader) loader.classList.add('is-done');
      return;
    }

    d.body.classList.add('is-loading');
    var finished = false;

    function finishLoader() {
      if (finished) return;
      finished = true;
      loader.classList.add('is-done');
      d.body.classList.remove('is-loading');
      playHeroEntrance();
      if (typeof window.__startTechDrop === 'function') window.__startTechDrop();
      if (hasGsap) ScrollTrigger.refresh();
    }

    // Fail-safe so loader never blocks
    setTimeout(finishLoader, 2400);

    if (hasGsap) {
      var counter = { val: 0 };
      var tl = gsap.timeline({ onComplete: finishLoader });
      tl.to(counter, {
        val: 100,
        duration: 0.8,
        ease: 'power2.inOut',
        onUpdate: function () {
          var n = Math.round(counter.val);
          if (countEl) countEl.textContent = (n < 10 ? '0' : '') + n + '%';
        }
      })
        .fromTo(wall, { yPercent: 100 }, { yPercent: 0, duration: 0.42, ease: 'power3.inOut' }, '-=0.1')
        .to(loader, { yPercent: -100, duration: 0.58, ease: 'power3.inOut' }, '-=0.08');
    } else {
      if (countEl) countEl.textContent = '100%';
      setTimeout(finishLoader, 450);
    }
  }

  /* ---------- 15b. Global Bottom Viewport 2D Gravity Physics (Matter.js) ---------- */
  (function initTechPhysics() {
    var arena = $('#tech-arena');
    var controls = $('#phys-controls');
    var resetBtn = $('#phys-reset');
    var toggleBtn = $('#phys-toggle');
    var toggleIcon = $('#phys-toggle-icon');
    var allTiles = arena ? $$('.phys-tile', arena) : [];

    if (!arena || !allTiles.length || reduce || !window.Matter) {
      if (arena) arena.hidden = true;
      if (controls) controls.hidden = true;
      return;
    }

    var Engine = Matter.Engine;
    var World = Matter.World;
    var Bodies = Matter.Bodies;
    var Body = Matter.Body;
    var Constraint = Matter.Constraint;
    var Runner = Matter.Runner;

    var engine = Engine.create({
      gravity: { x: 0, y: 1.15 }
    });
    var runner = Runner.create();
    var walls = [];
    var pairs = [];
    var started = false;
    var isHidden = false;
    var spawnTimers = [];

    // Active pointer drag state (non-blocking passthrough for rest of page)
    var dragPair = null;
    var dragConstraint = null;
    var dragPoint = { x: 0, y: 0 };

    function getActiveTiles() {
      if (window.innerWidth <= 768) {
        return allTiles.filter(function (el) { return !el.classList.contains('phys-tile--desktop'); });
      }
      return allTiles;
    }

    function getTileSize() {
      return window.innerWidth <= 768 ? 48 : 64;
    }

    function buildWalls() {
      if (walls.length) World.remove(engine.world, walls);
      var w = window.innerWidth;
      var hgt = window.innerHeight;
      var t = 100;
      walls = [
        // Viewport bottom floor
        Bodies.rectangle(w / 2, hgt + t / 2, w + t * 2, t, { isStatic: true, friction: 0.65 }),
        // Left wall
        Bodies.rectangle(-t / 2, hgt / 2 - 200, t, hgt + 1000, { isStatic: true }),
        // Right wall
        Bodies.rectangle(w + t / 2, hgt / 2 - 200, t, hgt + 1000, { isStatic: true }),
        // High ceiling so tossed tiles return naturally
        Bodies.rectangle(w / 2, -520, w + t * 2, t, { isStatic: true }),
        // Bottom-right bumper so mini Drop/Hide controls stay clear
        Bodies.rectangle(w - 50, hgt - 30, 100, 62, {
          isStatic: true,
          chamfer: { radius: 24 },
          friction: 0.1
        })
      ];

      // Center dome bumper on desktop so tiles roll cleanly around the FF. floating menu button
      if (w >= 960) {
        walls.push(
          Bodies.rectangle(w / 2, hgt - 44, 118, 92, {
            isStatic: true,
            chamfer: { radius: 42 },
            friction: 0.08
          })
        );
      }

      World.add(engine.world, walls);
    }

    function endDrag() {
      if (dragConstraint) {
        World.remove(engine.world, dragConstraint);
        dragConstraint = null;
      }
      if (dragPair) {
        dragPair.el.classList.remove('is-dragging');
        dragPair = null;
      }
    }

    function spawnTiles() {
      endDrag();
      spawnTimers.forEach(clearTimeout);
      spawnTimers = [];

      if (pairs.length) {
        World.remove(engine.world, pairs.map(function (p) { return p.body; }));
        pairs = [];
      }

      allTiles.forEach(function (el) {
        el.classList.remove('is-spawned', 'is-dragging');
      });

      var active = getActiveTiles();
      var w = window.innerWidth;
      var size = getTileSize();
      var pad = Math.max(size, w * 0.05);
      var usableW = Math.max(size * 2, w - pad * 2);

      // Shuffle drop sequence
      var order = active.map(function (_, i) { return i; });
      for (var i = order.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
      }

      order.forEach(function (tileIdx, step) {
        var el = active[tileIdx];
        var timer = setTimeout(function () {
          var lane = (step + 0.5) / active.length;
          var jitter = (Math.random() - 0.5) * Math.min(70, usableW * 0.1);
          var x = Math.max(size * 0.7, Math.min(w - size * 0.7, pad + lane * usableW + jitter));
          if (w >= 960 && Math.abs(x - w / 2) < 70) {
            x = x < w / 2 ? w / 2 - 82 : w / 2 + 82;
          }
          var y = -size - Math.random() * 110;

          var body = Bodies.rectangle(x, y, size, size, {
            chamfer: { radius: Math.round(size * 0.25) },
            restitution: 0.45,
            friction: 0.35,
            frictionAir: 0.012,
            density: 0.0022
          });
          Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.14);
          Body.setVelocity(body, { x: (Math.random() - 0.5) * 2.2, y: 1.5 });

          World.add(engine.world, body);
          el.classList.add('is-spawned');
          pairs.push({ el: el, body: body, size: size });
        }, step * 55);

        spawnTimers.push(timer);
      });
    }

    // Per-tile pointer grab so rest of viewport remains 100% clickable & scrollable
    allTiles.forEach(function (el) {
      el.addEventListener('pointerdown', function (e) {
        if (isHidden) return;
        var pair = null;
        for (var i = 0; i < pairs.length; i++) {
          if (pairs[i].el === el) { pair = pairs[i]; break; }
        }
        if (!pair) return;

        e.preventDefault();
        endDrag();
        dragPair = pair;
        dragPair.el.classList.add('is-dragging');
        dragPoint.x = e.clientX;
        dragPoint.y = e.clientY;

        dragConstraint = Constraint.create({
          pointA: dragPoint,
          bodyB: pair.body,
          stiffness: 0.22,
          damping: 0.08,
          length: 0
        });
        World.add(engine.world, dragConstraint);
      });
    });

    addEventListener('pointermove', function (e) {
      if (!dragConstraint) return;
      dragPoint.x = e.clientX;
      dragPoint.y = e.clientY;
    }, { passive: true });

    addEventListener('pointerup', endDrag);
    addEventListener('pointercancel', endDrag);
    addEventListener('blur', endDrag);

    function startPhysics() {
      if (started) return;
      started = true;
      buildWalls();
      Runner.run(runner, engine);
      spawnTiles();

      (function syncDom() {
        for (var i = 0; i < pairs.length; i++) {
          var p = pairs[i];
          var half = p.size / 2;
          var x = p.body.position.x - half;
          var y = p.body.position.y - half;
          p.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + p.body.angle.toFixed(3) + 'rad)';
        }
        raf(syncDom);
      })();

      var resizeTimer = null;
      addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          var w = window.innerWidth;
          var hgt = window.innerHeight;
          buildWalls();
          pairs.forEach(function (p) {
            var nx = Math.max(p.size / 2 + 8, Math.min(w - p.size / 2 - 8, p.body.position.x));
            var ny = Math.min(hgt - p.size / 2 - 4, p.body.position.y);
            Body.setPosition(p.body, { x: nx, y: ny });
          });
        }, 160);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (isHidden) {
          isHidden = false;
          arena.classList.remove('is-hidden');
          if (toggleIcon) toggleIcon.textContent = 'visibility_off';
        }
        if (!started) startPhysics();
        else spawnTiles();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        isHidden = !isHidden;
        arena.classList.toggle('is-hidden', isHidden);
        if (toggleIcon) toggleIcon.textContent = isHidden ? 'visibility' : 'visibility_off';
        if (isHidden) endDrag();
      });
    }

    // Trigger drop smoothly right after Preloader finishes
    window.__startTechDrop = function () {
      setTimeout(startPhysics, 450);
    };
  })();

  /* ---------- Boot ---------- */
  if (store('lang') === 'en') {
    swapLang('en');
  } else {
    initRollingTexts();
    initWordScrub();
  }

  runPreloader();

  addEventListener('load', function () {
    if (hasGsap) ScrollTrigger.refresh();
  });
})();
