import { useMemo, useState } from 'react'
import Footer from './components/Footer'
import './products.css'
import { categories, products } from './catalog'
import { UPI_ID, UPI_QR_IMAGE, WHATSAPP_NUMBER } from './config'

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
        <span>Total</span>
        <strong>{formatPrice(total)}</strong>
      </div>
    </section>
  )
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

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory
      return matchesCategory && (!query || product.name.toLowerCase().includes(query))
    })
  }, [activeCategory, search])

  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const total = products.reduce((sum, product) => sum + product.price * (cart[product.id] || 0), 0)

  function changeQuantity(productId, amount) {
    setCart((current) => {
      const nextQuantity = (current[productId] || 0) + amount
      const updated = { ...current }
      if (nextQuantity > 0) updated[productId] = nextQuantity
      else delete updated[productId]
      return updated
    })
  }

  function placeOrder(event) {
    event.preventDefault()
    setOrder({
      id: `#${Math.floor(1000 + Math.random() * 9000)}`,
      items: products.filter((product) => cart[product.id]).map((product) => ({
        ...product,
        quantity: cart[product.id],
      })),
      total,
      customer,
    })
    setCheckoutOpen(false)
    setView('placed')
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

  function openWhatsApp() {
    const itemLines = order.items
      .map((item) => `• ${item.name} × ${item.quantity} — ${formatPrice(item.price * item.quantity)}`)
      .join('\n')
    const message = [
      'Hi! I have placed an order and completed the payment.',
      `Order ID: ${order.id}`,
      '',
      'Order details:',
      itemLines,
      '',
      `Total paid: ${formatPrice(order.total)}`,
      `Customer: ${order.customer.name}`,
      `Mobile: ${order.customer.mobile}`,
      `Delivery address: ${order.customer.address}`,
      '',
      'I am sharing my payment screenshot here.',
    ].join('\n')
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <main className="products-site">
      <header className="products-header">
        <a className="products-brand" href="/products" aria-label="Budget Finds home">
          <span className="products-brand-mark">bf</span>
          <span>budget<span>finds</span></span>
        </a>
        <a className="products-profile-link" href="/profile">My profile ↗</a>
      </header>

      {view === 'payment' && order ? (
        <section className="products-payment-page">
          <button className="products-back-link" type="button" onClick={() => setView('store')}>← Back to store</button>
          <div className="products-payment-card">
            <span className="products-eyebrow">ORDER {order.id}</span>
            <h1>One last step</h1>
            <p className="products-payment-amount">Pay {formatPrice(order.total)}</p>
            <div className="products-qr-card">
              <img src={UPI_QR_IMAGE} alt="Placeholder UPI QR code. Replace this image with your payment QR." />
              <strong>Scan to pay</strong>
              <span>{UPI_ID}</span>
            </div>
            <div className="products-qr-actions">
              <button type="button" className="products-secondary-button" onClick={copyUpiId}>Copy UPI ID</button>
              <a className="products-secondary-button" href={UPI_QR_IMAGE} download="payment-qr.svg">Download QR</a>
            </div>
            <p className="products-payment-instructions">
              Scan &amp; pay using GPay, PhonePe, or Paytm, then share your payment screenshot on WhatsApp. We will confirm and reach out to you!
            </p>
            <button type="button" className="products-primary-button products-whatsapp-button" onClick={openWhatsApp}>
              <span aria-hidden="true">↗</span> Send Payment Screenshot on WhatsApp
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
              <p className="products-cart-footnote">No account needed · Pay by UPI</p>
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
            <p className="products-order-thanks">Thanks, {order.customer.name}! Your order is ready for payment.</p>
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
            <button type="button" className="products-modal-close" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout">×</button>
            <span className="products-eyebrow">JUST A FEW DETAILS</span>
            <h2 id="products-checkout-title">Where should we send it?</h2>
            <p>We’ll use these details to confirm and deliver your order.</p>
            <OrderSummary cart={cart} onQuantityChange={changeQuantity} total={total} />
            <form className="products-checkout-form" onSubmit={placeOrder}>
              <label>Customer name<input required autoComplete="name" value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} placeholder="Your full name" /></label>
              <label>Mobile number<input required type="tel" inputMode="tel" pattern="[0-9+() -]{7,16}" autoComplete="tel" value={customer.mobile} onChange={(event) => setCustomer({ ...customer, mobile: event.target.value })} placeholder="10-digit mobile number" /></label>
              <label>Delivery area / address<textarea required rows="3" autoComplete="street-address" value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} placeholder="Area, street and a nearby landmark" /></label>
              <button type="submit" className="products-primary-button" disabled={!cartCount}>Confirm Order · {formatPrice(total)}</button>
            </form>
          </section>
        </div>
      )}

      {toast && <div className="products-toast" role="status">{toast}</div>}
      <Footer />
    </main>
  )
}
