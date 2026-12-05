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

  var rms = Array.prototype.slice.call(document.querySelectorAll('.gr-rm'));
  var navItems = Array.prototype.slice.call(document.querySelectorAll('.gr-switch__item'));
  var heads = Array.prototype.slice.call(document.querySelectorAll('[data-node]'));
  var openTopic = null;
  var activeRm = rms[0];

  // ---------- URL ----------
  function setUrl(rmId, topicId) {
    try {
      var u = new URL(location.href);
      if (rmId && rmId !== 'ia') u.searchParams.set('r', rmId); else u.searchParams.delete('r');
      if (topicId) u.searchParams.set('topic', topicId); else u.searchParams.delete('topic');
      history.replaceState(null, '', u.toString());
    } catch (e) { /* file:// pode recusar; ignora */ }
  }

  // ---------- Tópicos (cards) ----------
  function showTopic(id) {
    openTopic = id;
    heads.forEach(function (h) {
      var on = h.dataset.node === id;
      if (on) h.setAttribute('data-sel', 'true'); else h.removeAttribute('data-sel');
      setCollapsible(h.nextElementSibling, on, -4);
    });
    scheduleDraw();
  }

  heads.forEach(function (h) {
    h.addEventListener('click', function () {
      var id = h.dataset.node;
      var next = openTopic === id ? null : id;
      showTopic(next);
      setUrl(activeRm.dataset.rm, next);
    });
  });

  // ---------- Nó da seção ("Sobre a seção") ----------
  document.querySelectorAll('[data-secnode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      setChevron(btn, open);
      var info = btn.nextElementSibling;
      setCollapsible(info, open, -8);
      // Abas novas: o painel "Sobre a seção" é maior, então a seção cresce para ele não cobrir o que vem abaixo.
      if (!btn.closest('[data-rm="ia"]')) {
        var box = btn.parentElement.parentElement;
        var need = 80 + btn.offsetHeight + 8 + info.firstElementChild.scrollHeight + 20;
        box.style.transition = 'height 260ms var(--ease-out)';
        box.style.height = (open ? Math.max(206, need) : 206) + 'px';
      }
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

  // ---------- Chips que abrem os painéis informativos ----------
  document.querySelectorAll('[data-panel]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var rm = chip.closest('.gr-rm');
      var willOpen = chip.getAttribute('aria-expanded') !== 'true';
      rm.querySelectorAll('[data-panel]').forEach(function (c) {
        var on = willOpen && c === chip;
        c.setAttribute('aria-expanded', on ? 'true' : 'false');
        c.classList.toggle('is-selected', on);
        var wrap = rm.querySelector('[data-panelwrap="' + c.dataset.panel + '"]');
        if (wrap) setCollapsible(wrap, on, -4);
      });
    });
  });

  // ---------- Linhas conectoras (SVG) ----------
  var raf = 0, timer = 0;

  function draw() {
    var container = activeRm.querySelector('[data-canvas]');
    if (!container) return;
    var svg = container.querySelector('svg');
    var path = svg.querySelector('path');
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

  // ---------- Seletor de roadmaps (abas) ----------
  var pill = document.querySelector('.gr-switch__pill');
  function placePill() {
    var on = document.querySelector('.gr-switch__item[data-on]');
    if (!pill || !on) return;
    pill.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    pill.style.width = on.offsetWidth + 'px';
    pill.style.visibility = 'visible';
  }

  function showRoadmap(id) {
    var target = rms.filter(function (r) { return r.dataset.rm === id; })[0] || rms[0];
    activeRm = target;
    rms.forEach(function (r) { r.hidden = r !== target; });
    navItems.forEach(function (a) {
      var on = a.dataset.rm === target.dataset.rm;
      if (on) { a.setAttribute('data-on', 'true'); a.setAttribute('aria-current', 'page'); }
      else { a.removeAttribute('data-on'); a.removeAttribute('aria-current'); }
    });
    placePill();
    scheduleDraw();
  }

  navItems.forEach(function (a) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (a.dataset.rm === activeRm.dataset.rm) return;
      showTopic(null);
      showRoadmap(a.dataset.rm);
      setUrl(a.dataset.rm, null);
      window.scrollTo(0, 0);
    });
  });

  window.addEventListener('resize', placePill);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placePill);

  // ---------- Estado inicial (?r=...&topic=...) ----------
  var params = new URLSearchParams(location.search);
  var initialTopic = params.get('topic');
  var topicHead = initialTopic && heads.filter(function (h) { return h.dataset.node === initialTopic; })[0];
  var initialRm = topicHead ? topicHead.closest('.gr-rm').dataset.rm : params.get('r');
  showRoadmap(initialRm || 'ia');
  if (topicHead) {
    showTopic(initialTopic);
    setTimeout(function () { topicHead.scrollIntoView({ block: 'center' }); }, 50);
  }

  // ---------- API usada pelo módulo de progresso ----------
  window.grApp = {
    // Vai para a aba, abre o tópico (ou projeto) e rola até ele.
    open: function (rmId, id) {
      var head = heads.filter(function (h) { return h.dataset.node === id; })[0];
      var proj = !head && document.querySelector('[data-project="' + id + '"]');
      if (!head && !proj) return;
      showRoadmap(rmId);
      var target;
      if (head) {
        showTopic(id);
        setUrl(rmId, id);
        target = head;
      } else {
        showTopic(null);
        var b = proj.querySelector('.gr-project__head');
        if (b.getAttribute('aria-expanded') !== 'true') b.click();
        setUrl(rmId, null);
        target = proj;
      }
      setTimeout(function () { target.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300);
    }
  };
})();
