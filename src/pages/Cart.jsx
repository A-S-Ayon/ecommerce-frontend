import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { getCart, updateCartItem, removeCartItem } from '../api/cart';
import { TrashIcon } from '@heroicons/react/24/outline';

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await getCart();
      setItems(res.data);
    } catch {
      toast.error('Could not load cart');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCart(); }, []);

  const handleQtyChange = async (product_id, newQty) => {
    if (newQty < 1) return;
    try {
      await updateCartItem(product_id, newQty);
      setItems((prev) =>
        prev.map((item) =>
          item.product_id === product_id
            ? { ...item, quantity: newQty, line_total: item.price * newQty }
            : item
        )
      );
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed');
    }
  };

  const handleRemove = async (product_id) => {
    try {
      await removeCartItem(product_id);
      setItems((prev) => prev.filter((item) => item.product_id !== product_id));
      toast.success('Item removed');
    } catch {
      toast.error('Could not remove item');
    }
  };

  const total = items.reduce((sum, item) => sum + Number(item.line_total), 0);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-24 rounded-xl" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 text-lg mb-4">Your cart is empty</p>
        <Link to="/" className="text-indigo-600 font-medium hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      <div className="space-y-4">
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.product_id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-100"
            >
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">{item.name}</h3>
                <p className="text-sm text-gray-500">${Number(item.price).toFixed(2)} each</p>
              </div>

              {/* Qty stepper */}
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => handleQtyChange(item.product_id, item.quantity - 1)}
                  className="px-3 py-1.5 text-gray-700 hover:bg-gray-100"
                >−</button>
                <span className="px-3 py-1.5 min-w-[2.5rem] text-center text-sm">
                  {item.quantity}
                </span>
                <button
                  onClick={() => handleQtyChange(item.product_id, item.quantity + 1)}
                  disabled={item.quantity >= item.stock}
                  className="px-3 py-1.5 text-gray-700 hover:bg-gray-100 disabled:text-gray-300"
                >+</button>
              </div>

              <span className="w-24 text-right font-semibold text-gray-900">
                ${Number(item.line_total).toFixed(2)}
              </span>

              <button
                onClick={() => handleRemove(item.product_id)}
                className="p-2 text-gray-400 hover:text-red-500 transition"
                aria-label="Remove"
              >
                <TrashIcon className="w-5 h-5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Summary */}
      <div className="mt-8 flex items-center justify-between bg-white p-6 rounded-xl border border-gray-100">
        <span className="text-lg font-medium text-gray-700">Total</span>
        <span className="text-2xl font-bold text-gray-900">${total.toFixed(2)}</span>
      </div>

      <Link
        to="/checkout"
        className="mt-6 block w-full text-center py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition"
      >
        Proceed to checkout
      </Link>
    </div>
  );
}
