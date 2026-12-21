import { createRoot } from 'react-dom/client'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/rajdhani/latin-700.css'
import './styles/base.css'
import './styles/menu.css'
import './styles/intro.css'
import App from './App'
import './styles/finish.css'
const root = createRoot(document.getElementById('root')!)
root.render(<App />)
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
