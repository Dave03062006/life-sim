import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/pixelify-sans'
import '@fontsource/patrick-hand/400.css'
import './styles/base.css'
import './minigames/minigames.css'
import './styles/flat.css'
import './styles/pixel.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { CrashScreen } from './app/CrashScreen'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CrashScreen>
      <App />
    </CrashScreen>
  </StrictMode>,
)
