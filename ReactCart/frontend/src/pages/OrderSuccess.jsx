import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  ArrowRight,
  Truck,
  Printer,
  ShieldCheck,
  Clock,
  Sparkles
} from 'lucide-react';
import { orderAPI } from '../services/api';

const OrderSuccess = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const res = await orderAPI.getById(orderId);
        setOrder(res.data);
      } catch (err) {
        console.error("Could not fetch order details", err);
      } finally {
        setLoading(false);
      }
    };
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const handlePrint = () => {
    window.print();
  };

  // Stepper helper
  const steps = [
    { label: 'Order Placed', done: true },
    { label: 'Stripe Payment Verified', done: order?.payment_status === 'Paid' },
    { label: 'Processing & Packaging', done: order?.status !== 'Pending' },
    { label: 'Shipped', done: order?.status === 'Shipped' || order?.status === 'Delivered' },
    { label: 'Delivered', done: order?.status === 'Delivered' },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center">
      <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner animate-bounce duration-1000">
        <CheckCircle2 className="w-12 h-12" />
      </div>

      <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
        Payment Confirmed via Stripe
      </span>

      <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
        Thank you for your order!
      </h1>
      <p className="mt-2 text-slate-500 text-sm sm:text-base max-w-md mx-auto">
        Your order <strong className="text-slate-800">#{orderId}</strong> has been successfully placed and is now being processed.
      </p>

      {/* Fulfillment Progress Stepper */}
      <div className="mt-10 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider text-left mb-6">
          Order Progress Tracker
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {steps.map((s, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  s.done
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                }`}
              >
                {s.done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>
              <span className={`text-[11px] font-semibold ${s.done ? 'text-slate-800' : 'text-slate-400'}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Printable Receipt Card */}
      {order && (
        <div id="printable-receipt" className="mt-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-left shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs text-slate-400">Order Reference</p>
              <p className="text-lg font-black text-slate-900">#{order.id}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Order Date</p>
              <p className="text-sm font-semibold text-slate-700">
                {new Date(order.created_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Payment Status</p>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                {order.payment_status} (Stripe)
              </span>
            </div>
            <div>
              <p className="text-xs text-slate-400">Total Paid</p>
              <p className="text-lg font-black text-indigo-600">
                ${order.total_amount.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Items Purchased */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Items Purchased ({order.items.length})
            </h4>
            <div className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-3">
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.product_name}
                        className="w-12 h-12 object-cover rounded-xl border border-slate-100"
                      />
                    )}
                    <div>
                      <p className="font-bold text-slate-800">{item.product_name}</p>
                      <p className="text-slate-400 text-xs">Qty: {item.quantity} × ${Number(item.price).toFixed(2)}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Destination */}
          <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row justify-between gap-4 text-xs">
            <div>
              <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-1">
                Ship to
              </h4>
              <p className="font-bold text-slate-800">{order.shipping_name}</p>
              <p className="text-slate-500">{order.shipping_address}</p>
              <p className="text-slate-500">{order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}</p>
              <p className="text-slate-400 mt-1">{order.shipping_email} • {order.shipping_phone || ''}</p>
            </div>

            <div className="text-right sm:self-end">
              <span className="text-[11px] text-slate-400 block">Stripe Transaction ID</span>
              <span className="font-mono text-xs text-indigo-600 font-semibold">
                {order.stripe_payment_intent_id || 'pi_verified'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-8 flex flex-wrap justify-center items-center gap-4">
        <button
          onClick={handlePrint}
          className="px-6 py-3 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider shadow-sm flex items-center gap-2 transition-all active:scale-95"
        >
          <Printer className="w-4 h-4 text-slate-500" />
          Print Receipt
        </button>
        <Link
          to="/dashboard?tab=orders"
          className="px-6 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider shadow transition-all active:scale-95"
        >
          View in My Orders
        </Link>
        <Link
          to="/products"
          className="px-6 py-3 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold text-xs uppercase tracking-wider transition-all"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
