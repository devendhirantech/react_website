import ProfileSite from './sites/profile/App'
import ProductsSite from './sites/products/App'

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path === '/products' || path.startsWith('/products/')) {
    return <ProductsSite />
  }

  if (path === '/profile' || path === '/') {
    return <ProfileSite />
  }

  return <ProfileSite />
}

export default App
