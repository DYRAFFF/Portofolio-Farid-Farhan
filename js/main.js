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

  /* ---------- Form kontak (mailto) ---------- */
  var fs = $('#fs');
  $('#cf').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this.elements;
    var body = f.m.value.trim() + '\n\n' + f.n.value.trim() + ' (' + f.e.value.trim() + ')';
    fs.hidden = false;
    location.href = 'mailto:farid.farhan2019@gmail.com?subject=' +
      encodeURIComponent('Portofolio: ' + f.n.value.trim()) + '&body=' + encodeURIComponent(body);
  });

  /* ---------- Terapkan bahasa tersimpan (paling akhir) ---------- */
  if (store('lang') === 'en') setLang('en', false);
})();