/* Green Pharmaceutical — Option 1 bilingual engine (policy: design/bilingual-language-policy.md).
   ONE language visible at a time. Single header toggle button shows the OTHER language
   (EN mode → عربي · AR mode → English). Swaps html[lang]+[dir], <title>, and every node
   carrying data-en/data-ar (textContent), data-en-ph/-ar-ph (placeholder),
   data-en-aria/-ar-aria (aria-label), data-en-alt/-ar-alt (alt).
   Persists in localStorage 'gp-lang' (shared key). URL override ?lang=ar|en wins for the load.
   Tooling hook: window.gpSetLang('ar'|'en'). Default EN; first visit honors browser AR as a hint. */
(function () {
  var KEY = 'gp-lang';

  function apply(lang) {
    if (lang !== 'ar') lang = 'en';
    var root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    var i, els, v;
    els = document.querySelectorAll('[data-en]');
    for (i = 0; i < els.length; i++) {
      v = els[i].getAttribute(lang === 'ar' ? 'data-ar' : 'data-en');
      if (v !== null) els[i].textContent = v;
    }
    els = document.querySelectorAll('[data-en-ph]');
    for (i = 0; i < els.length; i++) {
      els[i].setAttribute('placeholder', els[i].getAttribute(lang === 'ar' ? 'data-ar-ph' : 'data-en-ph') || '');
    }
    els = document.querySelectorAll('[data-en-aria]');
    for (i = 0; i < els.length; i++) {
      els[i].setAttribute('aria-label', els[i].getAttribute(lang === 'ar' ? 'data-ar-aria' : 'data-en-aria') || '');
    }
    els = document.querySelectorAll('[data-en-alt]');
    for (i = 0; i < els.length; i++) {
      els[i].setAttribute('alt', els[i].getAttribute(lang === 'ar' ? 'data-ar-alt' : 'data-en-alt') || '');
    }

    /* toggle button: label is the OTHER language, in its own script */
    els = document.querySelectorAll('.lang-toggle');
    for (i = 0; i < els.length; i++) {
      els[i].setAttribute('lang', lang === 'ar' ? 'en' : 'ar');
      els[i].setAttribute('dir', lang === 'ar' ? 'ltr' : 'rtl');
    }

    /* document title */
    var t = root.getAttribute(lang === 'ar' ? 'data-title-ar' : 'data-title-en');
    if (t) document.title = t;

    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  window.gpSetLang = apply;

  function init() {
    var lang = null;
    try { lang = localStorage.getItem(KEY); } catch (e) {}
    if (lang !== 'en' && lang !== 'ar') {
      /* first visit: browser language is a hint only (policy §2) */
      lang = (/^ar\b/i.test(navigator.language || '')) ? 'ar' : 'en';
    }
    var m = (location.search || '').match(/[?&]lang=(en|ar)/);
    if (m) lang = m[1];
    apply(lang);
    var btns = document.querySelectorAll('.lang-toggle');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        apply(document.documentElement.getAttribute('lang') === 'ar' ? 'en' : 'ar');
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
