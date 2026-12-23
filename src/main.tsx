import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/variables.css'
import './styles/base.css'
import './styles/statuts.css'
import './styles/animations.css'
import App from './app/App'
import { installWebCryptoFallback } from './utils/webCrypto'

// adresse sans HTTPS : connexion et opérations restent possibles
installWebCryptoFallback()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
