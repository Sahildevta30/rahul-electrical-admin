"use client";
import { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { getDashboard } from "../../lib/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import Link from "next/link";

interface Stats {
  total_products: number;
  total_orders: number;
  total_revenue: number;
  total_bookings: number;
  low_stock_count: number;
  recent_orders: any[];
  recent_bookings: any[];
}

const KPICard = ({ label, value, icon, color }: any) => (
  <div className={`bg-white rounded-xl p-5 shadow-sm border-l-4 ${color}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  </div>
);

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  packed: "bg-purple-100 text-purple-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  assigned: "bg-blue-100 text-blue-800",
  in_progress: "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800",
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then((r) => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const chartData = stats
    ? [
        { name: "Products", value: stats.total_products },
        { name: "Orders", value: stats.total_orders },
        { name: "Bookings", value: stats.total_bookings },
        { name: "Low Stock", value: stats.low_stock_count },
      ]
    : [];

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>

        {loading ? (
          <div className="text-gray-500">Loading...</div>
        ) : stats ? (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
              <KPICard label="Products" value={stats.total_products} icon="📦" color="border-blue-500" />
              <KPICard label="Total Orders" value={stats.total_orders} icon="🛒" color="border-green-500" />
              <KPICard label="Revenue" value={`₹${stats.total_revenue.toLocaleString()}`} icon="💰" color="border-yellow-500" />
              <KPICard label="Bookings" value={stats.total_bookings} icon="🔧" color="border-purple-500" />
              <KPICard label="Low Stock" value={stats.low_stock_count} icon="⚠️" color="border-red-500" />
            </div>

            {/* Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
              <h3 className="font-semibold text-gray-800 mb-4">Overview</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#EAB308" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Recent Orders */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-800">Recent Orders</h3>
                  <Link href="/orders" className="text-sm text-yellow-600 hover:underline">View all</Link>
                </div>
                <div className="space-y-3">
                  {stats.recent_orders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium">{o.customer_name || "Guest"}</p>
                        <p className="text-xs text-gray-500">₹{o.total_amount}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLOR[o.order_status] || "bg-gray-100"}`}>
                        {o.order_status}
                      </span>
                    </div>
                  ))}
                  {stats.recent_orders.length === 0 && <p className="text-sm text-gray-400">No orders yet</p>}
                </div>
              </div>

              {/* Recent Bookings */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-800">Recent Bookings</h3>
                  <Link href="/bookings" className="text-sm text-yellow-600 hover:underline">View all</Link>
                </div>
                <div className="space-y-3">
                  {stats.recent_bookings.map((b) => (
                    <div key={b.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium">{b.customer_name || b.customer_phone}</p>
                        <p className="text-xs text-gray-500">{b.service_type}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLOR[b.status] || "bg-gray-100"}`}>
                        {b.status}
                      </span>
                    </div>
                  ))}
                  {stats.recent_bookings.length === 0 && <p className="text-sm text-gray-400">No bookings yet</p>}
                </div>
              </div>
            </div>
          </>
        ) : (
          <p className="text-red-500">Failed to load dashboard</p>
        )}
      </main>
    </div>
  );
}
