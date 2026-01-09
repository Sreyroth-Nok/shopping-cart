import React from 'react';
import { useCart } from '../contexts/CartContext';
import { Link } from 'react-router-dom';
import swal from 'sweetalert';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTrash, 
  faShoppingBag, 
  faArrowLeft,
  faMinus,
  faPlus
} from '@fortawesome/free-solid-svg-icons';

const CartPage = () => {
  const {
    cart,
    totals,
    loading,
    updateQuantity,
    removeFromCart,
    clearCart
  } = useCart();

  const baseImageUrl = "http://localhost:8000/storage/";

  // Handle quantity update with minimum limit 1
  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    const result = await updateQuantity(productId, newQuantity);
    if (!result.success) {
      swal("Error", result.error, "error");
    }
  };

  // Confirm and remove an item from the cart
  const handleRemoveItem = async (productId) => {
    const willDelete = await swal({
      title: "Remove Item",
      text: "Are you sure you want to remove this item from your cart?",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    });

    if (willDelete) {
      const result = await removeFromCart(productId);
      if (!result.success) {
        swal("Error", result.error, "error");
      }
    }
  };

  // Confirm and clear the entire cart
  const handleClearCart = async () => {
    const confirm = await swal({
      title: "Clear Cart",
      text: "Are you sure you want to remove all items from your cart?",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    });
    
    if (confirm) {
      const result = await clearCart();
      if (result.success) {
        swal("Success", "Your cart has been cleared", "success");
      } else {
        swal("Error", result.error, "error");
      }
    }
  };

  // Format price to 2 decimal places
  const formatPrice = (price) => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    return numPrice?.toFixed(2) || '0.00';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
        <Link to="/shop" className="text-blue-600 hover:text-blue-700 flex items-center">
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
          Continue Shopping
        </Link>
      </div>
      
      {cart.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <FontAwesomeIcon icon={faShoppingBag} className="text-gray-400 text-5xl mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">Your cart is empty</h3>
          <p className="text-gray-500 mb-6">Start shopping to add items to your cart</p>
          <Link 
            to="/shop" 
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FontAwesomeIcon icon={faShoppingBag} className="mr-2" />
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              <div className="divide-y divide-gray-200">
                {cart.map((item) => (
                  <div key={item.id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                    <div className="flex items-start space-x-4">
                      <img 
                        src={`${baseImageUrl}${item.image}`}
                        alt={item.name}
                        className="w-24 h-24 object-contain rounded-lg border border-gray-200"
                      />
                      <div>
                        <h3 className="font-medium text-gray-900 mb-1">{item.name}</h3>
                        <p className="text-gray-500 mb-2">${formatPrice(item.price)} each</p>
                        <button 
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-red-500 hover:text-red-600 flex items-center"
                          title="Remove item"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                          <span className="ml-1">Remove</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 mt-4 sm:mt-0">
                      <button 
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        className="p-2 rounded border border-gray-300 hover:bg-gray-100"
                        aria-label="Decrease quantity"
                      >
                        <FontAwesomeIcon icon={faMinus} />
                      </button>
                      <input 
                        type="number"
                        value={item.quantity}
                        min={1}
                        onChange={e => {
                          const val = Math.max(1, Number(e.target.value));
                          handleQuantityChange(item.id, val);
                        }}
                        className="w-16 text-center border border-gray-300 rounded"
                      />
                      <button 
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        className="p-2 rounded border border-gray-300 hover:bg-gray-100"
                        aria-label="Increase quantity"
                      >
                        <FontAwesomeIcon icon={faPlus} />
                      </button>
                    </div>

                    <div className="mt-4 sm:mt-0 text-lg font-semibold text-gray-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-between items-center">
                <button 
                  onClick={handleClearCart}
                  className="text-red-600 hover:text-red-700 font-medium"
                >
                  Clear Cart
                </button>
                <div className="text-lg font-semibold">
                  Total: ${formatPrice(totals.total_price)}
                </div>
              </div>
            </div>
          </div>

          {/* Checkout summary */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="mb-2 flex justify-between text-gray-700">
              <span>Items:</span>
              <span>{totals.total_quantity}</span>
            </div>
            <div className="mb-4 flex justify-between text-gray-900 font-semibold text-lg">
              <span>Total Price:</span>
              <span>${formatPrice(totals.total_price)}</span>
            </div>
            <Link 
              to="/checkout"
              className="block w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 text-center font-semibold"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
