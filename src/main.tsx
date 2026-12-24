import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { applyReadingPrefs, loadReadingPrefs } from './lib/readingPrefs'
import './styles.css'

applyReadingPrefs(loadReadingPrefs())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
)
