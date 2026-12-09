export default function Footer() {
  return (
    <footer className="products-business-footer">
      <div className="products-business-footer-main">
        <div className="products-business-footer-brand">
          <a className="products-brand" href="/sale/" aria-label="dotfinds home">
            <img src="/assets/dot-find.svg" width="32" height="32" alt="" />
            <span>dotfinds</span>
          </a>
          <p>Direct factory imports with zero middlemen. Trending products delivered to you at wholesale prices.</p>
        </div>

        <nav className="products-business-footer-links" aria-label="Shop">
          <h2>SHOP</h2>
          <a href="/products#products">Browse all products</a>
          <a href="/profile">About the maker</a>
        </nav>

        <div className="products-business-footer-support">
          <h2>ORDERS &amp; SUPPORT</h2>
          <p>Pay securely by UPI at checkout.</p>
          <p>Need help with bulk orders or delivery? Use our live chat anytime.</p>
          <button
            type="button"
            onClick={() => {
              window.Tawk_API?.showWidget?.()
              window.Tawk_API?.maximize?.()
            }}
          >
            Open Live Chat <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>

      <div className="products-business-footer-bottom">
        <span>© {new Date().getFullYear()} dotfinds. All rights reserved.</span>
        <span>Small finds. Happy days. <span aria-hidden="true">✳</span></span>
      </div>
    </footer>
  )
}
