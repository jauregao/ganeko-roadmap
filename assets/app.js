(function () {
  'use strict';

  var TRANS = 'grid-template-rows 260ms var(--ease-out), opacity 200ms var(--ease-out), margin-top 260ms var(--ease-out)';

  // Abre/fecha um bloco colapsável (mesmo padrão de estilo do site original).
  function setCollapsible(el, open, closedMargin) {
    el.style.display = 'grid';
    el.style.gridTemplateRows = open ? '1fr' : '0fr';
    el.style.opacity = open ? '1' : '0';
    el.style.marginTop = open ? '0px' : closedMargin + 'px';
    el.style.transition = TRANS;
  }

  function setChevron(btn, open) {
    var chev = btn.lastElementChild;
    if (chev) {
      chev.style.transform = 'rotate(' + (open ? 0 : -90) + 'deg)';
      chev.style.transition = 'transform 220ms var(--ease-spring)';
    }
  }

  // ---------- Tópicos (cards) ----------
  var heads = Array.prototype.slice.call(document.querySelectorAll('[data-node]'));
  var openTopic = null;

  function showTopic(id) {
    openTopic = id;
    heads.forEach(function (h) {
      var on = h.dataset.node === id;
      if (on) h.setAttribute('data-sel', 'true'); else h.removeAttribute('data-sel');
      setCollapsible(h.nextElementSibling, on, -4);
    });
    scheduleDraw();
  }

  function setUrl(id) {
    try {
      var u = new URL(location.href);
      if (id) u.searchParams.set('topic', id); else u.searchParams.delete('topic');
      history.replaceState(null, '', u.toString());
    } catch (e) { /* file:// pode recusar; ignora */ }
  }

  heads.forEach(function (h) {
    h.addEventListener('click', function () {
      var id = h.dataset.node;
      var next = openTopic === id ? null : id;
      showTopic(next);
      setUrl(next);
    });
  });

  // ---------- Nó da seção ("Sobre a seção") ----------
  document.querySelectorAll('[data-secnode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      setChevron(btn, open);
      setCollapsible(btn.nextElementSibling, open, -8);
      scheduleDraw();
    });
  });

  // ---------- Projeto prático ----------
  document.querySelectorAll('.gr-project__head').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      setChevron(btn, open);
      setCollapsible(btn.nextElementSibling, open, -4);
      scheduleDraw();
    });
  });

  // ---------- Linhas conectoras (SVG) ----------
  var svg = document.querySelector('svg[width="0"]');
  var container = svg ? svg.parentElement : null;
  var path = svg ? svg.querySelector('path') : null;
  var raf = 0, timer = 0;

  function draw() {
    if (!svg || !container || !path) return;
    var c = container.getBoundingClientRect();
    var d = [];
    container.querySelectorAll('[data-section]').forEach(function (sec) {
      var node = sec.querySelector('[data-secnode]');
      if (!node) return;
      var n = node.getBoundingClientRect();
      var ny = n.top + n.height / 2 - c.top;
      sec.querySelectorAll('[data-link="' + sec.dataset.section + '"]').forEach(function (card) {
        var head = card.querySelector('[data-node]') || card;
        var r = card.getBoundingClientRect();
        var hr = head.getBoundingClientRect();
        var cy = hr.top + hr.height / 2 - c.top;
        var x1, x2;
        if (r.right <= n.left + 1) { x1 = n.left - c.left - 0.5; x2 = r.right - c.left - 0.5; }
        else if (r.left >= n.right - 1) { x1 = n.right - c.left - 0.5; x2 = r.left - c.left - 0.5; }
        else return;
        var mx = (x1 + x2) / 2;
        d.push('M' + x1.toFixed(1) + ' ' + ny.toFixed(1) +
               'C' + mx.toFixed(1) + ' ' + ny.toFixed(1) + ' ' + mx.toFixed(1) + ' ' + cy.toFixed(1) +
               ' ' + x2.toFixed(1) + ' ' + cy.toFixed(1));
      });
    });
    svg.setAttribute('width', c.width);
    svg.setAttribute('height', c.height);
    path.setAttribute('d', d.join(''));
  }

  // Redesenha durante as transições de abrir/fechar e depois que terminam.
  function scheduleDraw() {
    var start = performance.now();
    cancelAnimationFrame(raf);
    (function tick() {
      draw();
      if (performance.now() - start < 420) raf = requestAnimationFrame(tick);
    })();
    clearTimeout(timer);
    timer = setTimeout(draw, 450);
  }

  window.addEventListener('resize', scheduleDraw);
  if (window.ResizeObserver && container) new ResizeObserver(scheduleDraw).observe(container);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleDraw);
  window.addEventListener('load', scheduleDraw);

  // ---------- Miniaturas: fallback para o favicon do site (igual ao original) ----------
  function thumbFallback(img) {
    var a = img.closest('a, .gr-ref, .gr-topicbody__ref');
    var link = a && (a.href ? a : a.querySelector('a'));
    var host;
    try { host = new URL(link.href).hostname; } catch (e) { return; }
    var ico = document.createElement('img');
    ico.alt = '';
    ico.width = 22;
    ico.height = 22;
    ico.loading = 'lazy';
    ico.referrerPolicy = 'no-referrer';
    ico.className = 'gr-thumb__icon';
    ico.src = 'https://www.google.com/s2/favicons?sz=64&domain=' + host;
    img.replaceWith(ico);
  }
  document.querySelectorAll('img.gr-thumb__img').forEach(function (img) {
    img.addEventListener('error', function () { thumbFallback(img); }, { once: true });
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) thumbFallback(img);
  });

  // ---------- Pílula do seletor de roadmaps ----------
  var pill = document.querySelector('.gr-switch__pill');
  var on = document.querySelector('.gr-switch__item[data-on]');
  function placePill() {
    if (!pill || !on) return;
    pill.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    pill.style.width = on.offsetWidth + 'px';
    pill.style.visibility = 'visible';
  }
  placePill();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placePill);
  window.addEventListener('resize', placePill);

  // ---------- Estado inicial (?topic=...) ----------
  var initial = new URLSearchParams(location.search).get('topic');
  if (initial && heads.some(function (h) { return h.dataset.node === initial; })) {
    showTopic(initial);
    var el = document.querySelector('[data-node="' + initial + '"]');
    if (el) setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 50);
  }
  scheduleDraw();
})();
