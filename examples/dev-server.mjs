// examples/dev-server.mjs
import { createServer } from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = 3456
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
}

const server = createServer((req, res) => {
  // Normalize URL path
  let urlPath = req.url.split('?')[0]
  if (urlPath === '/') urlPath = '/examples/e2e-page/index.html'
  
  // Security: prevent directory traversal
  const filePath = path.resolve(projectRoot, urlPath.replace(/^\/+/, ''))
  if (!filePath.startsWith(projectRoot)) {
    res.writeHead(403)
    res.end('Forbidden')
    return
  }
  
  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME[ext] || 'application/octet-stream'
  
  try {
    const content = fs.readFileSync(filePath)
    res.writeHead(200, { 'Content-Type': contentType })
    res.end(content)
  } catch (e) {
    if (e.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/plain' })
      res.end(`Not Found: ${urlPath}`)
    } else {
      res.writeHead(500, { 'Content-Type': 'text/plain' })
      res.end(`Server Error: ${e.message}`)
    }
  }
})

server.listen(PORT, () => {
  console.log(`🌐 E2E dev server at http://localhost:${PORT}`)
  console.log(`   Serving from: ${projectRoot}`)
})
