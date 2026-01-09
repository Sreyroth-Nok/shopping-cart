import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../../axios-client";
import { useStateContext } from "../../contexts/ContextProvider";
import PaymentConfirmationModal from "../PaymentConfirmationModal";
import OrderRow from "./OrderRow";
import OrderDetailModal from "./OrderDetailModal";

function Order() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentOrder, setPaymentOrder] = useState(null);
  const { setNotification } = useStateContext();

  useEffect(() => {
    getOrders();
  }, []);

  const getOrders = (url = "/orders") => {
    setLoading(true);
    axiosClient
      .get(url)
      .then(({ data }) => {
        setOrders(data.data);
        setMeta(data.meta);
      })
      .catch(() => {
        setNotification("Failed to load orders");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const onDelete = (order) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;

    axiosClient
      .delete(`/orders/${order.id}`)
      .then(() => {
        setNotification("Order was successfully deleted");
        getOrders();
      })
      .catch(() => {
        setNotification("Failed to delete order");
      });
  };

  const handlePageClick = (page) => {
    getOrders(`/orders?page=${page}`);
  };

  const onView = (order) => {
    setSelectedOrder(order);
  };

  const closeModal = () => {
    setSelectedOrder(null);
  };
  const viewOrder = async (id) => {
    const res = await axiosClient.get(`/orders/${id}`);
    setSelectedOrder(res.data);
  };
  const handlePayClick = (order) => {
    setPaymentOrder(order);
  };

  const handlePaymentConfirm = async (orderId, paymentMethod) => {
    try {
      const response = await axiosClient.post('/payments', {
        order_id: orderId,
        payment_method: paymentMethod,
        amount: paymentOrder.total_price
      });

      if (response.data) {
        setNotification('Payment processed successfully!');
        getOrders(); // Refresh orders list
        setPaymentOrder(null); // Close the modal
        return response.data;
      }
    } catch (error) {
      setNotification(error.response?.data?.message || 'Payment processing failed');
      throw error;
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Orders Management
          </h1>
          <p className="text-gray-500 text-sm">Manage and track all orders</p>
        </div>
        <Link
          to="/orders/new"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
              clipRule="evenodd"
            />
          </svg>
          Create Order
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Shipping Address
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment Method
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            {loading ? (
              <tbody>
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
                      <span className="text-gray-500">Loading orders...</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    onView={onView}
                    onDelete={onDelete}
                    onPay={handlePayClick}
                  />
                ))}
              </tbody>
            )}
          </table>
        </div>
      </div>

      {meta && meta.last_page > 1 && (
        <nav className="mt-6 flex justify-center">
          <ul className="inline-flex -space-x-px">
            {[...Array(meta.last_page)].map((_, index) => (
              <li key={index}>
                <button
                  onClick={() => handlePageClick(index + 1)}
                  className={`px-4 py-2 border text-sm font-medium ${
                    meta.current_page === index + 1
                      ? "bg-blue-50 border-blue-500 text-blue-600"
                      : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  {index + 1}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <OrderDetailModal order={selectedOrder} onClose={closeModal} />
      {paymentOrder && (
        <PaymentConfirmationModal
          order={paymentOrder}
          onClose={() => setPaymentOrder(null)}
          onConfirm={handlePaymentConfirm}
        />
      )}
    </div>
  );
}

export default Order;
