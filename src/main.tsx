import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/nunito'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './App.tsx'
import PhoneApp from './PhoneApp.tsx'

const isPhone = window.location.pathname.startsWith('/play/')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isPhone ? <PhoneApp /> : <App />}
  </StrictMode>,
)
