import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import { App } from './app/App'

// Nová verze se stáhne na pozadí a projeví se při příštím otevření – dítě nepřerušíme uprostřed sady.
registerSW({ immediate: true })

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Chybí kořenový element #root.')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
