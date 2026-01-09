import React from "react";
import Badge from "./Badge";

function OrderRow({ order, onView, onDelete, onPay }) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.id}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.customer_name}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.shipping_address}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.payment_method}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${order.total_price}</td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
          ${order.status === 'completed' ? 'bg-green-100 text-green-800' :
            order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'}`}>
          {order.status}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {new Date(order.created_at).toLocaleDateString()}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <button
          onClick={() => onView(order)}
          className="text-blue-600 hover:text-blue-900 mr-3"
        >
          View
        </button>
        {order.status === 'pending' && (
          <button
            onClick={() => onPay(order)}
            className="text-green-600 hover:text-green-900 mr-3"
          >
            Pay
          </button>
        )}
        <button
          onClick={() => onDelete(order)}
          className="text-red-600 hover:text-red-900"
        >
          Delete
        </button>
      </td>
    </tr>
  );
}

export default OrderRow;
