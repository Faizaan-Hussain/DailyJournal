import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { DaybookProvider } from './hooks/useDaybook'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <DaybookProvider>
        <App />
      </DaybookProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
