import React from "react";


function ViewOrderModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-xl w-full relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-gray-600 hover:text-black text-xl font-bold"
        >
          ×
        </button>

        <h1 className="text-2xl font-bold mb-4">Order #{order.id}</h1>
        <p><strong>Status:</strong> {order.status}</p>
        <p><strong>Customer:</strong> {order.customer_name}</p>
        <p><strong>Placed on:</strong> {new Date(order.created_at).toLocaleString()}</p>

        <h2 className="mt-4 font-semibold">Items:</h2>
        <ul className="mt-2">
          {order.items?.map(item => (
            <li key={item.id} className="mb-2">
              {item.product.name} - {item.quantity} × ${item.price.toFixed(2)}
            </li>
          ))}
        </ul>

        <p className="mt-4"><strong>Total:</strong> ${order.total_amount.toFixed(2)}</p>

        {order.status === "completed" ? (
          <div className="mt-4 text-green-700 font-medium">✅ Payment Completed</div>
        ) : (
          <div className="mt-4 text-yellow-700 font-medium">🕒 Awaiting Payment</div>
        )}
      </div>
    </div>
  );
}

export default ViewOrderModal;
