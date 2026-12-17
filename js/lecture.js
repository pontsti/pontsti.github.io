/* Ponts TI — confort de lecture (décembre 2026)
   1) Articles : réglage de la taille du texte, mémorisé dans le navigateur.
      Les études montrent que la taille de texte idéale varie d'une personne à l'autre.
   2) Accueil : dans chaque groupe, les 4 articles les plus récents d'abord (moins de choix à la fois). */
(function () {
  var meta = document.querySelector('.article-page .article-meta');
  if (meta && document.querySelector('.article-full')) {
    var scales = [1, 1.12, 1.25];
    var labels = ['A', 'A+', 'A++'];
    var names = ['A : taille normale', 'A+ : texte plus grand', 'A++ : texte très grand'];
    var saved = 0;
    try { saved = parseInt(localStorage.getItem('pt-taille') || '0', 10) || 0; } catch (e) {}
    if (saved < 0 || saved > 2) saved = 0;
    var box = document.createElement('div');
    box.className = 'text-size';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Taille du texte');
    var label = document.createElement('span');
    label.textContent = 'Taille du texte :';
    box.appendChild(label);
    var buttons = [];
    var apply = function (i) {
      document.documentElement.style.setProperty('--k', scales[i]);
      buttons.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      try { localStorage.setItem('pt-taille', String(i)); } catch (e) {}
    };
    labels.forEach(function (text, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.setAttribute('aria-label', names[i]);
      b.addEventListener('click', function () { apply(i); });
      buttons.push(b);
      box.appendChild(b);
    });
    meta.parentNode.insertBefore(box, meta.nextSibling);
    apply(saved);
  }

  /* Accueil : dans chaque groupe d'articles, on montre d'abord les 4 plus récents
     (moins de choix à la fois : loi de Hick), avec un bouton pour voir les autres. */
  document.querySelectorAll('#articles .article-group').forEach(function (group) {
    var cards = group.querySelectorAll('.article-card');
    var shown = 4;
    if (cards.length <= shown) return;
    for (var i = shown; i < cards.length; i++) cards[i].hidden = true;
    var title = group.querySelector('.group-title');
    var name = title ? title.textContent.trim().toLowerCase() : '';
    var more = document.createElement('button');
    more.type = 'button';
    more.className = 'btn btn-group-more';
    var n = cards.length - shown;
    var txt = n === 1 ? "Voir l'autre article" : 'Voir les ' + n + ' autres articles';
    more.textContent = txt;
    if (name) more.setAttribute('aria-label', txt + ' : ' + name);
    more.addEventListener('click', function () {
      for (var j = shown; j < cards.length; j++) cards[j].hidden = false;
      var link = cards[shown].querySelector('a');
      more.remove();
      if (link) link.focus();
    });
    var grid = group.querySelector('.articles-grid');
    grid.parentNode.insertBefore(more, grid.nextSibling);
  });

  /* Sommaire automatique pour les articles longs (4 sections ou plus) :
     aide à voir la structure d'un coup d'œil et à aller directement à une partie. */
  var body = document.querySelector('.article-page .article-full');
  if (body) {
    var heads = body.querySelectorAll(':scope > h2');
    if (heads.length >= 4) {
      var nav = document.createElement('nav');
      nav.className = 'toc';
      nav.setAttribute('aria-labelledby', 'toc-title');
      var t = document.createElement('p');
      t.className = 'toc-title';
      t.id = 'toc-title';
      t.textContent = 'Dans cet article';
      nav.appendChild(t);
      var ol = document.createElement('ol');
      heads.forEach(function (h, i) {
        if (!h.id) h.id = 'section-' + (i + 1);
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent.replace(/^\s*\d+\.\s*/, '').trim();
        li.appendChild(a);
        ol.appendChild(li);
      });
      nav.appendChild(ol);
      body.insertBefore(nav, heads[0]);
    }
  }

  /* Liens qui s'ouvrent dans un nouvel onglet : prévenir les personnes qui utilisent un lecteur d'écran */
  document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
    var label = a.getAttribute('aria-label');
    if (label) {
      if (label.indexOf('nouvel onglet') === -1) a.setAttribute('aria-label', label + ' (s\'ouvre dans un nouvel onglet)');
    } else {
      var span = document.createElement('span');
      span.className = 'sr-only';
      span.textContent = ' (s\'ouvre dans un nouvel onglet)';
      a.appendChild(span);
    }
  });
})();

/* Page Liens utiles : recherche dans les liens (décembre 2026).
   Sans JavaScript, la boîte reste cachée et toutes les catégories restent utilisables. */
(function () {
  var box = document.querySelector('.link-search');
  if (!box) return;
  var input = document.getElementById('filtre-liens');
  var status = document.getElementById('filtre-statut');
  var groups = Array.prototype.slice.call(document.querySelectorAll('.ressource-accordion'));
  if (!input || !groups.length) return;
  box.hidden = false;
  function norm(t) { return (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  var data = groups.map(function (g) {
    var title = g.querySelector('summary h2');
    return { el: g, title: norm(title ? title.textContent : ''), items: Array.prototype.slice.call(g.querySelectorAll('.ressource-content li')).map(function (li) { return { el: li, text: norm(li.textContent) }; }) };
  });
  var timer;
  function apply() {
    var q = norm(input.value.trim());
    var total = 0;
    data.forEach(function (g) {
      if (!q) { g.el.hidden = false; g.el.open = false; g.items.forEach(function (it) { it.el.hidden = false; }); return; }
      var all = g.title.indexOf(q) !== -1, n = 0;
      g.items.forEach(function (it) { var ok = all || it.text.indexOf(q) !== -1; it.el.hidden = !ok; if (ok) n++; });
      g.el.hidden = n === 0; g.el.open = n > 0; total += n;
    });
    if (!q) { status.textContent = ''; return; }
    status.textContent = total === 0 ? 'Aucun lien trouvé. Essayez un autre mot.' : (total === 1 ? '1 lien trouvé.' : total + ' liens trouvés.');
  }
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(apply, 250); });
})();

/* Mode sombre au choix (décembre 2026) — bonnes pratiques :
   - clair par défaut (choix de Hilal) ; le thème choisi est appliqué dans le <head> avant l'affichage (pas de flash) ;
   - bouton au même endroit sur toutes les pages (en haut, WCAG 3.2.3) ;
   - le texte du bouton dit l'action ; pas d'aria-pressed quand le texte change (W3C, motif « bouton bascule ») ;
   - choix mémorisé et synchronisé entre les onglets ouverts. */
(function () {
  var root = document.documentElement;
  var header = document.querySelector('header.header .container');
  if (!header) return;
  var moon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var sun = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var bar = document.createElement('div'); bar.className = 'theme-bar';
  var b = document.createElement('button'); b.type = 'button'; b.className = 'theme-toggle';
  function isDark() { return root.getAttribute('data-theme') === 'dark'; }
  function render() { b.innerHTML = (isDark() ? sun + '<span>Désactiver le mode sombre</span>' : moon + '<span>Activer le mode sombre</span>'); }
  function set(dark) {
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    try { localStorage.setItem('pt-theme', dark ? 'dark' : 'light'); } catch (e) {}
    render();
  }
  b.addEventListener('click', function () { set(!isDark()); });
  window.addEventListener('storage', function (e) {
    if (e.key === 'pt-theme') { if (e.newValue === 'dark') root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme'); render(); }
  });
  render(); bar.appendChild(b); header.insertBefore(bar, header.firstChild);
})();

/* Accueil : recherche dans les articles (décembre 2026), sur le modèle de Liens utiles.
   Sans JavaScript, la boîte reste cachée et tous les articles restent visibles. */
(function () {
  var box = document.querySelector('.article-search');
  if (!box) return;
  var input = document.getElementById('filtre-articles');
  var status = document.getElementById('filtre-articles-statut');
  var cards = Array.prototype.slice.call(document.querySelectorAll('#articles .article-card'));
  if (!input || !cards.length) return;
  box.hidden = false;
  function norm(t) { return (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  var groups = Array.prototype.slice.call(document.querySelectorAll('#articles .article-group'));
  var extras = Array.prototype.slice.call(document.querySelectorAll('#articles .group-nav-list, #articles .group-next'));
  var data = cards.map(function (c) { return { el: c, text: norm(c.textContent + ' ' + (c.getAttribute('data-mots') || '')) }; });
  var timer;
  function apply() {
    var words = norm(input.value.trim()).split(/\s+/).filter(Boolean);
    var n = 0;
    data.forEach(function (d) {
      // Mots courts (IA, CV, TI) : mot entier seulement, pour éviter « ia » dans « spécialisation »
      var ok = words.every(function (w) { return w.length <= 3 ? new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)').test(d.text) : d.text.indexOf(w) !== -1; });
      d.el.hidden = !ok; if (ok) n++;
    });
    groups.forEach(function (g) { g.hidden = words.length > 0 && !g.querySelector('.article-card:not([hidden])'); });
    extras.forEach(function (e) { e.hidden = words.length > 0; });
    if (!words.length) { status.textContent = ''; return; }
    status.textContent = n === 0 ? 'Aucun article trouvé. Essayez un autre mot, ou consultez le lexique.' : (n === 1 ? '1 article trouvé.' : n + ' articles trouvés.');
  }
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(apply, 250); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Escape' && input.value) { input.value = ''; apply(); } });
})();
