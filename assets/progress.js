/* Acompanhamento de progresso: status, datas, porcentagem e "continuar de onde parei".
   Guardado em localStorage e, opcionalmente, num arquivo JSON vinculado (File System Access API). */
(function () {
  'use strict';

  const LS_KEY = 'gr-progress-v1';
  const HAS_FS = !!(window.showSaveFilePicker && window.showOpenFilePicker);
  const FILE_TYPES = [{ description: 'JSON', accept: { 'application/json': ['.json'] } }];
  const LABEL = { none: 'Não iniciado', doing: 'Em andamento', done: 'Concluído' };
  const NEXT = { none: 'doing', doing: 'done', done: 'none' };

  const pad = (n) => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const dayNum = (s) => { const p = s.split('-').map(Number); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5); };
  const days = (n) => n + (n === 1 ? ' dia' : ' dias');
  const hhmm = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // ---------- Estado ----------
  const emptyState = () => ({ versao: 1, atualizadoEm: '', itens: {}, ultimoVisto: {} });
  let state = emptyState();

  function normalize(o) {
    const s = emptyState();
    if (!o || typeof o !== 'object') return s;
    if (o.itens && typeof o.itens === 'object') {
      Object.keys(o.itens).forEach((k) => {
        const v = o.itens[k];
        if (!v || typeof v !== 'object') return;
        s.itens[k] = {
          status: v.status === 'doing' || v.status === 'done' ? v.status : 'none',
          inicio: typeof v.inicio === 'string' ? v.inicio : '',
          fim: typeof v.fim === 'string' ? v.fim : '',
          visto: typeof v.visto === 'string' ? v.visto : '',
          mod: +v.mod || 0
        };
      });
    }
    if (o.ultimoVisto && typeof o.ultimoVisto === 'object') {
      Object.keys(o.ultimoVisto).forEach((k) => {
        const v = o.ultimoVisto[k];
        if (v && v.id) s.ultimoVisto[k] = { id: String(v.id), em: v.em || '' };
      });
    }
    s.atualizadoEm = typeof o.atualizadoEm === 'string' ? o.atualizadoEm : '';
    return s;
  }

  // Une dois estados: por item vale o mais recente (mod). diffB = o resultado difere de b.
  function merge(a, b) {
    const out = emptyState();
    let diffB = false;
    new Set(Object.keys(a.itens).concat(Object.keys(b.itens))).forEach((id) => {
      const x = a.itens[id], y = b.itens[id];
      const pick = !y || (x && x.mod > y.mod) ? x : y;
      out.itens[id] = pick;
      if (pick !== y) diffB = true;
    });
    new Set(Object.keys(a.ultimoVisto).concat(Object.keys(b.ultimoVisto))).forEach((id) => {
      const x = a.ultimoVisto[id], y = b.ultimoVisto[id];
      const pick = !y || (x && x.em > y.em) ? x : y;
      out.ultimoVisto[id] = pick;
      if (pick !== y) diffB = true;
    });
    out.atualizadoEm = a.atualizadoEm > b.atualizadoEm ? a.atualizadoEm : b.atualizadoEm;
    return { out, diffB };
  }

  function serialize() {
    const itens = {};
    Object.keys(state.itens).sort().forEach((id) => {
      const r = state.itens[id];
      if (r.status === 'none' && !r.visto) return;
      itens[id] = { status: r.status, inicio: r.inicio, fim: r.fim, visto: r.visto, mod: r.mod };
    });
    return { versao: 1, atualizadoEm: state.atualizadoEm, itens, ultimoVisto: state.ultimoVisto };
  }

  function loadLocal() {
    try { state = normalize(JSON.parse(localStorage.getItem(LS_KEY) || 'null')); } catch (e) { state = emptyState(); }
  }
  function persistLocal() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(serialize())); } catch (e) { /* cheio ou bloqueado */ }
  }
  function touch() {
    state.atualizadoEm = new Date().toISOString();
    persistLocal();
    queueWrite();
  }
  function rec(id) {
    if (!state.itens[id]) state.itens[id] = { status: 'none', inicio: '', fim: '', visto: '', mod: 0 };
    return state.itens[id];
  }

  // ---------- Itens (tópicos e projetos) ----------
  const rms = Array.prototype.slice.call(document.querySelectorAll('.gr-rm'));
  const items = [];
  const byId = {};

  rms.forEach((rm) => {
    rm.querySelectorAll('[data-node],[data-project]').forEach((node) => {
      const isTopic = node.hasAttribute('data-node');
      const id = isTopic ? node.dataset.node : node.dataset.project;
      const it = {
        id, rm: rm.dataset.rm, isTopic, node,
        root: isTopic ? node.closest('.gr-card') : node,
        sec: node.closest('[data-section]'),
        title: (isTopic ? node.querySelector('.gr-card__title') : node.querySelector('.gr-project__name')).textContent.trim()
      };
      items.push(it);
      byId[id] = it;
      buildItemUI(it);
    });
  });

  function buildItemUI(it) {
    // indicador / botão de status
    if (it.isTopic) {
      const dot = el('button', 'pg-dot');
      dot.type = 'button';
      dot.addEventListener('click', (e) => { e.stopPropagation(); setStatus(it.id, NEXT[statusOf(it.id)]); });
      it.node.appendChild(dot);
      it.dot = dot;
    } else {
      const head = it.node.querySelector('.gr-project__head');
      const dot = el('span', 'pg-dot pg-dot--static');
      dot.setAttribute('aria-hidden', 'true');
      head.insertBefore(dot, head.lastElementChild);
      it.dot = dot;
    }

    // caixa com status e datas dentro do corpo
    const body = it.isTopic
      ? it.node.nextElementSibling.querySelector('.gr-topicbody')
      : it.node.querySelector('.gr-project__head').nextElementSibling.firstElementChild.firstElementChild;
    if (!body) return;
    const box = el('div', 'pg-box');
    const seg = el('div', 'pg-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Status');
    it.segBtns = ['none', 'doing', 'done'].map((st) => {
      const b = el('button', null, LABEL[st]);
      b.type = 'button';
      b.dataset.st = st;
      b.addEventListener('click', () => setStatus(it.id, st));
      seg.appendChild(b);
      return b;
    });
    const lbI = el('label', null, 'Início ');
    it.ini = el('input');
    it.ini.type = 'date';
    it.ini.addEventListener('change', () => setDates(it.id, 'inicio', it.ini.value));
    lbI.appendChild(it.ini);
    const lbF = el('label', null, 'Fim ');
    it.fim = el('input');
    it.fim.type = 'date';
    it.fim.addEventListener('change', () => setDates(it.id, 'fim', it.fim.value));
    lbF.appendChild(it.fim);
    it.dur = el('span', 'pg-dur');
    box.append(seg, lbI, lbF, it.dur);
    body.appendChild(box);
  }

  const statusOf = (id) => (state.itens[id] ? state.itens[id].status : 'none');

  function setStatus(id, st) {
    const r = rec(id), t = today();
    r.status = st;
    if (st === 'none') { r.inicio = ''; r.fim = ''; }
    else if (st === 'doing') { if (!r.inicio) r.inicio = t; r.fim = ''; }
    else { if (!r.inicio) r.inicio = t; r.fim = r.fim || t; if (r.fim < r.inicio) r.fim = r.inicio; }
    const now = new Date();
    r.visto = now.toISOString();
    r.mod = now.getTime();
    state.ultimoVisto[byId[id].rm] = { id, em: r.visto };
    touch();
    renderAll();
  }

  function setDates(id, which, value) {
    const r = rec(id);
    r[which] = value;
    if (which === 'inicio') {
      if (value && r.status === 'none') r.status = 'doing';
      if (!value && r.status === 'doing') r.status = 'none';
      if (value && r.fim && r.fim < value) r.fim = value;
    } else {
      if (value) {
        r.status = 'done';
        if (!r.inicio || r.inicio > value) r.inicio = value;
      } else if (r.status === 'done') {
        r.status = r.inicio ? 'doing' : 'none';
      }
    }
    r.mod = Date.now();
    touch();
    renderAll();
  }

  function markSeen(id) {
    const r = rec(id), now = new Date().toISOString();
    r.visto = now;
    r.mod = Date.now();
    state.ultimoVisto[byId[id].rm] = { id, em: now };
    touch();
    renderAll();
  }

  // Registra "visto" quando um tópico/projeto é aberto (fase de captura: lê o estado antes do app mudar).
  document.addEventListener('click', (e) => {
    if (e.target.closest('.pg-dot')) return;
    const head = e.target.closest('[data-node]');
    if (head) {
      if (!head.hasAttribute('data-sel') && byId[head.dataset.node]) markSeen(head.dataset.node);
      return;
    }
    const pbtn = e.target.closest('.gr-project__head');
    if (pbtn && pbtn.getAttribute('aria-expanded') !== 'true') {
      const p = pbtn.closest('[data-project]');
      if (p && byId[p.dataset.project]) markSeen(p.dataset.project);
    }
  }, true);

  // ---------- Cálculos ----------
  function stats(list) {
    let done = 0, doing = 0;
    list.forEach((it) => { const s = statusOf(it.id); if (s === 'done') done++; else if (s === 'doing') doing++; });
    return { done, doing, total: list.length, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
  }

  function nextOf(list) {
    let last = -1, best = null;
    list.forEach((it, i) => {
      const r = state.itens[it.id];
      if (!r || r.status !== 'done') return;
      const key = (r.fim || '') + '|' + String(r.mod).padStart(15, '0');
      if (best === null || key > best) { best = key; last = i; }
    });
    for (let i = last + 1; i < list.length; i++) if (statusOf(list[i].id) !== 'done') return list[i];
    for (let i = 0; i < list.length; i++) if (statusOf(list[i].id) !== 'done') return list[i];
    return null;
  }

  function ago(iso) {
    if (!iso) return '';
    const n = Math.max(0, dayNum(today()) - dayNum(iso.slice(0, 10)));
    // iso é UTC; para "hoje/ontem" usa a data local
    const d = new Date(iso);
    const local = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const k = Math.max(0, dayNum(today()) - dayNum(local));
    return k === 0 ? 'hoje' : k === 1 ? 'ontem' : 'há ' + days(k || n);
  }

  // ---------- UI: seções, roadmaps, abas, armazenamento ----------
  const secInfo = [];
  document.querySelectorAll('[data-section]').forEach((sec) => {
    const btn = sec.querySelector('[data-secnode]');
    if (!btn) return;
    const counter = el('span', 'pg-sec');
    btn.insertBefore(counter, btn.lastElementChild);
    secInfo.push({ sec, btn, counter, list: items.filter((it) => it.sec === sec) });
  });

  const rmInfo = {};
  rms.forEach((rm) => {
    const rid = rm.dataset.rm;
    const head = rm.querySelector('.gr-rmhead');
    const wrap = el('div', 'pg-rm');
    const bar = el('div', 'pg-bar');
    const fill = el('i');
    bar.appendChild(fill);
    const line = el('div', 'pg-line');
    const actions = el('div', 'pg-actions');
    const goCont = el('button', 'pg-btn pg-go');
    goCont.type = 'button';
    const goNext = el('button', 'pg-btn pg-go');
    goNext.type = 'button';
    const fade = el('button', 'pg-btn', 'Esmaecer concluídos');
    fade.type = 'button';
    fade.setAttribute('aria-pressed', 'false');
    fade.addEventListener('click', () => {
      const on = !rm.classList.contains('pg-fade');
      rm.classList.toggle('pg-fade', on);
      fade.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    actions.append(goCont, goNext, fade);
    wrap.append(bar, line, actions);
    if (head) head.appendChild(wrap);
    rmInfo[rid] = { rm, fill, line, goCont, goNext, list: items.filter((it) => it.rm === rid) };
    goCont.addEventListener('click', () => { const uv = state.ultimoVisto[rid]; if (uv && byId[uv.id]) openItem(rid, uv.id); });
    goNext.addEventListener('click', () => { const n = nextOf(rmInfo[rid].list); if (n) openItem(rid, n.id); });
  });

  function openItem(rid, id) {
    if (window.grApp) window.grApp.open(rid, id);
  }

  const navBadges = {};
  document.querySelectorAll('.gr-switch__item[data-rm]').forEach((a) => {
    const b = el('span', 'pg-badge');
    a.appendChild(b);
    navBadges[a.dataset.rm] = b;
  });

  // Linha de armazenamento (logo abaixo das abas)
  const store = el('div', 'pg-store');
  const storeMsg = el('span', 'pg-msg');
  const storeBtns = el('span', 'pg-storebtns');
  store.append(storeMsg, storeBtns);
  const navEl = document.querySelector('.gr-switch');
  if (navEl && navEl.parentElement) navEl.parentElement.appendChild(store);

  const fileInput = el('input');
  fileInput.type = 'file';
  fileInput.accept = 'application/json,.json';
  fileInput.hidden = true;
  document.body.appendChild(fileInput);

  function btn(label, fn) {
    const b = el('button', 'pg-btn', label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  function renderStore() {
    storeBtns.textContent = '';
    if (HAS_FS) {
      if (!handle) {
        storeBtns.append(btn('Criar arquivo…', createFile), btn('Abrir arquivo existente…', openFile));
      } else if (fileStatus === 'needperm') {
        storeBtns.append(btn('Reconectar a ' + handle.name, reconnect), btn('Desvincular', unlink));
      } else {
        storeBtns.append(btn('Desvincular', unlink));
      }
    }
    storeBtns.append(btn('Exportar', exportJson), btn('Importar', () => fileInput.click()));
    let msg;
    if (fileStatus === 'ready') msg = fileMsg || 'Vinculado a ' + handle.name;
    else if (fileStatus === 'needperm') msg = 'Arquivo ' + handle.name + ' vinculado, falta permitir o acesso';
    else if (fileStatus === 'error') msg = fileMsg;
    else msg = HAS_FS ? 'Progresso salvo só neste navegador. Vincule um arquivo JSON para guardá-lo no disco.'
                      : 'Progresso salvo só neste navegador. Use Exportar para guardar um arquivo JSON.';
    storeMsg.textContent = msg;
    store.dataset.st = fileStatus;
  }

  // ---------- Render ----------
  let pillRaf = 0;
  function renderAll() {
    items.forEach((it) => {
      const r = state.itens[it.id] || { status: 'none', inicio: '', fim: '' };
      const st = r.status;
      it.root.dataset.pg = st;
      it.dot.dataset.st = st;
      if (it.dot.tagName === 'BUTTON') it.dot.title = LABEL[st] + ' · clique para marcar como ' + LABEL[NEXT[st]].toLowerCase();
      if (it.segBtns) it.segBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.st === st ? 'true' : 'false'));
      if (it.ini) {
        it.ini.value = r.inicio || '';
        it.fim.value = r.fim || '';
        let t = '';
        if (st === 'done' && r.inicio && r.fim) {
          const n = dayNum(r.fim) - dayNum(r.inicio);
          t = n === 0 ? 'Concluído no mesmo dia' : 'Levou ' + days(n);
        } else if (st === 'doing' && r.inicio) {
          const n = dayNum(today()) - dayNum(r.inicio);
          t = n <= 0 ? 'Iniciado hoje' : 'Em andamento há ' + days(n);
        }
        it.dur.textContent = t;
      }
    });

    secInfo.forEach((s) => {
      const st = stats(s.list);
      s.counter.textContent = st.done + '/' + st.total;
      s.btn.style.setProperty('--p', st.total ? (st.done / st.total) * 100 : 0);
      s.btn.title = st.done + ' de ' + st.total + ' concluídos' + (st.doing ? ' · ' + st.doing + ' em andamento' : '');
    });

    Object.keys(rmInfo).forEach((rid) => {
      const ri = rmInfo[rid];
      const st = stats(ri.list);
      ri.fill.style.width = st.pct + '%';
      ri.line.textContent = st.pct + '% · ' + st.done + ' de ' + st.total + ' concluídos' +
        (st.doing ? ' · ' + st.doing + ' em andamento' : '');
      const uv = state.ultimoVisto[rid];
      const cur = uv && byId[uv.id];
      ri.goCont.hidden = !cur;
      if (cur) ri.goCont.textContent = 'Continuar: ' + cur.title + ' · ' + ago(uv.em);
      const nx = nextOf(ri.list);
      ri.goNext.hidden = !nx || (cur && nx.id === cur.id);
      if (nx) ri.goNext.textContent = 'Próximo: ' + nx.title;
      const b = navBadges[rid];
      if (b) { b.textContent = st.done ? st.pct + '%' : ''; b.hidden = !st.done; }
    });

    renderStore();
    cancelAnimationFrame(pillRaf);
    pillRaf = requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }

  // ---------- Arquivo vinculado ----------
  let handle = null, fileStatus = 'local', fileMsg = '', lastMod = 0, writeTimer = 0, writing = false;

  function setFile(st, msg) { fileStatus = st; fileMsg = msg || ''; renderStore(); }

  function idb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('gr-progress', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function idbGet(k) {
    const db = await idb();
    return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  }
  async function idbSet(k, v) {
    const db = await idb();
    return new Promise((res, rej) => {
      const s = db.transaction('kv', 'readwrite').objectStore('kv');
      const q = v === undefined ? s.delete(k) : s.put(v, k);
      q.onsuccess = () => res(); q.onerror = () => rej(q.error);
    });
  }

  async function perm(h, ask) {
    try {
      let p = await h.queryPermission({ mode: 'readwrite' });
      if (p === 'granted') return true;
      if (ask) { p = await h.requestPermission({ mode: 'readwrite' }); return p === 'granted'; }
    } catch (e) { /* ignora */ }
    return false;
  }

  async function readFile() {
    const f = await handle.getFile();
    lastMod = f.lastModified;
    const txt = await f.text();
    let remote = emptyState();
    if (txt.trim()) {
      try { remote = normalize(JSON.parse(txt)); }
      catch (e) { setFile('error', 'O arquivo ' + handle.name + ' não é um JSON válido; nada foi sobrescrito.'); return false; }
    }
    const m = merge(state, remote);
    state = m.out;
    persistLocal();
    if (m.diffB) queueWrite();
    setFile('ready', 'Lido de ' + handle.name + ' às ' + hhmm());
    renderAll();
    return true;
  }

  async function writeFile() {
    if (!handle || (fileStatus !== 'ready' && fileStatus !== 'error')) return;
    writing = true;
    try {
      const w = await handle.createWritable();
      await w.write(JSON.stringify(serialize(), null, 2));
      await w.close();
      lastMod = (await handle.getFile()).lastModified;
      setFile('ready', 'Salvo em ' + handle.name + ' às ' + hhmm());
    } catch (e) {
      setFile('error', 'Não consegui gravar em ' + handle.name + ': ' + e.message);
    }
    writing = false;
  }
  function queueWrite() {
    if (!handle) return;
    clearTimeout(writeTimer);
    writeTimer = setTimeout(writeFile, 600);
  }

  async function adopt(h) {
    handle = h;
    await idbSet('handle', h);
    fileStatus = 'ready';
    if (await readFile()) await writeFile();
  }
  async function createFile() {
    try { await adopt(await window.showSaveFilePicker({ suggestedName: 'progresso.json', types: FILE_TYPES })); }
    catch (e) { if (e.name !== 'AbortError') setFile('error', e.message); }
  }
  async function openFile() {
    try { const r = await window.showOpenFilePicker({ types: FILE_TYPES, multiple: false }); await adopt(r[0]); }
    catch (e) { if (e.name !== 'AbortError') setFile('error', e.message); }
  }
  async function reconnect() {
    if (await perm(handle, true)) { fileStatus = 'ready'; if (await readFile()) await writeFile(); }
    else setFile('needperm');
  }
  async function unlink() {
    clearTimeout(writeTimer);
    handle = null;
    try { await idbSet('handle', undefined); } catch (e) { /* ignora */ }
    setFile('local');
  }

  async function refreshFromFile() {
    if (!handle || fileStatus !== 'ready' || writing) return;
    try {
      const f = await handle.getFile();
      if (f.lastModified !== lastMod) await readFile();
    } catch (e) { /* arquivo movido/apagado */ }
  }
  window.addEventListener('focus', refreshFromFile);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshFromFile(); });

  // ---------- Exportar / importar ----------
  function exportJson() {
    const blob = new Blob([JSON.stringify(serialize(), null, 2)], { type: 'application/json' });
    const a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'progresso.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  fileInput.addEventListener('change', async () => {
    const f = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!f) return;
    try {
      const remote = normalize(JSON.parse(await f.text()));
      state = merge(state, remote).out;
      touch();
      renderAll();
      storeMsg.textContent = 'Importado de ' + f.name + ' às ' + hhmm();
    } catch (e) {
      storeMsg.textContent = 'Não consegui importar ' + f.name + ': JSON inválido.';
    }
  });

  // ---------- Início ----------
  async function boot() {
    loadLocal();
    renderAll();
    if (!HAS_FS) return;
    try {
      const h = await idbGet('handle');
      if (h) {
        handle = h;
        if (await perm(h, false)) { fileStatus = 'ready'; await readFile(); }
        else setFile('needperm');
      }
    } catch (e) { handle = null; }
    renderStore();
  }
  boot();

  window.grProgress = { stats: () => stats(items), state: () => state };
})();
