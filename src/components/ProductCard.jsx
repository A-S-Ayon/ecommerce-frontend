import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCartIcon, HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import { addToCart } from '../api/cart';
import { addToWishlist, removeFromWishlist } from '../api/wishlist';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product, wishlisted = false, onWishlistChange }) {
  const { token } = useAuth();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) { toast.error('Log in to add items to cart'); return; }
    try {
      await addToCart(product.id);
      toast.success(`${product.name} added to cart`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not add to cart');
    }
  };

  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) { toast.error('Log in to use wishlist'); return; }
    try {
      if (wishlisted) {
        await removeFromWishlist(product.id);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product.id);
        toast.success('Added to wishlist');
      }
      onWishlistChange?.();
    } catch (err) {
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'Wishlist error');
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 12px 24px -8px rgba(0,0,0,0.12)' }}
      className="bg-white rounded-xl border border-gray-100 overflow-hidden group"
    >
      <Link to={`/products/${product.id}`} className="block">
        {/* Image */}
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              No image
            </div>
          )}
          {/* Wishlist button */}
          <button
            onClick={toggleWishlist}
            className="absolute top-3 right-3 p-2 bg-white/90 rounded-full shadow-sm hover:bg-white transition"
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {wishlisted ? (
              <HeartSolid className="w-5 h-5 text-red-500" />
            ) : (
              <HeartIcon className="w-5 h-5 text-gray-400" />
            )}
          </button>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-indigo-600 font-medium mb-1">{product.category_name}</p>
          <h3 className="text-sm font-semibold text-gray-900 truncate">{product.name}</h3>
          <div className="flex items-center justify-between mt-3">
            <span className="text-lg font-bold text-gray-900">
              ${Number(product.price).toFixed(2)}
            </span>
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
              aria-label="Add to cart"
            >
              <ShoppingCartIcon className="w-4 h-4" />
            </button>
          </div>
          {product.stock === 0 && (
            <p className="text-xs text-red-500 mt-1">Out of stock</p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
