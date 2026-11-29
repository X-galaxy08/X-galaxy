#!/usr/bin/env node
/**
 * 本地预览服务器（零依赖）
 *
 *   node tools/serve.mjs          # http://127.0.0.1:8788
 *   node tools/serve.mjs 3000     # 换端口
 *
 * 为什么需要它：页面用 fetch 读 data/*.json，直接双击 html 打开会被浏览器
 * 的 file:// 策略拦掉。这个服务器还把 private/ 一起暴露出来，
 * 所以本机私密区只在本机预览时可见。
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const PORT = Number(process.argv[2] || 8788);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.md': 'text/plain; charset=utf-8'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith('/')) path += 'index.html';

    const abs = join(ROOT, normalize(path).replace(/^(\.\.[/\\])+/, ''));
    if (!abs.startsWith(ROOT)) {
      res.writeHead(403).end('forbidden');
      return;
    }

    const info = await stat(abs).catch(() => null);
    if (!info || !info.isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        .end('404 ' + path);
      return;
    }

    const body = await readFile(abs);
    res.writeHead(200, {
      'content-type': TYPES[extname(abs).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-store'
    }).end(body);
  } catch (err) {
    res.writeHead(500).end('500 ' + err.message);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('个人面板预览 → http://127.0.0.1:' + PORT);
  console.log('根目录 ' + ROOT);
  console.log('Ctrl+C 停止');
});
