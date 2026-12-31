/* Minimal prototype runtime: state switching (data-when), nav postMessage, focus highlight,
   standalone desktop shell (topbar / left page nav / centered phone frame / right state panel). */
(function () {
  var state = null;
  var prevState = null;
  var initState = document.documentElement.getAttribute('data-proto-state') || 'default';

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
    try {
      var u = new URL(location.href);
      if (id === initState) u.searchParams.delete('__s');
      else u.searchParams.set('__s', id);
      history.replaceState(null, '', u.href);
    } catch (e) { /* file:// 等环境忽略 */ }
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

  /* 独立打开（非预览器 iframe）时的外壳：
     - 电脑端：顶栏（原型库 / 端口 / 原型名 + 返回入口）+ 左侧页面列表 + 居中手机外框 + 右侧状态列表，
       窗口不够大时整体等比缩放，窄于 940px 先收起右侧状态列；
     - 手机端（视口 ≤ 640）：只保留手机屏幕内容，按 min(vw/375, vh/812) 等比铺满视口。 */
  function mountShell() {
    if (window.parent !== window) return;
    var root = document.documentElement;
    if (root.classList.contains('proto-standalone')) return;
    var screenEl = document.querySelector('.screen');
    if (!screenEl) return;
    root.classList.add('proto-standalone');

    var site = window.__PROTO_SITE__ || null;
    var m = meta();
    var states = (m && m.states) || [];
    var curFile = (location.pathname.split('/').pop() || '');
    var pages = (site && site.pages && site.pages.length) ? site.pages : [{
      title: (m && m.title) || document.title || '原型页',
      file: curFile,
      states: states.length,
      initial: initState
    }];
    var port = (site && site.port) || 'PDA端';
    var featName = (site && site.name) || document.title || '';

    var css = [
      'html.proto-standalone,html.proto-standalone body{width:100%;height:100%;overflow:hidden;background:#eef1f6;}',
      'html.proto-standalone body{margin:0;}',
      'html.proto-standalone .proto-stage{position:fixed;inset:0;display:flex;flex-direction:column;overflow:hidden;background:#eef1f6;font-family:var(--font,-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif);}',
      /* 顶栏 */
      'html.proto-standalone .proto-top{flex:none;height:52px;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 18px;background:#fff;border-bottom:1px solid #e3e9f2;z-index:5;}',
      'html.proto-standalone .proto-top-l{display:flex;align-items:center;gap:8px;min-width:0;font-size:13px;color:#64748b;white-space:nowrap;}',
      'html.proto-standalone .proto-brand{font-weight:800;font-size:14px;color:#1f2937;}',
      'html.proto-standalone .proto-sep{color:#cbd5e1;}',
      'html.proto-standalone .proto-port{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:6px;background:#e7f0ff;color:#124bb5;font-weight:700;}',
      'html.proto-standalone .proto-feat{color:#334155;font-weight:600;overflow:hidden;text-overflow:ellipsis;}',
      'html.proto-standalone .proto-back{display:inline-flex;align-items:center;height:30px;padding:0 12px;border-radius:8px;background:#f1f5fb;color:#1d4ed8;font-size:12.5px;font-weight:600;text-decoration:none;white-space:nowrap;}',
      'html.proto-standalone .proto-back:hover{background:#e3ecfb;}',
      /* 主体三栏 */
      'html.proto-standalone .proto-body{flex:1;min-height:0;display:flex;}',
      'html.proto-standalone .proto-nav{flex:none;width:212px;background:#fff;border-right:1px solid #e3e9f2;overflow-y:auto;padding:16px 10px 20px;}',
      'html.proto-standalone .proto-nav-h{padding:0 8px 8px;font-size:12px;font-weight:700;color:#64748b;letter-spacing:.04em;}',
      'html.proto-standalone .proto-nav-h em{font-style:normal;font-weight:500;color:#94a3b8;margin-left:4px;}',
      'html.proto-standalone .proto-nav-item{display:flex;align-items:center;gap:9px;padding:9px 8px;border-radius:9px;text-decoration:none;color:inherit;margin-bottom:2px;}',
      'html.proto-standalone .proto-nav-item:hover{background:#f8fafc;}',
      'html.proto-standalone .proto-nav-item.on{background:#eff5ff;}',
      'html.proto-standalone .proto-nav-no{flex:none;width:24px;height:24px;border-radius:7px;background:#f1f5f9;color:#64748b;font-size:11px;font-weight:700;display:grid;place-items:center;font-variant-numeric:tabular-nums;}',
      'html.proto-standalone .proto-nav-item.on .proto-nav-no{background:#fff;color:#1d4ed8;}',
      'html.proto-standalone .proto-nav-b{display:flex;flex-direction:column;min-width:0;}',
      'html.proto-standalone .proto-nav-b b{font-size:13px;font-weight:600;color:#334155;line-height:1.4;}',
      'html.proto-standalone .proto-nav-item.on .proto-nav-b b{color:#1d4ed8;}',
      'html.proto-standalone .proto-nav-b i{font-style:normal;font-size:11px;color:#94a3b8;margin-top:1px;}',
      'html.proto-standalone .proto-main{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(1100px 620px at 50% -8%,#fbfcfe 0%,#eef2f8 48%,#e3e9f3 100%);}',
      'html.proto-standalone .proto-device{position:relative;flex:none;width:395px;height:832px;padding:10px;background:#0f172a;border-radius:48px;box-shadow:0 24px 60px -18px rgba(15,23,42,.45),0 0 0 2px #334155 inset;transform:scale(var(--proto-scale,1));transform-origin:center center;}',
      'html.proto-standalone .proto-device::before{content:"";position:absolute;inset:10px;border-radius:38px;background:#eef1f6;}',
      'html.proto-standalone .proto-device .screen{width:375px;height:812px;border-radius:38px;overflow:hidden;}',
      'html.proto-standalone .proto-info{flex:none;width:304px;background:#fff;border-left:1px solid #e3e9f2;overflow-y:auto;padding:16px 12px 24px;}',
      'html.proto-standalone .proto-info-h{padding:0 4px 10px;}',
      'html.proto-standalone .proto-info-h b{display:block;font-size:15px;font-weight:800;color:#1f2937;}',
      'html.proto-standalone .proto-info-h span{display:block;margin-top:2px;font-size:11.5px;color:#94a3b8;}',
      'html.proto-standalone .proto-st{display:block;width:100%;text-align:left;padding:9px 10px;margin-bottom:7px;border:1px solid #e2e8f0;border-radius:10px;background:#fff;cursor:pointer;font-family:inherit;}',
      'html.proto-standalone .proto-st:hover{border-color:#93c5fd;background:#f8fbff;}',
      'html.proto-standalone .proto-st.on{border-color:#93c5fd;background:#f5f9ff;}',
      'html.proto-standalone .proto-st b{display:block;font-size:12.5px;font-weight:600;color:#1f2937;line-height:1.5;}',
      'html.proto-standalone .proto-st.on b{color:#1d4ed8;}',
      'html.proto-standalone .proto-st span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:3px;font-size:11px;line-height:1.55;color:#7c8798;}',
      '@media (max-width:1180px){',
      'html.proto-standalone .proto-nav{width:184px;}',
      'html.proto-standalone .proto-info{width:252px;}',
      '}',
      '@media (max-width:940px){',
      'html.proto-standalone .proto-info{display:none;}',
      '}',
      /* 手机端：只保留手机屏幕内容，铺满视口 */
      '@media (max-width:640px){',
      'html.proto-standalone .proto-stage{background:#eef1f6;}',
      'html.proto-standalone .proto-top,html.proto-standalone .proto-nav,html.proto-standalone .proto-info{display:none;}',
      'html.proto-standalone .proto-main{background:#eef1f6;}',
      'html.proto-standalone .proto-device{width:375px;height:812px;padding:0;border-radius:0;background:transparent;box-shadow:none;}',
      'html.proto-standalone .proto-device::before{inset:0;border-radius:0;}',
      'html.proto-standalone .proto-device .screen{border-radius:0;}',
      '}'
    ].join('');
    var styleEl = document.createElement('style');
    styleEl.id = 'proto-shell-style';
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }

    /* 顶栏 */
    var top = el('header', 'proto-top');
    var topL = el('div', 'proto-top-l');
    topL.appendChild(el('span', 'proto-brand', '祈瑞溯源原型库'));
    topL.appendChild(el('span', 'proto-sep', '/'));
    topL.appendChild(el('span', 'proto-port', port));
    if (featName) {
      topL.appendChild(el('span', 'proto-sep', '/'));
      topL.appendChild(el('span', 'proto-feat', featName));
    }
    var back = el('a', 'proto-back', '← 返回入口列表');
    back.href = '../index.html';
    top.appendChild(topL);
    top.appendChild(back);

    /* 左栏：页面列表（含每页状态数量） */
    var nav = el('aside', 'proto-nav');
    var navH = el('div', 'proto-nav-h');
    navH.appendChild(document.createTextNode('页面'));
    navH.appendChild(el('em', null, pages.length + ' 个'));
    nav.appendChild(navH);
    pages.forEach(function (p, i) {
      var file = String(p.file || '').replace(/^pages\//, '');
      var no = (file.match(/^(\d+)/) || [])[1] || ('0' + (i + 1)).slice(-2);
      var item = el('a', 'proto-nav-item' + (file === curFile ? ' on' : ''));
      item.href = file;
      item.appendChild(el('span', 'proto-nav-no', no));
      var b = el('span', 'proto-nav-b');
      b.appendChild(el('b', null, p.title || ''));
      b.appendChild(el('i', null, (p.states != null ? p.states : '') + ' 个状态'));
      item.appendChild(b);
      nav.appendChild(item);
    });

    /* 中栏：手机外框 */
    var main = el('main', 'proto-main');
    var device = el('div', 'proto-device');

    /* 右栏：当前页状态列表 */
    var info = el('aside', 'proto-info');
    var infoH = el('div', 'proto-info-h');
    infoH.appendChild(el('b', null, (m && m.title) || document.title || ''));
    infoH.appendChild(el('span', null, states.length + ' 个状态 · 点击切换'));
    info.appendChild(infoH);
    var btns = [];
    states.forEach(function (s) {
      var btn = el('button', 'proto-st');
      btn.type = 'button';
      btn.setAttribute('data-sid', s.id);
      btn.appendChild(el('b', null, s.label || s.id));
      if (s.summary) btn.appendChild(el('span', null, s.summary));
      btn.addEventListener('click', function () { setState(s.id); });
      info.appendChild(btn);
      btns.push(btn);
    });

    var body = el('div', 'proto-body');
    body.appendChild(nav);
    body.appendChild(main);
    body.appendChild(info);

    var stage = el('div', 'proto-stage');
    stage.appendChild(top);
    stage.appendChild(body);

    screenEl.parentNode.insertBefore(stage, screenEl);
    device.appendChild(screenEl);
    main.appendChild(device);
    document.body.appendChild(stage);

    function syncActive(id) {
      btns.forEach(function (btn) {
        var on = btn.getAttribute('data-sid') === id;
        btn.classList.toggle('on', on);
        if (on && btn.scrollIntoView) {
          try { btn.scrollIntoView({ block: 'nearest' }); } catch (e) {}
        }
      });
    }
    document.body.addEventListener('proto:statechange', function (e) {
      syncActive(e.detail && e.detail.id);
    });
    syncActive(new URLSearchParams(location.search).get('__s') || initState);

    function layout() {
      var vw = window.innerWidth || 375;
      var vh = window.innerHeight || 812;
      var s;
      if (vw <= 640) {
        s = Math.min(vw / 375, vh / 812);
      } else {
        var mw = main.clientWidth || vw;
        var mh = main.clientHeight || vh;
        s = Math.min(1, (mw - 40) / 395, (mh - 28) / 832);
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
  var start = params.get('__s') || initState;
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
