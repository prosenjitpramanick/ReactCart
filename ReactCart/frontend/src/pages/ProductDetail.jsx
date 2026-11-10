import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  ArrowLeft,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  Check,
  Plus,
  Minus,
  MessageSquare,
  Trash2
} from 'lucide-react';
import { productAPI, reviewAPI, wishlistAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user, isAuthenticated, isAdmin } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Review Form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHoverRating, setReviewHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const loadProduct = async () => {
    try {
      setLoading(true);
      const res = await productAPI.getBySlug(slug);
      setProduct(res.data);
      setIsWishlisted(res.data.is_wishlisted || false);
    } catch (err) {
      console.error("Failed to load product details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (product && product.stock > 0) {
      addToCart(product, quantity);
    }
  };

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setWishlistLoading(true);
      const res = await wishlistAPI.toggle(product.id);
      setIsWishlisted(res.data.is_wishlisted);
    } catch (err) {
      console.error("Error toggling wishlist", err);
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!reviewComment.trim()) {
      setReviewError('Please provide a comment for your review.');
      return;
    }

    try {
      setSubmittingReview(true);
      setReviewError('');
      await reviewAPI.create({
        product_id: product.id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewComment('');
      setReviewSuccess('Review published successfully!');
      setTimeout(() => setReviewSuccess(''), 4000);
      loadProduct(); // Reload product and updated reviews
    } catch (err) {
      setReviewError(err.response?.data?.detail || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm("Are you sure you want to remove this review?")) {
      try {
        await reviewAPI.delete(reviewId);
        loadProduct();
      } catch (err) {
        console.error("Error deleting review", err);
      }
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-pulse">
          <div className="h-[480px] bg-slate-200 rounded-3xl"></div>
          <div className="space-y-4">
            <div className="h-6 w-32 bg-slate-200 rounded"></div>
            <div className="h-10 w-3/4 bg-slate-200 rounded"></div>
            <div className="h-8 w-24 bg-slate-200 rounded"></div>
            <div className="h-32 bg-slate-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-lg mx-auto text-center py-24 px-4">
        <h2 className="text-2xl font-bold text-slate-800">Product Not Found</h2>
        <p className="mt-2 text-slate-500 text-sm">The product you requested does not exist or has been removed.</p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-indigo-600 text-white font-medium text-sm shadow"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all products
        </Link>
      </div>
    );
  }

  const discountPercent = product.original_price && product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Back button */}
      <div className="mb-8">
        <Link
          to={product.category ? `/categories/${product.category.slug}` : "/products"}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {product.category?.name || "Products"}
        </Link>
      </div>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Left: Product Image */}
        <div className="relative">
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
            {discountPercent > 0 && (
              <span className="absolute top-5 left-5 bg-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow">
                Save {discountPercent}%
              </span>
            )}
            {product.is_featured && (
              <span className="absolute top-5 right-5 bg-indigo-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow">
                Featured Item
              </span>
            )}
          </div>
        </div>

        {/* Right: Product Details & Purchase Form */}
        <div className="flex flex-col">
          {product.category && (
            <Link
              to={`/categories/${product.category.slug}`}
              className="text-xs font-bold text-indigo-600 uppercase tracking-widest hover:underline mb-2"
            >
              {product.category.name}
            </Link>
          )}

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {product.name}
          </h1>

          {/* Ratings & Review summary */}
          <div className="mt-4 flex items-center gap-4">
            <RatingStars rating={product.rating} count={product.num_reviews} size="w-5 h-5" />
            <a
              href="#reviews-section"
              className="text-xs font-medium text-slate-500 hover:text-indigo-600 underline"
            >
              Read all {product.num_reviews} reviews
            </a>
          </div>

          {/* Pricing */}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl sm:text-4xl font-black text-slate-900">
              ${Number(product.price).toFixed(2)}
            </span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-lg text-slate-400 line-through">
                ${Number(product.original_price).toFixed(2)}
              </span>
            )}
            {product.stock > 0 ? (
              <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <Check className="w-3.5 h-3.5" /> In Stock ({product.stock} units)
              </span>
            ) : (
              <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                Out of Stock
              </span>
            )}
          </div>

          {/* Description */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</h4>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Quantity Selector and Action Buttons */}
          <div className="mt-8 pt-6 border-t border-slate-200 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Quantity:</span>
              <div className="flex items-center border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || product.stock === 0}
                  className="p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-slate-800">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock || product.stock === 0}
                  className="p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 py-4 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-sm sm:text-base shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-5 h-5" />
                {product.stock > 0 ? 'Add to Cart' : 'Currently Unavailable'}
              </button>

              <button
                type="button"
                onClick={handleWishlistToggle}
                disabled={wishlistLoading}
                className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:text-rose-500 shadow-sm transition-all active:scale-90"
                title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  className={`w-6 h-6 ${
                    isWishlisted ? 'fill-rose-500 text-rose-500' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Guarantee Badges */}
          <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-3 gap-2 text-center text-xs text-slate-500">
            <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-slate-50">
              <Truck className="w-5 h-5 text-indigo-600" />
              <span>Fast Shipping</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-slate-50">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <span>2-Year Warranty</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-slate-50">
              <RotateCcw className="w-5 h-5 text-indigo-600" />
              <span>30-Day Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews & Ratings Section */}
      <section id="reviews-section" className="mt-20 pt-12 border-t border-slate-200">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-indigo-600" />
                Customer Reviews & Ratings
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Verified feedback from real customers who purchased this item.
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-black text-slate-900">{Number(product.rating).toFixed(1)}</div>
              <RatingStars rating={product.rating} showNumber={false} size="w-4 h-4" />
            </div>
          </div>

          {/* Add Review Box */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-12">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Write a Review</h3>
            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {/* Rating selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Your Rating
                  </label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        onMouseEnter={() => setReviewHoverRating(star)}
                        onMouseLeave={() => setReviewHoverRating(0)}
                        className="p-1 focus:outline-none"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            (reviewHoverRating || reviewRating) >= star
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-sm font-semibold text-slate-700">
                      {reviewRating} out of 5 stars
                    </span>
                  </div>
                </div>

                {/* Comment textarea */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Your Feedback
                  </label>
                  <textarea
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share what you loved about this product, the quality, or practical insights..."
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>

                {reviewError && (
                  <p className="text-xs text-rose-600 font-semibold">{reviewError}</p>
                )}
                {reviewSuccess && (
                  <p className="text-xs text-emerald-600 font-semibold">{reviewSuccess}</p>
                )}

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2.5 rounded-full bg-slate-900 hover:bg-indigo-600 text-white font-semibold text-xs uppercase tracking-wider shadow transition-all active:scale-95 disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div className="py-4 text-center bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-sm text-slate-600">
                  Please{' '}
                  <Link to="/login" className="font-bold text-indigo-600 hover:underline">
                    sign in
                  </Link>{' '}
                  to share your verified review.
                </p>
              </div>
            )}
          </div>

          {/* Reviews List */}
          <div className="space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={rev.user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${rev.user?.name || 'User'}`}
                        alt={rev.user?.name || 'Customer'}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">
                          {rev.user?.name || 'Verified Customer'}
                        </h4>
                        <span className="text-xs text-slate-400">
                          {new Date(rev.created_at).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <RatingStars rating={rev.rating} showNumber={false} size="w-4 h-4" />
                      {(isAdmin || (user && user.id === rev.user_id)) && (
                        <button
                          onClick={() => handleDeleteReview(rev.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 transition-colors ml-2"
                          title="Delete review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-slate-600 text-sm leading-relaxed pl-1">
                    {rev.comment}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                <p className="text-slate-500 text-sm">
                  No reviews yet for this product. Be the first to share your thoughts!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetail;

