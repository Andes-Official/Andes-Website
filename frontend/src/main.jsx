import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { OrderProvider } from './context/OrderContext'
import { HolidayProvider } from './context/HolidayContext'
import './index.css'
import './styles/holidayTheme.css'
import './normalize.css'
import { initAmplitude } from './utils/analytics'
import { registerAndesWebMcpTools } from './utils/webMcpTools'

initAmplitude();
registerAndesWebMcpTools();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <HelmetProvider>
    <BrowserRouter>
      <AuthProvider>
        <OrderProvider>
          <HolidayProvider>
            <App />
          </HolidayProvider>
        </OrderProvider>
      </AuthProvider>
    </BrowserRouter>
  </HelmetProvider>
)
