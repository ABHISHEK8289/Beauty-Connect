import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import './index.css'

import { GoogleOAuthProvider } from '@react-oauth/google'
import { CartProvider } from './context/Cartcontext.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
   <BrowserRouter> 
      <GoogleOAuthProvider clientId='992155867978-apg0hso1q8qibemase5lfc10rkfsjj5g.apps.googleusercontent.com'> 
        <CartProvider>
          <App />
          </CartProvider>
        </GoogleOAuthProvider>
   </BrowserRouter>
  </StrictMode>,
)
