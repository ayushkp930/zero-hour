const fs = require('node:fs'),
  http = require('node:http'),
  path = require('node:path')
const csp = require('../src-tauri/tauri.conf.json').app.security.csp
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}
const server = http.createServer((req, res) => {
  let file = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
  if (file === 'favicon.ico') {
    res.writeHead(204).end()
    return
  }
  if (!/^(?:index\.html|assets\/[\w.-]+)$/.test(file) || !fs.existsSync('dist/' + file)) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)], 'Content-Security-Policy': csp })
  fs.createReadStream('dist/' + file).pipe(res)
})
server.listen(4186, '127.0.0.1', async () => {
  process.env.TEST_URL = 'http://127.0.0.1:4186/'
  try {
    await import('./polish.mjs')
  } finally {
    server.close()
  }
})
