/* OPTION 3 — EN/عربي toggle (policy contract: design/bilingual-language-policy.md).
   - ONE language visible at a time; the toggle swaps the whole surface.
   - html[lang] + html[dir] + <title> (html[data-title-en]/[data-title-ar]) swap together.
   - Strings: [data-en]/[data-ar] -> textContent (never innerHTML).
     Placeholders: [data-en-ph]/[data-ar-ph]. aria-labels: [data-en-aria]/[data-ar-aria].
     alt text: [data-en-alt]/[data-ar-alt].
   - Persistence: localStorage 'gp-lang' (the one shared key).
   - URL override ?lang=ar|en wins for that load (used by shot.mjs/QA) without persisting.
   - First visit may honor navigator.language (ar* -> AR) as a hint; stored choice always wins.
   - window.gpSetLang(lang) exposed for tooling. */
(function () {
  var KEY = 'gp-lang';

  function apply(lang, persist) {
    var root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';

    var title = root.getAttribute(lang === 'ar' ? 'data-title-ar' : 'data-title-en');
    if (title) document.title = title;

    document.querySelectorAll('[data-en]').forEach(function (el) {
      var txt = el.getAttribute(lang === 'ar' ? 'data-ar' : 'data-en');
      if (txt != null) el.textContent = txt;
    });
    document.querySelectorAll('[data-en-ph]').forEach(function (el) {
      var ph = el.getAttribute(lang === 'ar' ? 'data-ar-ph' : 'data-en-ph');
      if (ph != null) el.setAttribute('placeholder', ph);
    });
    document.querySelectorAll('[data-en-aria]').forEach(function (el) {
      var al = el.getAttribute(lang === 'ar' ? 'data-ar-aria' : 'data-en-aria');
      if (al != null) el.setAttribute('aria-label', al);
    });
    document.querySelectorAll('[data-en-alt]').forEach(function (el) {
      var alt = el.getAttribute(lang === 'ar' ? 'data-ar-alt' : 'data-en-alt');
      if (alt != null) el.setAttribute('alt', alt);
    });

    /* toggle label shows the OTHER language, in its own script */
    document.querySelectorAll('button.lang').forEach(function (btn) {
      btn.textContent = lang === 'ar' ? 'English' : 'عربي';
      btn.setAttribute('lang', lang === 'ar' ? 'en' : 'ar');
      btn.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    });

    if (persist !== false) {
      try { localStorage.setItem(KEY, lang); } catch (e) { /* file:// may block */ }
    }
  }

  window.gpSetLang = apply;

  function init() {
    var lang = null, fromUrl = false;
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q === 'ar' || q === 'en') { lang = q; fromUrl = true; }
    } catch (e) {}
    if (!lang) {
      try { var s = localStorage.getItem(KEY); if (s === 'ar' || s === 'en') lang = s; } catch (e) {}
    }
    if (!lang) {
      lang = ((navigator.language || '').toLowerCase().indexOf('ar') === 0) ? 'ar' : 'en';
    }
    document.querySelectorAll('button.lang').forEach(function (btn) {
      btn.addEventListener('click', function () {
        apply(document.documentElement.lang === 'ar' ? 'en' : 'ar');
      });
    });
    apply(lang, !fromUrl);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
