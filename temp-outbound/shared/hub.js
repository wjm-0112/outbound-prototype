/* 原型库导航条：为独立打开的原型页补上「原型库 / 端口 / 当前页 + 返回入口」导航 */
(function () {
  'use strict';

  var doc = document.documentElement;
  var body = document.body;
  if (!body || doc.classList.contains('has-hub')) return;

  var title = (body.getAttribute('data-hub-title') || document.title || '')
    .replace(/\s*[-–—]\s*溯源平台\s*$/, '')
    .trim() || '暂存出库单';

  var bar = document.createElement('div');
  bar.className = 'hub-bar';
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', '原型库导航');
  bar.innerHTML =
    '<div class="hub-bar-l">' +
      '<span class="hub-bar-brand">祈瑞溯源原型库</span>' +
      '<span class="hub-bar-sep">/</span>' +
      '<a href="../../index.html">管理中台端</a>' +
      '<span class="hub-bar-sep">/</span>' +
      '<span class="hub-bar-cur"></span>' +
    '</div>' +
    '<div class="hub-bar-r">' +
      '<a class="hub-bar-back" href="../index.html">← 返回需求原型入口</a>' +
    '</div>';
  bar.querySelector('.hub-bar-cur').textContent = title;

  body.insertBefore(bar, body.firstChild);
  doc.classList.add('has-hub');
  doc.setAttribute('data-hub', '1');
})();
