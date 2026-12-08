import { WHATSAPP_NUMBER } from '../config'

const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}`

export default function Footer() {
  return (
    <footer className="products-business-footer">
      <div className="products-business-footer-main">
        <div className="products-business-footer-brand">
          <a className="products-brand" href="/products" aria-label="Budget Finds home">
            <span className="products-brand-mark">bf</span>
            <span>budget<span>finds</span></span>
          </a>
          <p>Everyday finds, thoughtful prices. Browse our collection and place your order online.</p>
        </div>

        <nav className="products-business-footer-links" aria-label="Shop">
          <h2>SHOP</h2>
          <a href="/products#products">Browse all products</a>
          <a href="/profile">About the maker</a>
        </nav>

        <div className="products-business-footer-support">
          <h2>ORDERS &amp; SUPPORT</h2>
          <p>Pay securely by UPI at checkout.</p>
          <p>Need help with an order? Get in touch on WhatsApp.</p>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            Chat with us <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div className="products-business-footer-bottom">
        <span>© {new Date().getFullYear()} Budget Finds. All rights reserved.</span>
        <span>Small finds. Happy days. <span aria-hidden="true">✳</span></span>
      </div>
    </footer>
  )
}
