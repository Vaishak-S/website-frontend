import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { STATIC_MODE } from './lib/api'
import { LOGO } from './lib/brand'

// browser-tab icon also comes from images/logo
document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', LOGO.favicon)

const Router = STATIC_MODE ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>,
)
