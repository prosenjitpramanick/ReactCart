import React, { useState, useEffect } from 'react';
import { Package, Search, Filter, CheckCircle2, Clock, Truck, XCircle, Download } from 'lucide-react';
import { orderAPI } from '../../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await orderAPI.adminGetAll({ status: statusFilter || undefined });
      setOrders(res.data);
    } catch (err) {
      console.error("Failed to load admin orders", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      await orderAPI.adminUpdateStatus(orderId, { status: newStatus });
      loadOrders();
    } catch (err) {
      console.error("Failed to update order status", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePaymentStatusChange = async (orderId, newPaymentStatus) => {
    try {
      setUpdatingId(orderId);
      await orderAPI.adminUpdateStatus(orderId, { payment_status: newPaymentStatus });
      loadOrders();
    } catch (err) {
      console.error("Failed to update payment status", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const exportToCSV = () => {
    if (orders.length === 0) return;

    const headers = ["Order ID", "Customer Name", "Email", "Phone", "Total Amount ($)", "Status", "Payment Status", "Payment Ref", "Address", "Date"];
    const rows = orders.map((o) => [
      o.id,
      `"${o.shipping_name.replace(/"/g, '""')}"`,
      `"${o.shipping_email}"`,
      `"${o.shipping_phone || ''}"`,
      o.total_amount.toFixed(2),
      o.status,
      o.payment_status,
      `"${o.stripe_payment_intent_id || ''}"`,
      `"${o.shipping_address}, ${o.shipping_city}, ${o.shipping_state} ${o.shipping_postal_code}"`,
      new Date(o.created_at).toISOString()
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `reactcart_orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Shipped':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Processing':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Manage Customer Orders ({orders.length})</h2>
          <p className="text-xs text-slate-500">Track fulfillment lifecycle and update customer shipment statuses</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={exportToCSV}
            disabled={orders.length === 0}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-sm transition-all active:scale-95 disabled:opacity-50"
            title="Download CSV spreadsheet"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Export CSV
          </button>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500 bg-white rounded-3xl border border-slate-200 animate-pulse">
            Loading order fulfillment records...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500 bg-white rounded-3xl border border-slate-200">
            No orders found under this filter.
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4"
            >
              {/* Order header row */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                    #{order.id}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{order.shipping_name}</h3>
                    <p className="text-xs text-slate-400">{order.shipping_email} • {order.shipping_phone || 'No phone'}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block">Date</span>
                    <span className="font-semibold text-slate-700">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block">Total</span>
                    <span className="text-base font-black text-indigo-600">
                      ${order.total_amount.toFixed(2)}
                    </span>
                  </div>

                  {/* Payment Status Dropdown */}
                  <div>
                    <span className="text-slate-400 block">Payment</span>
                    <select
                      value={order.payment_status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handlePaymentStatusChange(order.id, e.target.value)}
                      className="mt-0.5 px-2.5 py-1 rounded-full text-xs font-bold border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </div>

                  {/* Order Fulfillment Status Dropdown */}
                  <div>
                    <span className="text-slate-400 block">Order Status</span>
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`mt-0.5 px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(order.status)} focus:outline-none`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Items in order */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-2">Items</h4>
                  <div className="space-y-1.5">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between py-1 border-b border-slate-50">
                        <span className="text-slate-700 font-medium">
                          {item.product_name} <span className="text-slate-400">× {item.quantity}</span>
                        </span>
                        <span className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-2">Shipping Destination</h4>
                  <div className="p-3 rounded-2xl bg-slate-50 text-slate-600 space-y-1 leading-relaxed">
                    <p className="font-semibold text-slate-800">{order.shipping_name}</p>
                    <p>{order.shipping_address}, {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}</p>
                    <p className="text-[11px] text-slate-400">Stripe Ref: {order.stripe_payment_intent_id || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
