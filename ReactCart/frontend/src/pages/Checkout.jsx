import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI, paymentAPI } from '../services/api';

const Checkout = () => {
  const { cartItems, subtotal, shipping, tax, grandTotal, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if cart is empty
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  // Shipping Form State
  const [shippingData, setShippingData] = useState({
    shipping_name: user?.name || '',
    shipping_email: user?.email || '',
    shipping_address: user?.address || '',
    shipping_city: user?.city || '',
    shipping_state: user?.state || '',
    shipping_postal_code: user?.postal_code || '',
    shipping_country: user?.country || 'United States',
    shipping_phone: user?.phone || '',
  });

  // Credit Card / Stripe simulation state
  const [cardData, setCardData] = useState({
    cardholder: user?.name || '',
    cardNumber: '4242 •••• •••• 4242',
    expDate: '12/28',
    cvc: '123',
  });

  const [paymentConfig, setPaymentConfig] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await paymentAPI.getConfig();
        setPaymentConfig(res.data);
      } catch (err) {
        console.error("Could not fetch payment configuration", err);
      }
    };
    fetchConfig();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    setCardData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }

    setProcessing(true);
    setErrorMessage('');

    try {
      // 1. Create Payment Intent
      const intentRes = await paymentAPI.createIntent({
        amount: grandTotal,
        currency: 'usd',
      });

      const paymentIntentId = intentRes.data.paymentIntentId;

      // 2. Create the Order in FastAPI backend
      const orderPayload = {
        items: cartItems.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
        shipping_name: shippingData.shipping_name,
        shipping_email: shippingData.shipping_email,
        shipping_address: shippingData.shipping_address,
        shipping_city: shippingData.shipping_city,
        shipping_state: shippingData.shipping_state,
        shipping_postal_code: shippingData.shipping_postal_code,
        shipping_country: shippingData.shipping_country,
        shipping_phone: shippingData.shipping_phone,
        payment_method: 'Stripe',
        stripe_payment_intent_id: paymentIntentId,
      };

      const orderRes = await orderAPI.create(orderPayload);
      const createdOrder = orderRes.data;

      // 3. Confirm Payment for the created order
      await paymentAPI.confirmPayment(createdOrder.id, paymentIntentId);

      // 4. Clear shopping cart and redirect to success screen
      clearCart();
      navigate(`/order-success/${createdOrder.id}`);
    } catch (err) {
      console.error("Checkout failed:", err);
      setErrorMessage(
        err.response?.data?.detail || 'An error occurred while processing your order. Please try again.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const fillTestCard = () => {
    setCardData({
      cardholder: shippingData.shipping_name || 'Jane Doe',
      cardNumber: '4242 4242 4242 4242',
      expDate: '12/28',
      cvc: '321',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Cart
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Form: Shipping and Payment (7 cols) */}
        <div className="lg:col-span-7 space-y-8">
          <form onSubmit={handleSubmitOrder} className="space-y-8">
            {/* Step 1: Shipping Address */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Shipping Information</h2>
                  <p className="text-xs text-slate-400">Where should we deliver your order?</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Recipient Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    name="shipping_name"
                    value={shippingData.shipping_name}
                    onChange={handleInputChange}
                    placeholder="e.g. Jane Doe"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    name="shipping_email"
                    value={shippingData.shipping_email}
                    onChange={handleInputChange}
                    placeholder="e.g. jane@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="shipping_phone"
                    value={shippingData.shipping_phone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    name="shipping_address"
                    value={shippingData.shipping_address}
                    onChange={handleInputChange}
                    placeholder="e.g. 742 Evergreen Terrace"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    name="shipping_city"
                    value={shippingData.shipping_city}
                    onChange={handleInputChange}
                    placeholder="e.g. Springfield"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      name="shipping_state"
                      value={shippingData.shipping_state}
                      onChange={handleInputChange}
                      placeholder="OR"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      required
                      name="shipping_postal_code"
                      value={shippingData.shipping_postal_code}
                      onChange={handleInputChange}
                      placeholder="97477"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Stripe Payment Information */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Payment via Stripe</h2>
                    <p className="text-xs text-slate-400">Encrypted and processed securely</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-[11px] font-bold text-slate-600">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" />
                  Stripe Test Mode
                </div>
              </div>

              {/* Stripe helper card banner */}
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
                <div className="space-y-1">
                  <p className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">Test Card Details</p>
                  <p className="text-sm font-mono tracking-widest text-white">4242 •••• •••• 4242</p>
                  <p className="text-[11px] text-slate-400">Exp: 12/28 | CVC: Any 3 digits</p>
                </div>
                <button
                  type="button"
                  onClick={fillTestCard}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold self-start sm:self-auto transition-colors"
                >
                  Autofill Test Card
                </button>
              </div>

              {/* Card Inputs */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    required
                    name="cardholder"
                    value={cardData.cardholder}
                    onChange={handleCardChange}
                    placeholder="Full name as it appears on card"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Card Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      name="cardNumber"
                      value={cardData.cardNumber}
                      onChange={handleCardChange}
                      placeholder="4242 4242 4242 4242"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <CreditCard className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Expiration Date
                    </label>
                    <input
                      type="text"
                      required
                      name="expDate"
                      value={cardData.expDate}
                      onChange={handleCardChange}
                      placeholder="MM/YY"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Security Code (CVC)
                    </label>
                    <input
                      type="text"
                      required
                      name="cvc"
                      value={cardData.cvc}
                      onChange={handleCardChange}
                      placeholder="CVC"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2 text-rose-700 text-xs font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {errorMessage}
                </div>
              )}

              {/* Submit Pay Button */}
              <button
                type="submit"
                disabled={processing}
                className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-base shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                {processing ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                    Authorizing Payment via Stripe...
                  </span>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Pay ${grandTotal.toFixed(2)} with Stripe
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Sidebar: Order Summary (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">
            Items in Order ({cartItems.length})
          </h2>

          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.id} className="py-3 flex items-center gap-4">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-14 h-14 object-cover rounded-xl border border-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-800 truncate">{item.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Qty: {item.quantity}</p>
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2.5 text-xs sm:text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Standard Shipping</span>
              <span className="font-semibold text-slate-900">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Estimated Tax</span>
              <span className="font-semibold text-slate-900">${tax.toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-200 pt-3 flex justify-between text-base sm:text-lg font-black text-slate-900">
              <span>Total Due</span>
              <span className="text-indigo-600">${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 text-xs text-slate-500 space-y-2 border border-slate-100">
            <div className="flex items-center gap-2 text-slate-700 font-semibold">
              <Truck className="w-4 h-4 text-indigo-600" />
              <span>Free Delivery Guarantee</span>
            </div>
            <p>Every transaction is verified with instant receipt and shipment tracking ID sent directly to your email.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

