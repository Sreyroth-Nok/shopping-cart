import React, { useEffect, useState } from 'react';
import axiosClient from '../../axios-client'; // adjust path based on your structure

function OrderItemList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrderItems();
  }, []);

  const fetchOrderItems = async () => {
    try {
      const response = await axiosClient.get('/order-items'); // Laravel route: /api/order-items
      setItems(response.data.data); // Assumes response contains { data: [...] }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch order items.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Order Items</h2>
      <table className="min-w-full table-auto border">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2 border">ID</th>
            <th className="p-2 border">Order ID</th>
            <th className="p-2 border">Product</th>
            <th className="p-2 border">Quantity</th>
            <th className="p-2 border">Price</th>
            <th className="p-2 border">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} className="text-center">
              <td className="p-2 border">{item.id}</td>
              <td className="p-2 border">{item.order_id}</td>
              <td className="p-2 border">{item.product?.name || 'N/A'}</td>
              <td className="p-2 border">{item.quantity}</td>
              <td className="p-2 border">${Number(item.price).toFixed(2)}</td>
              <td className="p-2 border">${Number(item.subtotal).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default OrderItemList;
