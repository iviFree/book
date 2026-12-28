import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/mona-sans/wdth.css'
import './styles.css'
import App from './App'
import { LangProvider } from './i18n'
import { StillProvider } from './still'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <StillProvider>
        <App />
      </StillProvider>
    </LangProvider>
  </StrictMode>,
)
