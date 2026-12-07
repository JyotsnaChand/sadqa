// Local preview server for the SADQA homepage.
//   node tools/serve.js [folder] [port]        e.g.  node tools/serve.js . 5180
// Serves the folder at http://localhost:<port>/ (with Range support, so videos can seek)
// and accepts POST /save?dir=assets/img&name=<file> from tools/build-assets.html.
// It listens on this computer only (127.0.0.1) and never reads or writes outside the folder.
const http = require('http'), fs = require('fs'), path = require('path');

const root = path.resolve(process.argv[2] || '.');
const port = Number(process.argv[3]) || 5180;
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.md': 'text/plain; charset=utf-8',
};
const inside = (p) => p === root || p.startsWith(root + path.sep);
const refuse = (res, code, text) => { res.writeHead(code, { 'Content-Type': 'text/plain' }); res.end(text); };

http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, 'http://localhost'); } catch (e) { return refuse(res, 400, 'Bad request'); }

  // Image writer used by tools/build-assets.html. Body: a data:image/... URL.
  if (req.method === 'POST' && url.pathname === '/save') {
    const dir = path.resolve(root, url.searchParams.get('dir') || 'assets/img');
    const name = path.basename(url.searchParams.get('name') || '');
    if (!inside(dir) || !/\.(webp|png|jpe?g)$/i.test(name)) return refuse(res, 403, 'Refused');
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks).toString();
      const comma = body.indexOf(',');
      if (!body.startsWith('data:image/') || comma < 0) return refuse(res, 400, 'Expected an image data URL');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, name), Buffer.from(body.slice(comma + 1), 'base64'));
      res.end('saved ' + name);
    });
    return;
  }

  let file;
  try { file = path.resolve(root, '.' + decodeURIComponent(url.pathname)); } catch (e) { return refuse(res, 400, 'Bad request'); }
  if (!inside(file)) return refuse(res, 403, 'Refused');
  if (url.pathname.endsWith('/')) file = path.join(file, 'index.html');

  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return refuse(res, 404, 'Not found');
    const type = types[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (range) {
      const start = Number(range[1]) || 0;
      const end = range[2] ? Math.min(Number(range[2]), st.size - 1) : st.size - 1;
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': 'no-store' });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
}).listen(port, '127.0.0.1', () => console.log(`SADQA preview: http://localhost:${port}/index.html`));
