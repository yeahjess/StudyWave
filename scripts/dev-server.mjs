import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pagePath = resolve(root, 'studywave.html');
const profileScriptPath = resolve(root, 'profile-flow.js');
const preferredPort = Number(process.env.PORT || 4173);
const allowFallback = !process.env.PORT;
const lastFallbackPort = preferredPort + 20;

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`).pathname;
  if (request.method !== 'GET' || !['/', '/index.html', '/studywave.html', '/profile-flow.js'].includes(pathname)) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }

  try {
    const isProfileScript = pathname === '/profile-flow.js';
    const content = await readFile(isProfileScript ? profileScriptPath : pagePath);
    response.writeHead(200, {
      'content-type': isProfileScript ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    });
    response.end(content);
  } catch (error) {
    console.error('Could not load studywave.html:', error);
    response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Studywave preview could not be loaded.');
  }
});

server.once('listening', () => {
  const address = server.address();
  if (!address || typeof address === 'string') {
    console.error('Studywave preview started, but its local address could not be determined.');
    return;
  }
  console.log(`Studywave preview: http://localhost:${address.port}`);
  if (address.port !== preferredPort) {
    console.log(`Port ${preferredPort} was already in use; using ${address.port} instead.`);
  }
});

function listen(port) {
  server.once('error', (error) => {
    if (error.code === 'EADDRINUSE' && allowFallback && port < lastFallbackPort) {
      listen(port + 1);
      return;
    }
    console.error(`Could not start Studywave preview: ${error.message}`);
    if (error.code === 'EADDRINUSE') {
      console.error('Set PORT to an available port, for example: $env:PORT=4300; npm run dev');
    }
    process.exitCode = 1;
  });

  server.listen(port, '127.0.0.1');
}

listen(preferredPort);