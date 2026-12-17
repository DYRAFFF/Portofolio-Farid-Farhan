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

  /* ---------- Tema ---------- */
  var ti = $('#ti');
  function icon() { ti.textContent = h.getAttribute('data-theme') === 'dark' ? 'light_mode' : 'dark_mode'; }
  $('#theme').addEventListener('click', function () {
    var t = h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    h.setAttribute('data-theme', t);
    store('theme', t);
    icon();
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

  /* ---------- Animasi geser saat masuk layar (sekali per elemen) ---------- */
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

  /* ---------- Form kontak: Formspree, atau mailto kalau belum diisi ---------- */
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

  /* ---------- Skala otomatis di layar sangat lebar / saat browser di-zoom out ---------- */
  function fit() {
    var z = Math.min(window.innerWidth / 1920, 6);
    d.body.style.zoom = z < 1.05 ? 1 : z;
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

  /* Lenis: smooth scroll */
  if (!reduce && window.Lenis) {
    var lenis = new Lenis({ lerp: 0.1 });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function loop(t) { lenis.raf(t); requestAnimationFrame(loop); })(0);
    }
    // klik menu/anchor: geser halus lewat Lenis
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id === '#top') { e.preventDefault(); lenis.scrollTo(0); return; }
        var target = id.length > 1 ? $(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80 }); }
      });
    });
    // textarea tetap bisa discroll sendiri
    $$('textarea').forEach(function (t) { t.setAttribute('data-lenis-prevent', ''); });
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
    if (el._done) return; // sudah pernah muncul: langsung tampil
    gsap.set(words, { yPercent: 110 });
    el._st = ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: function () {
        el._done = true;
        gsap.to(words, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07 });
      }
    });
  }
  // dipanggil lagi setelah ganti bahasa (teks judul diganti)
  function reflowHeads() {
    if (!hasGsap || reduce) return;
    heads.forEach(function (el) { if (el.hasAttribute('data-i18n')) setupHeading(el); });
  }
  if (hasGsap && !reduce) {
    heads.forEach(setupHeading);
    addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ---------- Terapkan bahasa tersimpan (paling akhir) ---------- */
  if (store('lang') === 'en') setLang('en', false);
})();