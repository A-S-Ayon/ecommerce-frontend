import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { getWishlist, removeFromWishlist } from '../api/wishlist';
import { addToCart } from '../api/cart';
import { TrashIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getWishlist()
      .then((res) => setItems(res.data))
      .catch(() => toast.error('Could not load wishlist'))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (product_id) => {
    try {
      await removeFromWishlist(product_id);
      setItems((prev) => prev.filter((i) => i.product_id !== product_id));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Could not remove item');
    }
  };

  const handleMoveToCart = async (item) => {
    try {
      await addToCart(item.product_id);
      await removeFromWishlist(item.product_id);
      setItems((prev) => prev.filter((i) => i.product_id !== item.product_id));
      toast.success(`${item.name} moved to cart`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not move to cart');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 text-lg mb-4">Your wishlist is empty</p>
        <Link to="/" className="text-indigo-600 font-medium hover:underline">Browse products</Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto px-4 py-12"
    >
      <h1 className="text-2xl font-bold text-gray-900 mb-8">My Wishlist</h1>

      <div className="space-y-3">
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.product_id}
              layout
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-100"
            >
              <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No img</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.product_id}`} className="font-medium text-gray-900 hover:text-indigo-600 truncate block">
                  {item.name}
                </Link>
                <p className="text-sm text-gray-500">${Number(item.price).toFixed(2)}</p>
                {item.stock === 0 && <p className="text-xs text-red-500">Out of stock</p>}
              </div>
              <button
                onClick={() => handleMoveToCart(item)}
                disabled={item.stock === 0}
                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg disabled:text-gray-300 transition"
                aria-label="Move to cart"
              >
                <ShoppingCartIcon className="w-5 h-5" />
              </button>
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
    </motion.div>
  );
}
