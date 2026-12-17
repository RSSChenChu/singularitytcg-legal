/* SingularityTCG legal pages: ES / EN switch (progressive enhancement).
   Loaded synchronously in <head> so the chosen language is applied before first paint.
   Without JS, <html> has no data-lang and both language blocks stay visible. */
(function () {
  'use strict';
  var d = document;
  var root = d.documentElement;
  var KEY = 'stcg-legal-lang';
  var esTitle = d.title;
  var PAGES = /^(index|privacy|terms|delete-account)\.html$/;

  function valid(l) { return l === 'es' || l === 'en'; }

  function fromQuery() {
    var m = /[?&]lang=(es|en)(?:&|$)/i.exec(location.search);
    return m ? m[1].toLowerCase() : null;
  }

  function stored() {
    try { var s = localStorage.getItem(KEY); return valid(s) ? s : null; } catch (e) { return null; }
  }

  function save(l) {
    try { localStorage.setItem(KEY, l); } catch (e) { /* private mode: ignore */ }
  }

  function apply(l) {
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    d.title = l === 'en' ? (root.getAttribute('data-title-en') || esTitle) : esTitle;
  }

  // Initial choice: ?lang= wins, then the old "#en" anchor, then the remembered choice.
  var initial = fromQuery() || (location.hash === '#en' ? 'en' : null) || stored() || 'es';
  apply(initial);

  function current() { return root.getAttribute('data-lang'); }

  function syncChrome() {
    var l = current();
    var toggles = d.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < toggles.length; i++) {
      var on = toggles[i].getAttribute('data-set-lang') === l;
      if (toggles[i].parentNode && toggles[i].parentNode.classList.contains('switch')) {
        toggles[i].setAttribute('aria-current', on ? 'true' : 'false');
      }
    }
    // Carry the language to the other legal pages.
    var links = d.querySelectorAll('a[href]');
    for (var j = 0; j < links.length; j++) {
      var a = links[j];
      var base = a.getAttribute('data-href');
      if (base === null) {
        var href = a.getAttribute('href');
        var page = href.split('#')[0].split('?')[0];
        if (!PAGES.test(page)) continue;
        base = href.replace(/\?[^#]*/, '');
        a.setAttribute('data-href', base);
      }
      if (l === 'en') {
        var parts = base.split('#');
        a.setAttribute('href', parts[0] + '?lang=en' + (parts[1] ? '#' + parts[1] : ''));
      } else {
        a.setAttribute('href', base);
      }
    }
  }

  function setLang(l, remember) {
    if (!valid(l)) return;
    apply(l);
    if (remember) save(l);
    syncChrome();
    try {
      var url = location.pathname + (l === 'en' ? '?lang=en' : '');
      history.replaceState(null, '', url);
    } catch (e) { /* file:// or sandboxed: ignore */ }
  }

  // A deep link to a section that only exists in the other language wins over the stored choice.
  function followHash(onLoad) {
    var id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { id = ''; }
    if (!id || id === 'top') return;
    if (id === 'en') {
      if (current() !== 'en') { apply('en'); syncChrome(); }
      return;
    }
    if (onLoad && fromQuery()) return;
    var target = d.getElementById(id);
    var block = target && target.closest ? target.closest('[data-l]') : null;
    if (block) {
      var bl = block.getAttribute('data-l');
      if (bl !== current()) {
        apply(bl);
        syncChrome();
        target.scrollIntoView();
      }
    }
  }

  window.addEventListener('hashchange', function () { followHash(false); });

  d.addEventListener('DOMContentLoaded', function () {
    followHash(true);

    d.addEventListener('click', function (ev) {
      var el = ev.target.closest ? ev.target.closest('[data-set-lang]') : null;
      if (!el) return;
      ev.preventDefault();
      setLang(el.getAttribute('data-set-lang'), true);
      window.scrollTo(0, 0);
    });

    syncChrome();
  });
})();
