/* DEEP GREEN HOUSE — bilingual engine (EN/AR), policy contract:
   - Exactly ONE language visible at a time; every user-visible string swaps.
   - Swap via textContent from data-en/data-ar (never innerHTML, no markup in data values).
   - Placeholders: data-en-ph/data-ar-ph · aria-labels: data-en-aria/data-ar-aria · alt: data-en-alt/data-ar-alt.
   - <title> via html[data-title-en]/[data-title-ar].
   - html[lang] + html[dir] swap. localStorage key: 'gp-lang' (shared across all options).
   - URL override ?lang=ar|en wins for that load (QA/screenshots). window.gpSetLang exposed.
   - Toggle button #langToggle shows the OTHER language: EN mode -> عربي · AR mode -> English. */
(function () {
  var KEY = 'gp-lang';
  var ATTRS = { ph: 'placeholder', aria: 'aria-label', alt: 'alt' };

  function apply(lang) {
    lang = lang === 'ar' ? 'ar' : 'en';
    var root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    var title = root.getAttribute('data-title-' + lang);
    if (title) document.title = title;

    var nodes = document.querySelectorAll('[data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].getAttribute('data-' + lang);
      if (v !== null) nodes[i].textContent = v;
    }
    for (var k in ATTRS) {
      var els = document.querySelectorAll('[data-en-' + k + ']');
      for (var j = 0; j < els.length; j++) {
        var av = els[j].getAttribute('data-' + lang + '-' + k);
        if (av !== null) els[j].setAttribute(ATTRS[k], av);
      }
    }

    var btn = document.getElementById('langToggle');
    if (btn) {
      btn.textContent = lang === 'ar' ? 'English' : 'عربي';
      btn.setAttribute('lang', lang === 'ar' ? 'en' : 'ar');
      btn.setAttribute('dir', lang === 'ar' ? 'ltr' : 'rtl');
      btn.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    }

    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('gp:lang', { detail: lang }));
  }

  window.gpSetLang = apply;
  window.gpLang = function () { return document.documentElement.lang === 'ar' ? 'ar' : 'en'; };

  var lang = null;
  var m = /[?&]lang=(ar|en)(?:&|$)/.exec(window.location.search);
  if (m) lang = m[1];
  if (!lang) { try { lang = localStorage.getItem(KEY); } catch (e) {} }
  if (!lang && navigator.language && /^ar/i.test(navigator.language)) lang = 'ar'; /* first-visit hint only */
  apply(lang || 'en');

  var btn = document.getElementById('langToggle');
  if (btn) {
    btn.addEventListener('click', function () {
      apply(document.documentElement.lang === 'ar' ? 'en' : 'ar');
    });
  }
})();
