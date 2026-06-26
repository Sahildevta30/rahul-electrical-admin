"use client";
import { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { getOrders, updateOrderStatus } from "../../lib/api";

const STATUSES = ["pending","confirmed","packed","shipped","delivered","cancelled"];
const STATUS_COLOR: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  packed: "bg-purple-100 text-purple-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [updating, setUpdating] = useState(false);

  const load = () => {
    setLoading(true);
    getOrders(filter ? { status: filter } : {})
      .then((r) => setOrders(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const handleStatusUpdate = async (orderId: string, status: string) => {
    setUpdating(true);
    try {
      await updateOrderStatus(orderId, status);
      load();
      setSelected(null);
    } catch { alert("Update failed"); }
    finally { setUpdating(false); }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Orders</h2>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button onClick={() => setFilter("")}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${!filter ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>
            All
          </button>
          {STATUSES.map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors capitalize ${filter === s ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>
              {s}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Order ID</th>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Payment</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{o.id.slice(0, 8)}...</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{o.customer_name || "Guest"}</p>
                      <p className="text-xs text-gray-400">{o.customer_phone}</p>
                    </td>
                    <td className="px-4 py-3 font-medium">₹{o.total_amount}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${o.payment_status === "paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {o.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLOR[o.order_status] || "bg-gray-100"}`}>
                        {o.order_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {new Date(o.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(o)}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium">
                        Update Status
                      </button>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No orders found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Status Update Modal */}
        {selected && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
              <h3 className="font-semibold text-gray-900 mb-1">Update Order Status</h3>
              <p className="text-sm text-gray-500 mb-4">Order #{selected.id.slice(0, 8)}</p>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {STATUSES.map((s) => (
                  <button key={s} onClick={() => handleStatusUpdate(selected.id, s)} disabled={updating}
                    className={`py-2 rounded-lg text-sm capitalize border transition-colors ${selected.order_status === s ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 hover:bg-gray-50"}`}>
                    {s}
                  </button>
                ))}
              </div>
              <button onClick={() => setSelected(null)} className="w-full text-sm text-gray-500 hover:text-gray-700">Cancel</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
