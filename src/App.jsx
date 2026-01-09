import React from 'react';
import { Outlet } from 'react-router-dom';
import './App.css';
import { BrowserRouter } from 'react-router-dom';
import { CartProvider } from './contexts/CartContext';
import Router from './router';

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Router />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
