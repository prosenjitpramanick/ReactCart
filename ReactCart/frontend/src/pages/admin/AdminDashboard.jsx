import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  TrendingUp,
  AlertCircle,
  Clock,
  CheckCircle,
  ExternalLink,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { adminAPI } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await adminAPI.getStats();
        setStats(res.data);
      } catch (err) {
        console.error("Failed to load admin stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 rounded-3xl bg-slate-200"></div>
          ))}
        </div>
        <div className="h-72 rounded-3xl bg-slate-200"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Sales</p>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              ${stats?.total_revenue?.toFixed(2) || '0.00'}
            </h3>
            <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" /> Stripe Verified
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Orders</p>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              {stats?.total_orders || 0}
            </h3>
            <span className="text-[11px] font-semibold text-indigo-600 mt-1 block">
              {stats?.processing_orders || 0} in processing
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Total Products */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Catalog Items</p>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              {stats?.total_products || 0}
            </h3>
            <span className="text-[11px] font-semibold text-slate-500 mt-1 block">
              Active in storefront
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registered Users</p>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              {stats?.total_users || 0}
            </h3>
            <span className="text-[11px] font-semibold text-purple-600 mt-1 block">
              {stats?.total_reviews || 0} verified reviews
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Category Performance & Distribution */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-900">
          Department Sales Performance
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats?.category_stats?.map((cat) => (
            <div
              key={cat.category_id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between"
            >
              <div>
                <h4 className="text-sm font-bold text-slate-800">{cat.category_name}</h4>
                <p className="text-xs text-slate-400">{cat.product_count} products listed</p>
              </div>
              <div className="text-right">
                <span className="text-base font-black text-indigo-600">${cat.sales.toFixed(2)}</span>
                <span className="text-[10px] text-slate-400 block uppercase font-semibold">Revenue</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders List */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Recent Customer Orders</h3>
          <Link
            to="/admin/orders"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Manage All Orders →
          </Link>
        </div>

        {stats?.recent_orders?.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No orders have been recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {stats?.recent_orders?.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 font-bold text-slate-900">#{order.id}</td>
                    <td className="py-3">
                      <div>
                        <p className="font-semibold text-slate-800">{order.shipping_name}</p>
                        <p className="text-xs text-slate-400">{order.shipping_email}</p>
                      </div>
                    </td>
                    <td className="py-3 font-bold text-slate-900">${order.total_amount.toFixed(2)}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-400 text-xs">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

