import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { getOrder, getInvoiceUrl, confirmReceipt, getStatusHistory } from '../api/orders';
import FulfillmentTracker from '../components/FulfillmentTracker';

export default function OrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [orderRes, historyRes] = await Promise.all([
        getOrder(orderId),
        getStatusHistory(orderId),
      ]);
      setOrder(orderRes.data);
      setHistory(historyRes.data);
    } catch {
      toast.error('Could not load order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [orderId]);

  const handleConfirmReceipt = async () => {
    try {
      await confirmReceipt(orderId);
      toast.success('Receipt confirmed!');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Cannot confirm receipt');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
        <div className="skeleton h-48 rounded-xl" />
        <div className="skeleton h-32 rounded-xl" />
      </div>
    );
  }

  if (!order) return <div className="text-center py-20 text-gray-500">Order not found</div>;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto px-4 py-12"
    >
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.id}</h1>
          <p className="text-sm text-gray-500 mt-1">
            Placed on {new Date(order.created_at).toLocaleDateString()}
          </p>
        </div>
        <span className="px-3 py-1 text-sm font-medium rounded-full bg-green-100 text-green-800">
          {order.status}
        </span>
      </div>

      {/* Fulfillment tracker */}
      {order.fulfillment_status && (
        <div className="bg-white p-6 rounded-xl border border-gray-100 mb-6">
          <h2 className="text-sm font-medium text-gray-500 mb-4">Delivery progress</h2>
          <div className="pb-6">
            <FulfillmentTracker currentStatus={order.fulfillment_status} />
          </div>
          {order.fulfillment_status === 'Delivered' && !order.received_confirmed_at && (
            <button
              onClick={handleConfirmReceipt}
              className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition"
            >
              Confirm receipt
            </button>
          )}
          {order.received_confirmed_at && (
            <p className="mt-4 text-sm text-green-600 font-medium">
              ✓ Received on {new Date(order.received_confirmed_at).toLocaleDateString()}
            </p>
          )}
        </div>
      )}

      {/* Order items */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-medium text-gray-800">Items</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {order.items.map((item) => (
            <div key={item.product_id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-gray-900">{item.name}</p>
                <p className="text-sm text-gray-500">Qty: {item.quantity} × ${Number(item.unit_price).toFixed(2)}</p>
              </div>
              <span className="font-semibold text-gray-900">${Number(item.line_total).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-gray-100 flex justify-between">
          <span className="font-medium text-gray-700">Total</span>
          <span className="text-xl font-bold text-gray-900">${Number(order.total_amount).toFixed(2)}</span>
        </div>
      </div>

      {/* Shipping address */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <h2 className="font-medium text-gray-800 mb-2">Shipping address</h2>
        <p className="text-sm text-gray-600">
          {order.recipient_name}<br />
          {order.phone}<br />
          {order.address_line1}{order.address_line2 && `, ${order.address_line2}`}<br />
          {order.city}, {order.state} {order.postal_code}<br />
          {order.country}
        </p>
      </div>

      {/* Status history timeline */}
      {history.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
          <h2 className="font-medium text-gray-800 mb-4">Status history</h2>
          <div className="space-y-3">
            {history.map((entry, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-indigo-500 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{entry.status}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(entry.changed_at).toLocaleString()} — by {entry.changed_by_name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invoice link */}
      {order.invoice_number && (
        <a
          href={getInvoiceUrl(order.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download invoice
        </a>
      )}
    </motion.div>
  );
}
