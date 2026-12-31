/* Minimal prototype runtime: state switching (data-when), nav postMessage, focus highlight. */
(function () {
  var state = null;
  var prevState = null;

  function meta() {
    var el = document.getElementById('proto-meta');
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { console.error('[proto] bad proto-meta', e); return null; }
  }

  function setState(id) {
    if (!id) return;
    if (id === '__back') id = prevState || state || 'default';
    if (id === state) { document.documentElement.setAttribute('data-proto-state', id); return; }
    prevState = state;
    state = id;
    document.documentElement.setAttribute('data-proto-state', id);
    document.querySelectorAll('[data-when]').forEach(function (el) {
      var list = (el.getAttribute('data-when') || '').split(',').map(function (s) { return s.trim(); });
      el.style.display = list.indexOf(id) > -1 ? '' : 'none';
    });
    document.body.dispatchEvent(new CustomEvent('proto:statechange', { detail: { id: id } }));
    if (window.parent !== window) window.parent.postMessage({ type: 'proto-state', state: id }, '*');
  }

  function clearFocus() {
    document.querySelectorAll('[data-hit]').forEach(function (el) {
      el.style.outline = '';
      el.style.outlineOffset = '';
    });
  }

  function focusHit(hit) {
    clearFocus();
    if (!hit) return;
    var el = document.querySelector('[data-hit="' + hit.replace(/"/g, '\\"') + '"]');
    if (el) {
      el.style.outline = '2px dashed #2563eb';
      el.style.outlineOffset = '2px';
    }
  }

  var style = document.createElement('style');
  style.textContent = '[data-nav],[data-state]{cursor:pointer} [data-hit]{cursor:default} [data-nav][data-hit],[data-state][data-hit]{cursor:pointer}';
  document.head.appendChild(style);

  var params = new URLSearchParams(location.search);
  var start = params.get('__s') || document.documentElement.getAttribute('data-proto-state') || 'default';
  setState(start);

  document.addEventListener('click', function (e) {
    var st = e.target.closest && e.target.closest('[data-state]');
    if (st) {
      e.preventDefault();
      setState(st.getAttribute('data-state'));
      return;
    }
    var nav = e.target.closest && e.target.closest('[data-nav]');
    if (!nav) return;
    e.preventDefault();
    var id = nav.getAttribute('data-nav');
    var navState = nav.getAttribute('data-nav-state') || null;
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'proto-navigate', id: id, state: navState }, '*');
      return;
    }
    // 独立打开（非预览器 iframe）时：直接跳转到对应页面文件，可带初始状态
    var pageFiles = {
      home: '01-home.html',
      'merchant-select': '02-merchant-select.html',
      drafts: '03-drafts.html',
      history: '05-history.html',
      'history-detail': '06-history-detail.html'
    };
    if (pageFiles[id]) location.href = pageFiles[id] + (navState ? '?__s=' + encodeURIComponent(navState) : '');
  });

  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.type === 'proto-set-state') setState(d.state);
    if (d.type === 'proto-focus') focusHit(d.hit);
  });

  window.__proto = { setState: setState, getState: function () { return state; }, getMeta: meta };
})();
