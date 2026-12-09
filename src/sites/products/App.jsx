import { useEffect, useMemo, useState } from 'react'
import Footer from './components/Footer'
import './products.css'
import { categories, products } from './catalog'
import { TAWK_PROPERTY_ID, TAWK_WIDGET_ID, UPI_ID, UPI_QR_IMAGE } from './config'

const formatPrice = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

function QuantityControl({ quantity, onChange, label }) {
  return (
    <div className="products-quantity" aria-label={`${label} quantity`}>
      <button type="button" onClick={() => onChange(-1)} aria-label={`Remove one ${label}`}>−</button>
      <span>{quantity}</span>
      <button type="button" onClick={() => onChange(1)} aria-label={`Add one ${label}`}>+</button>
    </div>
  )
}

function OrderSummary({ cart, onQuantityChange, total }) {
  const entries = products.filter((product) => cart[product.id])

  return (
    <section className="products-cart-card" aria-label="Order cart">
      <div className="products-cart-heading">
        <h2>Your order</h2>
        <span>{entries.reduce((count, item) => count + cart[item.id], 0)} items</span>
      </div>
      {entries.length === 0 ? (
        <div className="products-empty-cart">
          <span aria-hidden="true">🛍️</span>
          <p>Your cart is waiting for something good.</p>
        </div>
      ) : (
        <div className="products-cart-items">
          {entries.map((product) => (
            <div className="products-cart-item" key={product.id}>
              <div>
                <strong>{product.name}</strong>
                <span>{formatPrice(product.price)} each</span>
              </div>
              <QuantityControl
                label={product.name}
                quantity={cart[product.id]}
                onChange={(amount) => onQuantityChange(product.id, amount)}
              />
            </div>
          ))}
        </div>
      )}
      <div className="products-cart-total">
        <span>Product (items only)</span>
        <strong>{formatPrice(total)}</strong>
      </div>
      <p className="products-cart-courier-note">* Courier charges vary by delivery city </p>
    </section>
  )
}

function downloadQrImage() {
  const download = (url, filename) => {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
  }

  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => {
    try {
      const canvas = document.createElement('canvas')
      const size = 800
      const padding = 40
      const availableSize = size - padding * 2
      const scale = Math.min(availableSize / image.naturalWidth, availableSize / image.naturalHeight)
      const width = image.naturalWidth * scale
      const height = image.naturalHeight * scale
      const context = canvas.getContext('2d')

      if (!context || !width || !height) throw new Error('Unable to prepare QR image')

      canvas.width = size
      canvas.height = size
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, size, size)
      context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height)
      download(canvas.toDataURL('image/png'), 'budgetfinds-upi-qr.png')
    } catch {
      download(UPI_QR_IMAGE, 'budgetfinds-upi-qr.png')
    }
  }
  image.onerror = () => download(UPI_QR_IMAGE, 'budgetfinds-upi-qr.png')
  image.src = UPI_QR_IMAGE
}

export default function ProductsSite() {
  const [cart, setCart] = useState({})
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [customer, setCustomer] = useState({ name: '', mobile: '', address: '' })
  const [order, setOrder] = useState(null)
  const [view, setView] = useState('store')
  const [toast, setToast] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory
      return matchesCategory && (!query || product.name.toLowerCase().includes(query))
    })
  }, [activeCategory, search])

  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const total = products.reduce((sum, product) => sum + product.price * (cart[product.id] || 0), 0)

  useEffect(() => {
    const hasConfiguredTawkIds =
      TAWK_PROPERTY_ID &&
      TAWK_WIDGET_ID &&
      !TAWK_PROPERTY_ID.startsWith('YOUR_') &&
      !TAWK_WIDGET_ID.startsWith('YOUR_')
    if (!hasConfiguredTawkIds) return undefined

    window.Tawk_API = window.Tawk_API || {}
    window.Tawk_LoadStart = new Date()
    let active = true
    const previousOnLoad = window.Tawk_API.onLoad
    const previousOnChatMinimized = window.Tawk_API.onChatMinimized
    const onTawkLoad = () => {
      previousOnLoad?.()
      if (active) window.Tawk_API?.showWidget?.()
    }
    const onChatMinimized = () => {
      previousOnChatMinimized?.()
    }
    window.Tawk_API.onLoad = onTawkLoad
    window.Tawk_API.onChatMinimized = onChatMinimized
    window.Tawk_API?.showWidget?.()

    const scriptUrl = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`
    let script = document.getElementById('tawk-widget-script')

    if (!script) {
      script = document.createElement('script')
      script.id = 'tawk-widget-script'
      script.async = true
      script.charset = 'UTF-8'
      script.src = scriptUrl
      script.setAttribute('crossorigin', '*')
      document.body.appendChild(script)
    }

    return () => {
      active = false
      window.Tawk_API?.hideWidget?.()
      if (window.Tawk_API?.onLoad === onTawkLoad) {
        window.Tawk_API.onLoad = previousOnLoad
      }
      if (window.Tawk_API?.onChatMinimized === onChatMinimized) {
        window.Tawk_API.onChatMinimized = previousOnChatMinimized
      }
    }
  }, [])

  function changeQuantity(productId, amount) {
    setCart((current) => {
      const nextQuantity = (current[productId] || 0) + amount
      const updated = { ...current }
      if (nextQuantity > 0) updated[productId] = nextQuantity
      else delete updated[productId]
      return updated
    })
  }

  async function placeOrder(event) {
    event.preventDefault()
    if (!cartCount || isSubmitting) return

    const newOrder = {
      id: '',
      items: products.filter((product) => cart[product.id]).map((product) => ({
        ...product,
        quantity: cart[product.id],
      })),
      total,
      customer,
    }

    setIsSubmitting(true)
    setSubmitError('')
    try {
      const response = await fetch('/api/place-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: newOrder.items.map(({ id, name, quantity, price }) => ({ id, name, quantity, price })),
          total: newOrder.total,
          customerName: newOrder.customer.name,
          customerPhone: newOrder.customer.mobile,
          customerAddress: newOrder.customer.address,
        }),
      })
      let result
      try {
        result = await response.json()
      } catch {
        throw new Error('The order service returned an invalid response. Please try again.')
      }

      if (!response.ok || !result.ok || typeof result.orderId !== 'string') {
        throw new Error(result.error || 'Could not place your order. Please try again.')
      }

      setSubmitError('')
      setOrder({ ...newOrder, id: result.orderId })
      setCheckoutOpen(false)
      setView('placed')
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not place your order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText(UPI_ID)
      setToast('UPI ID copied')
    } catch (error) {
      setToast('Could not copy UPI ID. Please copy it manually.')
    }
    window.setTimeout(() => setToast(''), 2600)
  }

  function openPaymentChat() {
    try {
      const attributes = {
        orderId: order.id,
        name: order.customer.name,
        total: formatPrice(order.total),
      }
      if (order.customer.email) attributes.email = order.customer.email
      window.Tawk_API?.setAttributes?.(attributes)
    } catch (error) {
      console.error('Could not attach order details to the live chat.', error)
    }

    openLiveChat()
  }

  function openLiveChat() {
    window.Tawk_API?.showWidget?.()
    window.Tawk_API?.maximize?.()
  }

  return (
    <main className="products-site">
      <div className="bf-announcement">
        <span className="bf-announcement-badge">WHOLESALE</span>
        <span className="bf-announcement-text">Bulk orders available at direct factory prices</span>
        <button
          type="button"
          className="bf-announcement-cta"
          onClick={openLiveChat}
        >
          Enquire now <span className="bf-announcement-arrow" aria-hidden="true">→</span>
        </button>
      </div>
      <header className="products-header">
        <a className="products-brand" href="/sale/" aria-label="dotfinds home">
          <img src="/assets/dot-find.svg" width="32" height="32" alt="" />
          <span>dotfinds</span>
        </a>
        <a className="products-profile-link" href="/profile">My profile ↗</a>
      </header>

      {view === 'payment' && order ? (
        <section className="products-payment-page">
          <button className="products-back-link" type="button" onClick={() => setView('store')}>← Back to store</button>
          <div className="products-payment-card">
            <span className="products-eyebrow">ORDER {order.id}</span>
            <h2>Complete Your Payment</h2>
            <div className="products-payment-amount-row">
              <p className="products-payment-amount">Pay {formatPrice(order.total)}</p>
              <span className="products-courier-pill">+ Courier charges extra</span>
            </div>
            <p className="products-payment-fee-note">
              Product amount only · Exact courier fee confirmed based on delivery location
            </p>
            <div className="products-qr-card">
              <img src={UPI_QR_IMAGE} alt="Placeholder UPI QR code. Replace this image with your payment QR." />
              <strong>Scan to pay</strong>
              <span>{UPI_ID}</span>
            </div>
            <div className="products-qr-actions">
              <button type="button" className="products-secondary-button" onClick={copyUpiId}>Copy UPI ID</button>
              <button type="button" className="products-secondary-button" onClick={downloadQrImage}>Download QR</button>
            </div>
            <p className="products-payment-instructions">
              Scan &amp; pay using GPay, PhonePe, or Paytm, then open Live Chat below and tap the attachment (📎) icon to send your payment screenshot. We’ll confirm your order and courier charge shortly.
            </p>
            <button type="button" className="products-primary-button products-live-chat-button" onClick={openPaymentChat}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path d="M4.5 5.5h15v11h-8l-4.5 3v-3h-2.5v-11Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M8 10h8M8 13h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Send Payment Screenshot in Live Chat
            </button>
            <p className="products-secure-note">Your order is reserved. Payment is confirmed manually.</p>
          </div>
        </section>
      ) : (
        <>
          <section className="products-hero">
            <div>
              <span className="products-eyebrow">GOOD FINDS, SMALL PRICES</span>
              <h1>Little things.<br /><span>Lovely prices.</span></h1>
              <p>Everyday favourites that make a little go a long way.</p>
            </div>
            <div className="products-hero-art" aria-hidden="true">
              <span>✦</span><strong>Under<br />₹350</strong><span>✳</span>
            </div>
          </section>

          <div className="products-layout">
            <section className="products-catalog" id="products">
              <div className="products-tools">
                <label className="products-search">
                  <span aria-hidden="true">⌕</span>
                  <input
                    type="search"
                    placeholder="Search little favourites..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    aria-label="Search products"
                  />
                </label>
                <div className="products-categories" aria-label="Product categories">
                  {categories.map((category) => (
                    <button
                      type="button"
                      key={category}
                      className={activeCategory === category ? 'active' : ''}
                      onClick={() => setActiveCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div className="products-grid">
                {visibleProducts.map((product) => (
                  <article className="products-product-card" key={product.id}>
                    <div className="products-product-image">
                      <img src={product.image} alt={product.name} loading="lazy" />
                      <span className="products-product-category">{product.category}</span>
                    </div>
                    <div className="products-product-info">
                      <h2>{product.name}</h2>
                      <div className="products-product-buy">
                        <strong>{formatPrice(product.price)}</strong>
                        {cart[product.id] ? (
                          <QuantityControl
                            label={product.name}
                            quantity={cart[product.id]}
                            onChange={(amount) => changeQuantity(product.id, amount)}
                          />
                        ) : (
                          <button
                            type="button"
                            className="products-add-button"
                            onClick={() => changeQuantity(product.id, 1)}
                            aria-label={`Add ${product.name} to cart`}
                          >
                            + Add
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
                {visibleProducts.length === 0 && (
                  <p className="products-no-results">No matches yet. Try another search.</p>
                )}
              </div>
            </section>

            <aside className="products-desktop-cart">
              <OrderSummary cart={cart} onQuantityChange={changeQuantity} total={total} />
              <button
                type="button"
                className="products-primary-button products-checkout-button"
                onClick={() => setCheckoutOpen(true)}
                disabled={!cartCount}
              >
                Place order <span>→</span>
              </button>
              <p className="products-cart-footnote">No account needed · Courier fee confirmed before UPI payment</p>
            </aside>
          </div>

          {cartCount > 0 && (
            <div className="products-mobile-cart">
              <div><strong>{cartCount} {cartCount === 1 ? 'item' : 'items'}</strong><span>{formatPrice(total)}</span></div>
              <button type="button" className="products-primary-button" onClick={() => setCheckoutOpen(true)}>
                View cart &amp; order <span>→</span>
              </button>
            </div>
          )}
        </>
      )}

      {view === 'placed' && order && (
        <div className="products-modal-backdrop" role="presentation">
          <section className="products-order-modal" role="dialog" aria-modal="true" aria-labelledby="products-order-title">
            <div className="products-success-icon" aria-hidden="true">✓</div>
            <span className="products-eyebrow">ORDER {order.id}</span>
            <h2 id="products-order-title">Order Placed!</h2>
            <p className="products-order-thanks">Thanks, {order.customer.name}! Your order details have been sent. Continue to payment when ready.</p>
            <div className="products-modal-summary">
              {order.items.map((item) => (
                <div key={item.id}><span>{item.name} × {item.quantity}</span><strong>{formatPrice(item.price * item.quantity)}</strong></div>
              ))}
              <div className="products-modal-total"><span>Total to pay</span><strong>{formatPrice(order.total)}</strong></div>
            </div>
            <button type="button" className="products-primary-button products-modal-pay" onClick={() => setView('payment')}>
              Proceed to Payment <span>→</span>
            </button>
            <button type="button" className="products-dismiss-button" onClick={() => setView('store')}>Continue shopping</button>
          </section>
        </div>
      )}

      {checkoutOpen && (
        <div className="products-modal-backdrop" role="presentation">
          <section className="products-checkout-modal" role="dialog" aria-modal="true" aria-labelledby="products-checkout-title">
            <button type="button" className="products-modal-close" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout" disabled={isSubmitting}>×</button>
            <span className="products-eyebrow">JUST A FEW DETAILS</span>
            <h2 id="products-checkout-title">Where should we send it?</h2>
            <p>We’ll use these details to confirm and deliver your order.</p>
            <OrderSummary cart={cart} onQuantityChange={changeQuantity} total={total} />
            {submitError && <p className="products-checkout-error" role="alert">{submitError}</p>}
            <form className="products-checkout-form" onSubmit={placeOrder}>
              <label>Customer name<input required autoComplete="name" value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} placeholder="Your full name" /></label>
              <label>Mobile number<input required type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel" value={customer.mobile} onChange={(event) => setCustomer({ ...customer, mobile: event.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit mobile number" /></label>
              <label>Delivery area / address<textarea required rows="3" autoComplete="street-address" value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} placeholder="Area, street and a nearby landmark" /></label>
              <button type="submit" className="products-primary-button" disabled={!cartCount || isSubmitting}>
                {isSubmitting ? 'Placing order…' : `Confirm Order · ${formatPrice(total)}`}
              </button>
            </form>
          </section>
        </div>
      )}

      {toast && <div className="products-toast" role="status">{toast}</div>}
      <Footer />
    </main>
  )
}
