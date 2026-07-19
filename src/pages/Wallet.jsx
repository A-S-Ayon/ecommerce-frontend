import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { getWallet, getTransactions } from '../api/wallet';

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getWallet(), getTransactions()])
      .then(([walletRes, txRes]) => {
        setWallet(walletRes.data);
        setTransactions(txRes.data);
      })
      .catch(() => toast.error('Could not load wallet'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-4">
        <div className="skeleton h-32 rounded-xl" />
        <div className="skeleton h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-2xl mx-auto px-4 py-12"
    >
      {/* Balance card */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-white mb-8">
        <p className="text-sm opacity-80">Wallet balance</p>
        <p className="text-4xl font-bold mt-1">
          ${wallet ? Number(wallet.balance).toFixed(2) : '0.00'}
        </p>
      </div>

      {/* Transactions */}
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Transaction history</h2>
      {transactions.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No transactions yet</p>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-100"
            >
              <div>
                <p className="font-medium text-gray-900 capitalize">{tx.type}</p>
                <p className="text-xs text-gray-500">
                  {new Date(tx.created_at).toLocaleString()}
                </p>
              </div>
              <span
                className={`font-semibold ${
                  tx.type === 'credit' ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {tx.type === 'credit' ? '+' : '-'}${Math.abs(Number(tx.amount)).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
