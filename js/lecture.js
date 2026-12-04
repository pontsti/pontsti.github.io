/* Ponts TI — confort de lecture (décembre 2026)
   1) Articles : réglage de la taille du texte, mémorisé dans le navigateur.
      Les études montrent que la taille de texte idéale varie d'une personne à l'autre.
   2) Accueil : on affiche d'abord les 6 articles les plus récents (moins de choix à la fois). */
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

  var grid = document.querySelector('#articles .articles-grid');
  if (grid) {
    var cards = grid.querySelectorAll('.article-card');
    var shown = 6;
    if (cards.length > shown) {
      for (var i = shown; i < cards.length; i++) cards[i].hidden = true;
      var more = document.createElement('button');
      more.type = 'button';
      more.className = 'btn btn-more';
      more.textContent = 'Voir les ' + (cards.length - shown) + ' autres articles';
      more.addEventListener('click', function () {
        for (var j = shown; j < cards.length; j++) cards[j].hidden = false;
        var link = cards[shown].querySelector('a');
        more.remove();
        if (link) link.focus();
      });
      grid.parentNode.insertBefore(more, grid.nextSibling);
    }
  }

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
