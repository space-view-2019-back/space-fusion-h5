/**
 * Zero-dependency static file server for the built SPA.
 * Requires only Node.js (no npm install on target PC).
 *
 * Usage:
 *   node server.js
 *   node server.js 8080
 */
const http = require('http')
const fs = require('fs')
const path = require('path')
const { networkInterfaces } = require('os')

const PORT = Number(process.argv[2] || process.env.PORT || 8080)
const ROOT = path.join(__dirname, 'dist')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json',
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers)
  res.end(body)
}

function safeJoin(root, reqPath) {
  const decoded = decodeURIComponent((reqPath || '/').split('?')[0])
  const cleaned = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '')
  const full = path.join(root, cleaned)
  if (!full.startsWith(root)) return null
  return full
}

function tryFile(filePath) {
  try {
    const st = fs.statSync(filePath)
    if (st.isFile()) return filePath
    if (st.isDirectory()) {
      const index = path.join(filePath, 'index.html')
      if (fs.existsSync(index) && fs.statSync(index).isFile()) return index
    }
  } catch (_) {}
  return null
}

const server = http.createServer((req, res) => {
  const urlPath = req.url || '/'
  let file = safeJoin(ROOT, urlPath)
  if (!file) return send(res, 403, 'Forbidden')

  let resolved = tryFile(file)
  // SPA fallback
  if (!resolved) {
    resolved = tryFile(path.join(ROOT, 'index.html'))
  }
  if (!resolved) return send(res, 404, 'Not Found')

  const ext = path.extname(resolved).toLowerCase()
  const type = MIME[ext] || 'application/octet-stream'
  fs.createReadStream(resolved)
    .on('open', () => {
      res.writeHead(200, {
        'Content-Type': type,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=604800',
      })
    })
    .on('error', () => send(res, 500, 'Server Error'))
    .pipe(res)
})

function lanIPs() {
  const nets = networkInterfaces()
  const list = []
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) list.push(net.address)
    }
  }
  return list
}

server.listen(PORT, '0.0.0.0', () => {
  console.log('')
  console.log('  SCJY Frontend Deploy Server')
  console.log('  --------------------------------')
  console.log(`  Local:   http://localhost:${PORT}/`)
  for (const ip of lanIPs()) {
    console.log(`  Network: http://${ip}:${PORT}/`)
  }
  console.log('  --------------------------------')
  console.log('  Press Ctrl+C to stop')
  console.log('')
})
