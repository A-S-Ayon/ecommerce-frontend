import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { creditWallet } from '../../api/wallet';

export default function AdminWalletCredit() {
  const [userId, setUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(amount) <= 0) { toast.error('Amount must be positive'); return; }
    setLoading(true);
    try {
      await creditWallet(userId, Number(amount));
      toast.success(`Credited $${Number(amount).toFixed(2)} to user ${userId}`);
      setUserId('');
      setAmount('');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Credit failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-6">Credit User Wallet</h1>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="max-w-md bg-white p-6 rounded-xl border border-gray-200 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
          <input
            type="text"
            required
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            placeholder="Enter user ID (UUID)"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            placeholder="0.00"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          {loading ? 'Processing...' : 'Credit wallet'}
        </button>
      </motion.form>
    </div>
  );
}
