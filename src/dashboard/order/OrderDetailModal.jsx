import React from "react";

export default function OrderDetailModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Order Details #{order.id}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Order Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-700 mb-2">Customer Information</h3>
              <p><span className="font-semibold">Customer Name:</span> {order.customer_name}</p>
              <p><span className="font-semibold">Shipping Address:</span> {order.shipping_address}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-700 mb-2">Payment Details</h3>
              <p><span className="font-semibold">Payment Method:</span> {order.payment_method}</p>
              <p><span className="font-semibold">Total Price:</span> <span className="text-green-600 font-bold">${order.total_price}</span></p>
            </div>
          </div>

          {/* Status and Date */}
          <div className="flex flex-wrap justify-between items-center bg-gray-50 p-4 rounded-lg">
            <div>
              <span className="font-semibold">Status:</span> 
              <span className={`ml-2 px-3 py-1 rounded-full text-sm font-medium ${
                order.status === 'completed' ? 'bg-green-100 text-green-800' :
                order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {order.status}
              </span>
            </div>
            <div>
              <span className="font-semibold">Date:</span> {new Date(order.created_at).toLocaleString()}
            </div>
          </div>

          {/* Order Items */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Order Items</h3>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              {order.items && order.items.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="p-4 hover:bg-gray-50 transition-colors duration-150">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-800">{item.name}</p>
                          {item.size && <p className="text-sm text-gray-500">Size: {item.size}</p>}
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className="text-gray-600">Qty: {item.quantity}</span>
                          {item.price && <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 text-center text-gray-500">No items in this order</div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white p-4 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700 transition-colors duration-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}