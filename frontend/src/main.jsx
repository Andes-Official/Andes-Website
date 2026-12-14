import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter } from 'react-router-dom'
import { initAll } from '@amplitude/unified'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { OrderProvider } from './context/OrderContext'
import './index.css'
import './normalize.css'
import { registerAndesWebMcpTools } from './utils/webMcpTools'

const amplitudeKey = import.meta.env.VITE_AMPLITUDE_API_KEY;
if (!amplitudeKey) {
  console.error('[amplitude] VITE_AMPLITUDE_API_KEY is not set — no events will be sent');
} else {
  initAll(amplitudeKey, {
    serverZone: 'US',
    analytics: { autocapture: true },
    sessionReplay: { sampleRate: 1 },
  });
}

registerAndesWebMcpTools();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <HelmetProvider>
    <BrowserRouter>
      <AuthProvider>
        <OrderProvider>
          <App />
        </OrderProvider>
      </AuthProvider>
    </BrowserRouter>
  </HelmetProvider>
)
