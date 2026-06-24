import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AdminSources from './pages/AdminSources.jsx'

if (typeof window !== 'undefined' && window.self !== window.top) {
  document.documentElement.classList.add('woodridge-embed-view')
}

const isAdminRoute =
  typeof window !== 'undefined' && window.location.pathname.replace(/\/$/, '') === '/admin'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdminRoute ? <AdminSources /> : <App />}
  </StrictMode>,
)
