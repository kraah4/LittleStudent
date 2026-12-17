import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './app/App'
import { startAppUpdates } from './services/appUpdate'

startAppUpdates()

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Chybí kořenový element #root.')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
