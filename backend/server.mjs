import { createServer } from 'node:http'

export const api = createServer((req, res) => {
  const health = req.method === 'GET' && req.url === '/api/health'
  res.writeHead(health ? 200 : 404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(health ? { status: 'ok' } : { error: 'Not found' }))
})
