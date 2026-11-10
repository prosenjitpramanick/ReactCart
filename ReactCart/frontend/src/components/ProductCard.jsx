import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { wishlistAPI } from '../services/api';
import RatingStars from './RatingStars';

const ProductCard = ({ product, initialWishlisted = false, onWishlistChange }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const discountPercent = product.original_price && product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setWishlistLoading(true);
      const res = await wishlistAPI.toggle(product.id);
      setIsWishlisted(res.data.is_wishlisted);
      if (onWishlistChange) {
        onWishlistChange(product.id, res.data.is_wishlisted);
      }
    } catch (err) {
      console.error("Failed to toggle wishlist", err);
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock > 0) {
      addToCart(product, 1);
    }
  };

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden">
      {/* Product Image Box */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
        <Link to={`/products/${product.slug || product.id}`}>
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.is_featured && (
            <span className="bg-indigo-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
              Featured
            </span>
          )}
          {discountPercent > 0 && (
            <span className="bg-rose-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
              Save {discountPercent}%
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-slate-800 text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          disabled={wishlistLoading}
          aria-label="Wishlist toggle"
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm text-slate-600 hover:text-rose-500 hover:bg-white shadow-md transition-all active:scale-90 z-10"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? 'fill-rose-500 text-rose-500' : ''
            }`}
          />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {product.category && (
          <Link
            to={`/categories/${product.category.slug || product.category.id}`}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 tracking-wide uppercase mb-1"
          >
            {product.category.name}
          </Link>
        )}

        <h3 className="font-semibold text-slate-800 text-sm sm:text-base line-clamp-2 hover:text-indigo-600 transition-colors mb-2">
          <Link to={`/products/${product.slug || product.id}`}>
            {product.name}
          </Link>
        </h3>

        {/* Rating */}
        <div className="mb-3">
          <RatingStars rating={product.rating} count={product.num_reviews} />
        </div>

        {/* Price and Cart Action */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-bold text-slate-900">
                ${Number(product.price).toFixed(2)}
              </span>
              {product.original_price && product.original_price > product.price && (
                <span className="text-xs text-slate-400 line-through">
                  ${Number(product.original_price).toFixed(2)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-slate-500">
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 active:scale-95 shadow-sm ${
              product.stock > 0
                ? 'bg-slate-900 hover:bg-indigo-600 text-white shadow-slate-900/10'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
            title={product.stock > 0 ? 'Add to shopping cart' : 'Out of stock'}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

