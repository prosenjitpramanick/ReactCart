import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Truck, RefreshCw, Headphones, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 mt-20 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Value Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-12 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-slate-800 text-indigo-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Free Express Shipping</h4>
              <p className="text-xs text-slate-400">On all orders exceeding $100</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-slate-800 text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Stripe Secure Payments</h4>
              <p className="text-xs text-slate-400">End-to-end 256-bit SSL encryption</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-slate-800 text-indigo-400">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">30-Day Easy Returns</h4>
              <p className="text-xs text-slate-400">No questions asked return policy</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-slate-800 text-indigo-400">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Dedicated 24/7 Support</h4>
              <p className="text-xs text-slate-400">Instant expert customer guidance</p>
            </div>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 py-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-2xl font-black text-white">
                React<span className="text-indigo-400">Cart</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Engineered with FastAPI, SQLite, and ReactJS. Providing a fast, intuitive, and modern e-commerce shopping experience with Stripe checkout.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-xs text-slate-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span> FastAPI Backend
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-xs text-slate-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-sky-400"></span> React 18 & Tailwind
              </span>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">
              Categories
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/categories/electronics" className="hover:text-indigo-400 transition-colors">
                  Electronics & Audio
                </Link>
              </li>
              <li>
                <Link to="/categories/fashion" className="hover:text-indigo-400 transition-colors">
                  Fashion & Apparel
                </Link>
              </li>
              <li>
                <Link to="/categories/home-kitchen" className="hover:text-indigo-400 transition-colors">
                  Home & Kitchen
                </Link>
              </li>
              <li>
                <Link to="/categories/sports-fitness" className="hover:text-indigo-400 transition-colors">
                  Sports & Fitness
                </Link>
              </li>
              <li>
                <Link to="/categories/watches-accessories" className="hover:text-indigo-400 transition-colors">
                  Watches & Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Support */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">
              Account & Help
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/dashboard" className="hover:text-indigo-400 transition-colors">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link to="/dashboard?tab=orders" className="hover:text-indigo-400 transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to="/dashboard?tab=wishlist" className="hover:text-indigo-400 transition-colors">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-indigo-400 transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-purple-400 transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">
              Stay in the Loop
            </h4>
            <p className="text-xs text-slate-400 mb-3">
              Subscribe to get seasonal flash deals, exclusive product drops, and coupon codes.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert("Thanks for subscribing to ReactCart updates!"); }} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="Enter your email..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="mt-2 w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs py-2.5 rounded-xl transition-colors shadow"
                >
                  Join Newsletter
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom copyright and payment badges */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ReactCart E-Commerce. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-400 font-semibold text-[10px]">VISA</span>
            <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-400 font-semibold text-[10px]">MASTERCARD</span>
            <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-400 font-semibold text-[10px]">STRIPE</span>
            <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-400 font-semibold text-[10px]">APPLE PAY</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

