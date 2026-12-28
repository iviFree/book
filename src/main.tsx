import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/mona-sans/wdth.css'
import './styles.css'
import App from './App'
import { LangProvider } from './i18n'
import { StillProvider } from './still'
import { ThemeProvider } from './theme'
import { XrayProvider } from './ui/XrayPanel'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <StillProvider>
        <ThemeProvider>
          <XrayProvider>
            <App />
          </XrayProvider>
        </ThemeProvider>
      </StillProvider>
    </LangProvider>
  </StrictMode>,
)
