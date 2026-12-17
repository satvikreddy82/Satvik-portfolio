/*
 * LOCAL DEVELOPMENT SERVER — run npm run dev.
 * Serves the same static files and feedback API as Vercel.
 * Copy .env.example to .env.local to test real database submissions.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { handleFeedback } from './api/feedback.js';

const localEnv = new URL('./.env.local', import.meta.url);
if (existsSync(localEnv)) process.loadEnvFile(localEnv);

const assets = new Map([
  ['/','index.html'], ['/index.html','index.html'], ['/style.css','style.css'],
  ['/satvik.webp','satvik.webp'], ['/theme.js','theme.js'], ['/links.js','links.js'],
  ['/motion.js','motion.js'], ['/project-carousel.js','project-carousel.js'], ['/ui.js','ui.js']
]);
const mime = { html:'text/html; charset=utf-8', css:'text/css; charset=utf-8',
  js:'text/javascript; charset=utf-8', webp:'image/webp' };
const port = Number(process.env.PORT || 3000);
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost:' + port);
    if (url.pathname === '/api/feedback') {
      const request = new Request(url, {
        method: req.method,
        headers: req.headers,
        ...(['GET','HEAD'].includes(req.method) ? {} : { body: req, duplex: 'half' })
      });
      const response = await handleFeedback(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      return res.end(Buffer.from(await response.arrayBuffer()));
    }
    const name = assets.get(url.pathname);
    if (!name) return res.writeHead(404).end('Not found');
    if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
    const bytes = await readFile(new URL('./public/' + name, import.meta.url));
    res.writeHead(200, { 'Content-Type': mime[name.split('.').pop()] });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    res.writeHead(500).end('Local server error.');
  }
}).listen(port, 'localhost', () => console.log('Open http://localhost:' + port));
