import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { api } from './backend/server.mjs'

const host = '127.0.0.1'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png'
}

const web = createServer(async (req, res) => {
  const path = req.url.split('?')[0]
  const file = path === '/' ? '/index.html' : path
  if (!/^\/(?:index\.html|(?:src|assets)\/[\w-]+\.(?:css|js|png))$/.test(file)) {
    res.writeHead(404).end()
    return
  }
  try {
    const data = await readFile(new URL('./frontend' + file, import.meta.url))
    res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' })
    res.end(data)
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
  }
})

for (const [name, server, port] of [
  ['Frontend', web, Number(process.env.FRONTEND_PORT || 5173)],
  ['Backend', api, Number(process.env.BACKEND_PORT || 3000)]
]) {
  server.on('error', error => {
    console.error(name, error.message)
    process.exit(1)
  })
  server.listen(port, host, () => console.log(name, 'http://' + host + ':' + server.address().port))
}

function shutdown() {
  web.close()
  api.close()
}
process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
