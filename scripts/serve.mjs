/** Local static server for dist/ (no dependencies). PORT defaults to 4300. */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const PORT = Number(process.env.PORT) || 4300;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };

createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  path = posix.normalize(path); // URL paths always use "/", also on Windows
  let file = join(DIST, path);
  if (!file.startsWith(DIST.slice(0, -1))) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith('/')) { res.writeHead(301, { Location: `${path}/` }).end(); return; }
    file = join(file, 'index.html');
  }
  const found = existsSync(file);
  if (!found) file = join(DIST, '404.html');
  const ext = extname(file);
  res.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': file.includes(`${join('assets', '')}`) ? 'public, max-age=31536000, immutable' : 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Serving dist/ at http://localhost:${PORT}`));
