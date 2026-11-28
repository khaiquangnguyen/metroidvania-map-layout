// Minimal standalone stand-in for the dashboard runtime: dash.data / dash.draw / dash.onData.
// Datasets live in data/<id>.js and are loaded on first use with a <script> tag, so the page
// also works when opened straight from disk (file://).
(function () {
  const store = {};
  const draws = {};
  const dataFns = [];
  let queued = false;

  window.__dashLoad = (id, payload) => {
    let data;
    if (payload.rows) { data = payload.rows; data.columns = payload.columns; } else data = payload.value;
    store[id] = {status: 'ok', data};
    schedule();
  };

  function request(id) {
    store[id] = {status: 'loading', data: []};
    const s = document.createElement('script');
    s.src = 'data/' + encodeURIComponent(id) + '.js';
    s.async = true;
    s.onerror = () => { store[id] = {status: 'error', data: [], message: 'Could not load data/' + id + '.js'}; schedule(); };
    document.head.appendChild(s);
  }

  function data(id) {
    if (!store[id]) request(id);
    const d = store[id];
    return {status: d.status, data: d.data, message: d.message || null, refreshing: false, truncated: false, meta: null, columns: d.data && d.data.columns};
  }

  const isHidden = (el) => { for (let e = el; e; e = e.parentElement) if (e.hidden) return true; return false; };

  function runOne(name, el) {
    const def = draws[name]; if (!def || isHidden(el)) return;
    try {
      if (typeof def === 'function') { def(el); return; }
      if (!el.__dashMade || el.__dashMade.name !== name) {
        el.replaceChildren();
        el.__dashMade = {name, made: def.mount ? def.mount(el) : undefined};
      }
      if (def.update) def.update(el, el.__dashMade.made);
    } catch (err) {
      console.error('[dash] drawing "' + name + '" threw', err);
      if (typeof def === 'object' && def.unmount && el.__dashMade) { try { def.unmount(el, el.__dashMade.made); } catch (e) {} }
      el.__dashMade = null;
    }
  }

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((entries) => {
    entries.forEach((en) => { const el = en.target, w = Math.round(en.contentRect.width);
      if (el.__dashW !== w) { const first = el.__dashW === undefined; el.__dashW = w; if (!first) runOne(el.getAttribute('data-draw'), el); } });
  }) : null;

  function runDraw(name) {
    document.querySelectorAll('[data-draw="' + CSS.escape(name) + '"]').forEach((el) => {
      if (ro && !el.__dashObserved) { el.__dashObserved = true; ro.observe(el); }
      runOne(name, el);
    });
  }

  function runAll() {
    queued = false;
    dataFns.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    Object.keys(draws).forEach(runDraw);
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(runAll); } }

  function draw(name, def) {
    if (def === undefined) { runDraw(name); return; }
    draws[name] = def;
    schedule();
  }

  function onData(fn) { dataFns.push(fn); try { fn(); } catch (e) { console.error(e); } }

  window.addEventListener('resize', schedule);
  window.dash = {
    data, draw, onData,
    colors: ['#2f6fdb', '#d9822b', '#2e9e6a', '#c2417a', '#7a5bd6', '#8a8f2a'],
    params: () => ({}), setParams() {}, resetParams() {}, setLink() {}, refresh() {},
    calc() {}, loader() {},
  };
})();
