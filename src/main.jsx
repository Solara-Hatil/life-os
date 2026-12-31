import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/theme.css'
import { StoreProvider } from './state/store.jsx'
createRoot(document.getElementById('root')).render(<StrictMode><StoreProvider><App /></StoreProvider></StrictMode>)

// Asks the browser not to clear your data when space runs low
navigator.storage?.persist?.()
