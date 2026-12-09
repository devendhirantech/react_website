import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { placeOrder } from './server/place-order.js'

function localOrderApi(env) {
  return {
    name: 'local-order-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = new URL(req.url || '/', 'http://localhost').pathname
        if (pathname !== '/api/place-order') return next()

        res.setHeader('Content-Type', 'application/json')
        if (req.method !== 'POST') {
          res.setHeader('Allow', 'POST')
          res.statusCode = 405
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }))
          return
        }

        try {
          let rawBody = ''
          for await (const chunk of req) {
            rawBody += chunk
            if (rawBody.length > 64 * 1024) {
              res.statusCode = 413
              res.end(JSON.stringify({ ok: false, error: 'Request body is too large.' }))
              return
            }
          }

          let body
          try {
            body = JSON.parse(rawBody)
          } catch {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: 'Invalid JSON request body.' }))
            return
          }

          const result = await placeOrder(body, env)
          res.statusCode = result.status
          res.end(JSON.stringify(result.body))
        } catch {
          res.statusCode = 500
          res.end(JSON.stringify({ ok: false, error: 'Could not process the order.' }))
        }
      })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), localOrderApi(env)],
    server: {
      port: 5621,
      strictPort: true,
    },
  }
})