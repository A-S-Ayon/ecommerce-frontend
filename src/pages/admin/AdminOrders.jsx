import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { getAdminOrders, updateFulfillment } from '../../api/orders';
import FulfillmentTracker from '../../components/FulfillmentTracker';

const STATUSES = ['', 'Paid', 'Shipped', 'Out for Delivery', 'Delivered'];
const NEXT_STEP = {
  null: 'Shipped',
  'Shipped': 'Out for Delivery',
  'Out for Delivery': 'Delivered',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = async (status) => {
    setLoading(true);
    try {
      const res = await getAdminOrders(status || undefined);
      setOrders(res.data);
    } catch {
      toast.error('Could not load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(statusFilter); }, [statusFilter]);

  const handleAdvance = async (order) => {
    const next = NEXT_STEP[order.fulfillment_status];
    if (!next) { toast.error('Already delivered'); return; }
    try {
      await updateFulfillment(order.id, next);
      toast.success(`Order #${order.id} → ${next}`);
      fetchOrders(statusFilter);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed');
    }
  };

  if (loading) return <div className="skeleton h-96 rounded-xl" />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">All Orders</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s || 'All statuses'}</option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {orders.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No orders found</p>
        ) : orders.map((order) => (
          <motion.div
            key={order.id}
            layout
            className="bg-white p-4 rounded-xl border border-gray-200"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-medium text-gray-900">Order #{order.id}</p>
                <p className="text-sm text-gray-500">{order.customer_name} ({order.email})</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">${Number(order.total_amount).toFixed(2)}</p>
                <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex-1 pb-6">
                <FulfillmentTracker currentStatus={order.fulfillment_status} />
              </div>
              {NEXT_STEP[order.fulfillment_status] && (
                <button
                  onClick={() => handleAdvance(order)}
                  className="ml-4 px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition whitespace-nowrap"
                >
                  → {NEXT_STEP[order.fulfillment_status]}
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
