import ProfileSite from './sites/profile/App'
import ProductsSite from './sites/products/App'

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path === '/sale' || path.startsWith('/sale/')) {
    return <ProductsSite />
  }

  if (path === '/profile' || path === '/') {
    return <ProfileSite />
  }

  return <ProfileSite />
}

export default App
