import { useMemo, useState } from 'react'
import Footer from './components/Footer'
import './products.css'
import { categories, products } from './catalog'
import { UPI_ID, WHATSAPP_NUMBER } from './config'

const formatPrice = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

const getWhatsAppUrl = (message) =>
  `https://wa.me/91${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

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

export default function ProductsSite() {
  const [cart, setCart] = useState({})
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [customer, setCustomer] = useState({ name: '', mobile: '', address: '' })
  const [order, setOrder] = useState(null)
  const [view, setView] = useState('store')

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
    const product = products.find((item) => item.id === productId)
    if (!product || (amount > 0 && product.available === false)) return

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
    if (!cartCount) return

    const orderId = `DF-${Math.floor(100000 + Math.random() * 900000)}`
    const newOrder = {
      id: orderId,
      items: products.filter((product) => cart[product.id]).map((product) => ({
        ...product,
        quantity: cart[product.id],
      })),
      total,
      customer,
    }
    const message = [
      `Order ID: #${newOrder.id}`,
      '',
      ...newOrder.items.map((item) =>
        `${item.name} × ${item.quantity} — ${formatPrice(item.price * item.quantity)}`),
      '',
      `Product Total: ${formatPrice(newOrder.total)}`,
      '*Note: Courier charges excluded (exact courier fee will be confirmed before dispatch).*',
      '',
      `Customer Name: ${newOrder.customer.name}`,
      `Phone: ${newOrder.customer.mobile}`,
      `Delivery Address: ${newOrder.customer.address}`,
      '',
      'Pay Product Amount (Courier Excluded):',
      `upi://pay?pa=${UPI_ID}&pn=dotfinds&am=${newOrder.total}&cu=INR`,
    ].join('\n')
    const whatsappUrl = getWhatsAppUrl(message)

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
    setOrder({ ...newOrder, whatsappUrl })
    setCheckoutOpen(false)
    setView('placed')
  }

  function openWholesaleEnquiry() {
    const message = 'Hi dotfinds, I would like to enquire about a wholesale bulk order.'
    window.open(getWhatsAppUrl(message), '_blank', 'noopener,noreferrer')
  }

  return (
    <main className="products-site">
      <div className="bf-announcement">
        <span className="bf-announcement-badge">WHOLESALE</span>
        <span className="bf-announcement-text">Bulk orders available at direct factory prices</span>
        <button
          type="button"
          className="bf-announcement-cta"
          onClick={openWholesaleEnquiry}
        >
          Enquire now <span className="bf-announcement-arrow" aria-hidden="true">→</span>
        </button>
      </div>
      <header className="products-header">
        <a className="products-brand" href="/sale/" aria-label="dotfinds home">
          <img src="/assets/dot-find.svg" width="32" height="32" alt="dotfinds logo" />
          <span>dotfinds</span>
        </a>
        <a
          className="products-profile-link"
          href="/profile/"
          title="Visit Dev's Portfolio"
          aria-label="Visit Dev's Portfolio"
        >
          <img src="/assets/product-logo.svg" width="32" height="32" alt="Dev's profile picture" />
        </a>
      </header>

      {view === 'placed' && order ? (
        <section className="products-order-success" aria-labelledby="products-order-title">
          <div className="products-order-success-card">
            <div className="products-success-icon" aria-hidden="true">✓</div>
            <h1 id="products-order-title">Order Placed!</h1>
            <span className="products-order-id">ORDER #{order.id}</span>
            <div className="products-success-summary">
              {order.items.map((item) => (
                <div key={item.id}>
                  <span>{item.name} × {item.quantity}</span>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </div>
              ))}
              <div className="products-success-total">
                <span>Product Total</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>
            <p className="products-courier-alert">
              Courier charges excluded — exact delivery charge will be shared in your WhatsApp chat before dispatch.
            </p>
            <button
              type="button"
              className="products-whatsapp-button"
              onClick={() => window.open(order.whatsappUrl, '_blank', 'noopener,noreferrer')}
            >
              Open Order in WhatsApp <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="products-back-to-store" onClick={() => setView('store')}>
              Back to store
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="products-hero">
            <div className="products-hero-glow" aria-hidden="true" />
            <div className="products-hero-copy">
              <span className="products-eyebrow">GOOD FINDS, SMALL PRICES</span>
              <h1>Little things.<br /><span>Lovely prices.</span></h1>
              <p>Everyday favourites that make a little go a long way.</p>
            </div>
            <div className="products-hero-art" aria-hidden="true">
              <div className="products-ribbon-speed-lines">
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="products-ribbon-dot-grid products-ribbon-dot-grid-top" />
              <div className="products-ribbon-dot-grid products-ribbon-dot-grid-bottom" />
              <span className="products-ribbon-triangle products-ribbon-triangle-red" />
              <span className="products-ribbon-triangle products-ribbon-triangle-green" />
              <span className="products-ribbon-sparkle">✦</span>
              <div className="products-ribbon-stack">
                <div className="products-ribbon-max"><span>MAX PRICE ₹1500</span></div>
                <div className="products-ribbon-starts">STARTS</div>
                <div className="products-ribbon-from">FROM ₹10</div>
              </div>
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
                  <article
                    className={`products-product-card${product.available === false ? ' is-unavailable' : ''}`}
                    key={product.id}
                  >
                    <div className="products-product-image">
                      <img src={product.image} alt={product.name} loading="lazy" />
                      <span className="products-product-category">{product.category}</span>
                    </div>
                    <div className="products-product-info">
                      <div className="products-product-top">
                        {product.available === false ? (
                          <div className="products-product-title-row">
                            <h2>{product.name}</h2>
                            <span className="products-out-of-stock">Out of stock</span>
                          </div>
                        ) : (
                          <h2>{product.name}</h2>
                        )}
                        {product.videoUrl && (
                          <a
                            className="products-video-link"
                            href={product.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(event) => event.stopPropagation()}
                          >
                            View realtime <span aria-hidden="true">↗</span>
                          </a>
                        )}
                      </div>
                      <div className="products-product-buy">
                        <strong>{formatPrice(product.price)}</strong>
                        {product.available === false ? (
                          <button
                            type="button"
                            className="products-add-button"
                            disabled
                            aria-label={`${product.name} is out of stock`}
                          >
                            + Add
                          </button>
                        ) : cart[product.id] ? (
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
              <label>Mobile number<input required type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel" value={customer.mobile} onChange={(event) => setCustomer({ ...customer, mobile: event.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit mobile number" /></label>
              <label>Delivery area / address<textarea required rows="3" autoComplete="street-address" value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} placeholder="Area, street and a nearby landmark" /></label>
              <button type="submit" className="products-primary-button" disabled={!cartCount}>
                Confirm Order · {formatPrice(total)}
              </button>
            </form>
          </section>
        </div>
      )}

      <Footer />
    </main>
  )
}
