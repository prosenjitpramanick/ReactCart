import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Truck,
  ShieldCheck,
  Tag
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    shipping,
    tax,
    grandTotal,
    totalItems,
  } = useCart();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');

  const freeShippingThreshold = 100;
  const progressToFreeShipping = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    if (couponCode.toUpperCase() === 'REACTCART10') {
      const discount = Math.round(subtotal * 0.1 * 100) / 100;
      setCouponDiscount(discount);
      setCouponApplied(true);
      setCouponError('');
    } else {
      setCouponError('Invalid coupon code. Try "REACTCART10" for 10% off!');
    }
  };

  const finalTotal = Math.max(0, Math.round((grandTotal - couponDiscount) * 100) / 100);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Your Shopping Cart is Empty
        </h2>
        <p className="mt-3 text-slate-500 text-sm sm:text-base max-w-md mx-auto">
          Looks like you haven't added anything to your cart yet. Explore our featured arrivals and handpicked collections!
        </p>
        <div className="mt-8">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
          >
            Start Shopping
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            You have <strong className="text-slate-800">{totalItems}</strong> {totalItems === 1 ? 'item' : 'items'} in your cart.
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1 self-start sm:self-auto"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Cart
        </button>
      </div>

      {/* Free Shipping Progress Bar */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-8">
        <div className="flex items-center justify-between text-xs font-semibold text-indigo-900 mb-2">
          <span className="flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-indigo-600" />
            {amountToFreeShipping > 0
              ? `Add $${amountToFreeShipping.toFixed(2)} more to qualify for FREE shipping!`
              : "🎉 Congratulations! You have unlocked FREE shipping!"}
          </span>
          <span>{Math.round(progressToFreeShipping)}%</span>
        </div>
        <div className="w-full bg-indigo-200/60 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-600 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressToFreeShipping}%` }}
          ></div>
        </div>
      </div>

      {/* Main Grid: Cart Items & Order Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12 items-start">
        {/* Left: Cart Items Table/Cards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 shadow-sm overflow-hidden">
            {cartItems.map((item) => (
              <div key={item.id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <Link to={`/products/${item.slug || item.id}`} className="shrink-0">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-2xl border border-slate-100"
                  />
                </Link>

                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <h3 className="text-sm sm:text-base font-bold text-slate-800 hover:text-indigo-600 transition-colors truncate">
                    <Link to={`/products/${item.slug || item.id}`}>
                      {item.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Unit Price: ${Number(item.price).toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Item Total: <strong className="text-slate-800">${(item.price * item.quantity).toFixed(2)}</strong>
                  </p>
                </div>

                {/* Quantity Control */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-1.5 text-slate-600 hover:bg-slate-200 transition-colors"
                      title="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold text-slate-800">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= (item.stock || 999)}
                      className="p-1.5 text-slate-600 hover:bg-slate-200 disabled:opacity-40 transition-colors"
                      title="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-2">
            <Link
              to="/products"
              className="text-xs sm:text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>

        {/* Right: Order Summary Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">
            Order Summary
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span className="flex items-center gap-1">
                Estimated Shipping
                {shipping === 0 && (
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">FREE</span>
                )}
              </span>
              <span className="font-semibold text-slate-900">
                {shipping === 0 ? '$0.00' : `$${shipping.toFixed(2)}`}
              </span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Estimated Tax (8%)</span>
              <span className="font-semibold text-slate-900">${tax.toFixed(2)}</span>
            </div>

            {couponApplied && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Coupon Discount (10%)</span>
                <span>-${couponDiscount.toFixed(2)}</span>
              </div>
            )}

            <div className="border-t border-slate-200 pt-3 flex justify-between text-base sm:text-lg font-extrabold text-slate-900">
              <span>Grand Total</span>
              <span className="text-indigo-600">${finalTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Coupon Code Input */}
          <form onSubmit={handleApplyCoupon} className="space-y-2 pt-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Promo Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Try REACTCART10"
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors"
              >
                Apply
              </button>
            </div>
            {couponError && <p className="text-xs text-rose-500">{couponError}</p>}
            {couponApplied && <p className="text-xs text-emerald-600 font-semibold">10% Promo applied!</p>}
          </form>

          {/* Checkout Button */}
          <button
            onClick={() => navigate('/checkout')}
            className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm sm:text-base shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Secure Guarantee */}
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Guaranteed Safe & Secure Checkout</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

