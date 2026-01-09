import React, { useEffect, useState } from 'react';
import axiosClient from "../axios-client";

export default function Payment() {
  const [payments, setPayments] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptBase64, setReceiptBase64] = useState('');

  useEffect(() => {
    getPayments();
  }, []);

  const getPayments = (url = "/payments") => {
    axiosClient.get(url)
      .then(response => {
        setPayments(response.data);
      })
      .catch(error => {
        console.error('Failed to load payments:', error);
      });
  };

  const handleViewDetails = (payment) => {
    setSelectedPayment(payment);
    setShowModal(true);
  };

  const handlePreviewReceipt = async (payment) => {
  try {
    const { data } = await axiosClient.post('/payments', {
      order_id: payment.order_id,
      payment_method: payment.payment_method,
      amount: payment.amount,
    });

    if (data.receipt_pdf_base64) {
      setReceiptBase64(data.receipt_pdf_base64);
      setSelectedPayment(payment);
      setShowReceiptModal(true);
    } else {
      console.warn('No receipt base64 returned.');
    }
  } catch (error) {
    console.error('Error fetching receipt:', error);
  }
};


const downloadBase64Pdf = (base64, filename) => {
  const link = document.createElement('a');
  link.href = `data:application/pdf;base64,${base64}`;
  link.download = filename;
  link.click();
};

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Payment Management</h2>

      <div className="overflow-x-auto rounded shadow">
        <table className="min-w-full bg-white text-sm text-gray-700">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-4 py-2 text-left">ID</th>
              <th className="px-4 py-2">Order</th>
              <th className="px-4 py-2">Amount</th>
              <th className="px-4 py-2">Method</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{p.id}</td>
                <td className="px-4 py-2">{p.order_id}</td>
                <td className="px-4 py-2">${p.amount}</td>
                <td className="px-4 py-2 capitalize">{p.payment_method}</td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      p.status === 'completed'
                        ? 'bg-green-100 text-green-600'
                        : p.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-600'
                        : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-2 space-x-2">
                  <button
                    onClick={() => handleViewDetails(p)}
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                  >
                    View
                  </button>
                  <button
  onClick={() => handlePreviewReceipt(p)}
  className="bg-gray-700 text-white px-3 py-1 rounded hover:bg-gray-800"
>
  Receipt
</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal for Payment Detail */}
      {showModal && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">
              Payment #{selectedPayment.id} Details
            </h3>
            <p className="mb-1"><strong>Order ID:</strong> {selectedPayment.order_id}</p>
            <p className="mb-1"><strong>Amount:</strong> ${selectedPayment.amount}</p>
            <p className="mb-1"><strong>Method:</strong> {selectedPayment.payment_method}</p>
            <p className="mb-1"><strong>Status:</strong> {selectedPayment.status}</p>
            {selectedPayment.order && (
              <div className="mt-2 text-sm text-gray-600">
                <p><strong>Customer:</strong> {selectedPayment.order.customer_name || 'N/A'}</p>
                <p><strong>Order Total:</strong> ${selectedPayment.order.total || 'N/A'}</p>
              </div>
            )}
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* modal reciept */}
      {showReceiptModal && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white p-4 rounded shadow-lg w-full max-w-2xl">
      <h3 className="text-lg font-semibold mb-2">
        Receipt Preview - Payment #{selectedPayment?.id}
      </h3>
      <div className="mb-4" style={{ height: '500px' }}>
        <iframe
          src={`data:application/pdf;base64,${receiptBase64}`}
          title="Receipt Preview"
          className="w-full h-full border"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <button
          onClick={() => setShowReceiptModal(false)}
          className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
        >
          Close
        </button>
        <button
          onClick={() =>
            downloadBase64Pdf(receiptBase64, `receipt-${selectedPayment?.id}.pdf`)
          }
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Download
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
}
