import React from 'react';
import { useCart } from '../context/CartContext';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

const Toast = () => {
  const { notification, dismissNotification } = useCart();

  if (!notification) return null;

  const isSuccess = notification.type === 'success';

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl border border-slate-800 animate-bounce duration-300">
      {isSuccess ? (
        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
      ) : (
        <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
      )}
      <p className="text-sm font-medium">{notification.message}</p>
      <button
        onClick={dismissNotification}
        className="ml-2 text-slate-400 hover:text-white transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;

