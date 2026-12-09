import { products } from '../src/sites/products/catalog.js'

const catalogById = new Map(products.map((product) => [product.id, product]))

function isValidOrder(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false

  const { items, total, customerName, customerPhone, customerAddress } = body
  if (!Array.isArray(items) || items.length === 0 || items.length > products.length) return false
  if (!Number.isFinite(total) || total < 0) return false
  if (typeof customerName !== 'string' || !customerName.trim() || customerName.length > 100) return false
  if (typeof customerPhone !== 'string' || !/^\d{10}$/.test(customerPhone)) return false
  if (typeof customerAddress !== 'string' || !customerAddress.trim() || customerAddress.length > 500) return false

  const seenIds = new Set()
  let calculatedTotal = 0
  for (const item of items) {
    const catalogItem = item && catalogById.get(item.id)
    if (!catalogItem || seenIds.has(item.id)) return false
    if (item.name !== catalogItem.name || item.price !== catalogItem.price) return false
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) return false
    seenIds.add(item.id)
    calculatedTotal += catalogItem.price * item.quantity
  }

  return Math.abs(calculatedTotal - total) < 0.01
}

function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

export async function placeOrder(body, env) {
  if (!isValidOrder(body)) {
    return { status: 400, body: { ok: false, error: 'Order details are invalid.' } }
  }

  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = env
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return { status: 500, body: { ok: false, error: 'Order notifications are not configured.' } }
  }

  const orderId = `ORD-${Date.now().toString().slice(-6)}`
  const { items, total, customerName, customerPhone, customerAddress } = body
  const itemLines = items
    .map((item) => `• ${item.name} × ${item.quantity} — ${formatPrice(item.price * item.quantity)}`)
    .join('\n')
  const text = [
    `New Order - ${orderId}`,
    '',
    itemLines,
    '',
    `Total: ${formatPrice(total)}`,
    `Customer Name: ${customerName.trim()}`,
    `Mobile Number: ${customerPhone}`,
    `Delivery Address: ${customerAddress.trim()}`,
  ].join('\n')

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }),
        signal: controller.signal,
      }
    )
    const telegramResult = await telegramResponse.json()
    if (!telegramResponse.ok || !telegramResult.ok) {
      return { status: 502, body: { ok: false, error: 'Could not send the order notification.' } }
    }
  } catch {
    return { status: 502, body: { ok: false, error: 'Could not reach the order notification service.' } }
  } finally {
    clearTimeout(timeout)
  }

  return { status: 200, body: { ok: true, orderId } }
}
