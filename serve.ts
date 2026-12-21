// COUNTERPOISE local server (Node 22): serves game/ at the root
// for desktop play and screenshot renders, no network involved.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const portFlag = process.argv.indexOf('--port');
const listenPort = portFlag >= 0 ? Number(process.argv[portFlag + 1]) : 8080;
const mimeTypes: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml',
};

const server = createServer(async (req, res) => {
  try {
    let requestPath = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (requestPath === '/') requestPath = '/game/index.html';
    else if (!requestPath.startsWith('/game/')) requestPath = '/game' + requestPath;
    const filePath = join(repoRoot, normalize(requestPath).replace(/^(\.\.[/\\])+/, ''));
    const body = await readFile(filePath);
    res.writeHead(200, { 'content-type': mimeTypes[extname(filePath)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
server.listen(listenPort, '127.0.0.1', () =>
  console.log('COUNTERPOISE serving at http://127.0.0.1:' + listenPort));
