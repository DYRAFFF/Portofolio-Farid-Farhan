(function () {
  'use strict';
  var d = document, h = d.documentElement;
  var $ = function (s) { return d.querySelector(s); };
  var $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = window.requestAnimationFrame;

  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { }
    return null;
  }

  /* ---------- Sembunyikan link yang masih "GANTI-..." ---------- */
  $$('a[href*="GANTI-"]').forEach(function (a) { a.hidden = true; });
  $$('[data-opt]').forEach(function (s) {
    if (!s.querySelector('a:not([hidden])')) s.hidden = true;
  });

  /* ---------- Tema (transisi menyapu dari atas kanan ke kiri bawah) ---------- */
  var ti = $('#ti');
  function icon() { ti.textContent = h.getAttribute('data-theme') === 'dark' ? 'light_mode' : 'dark_mode'; }

  function applyTheme(t) {
    h.setAttribute('data-theme', t);
    store('theme', t);
    icon();
  }

  $('#theme').addEventListener('click', function (e) {
    var next = h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';

    // Jika browser tidak mendukung View Transitions atau reduce motion aktif
    if (!d.startViewTransition || reduce) {
      applyTheme(next);
      return;
    }

    // Titik awal tepat di tombol tema (kanan atas)
    var rect = this.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;

    // Hitung radius maksimum sampai sudut kiri bawah layar
    var endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    var transition = d.startViewTransition(function () {
      applyTheme(next);
    });

    transition.ready.then(function () {
      d.documentElement.animate(
        {
          clipPath: [
            'circle(0px at ' + x + 'px ' + y + 'px)',
            'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'
          ]
        },
        {
          duration: 650,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    });
  });
  icon();

  /* ---------- Bahasa (ID default di HTML, EN di i18n.js) ---------- */
  var els = $$('[data-i18n]');
  els.forEach(function (e) { e.setAttribute('data-id', e.innerHTML); });
  var idTitle = d.title;

  function swap(l) {
    els.forEach(function (e) {
      var t = l === 'en' ? window.I18N.en[e.getAttribute('data-i18n')] : e.getAttribute('data-id');
      if (t != null) e.innerHTML = t;
    });
    d.title = l === 'en' ? window.I18N.en.title : idTitle;
    h.lang = l;
    store('lang', l);
    if (typeof reflowHeads === 'function') reflowHeads();
  }
  function setLang(l, animate) {
    if (!animate || reduce) { swap(l); return; }
    els.forEach(function (e) { e.classList.add('sw-out'); });
    setTimeout(function () {
      swap(l);
      els.forEach(function (e) { e.classList.remove('sw-out'); e.classList.add('sw-in'); });
      raf(function () { raf(function () { els.forEach(function (e) { e.classList.remove('sw-in'); }); }); });
    }, 150);
  }
  $('#lang').addEventListener('click', function () {
    setLang(h.lang === 'id' ? 'en' : 'id', true);
  });

  /* ---------- Navbar: efek scroll & active link (Scroll Spy akurat) ---------- */
  var header = $('.top');
  var navLinks = $$('nav a[href^="#"]');
  var sections = navLinks.map(function (a) {
    return $(a.getAttribute('href'));
  }).filter(Boolean);

  function updateNav() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 40);

    var current = '';
    var triggerLine = window.innerHeight * 0.35; // Garis patokan 35% dari atas layar

    sections.forEach(function (sec) {
      var rect = sec.getBoundingClientRect();
      // Jika bagian atas section sudah melewati garis patokan & bagian bawahnya belum lewat ke atas
      if (rect.top <= triggerLine && rect.bottom > 100) {
        current = '#' + sec.id;
      }
    });

    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === current);
    });
  }
  addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* ---------- Animasi geser saat masuk layar ---------- */
  var targets = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (e) { e.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (e) { io.observe(e); });
  }

  /* ---------- Spotlight metalik di kartu proyek & pendidikan ---------- */
  /* ---------- Spotlight metalik di kartu proyek & pendidikan ---------- */
  if (!reduce && matchMedia('(hover: hover)').matches) {
    $$('.pc, .ec').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    /* Ambient glow + Magnetic Cursor Ring */
    var glow = d.createElement('div');
    glow.className = 'cursor-glow';
    d.body.appendChild(glow);

    var ring = d.createElement('div');
    ring.className = 'c-ring';
    ring.innerHTML = '<span>VIEW</span>';
    d.body.appendChild(ring);

    var gx = 0, gy = 0, rx = 0, ry = 0, tx = 0, ty = 0;

    addEventListener('mousemove', function (e) {
      tx = e.clientX;
      ty = e.clientY;
      glow.style.opacity = '1';
      ring.classList.add('on');
    });

    addEventListener('mouseleave', function () {
      glow.style.opacity = '0';
      ring.classList.remove('on');
    });

    // Reaksi saat hover elemen interaktif & kartu proyek
    $$('a, button, .chip, input, textarea').forEach(function (el) {
      el.addEventListener('mouseenter', function () { ring.classList.add('is-hover'); });
      el.addEventListener('mouseleave', function () { ring.classList.remove('is-hover'); });
    });

    $$('.pc').forEach(function (card) {
      card.addEventListener('mouseenter', function () {
        ring.classList.remove('is-hover');
        ring.classList.add('is-view');
      });
      card.addEventListener('mouseleave', function () {
        ring.classList.remove('is-view');
      });
    });

    (function follow() {
      gx += (tx - gx) * 0.08;
      gy += (ty - gy) * 0.08;
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      glow.style.left = gx + 'px';
      glow.style.top = gy + 'px';
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      raf(follow);
    })();
  }

  /* ---------- Form kontak ---------- */
  var cf = $('#cf');
  var endpoint = cf.getAttribute('data-endpoint') || '';
  var msgs = ['fm', 'fo', 'fx'].map(function (id) { return $('#' + id); });
  function show(id) { msgs.forEach(function (m) { m.hidden = m.id !== id; }); }

  cf.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = cf.elements;
    var name = f.n.value.trim(), email = f.e.value.trim(), msg = f.m.value.trim();

    if (!endpoint || endpoint.indexOf('GANTI-') > -1) {
      show('fm');
      location.href = 'mailto:farid.farhan2019@gmail.com?subject=' +
        encodeURIComponent('Portofolio: ' + name) +
        '&body=' + encodeURIComponent(msg + '\n\n' + name + ' (' + email + ')');
      return;
    }

    var btn = cf.querySelector('button[type=submit]');
    btn.disabled = true;
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name: name, email: email, message: msg })
    })
      .then(function (r) { if (!r.ok) throw new Error('gagal'); show('fo'); cf.reset(); })
      .catch(function () { show('fx'); })
      .then(function () { btn.disabled = false; });
  });

  /* ---------- Skala otomatis saat browser di-zoom out / layar sangat lebar ---------- */
  function fit() {
    var z = Math.min(window.innerWidth / 1920, 6);
    d.body.style.zoom = z < 1.05 ? 1 : z;
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  fit();
  addEventListener('resize', fit);

  /* ---------- Hitung naik pada angka statistik ---------- */
  $$('[data-count]').forEach(function (el) {
    var to = parseFloat(el.getAttribute('data-count')), dec = +el.getAttribute('data-dec') || 0;
    var fmt = function (v) { return v.toFixed(dec).replace('.', ','); };
    if (reduce || !('IntersectionObserver' in window)) { el.textContent = fmt(to); return; }
    el.textContent = fmt(0);
    var o = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      o.disconnect();
      var t0 = performance.now();
      (function step(t) {
        var p = Math.min((t - t0) / 1400, 1), v = to * (1 - Math.pow(1 - p, 3));
        el.textContent = fmt(v);
        if (p < 1) raf(step);
      })(t0);
    }, { threshold: 0.6 });
    o.observe(el);
  });

  /* ---------- GSAP + ScrollTrigger + Lenis ---------- */
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  if (!reduce && window.Lenis) {
    var lenis = new Lenis({ lerp: 0.09 });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function loop(t) { lenis.raf(t); raf(loop); })(0);
    }
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id === '#top') { e.preventDefault(); lenis.scrollTo(0); return; }
        var target = id.length > 1 ? $(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80 }); }
      });
    });
    $$('textarea').forEach(function (t) { t.setAttribute('data-lenis-prevent', ''); });
  }

  /* Parallax halus pada foto hero */
  if (hasGsap && !reduce && $('.portrait')) {
    gsap.to('.portrait', {
      y: 36,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  /* Judul muncul per kata saat discroll */
  var heads = $$('h1, h2');
  function splitWords(el) {
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
            var w = d.createElement('span'), i = d.createElement('span');
            w.className = 'wd'; i.className = 'wi'; i.textContent = p;
            w.appendChild(i); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(el);
    el.classList.add('sp');
    return el.querySelectorAll('.wi');
  }
  function setupHeading(el) {
    if (el._st) { el._st.kill(); el._st = null; }
    var words = splitWords(el);
    if (el._done) return;
    gsap.set(words, { yPercent: 110 });
    el._st = ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: function () {
        el._done = true;
        gsap.to(words, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.06 });
      }
    });
  }
  function reflowHeads() {
    if (!hasGsap || reduce) return;
    heads.forEach(function (el) { if (el.hasAttribute('data-i18n')) setupHeading(el); });
  }
  if (hasGsap && !reduce) {
    heads.forEach(setupHeading);
    addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ---------- Terapkan bahasa tersimpan ---------- */
  if (store('lang') === 'en') setLang('en', false);

  /* ---------- 1. Jam Lokal Jakarta (Real-Time WIB) ---------- */
  var timeEl = $('#jkt-time');
  function updateClock() {
    if (!timeEl) return;
    var now = new Date();
    var jkt = now.toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).replace('.', ':');
    timeEl.textContent = 'JKT ' + jkt + ' WIB';
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* ---------- 2. Scroll Progress Bar ---------- */
  var progressBar = $('#scroll-progress');
  if (progressBar) {
    addEventListener('scroll', function () {
      var h = document.documentElement;
      var pct = (window.scrollY / (h.scrollHeight - h.clientHeight)) * 100;
      progressBar.style.width = Math.min(100, Math.max(0, pct)) + '%';
    }, { passive: true });
  }

  /* ---------- 3. GSAP: Staggered Hero Reveal & Parallax ---------- */
  if (window.gsap && !reduce) {
    // Parallax halus pada gambar proyek & foto profil
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      $$('.media img, .portrait img').forEach(function (img) {
        gsap.fromTo(img,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      });
    }
  }

  /* ---------- 4. GSAP: Horizontal Scroll Showcase (#proyek) ---------- */
  var workTrack = $('#work-track');
  var workBar = $('#work-bar-fill');
  var workCounter = $('#work-counter');
  var workSlides = $$('.work-slide');

  if (workTrack && window.gsap && window.ScrollTrigger && !reduce && window.innerWidth >= 900) {
    var totalSlides = workSlides.length;
    var scrollDist = function () {
      return Math.max(0, workTrack.scrollWidth - window.innerWidth + 120);
    };

    gsap.to(workTrack, {
      x: function () { return -scrollDist(); },
      ease: 'none',
      scrollTrigger: {
        trigger: '.work-pin',
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        end: function () { return '+=' + scrollDist(); },
        onUpdate: function (self) {
          if (workBar) {
            workBar.style.transform = 'scaleX(' + (0.12 + self.progress * 0.88) + ')';
          }
          if (workCounter) {
            var idx = Math.min(totalSlides, Math.floor(self.progress * totalSlides) + 1);
            workCounter.textContent = ('0' + idx).slice(-2) + ' / ' + ('0' + totalSlides).slice(-2);
          }
        }
      }
    });
  }
})();