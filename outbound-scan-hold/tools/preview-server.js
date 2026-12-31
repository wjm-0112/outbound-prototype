#!/usr/bin/env node
/**
 * 零依赖本地预览服务（替代缺失的脚手架 server.js）
 * 用法：node tools/preview-server.js [项目目录] [--port 4317]
 * 功能：静态托管原型项目；给原型页注入运行时（状态切换 / 跨页跳转 / 区域高亮）；
 *       提供 / 单页 + 画布预览界面。
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2);
let root = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(__dirname, '..'));
let port = 4317;
const pi = args.indexOf('--port');
if (pi > -1 && args[pi + 1]) port = Number(args[pi + 1]);

const TOOLS = __dirname;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    if (urlPath === '/' || urlPath === '/index.html') {
      return send(res, 200, fs.readFileSync(path.join(TOOLS, 'viewer.html'), 'utf8'), MIME['.html']);
    }
    if (urlPath === '/__proto/runtime.js') {
      return send(res, 200, fs.readFileSync(path.join(TOOLS, 'runtime.js'), 'utf8'), MIME['.js']);
    }
    const rel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]+/, '');
    const file = path.join(root, rel);
    if (!file.startsWith(root)) return send(res, 403, 'Forbidden');
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, 'Not found: ' + rel);
    const ext = path.extname(file).toLowerCase();
    if (ext === '.html') {
      let html = fs.readFileSync(file, 'utf8');
      if (rel.startsWith('pages' + path.sep) || rel.startsWith('pages/')) {
        // 已内联 runtime 的页面（交付分发版）不再重复注入
        if (!html.includes('proto-runtime-inline')) {
          const inject = '<script src="/__proto/runtime.js"></script>\n';
          html = html.includes('</body>') ? html.replace('</body>', inject + '</body>') : html + inject;
        }
      }
      return send(res, 200, html, MIME['.html']);
    }
    return send(res, 200, fs.readFileSync(file), MIME[ext] || 'application/octet-stream');
  } catch (err) {
    send(res, 500, 'Server error: ' + (err && err.message));
  }
});

function listen(p, tries) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && tries > 0) {
      console.log(`端口 ${p} 被占用，尝试 ${p + 1} ...`);
      listen(p + 1, tries - 1);
    } else {
      console.error(err);
      process.exit(1);
    }
  });
  server.listen(p, '127.0.0.1', () => {
    console.log(`\n原型预览已启动：http://127.0.0.1:${p}/`);
    console.log(`项目目录：${root}`);
    console.log('左侧选页面，顶部切「单页 / 画布」，右侧看状态与功能标注。按 Ctrl+C 结束。\n');
  });
}

listen(port, 20);
