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

  /* 独立打开（非预览器 iframe）时的手机外框与自适应缩放：
     - 电脑端：375×812 页面放进居中的深色手机外框，底部一行说明；窗口不够高时整体等比缩小；
     - 手机端（视口 ≤ 640）：去掉外框，页面按视口等比缩放铺满，不再贴左留白。 */
  function mountShell() {
    if (window.parent !== window) return;
    if (document.documentElement.classList.contains('proto-standalone')) return;
    var screenEl = document.querySelector('.screen');
    if (!screenEl) return;
    var root = document.documentElement;
    root.classList.add('proto-standalone');

    var css = [
      'html.proto-standalone,html.proto-standalone body{width:100%;height:100%;overflow:hidden;background:#eef1f6;}',
      'html.proto-standalone body{margin:0;}',
      'html.proto-standalone .proto-stage{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden;',
      'background:radial-gradient(1100px 620px at 50% -8%,#fbfcfe 0%,#eef2f8 48%,#e3e9f3 100%);}',
      'html.proto-standalone .proto-device{position:relative;flex:none;width:395px;height:832px;padding:10px;background:#0f172a;border-radius:48px;',
      'box-shadow:0 24px 60px -18px rgba(15,23,42,.45),0 0 0 2px #334155 inset;transform:scale(var(--proto-scale,1));transform-origin:center center;}',
      'html.proto-standalone .proto-device::before{content:"";position:absolute;inset:10px;border-radius:38px;background:#eef1f6;}',
      'html.proto-standalone .proto-device .screen{width:375px;height:812px;border-radius:38px;overflow:hidden;}',
      'html.proto-standalone .proto-cap{position:fixed;left:0;right:0;bottom:14px;display:flex;justify-content:center;align-items:center;gap:8px;',
      'font:500 12px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;color:#8b97a9;pointer-events:none;}',
      'html.proto-standalone .proto-cap b{color:#4b5870;font-weight:600;}',
      'html.proto-standalone .proto-cap i{font-style:normal;color:#c0c9d6;}',
      '@media (max-width:640px){',
      'html.proto-standalone .proto-stage{background:#eef1f6;}',
      'html.proto-standalone .proto-device{width:375px;height:812px;padding:0;border-radius:0;background:transparent;box-shadow:none;}',
      'html.proto-standalone .proto-device::before{inset:0;border-radius:0;}',
      'html.proto-standalone .proto-device .screen{border-radius:0;}',
      'html.proto-standalone .proto-cap{display:none;}',
      '}'
    ].join('');
    var styleEl = document.createElement('style');
    styleEl.id = 'proto-shell-style';
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    var stage = document.createElement('div');
    stage.className = 'proto-stage';
    var device = document.createElement('div');
    device.className = 'proto-device';
    var cap = document.createElement('div');
    cap.className = 'proto-cap';

    screenEl.parentNode.insertBefore(stage, screenEl);
    device.appendChild(screenEl);
    stage.appendChild(device);
    stage.appendChild(cap);
    document.body.appendChild(stage);

    var capTitle = document.createElement('b');
    capTitle.textContent = document.title || '原型预览';
    cap.appendChild(capTitle);
    ['点击页面元素可交互', '模拟屏 375 × 812'].forEach(function (t) {
      var dot = document.createElement('i');
      dot.textContent = '·';
      var sp = document.createElement('span');
      sp.textContent = t;
      cap.appendChild(dot);
      cap.appendChild(sp);
    });

    function layout() {
      var vw = window.innerWidth || 375;
      var vh = window.innerHeight || 812;
      var s;
      if (vw <= 640) {
        s = Math.min(vw / 375, vh / 812);
      } else {
        s = Math.min(1, (vw - 48) / 395, (vh - 72) / 832);
      }
      if (!(s > 0)) s = 1;
      root.style.setProperty('--proto-scale', String(Math.round(s * 10000) / 10000));
    }
    layout();
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', layout);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', layout);
  }

  mountShell();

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
