import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // 👈 Yeh line sab se zaroori hai Tailwind ke liye
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)