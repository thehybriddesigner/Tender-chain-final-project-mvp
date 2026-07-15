import { Buffer } from 'buffer'
// @ts-ignore — polyfill Node's Buffer global for @solana/web3.js in the browser
window.Buffer = window.Buffer || Buffer

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
