import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import StarRating from '../components/StarRating';
import { getProduct } from '../api/products';
import { addToCart } from '../api/cart';
import { getProductReviews, getReviewSummary, createReview } from '../api/reviews';
import { addToWishlist } from '../api/wishlist';
import { useAuth } from '../context/AuthContext';
import { HeartIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';

export default function ProductDetail() {
  const { id } = useParams();
  const { token } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ review_count: 0, avg_rating: 0 });
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  // Review form
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getProduct(id),
      getProductReviews(id),
      getReviewSummary(id),
    ])
      .then(([prodRes, revRes, sumRes]) => {
        setProduct(prodRes.data);
        setReviews(revRes.data);
        setSummary(sumRes.data);
      })
      .catch(() => toast.error('Could not load product'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!token) { toast.error('Log in to add items to cart'); return; }
    try {
      await addToCart(product.id, qty);
      toast.success(`Added ${qty}× ${product.name} to cart`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to add to cart');
    }
  };

  const handleWishlist = async () => {
    if (!token) { toast.error('Log in to use wishlist'); return; }
    try {
      await addToWishlist(product.id);
      toast.success('Added to wishlist');
    } catch (err) {
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'Wishlist error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { toast.error('Select a rating'); return; }
    setSubmitting(true);
    try {
      await createReview({ product_id: Number(id), rating, comment });
      toast.success('Review submitted!');
      setRating(0);
      setComment('');
      // Refresh reviews
      const [revRes, sumRes] = await Promise.all([getProductReviews(id), getReviewSummary(id)]);
      setReviews(revRes.data);
      setSummary(sumRes.data);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="skeleton aspect-square rounded-xl" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-3/4" />
            <div className="skeleton h-6 w-1/4" />
            <div className="skeleton h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return <div className="text-center py-20 text-gray-500">Product not found</div>;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto px-4 py-12"
    >
      <div className="grid md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">No image</div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-sm text-indigo-600 font-medium mb-1">{product.category_name}</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>

          {/* Rating summary */}
          <div className="flex items-center gap-2 mb-4">
            <StarRating rating={summary.avg_rating} size="sm" />
            <span className="text-sm text-gray-500">
              ({summary.review_count} review{summary.review_count !== 1 && 's'})
            </span>
          </div>

          <p className="text-gray-600 mb-6">{product.description}</p>

          <div className="text-3xl font-bold text-gray-900 mb-4">
            ${Number(product.price).toFixed(2)}
          </div>

          {product.stock > 0 ? (
            <p className="text-sm text-green-600 mb-6">In stock ({product.stock} available)</p>
          ) : (
            <p className="text-sm text-red-500 mb-6">Out of stock</p>
          )}

          {/* Qty & Actions */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 py-2 text-gray-700 hover:bg-gray-100"
              >−</button>
              <span className="px-4 py-2 min-w-[3rem] text-center">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                className="px-3 py-2 text-gray-700 hover:bg-gray-100"
              >+</button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-300 transition"
            >
              <ShoppingCartIcon className="w-5 h-5" />
              Add to cart
            </button>

            <button
              onClick={handleWishlist}
              className="p-2.5 border border-gray-300 rounded-lg text-gray-600 hover:border-red-300 hover:text-red-500 transition"
              aria-label="Add to wishlist"
            >
              <HeartIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Reviews section */}
      <div className="mt-16 border-t border-gray-200 pt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>

        {/* Review form */}
        {token && (
          <form onSubmit={handleReviewSubmit} className="mb-10 p-6 bg-gray-50 rounded-xl">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Write a review</h3>
            <div className="mb-3">
              <StarRating rating={rating} onChange={setRating} />
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none transition"
              placeholder="Share your thoughts about this product..."
            />
            <button
              type="submit"
              disabled={submitting}
              className="mt-3 px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {submitting ? 'Submitting...' : 'Submit review'}
            </button>
          </form>
        )}

        {/* Review list */}
        {reviews.length === 0 ? (
          <p className="text-gray-500">No reviews yet. Be the first!</p>
        ) : (
          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-sm font-medium text-gray-900">{review.user_name}</span>
                  <StarRating rating={review.rating} size="sm" />
                </div>
                <p className="text-gray-600 text-sm">{review.comment}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(review.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
