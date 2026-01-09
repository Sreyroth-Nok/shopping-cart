import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../axios-client';
import { useStateContext } from '../contexts/ContextProvider';
import { useCart } from '../contexts/CartContext';
import swal from 'sweetalert';

export default function Checkout() {
  const [loading, setLoading] = useState(false);
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const { setNotification } = useStateContext();
  const { cart, totals, fetchCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to cart if cart is empty
    if (cart.length === 0) {
      navigate('/cart');
      setNotification('Your cart is empty');
    }
  }, [cart, navigate, setNotification]);

  const handleSubmit = async (ev) => {
    ev.preventDefault();

    if (!shippingAddress.trim()) {
      setNotification('Shipping address is required.');
      return;
    }

    if (cart.length === 0) {
      setNotification('Your cart is empty.');
      return;
    }

    const payload = {
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
    };

    setLoading(true);
    try {
      const response = await axiosClient.post('/checkout', payload);
      if (response.data.success) {
        await fetchCart(); // Refresh cart data
        swal({
          title: "Order Placed Successfully!",
          text: "Thank you for your purchase.",
          icon: "success",
          buttons: {
            viewOrder: {
              text: "View Order",
              value: "view",
            },
            continue: {
              text: "Continue Shopping",
              value: "continue",
            },
          },
        }).then((value) => {
          if (value === "view") {
            navigate(`/orders/${response.data.data.id}`);
          } else {
            navigate('/home');
          }
        });
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Error processing checkout';
      swal({
        title: "Checkout Failed",
        text: message,
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Format price helper function
  const formatPrice = (price) => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : Number(price);
    return isNaN(numPrice) ? '0.00' : numPrice.toFixed(2);
  };

  // Calculate VAT and total
  const subtotal = parseFloat(totals.total_price || 0);
  const vat = subtotal * 0.015; // 1.5% VAT
  const total = subtotal + vat;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Order Summary */}
        <div className="md:w-1/3">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <div>
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                  </div>
                  <p className="text-gray-600">${formatPrice(item.subtotal)}</p>
                </div>
              ))}
              <div className="border-t pt-4">
                <div className="flex justify-between mb-2">
                  <span>Subtotal</span>
                  <span>${formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>VAT (1.5%)</span>
                  <span>${formatPrice(vat)}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>${formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Checkout Form */}
        <div className="md:w-2/3">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4">Shipping & Payment</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                  Shipping Address
                </label>
                <textarea
                  id="address"
                  rows="3"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Enter your complete shipping address"
                />
              </div>

              <div className="mb-6">
                <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <select
                  id="paymentMethod"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="cash">Cash on Delivery</option>
                  <option value="card">Credit/Debit Card</option>
                  <option value="paypal">PayPal</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading || cart.length === 0}
                className={`w-full py-3 px-4 rounded-md text-white font-medium transition-colors ${
                  loading || cart.length === 0
                    ? 'bg-blue-300 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Processing Order...
                  </div>
                ) : (
                  `Place Order - $${formatPrice(total)}`
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}