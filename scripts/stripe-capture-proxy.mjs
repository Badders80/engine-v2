/**
 * Slice C capture proxy.
 *
 * `stripe listen --forward-to http://127.0.0.1:3005/api/stripe/webhook`
 *
 * Records every delivery's raw body bytes and headers exactly as delivered,
 * then forwards the same bytes to the engine on :3001 and returns the engine's
 * response to Stripe. The original `Stripe-Signature` header stays valid for
 * replay because the body is never re-serialised.
 */

import { createServer, request } from 'node:http'
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const LISTEN_PORT = Number(process.env.CAPTURE_PORT ?? 3005)
const UPSTREAM = { host: '127.0.0.1', port: 3001 }
const OUT_DIR = process.env.CAPTURE_DIR ?? 'evidence/deliveries'
const LOG_FILE = process.env.CAPTURE_LOG ?? 'evidence/capture-proxy.log'
const HOLD_MS = Number(process.env.CAPTURE_HOLD_MS ?? 0)

mkdirSync(OUT_DIR, { recursive: true })
mkdirSync(dirname(LOG_FILE), { recursive: true })

let counter = 0

const server = createServer((req, res) => {
  const chunks = []
  req.on('data', (chunk) => chunks.push(chunk))
  req.on('end', () => {
    counter += 1
    const body = Buffer.concat(chunks)
    const seq = String(counter).padStart(3, '0')
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const base = join(OUT_DIR, `${stamp}-${seq}`)

    writeFileSync(`${base}.body`, body)
    writeFileSync(`${base}.headers.json`, JSON.stringify(req.headers, null, 2))

    let eventId = ''
    let eventType = ''
    try {
      const parsed = JSON.parse(body.toString('utf8'))
      eventId = typeof parsed.id === 'string' ? parsed.id : ''
      eventType = typeof parsed.type === 'string' ? parsed.type : ''
    } catch {
      /* non-JSON deliveries are still recorded */
    }
    appendFileSync(
      LOG_FILE,
      `${new Date().toISOString()} delivery=${seq} method=${req.method} path=${req.url} bytes=${body.length} event=${eventType} id=${eventId}\n`,
    )

    const forward = () => {
    const upstream = request(
      {
        host: UPSTREAM.host,
        port: UPSTREAM.port,
        path: req.url,
        method: req.method,
        headers: { ...req.headers, host: `${UPSTREAM.host}:${UPSTREAM.port}` },
      },
      (upstreamRes) => {
        const responseChunks = []
        upstreamRes.on('data', (chunk) => responseChunks.push(chunk))
        upstreamRes.on('end', () => {
          const responseBody = Buffer.concat(responseChunks)
          writeFileSync(`${base}.response`, responseBody)
          appendFileSync(
            LOG_FILE,
            `${new Date().toISOString()} forwarded=${seq} status=${upstreamRes.statusCode} response=${responseBody.toString('utf8').slice(0, 200)}\n`,
          )
          res.writeHead(upstreamRes.statusCode ?? 502, upstreamRes.headers)
          res.end(responseBody)
        })
      },
    )
    upstream.on('error', (error) => {
      appendFileSync(LOG_FILE, `${new Date().toISOString()} upstream_error=${seq} ${error.message}\n`)
      res.writeHead(502, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: false, reason: `capture proxy upstream error: ${error.message}` }))
    })
    upstream.end(body)
    }
    if (HOLD_MS > 0 && eventType === 'checkout.session.completed') {
      appendFileSync(LOG_FILE, `${new Date().toISOString()} holding=${seq} ms=${HOLD_MS} awaiting pending MyStable capture\n`)
      setTimeout(forward, HOLD_MS)
    } else {
      forward()
    }
  })
})

server.listen(LISTEN_PORT, '127.0.0.1', () => {
  console.log(
    `capture proxy listening on http://127.0.0.1:${LISTEN_PORT} -> http://127.0.0.1:${UPSTREAM.port} (dir ${OUT_DIR})`,
  )
})
