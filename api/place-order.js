import { placeOrder } from '../server/place-order.js'

function respond(res, status, body) {
  return res.status(status).json(body)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return respond(res, 405, { ok: false, error: 'Method not allowed.' })
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return respond(res, 400, { ok: false, error: 'Invalid JSON request body.' })
    }
  }

  const result = await placeOrder(body, process.env)
  return respond(res, result.status, result.body)
}
