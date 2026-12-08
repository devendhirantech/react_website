import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './variables.css'
import './index.css'

if (window.location.pathname === '/') {
  window.history.replaceState(null, '', '/profile')
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
