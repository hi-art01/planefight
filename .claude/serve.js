// Minimal static file server for local testing (GLB models need http://, not file://).
// Usage: node .claude/serve.js [port]
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const port = Number(process.argv[2]) || 8765;
const root = path.resolve(__dirname, '..');
const toolsRoot = path.join(os.tmpdir(), 'planegame-tools');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  let base = root;
  if (urlPath.startsWith('/__tools/')) {
    base = toolsRoot;
    urlPath = urlPath.slice('/__tools'.length);
  }
  if (urlPath.endsWith('/')) urlPath += 'index.html';
  const filePath = path.join(base, urlPath);
  if (!filePath.startsWith(base)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, {
      'Content-Type': types[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(filePath).pipe(res);
  });
}).listen(port, () => console.log(`Serving ${root} at http://localhost:${port}/`));
