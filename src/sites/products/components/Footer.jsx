import { WHATSAPP_NUMBER } from '../config'

export default function Footer() {
  return (
    <footer className="products-business-footer">
      <div className="products-business-footer-main">
        <div className="products-business-footer-brand">
          <a className="products-brand" href="/sale/" aria-label="dotfinds home">
            <img src="/assets/dot-find.svg" width="32" height="32" alt="dotfinds logo" />
            <span>dotfinds</span>
          </a>
          <p>Direct factory imports with zero middlemen. Trending products delivered to you at wholesale prices.</p>
        </div>

        <nav className="products-business-footer-links" aria-label="Shop">
          <h2>SHOP</h2>
          <a href="/sale/#products">Browse all products</a>
          <a href="/profile/">About the maker</a>
        </nav>

        <div className="products-business-footer-support">
          <h2>ORDERS &amp; SUPPORT</h2>
          <a
            href={`https://wa.me/91${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi dotfinds, I need help with an order.')}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat on WhatsApp <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div className="products-business-footer-bottom">
        <span>© {new Date().getFullYear()} dotfinds. All rights reserved.</span>
        <span>Small finds. Happy days. <span aria-hidden="true">✳</span></span>
      </div>
    </footer>
  )
}
