import { createContext, useContext, useState, useEffect } from 'react';
import axiosClient from '../axios-client';
import { useStateContext } from './ContextProvider'; // Assuming you have a global state context with token
import swal from 'sweetalert';

// Initial context with default empty functions
const CartContext = createContext({
  cart: [],
  totals: { total_quantity: 0, total_price: 0 },
  loading: false,
  addToCart: () => {},
  updateQuantity: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  fetchCart: () => {},
  getCartCount: () => 0,
  getCartTotal: () => 0,
});

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [totals, setTotals] = useState({ total_quantity: 0, total_price: 0 });
  const [loading, setLoading] = useState(false);
  const { token } = useStateContext();

  const fetchCart = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const response = await axiosClient.get('/cart/view');
      if (response.data.success) {
        setCart(response.data.data.items || []);
        setTotals(response.data.data.totals || { total_quantity: 0, total_price: 0 });
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      swal("Error", error.response?.data?.message || "Failed to fetch cart", "error");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    if (!token) {
      swal({
        title: "Please Login",
        text: "You need to login to add items to cart",
        icon: "warning",
        buttons: ["Cancel", "Login"]
      }).then((willLogin) => {
        if (willLogin) {
          window.location.href = '/login';
        }
      });
      return { success: false };
    }

    try {
      setLoading(true);
      const response = await axiosClient.post('/cart/add', { product_id: productId, quantity });
      if (response.data.success) {
        await fetchCart();
        swal("Success!", "Item added to cart", "success");
        return { success: true };
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      swal("Error", error.response?.data?.message || error.message, "error");
      return { success: false, error: error.response?.data?.message || error.message };
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (!token) return { success: false };
    try {
      setLoading(true);
      const response = await axiosClient.put(`/cart/update/${productId}`, { quantity: newQuantity });
      if (response.data.success) {
        await fetchCart();
        return { success: true };
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      swal("Error", error.response?.data?.message || error.message, "error");
      return { success: false, error: error.response?.data?.message || error.message };
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    if (!token) return { success: false };
    try {
      setLoading(true);
      const response = await axiosClient.delete(`/cart/remove/${productId}`);
      if (response.data.success) {
        await fetchCart();
        return { success: true };
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
      swal("Error", error.response?.data?.message || error.message, "error");
      return { success: false, error: error.response?.data?.message || error.message };
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    if (!token) return { success: false };
    try {
      setLoading(true);
      const response = await axiosClient.delete('/cart/clear');
      if (response.data.success) {
        setCart([]);
        setTotals({ total_quantity: 0, total_price: 0 });
        return { success: true };
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      swal("Error", error.response?.data?.message || error.message, "error");
      return { success: false, error: error.response?.data?.message || error.message };
    } finally {
      setLoading(false);
    }
  };

  // Helper functions for convenience
  const getCartCount = () => totals.total_quantity || 0;
  const getCartTotal = () => totals.total_price || 0;

  // Fetch cart whenever token changes (login/logout)
  useEffect(() => {
    if (token) {
      fetchCart();
    } else {
      setCart([]);
      setTotals({ total_quantity: 0, total_price: 0 });
    }
  }, [token]);

  return (
    <CartContext.Provider
      value={{
        cart,
        totals,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        fetchCart,
        getCartCount,
        getCartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
