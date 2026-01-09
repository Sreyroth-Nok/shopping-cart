import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import router from './router.jsx'
import { RouterProvider } from 'react-router-dom'
import { ContextProvider } from './contexts/ContextProvider.jsx'
import { CartProvider } from './contexts/CartContext.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ContextProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </ContextProvider>
  </StrictMode>
)
