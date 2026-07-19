import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { getOrders } from '../api/orders';
import FulfillmentTracker from '../components/FulfillmentTracker';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrders()
      .then((res) => setOrders(res.data))
      .catch(() => toast.error('Could not load orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-28 rounded-xl" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 text-lg mb-4">No orders yet</p>
        <Link to="/" className="text-indigo-600 font-medium hover:underline">Start shopping</Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto px-4 py-12"
    >
      <h1 className="text-2xl font-bold text-gray-900 mb-8">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <Link
            key={order.id}
            to={`/orders/${order.id}`}
            className="block bg-white p-5 rounded-xl border border-gray-100 hover:border-indigo-200 transition"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="text-sm text-gray-500">Order #{order.id}</span>
                <p className="font-semibold text-gray-900">${Number(order.total_amount).toFixed(2)}</p>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                  {order.status}
                </span>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(order.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            {order.fulfillment_status && (
              <div className="mt-2 pb-6">
                <FulfillmentTracker currentStatus={order.fulfillment_status} />
              </div>
            )}
          </Link>
        ))}
      </div>
    </motion.div>
  );
}
