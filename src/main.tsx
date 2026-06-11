import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/lib/gsap-setup'
import '@/styles/globals.css'
import App from './App'

// pinned scroll scenes break if the browser restores a mid-pin position
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
