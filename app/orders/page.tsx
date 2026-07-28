"use client";
import { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { getOrders, getOrder, updateOrderStatus } from "../../lib/api";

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
  const [detailLoading, setDetailLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deliveryNote, setDeliveryNote] = useState("");

  const load = () => {
    setLoading(true);
    getOrders(filter ? { status: filter } : {})
      .then((r) => setOrders(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const openDetails = async (orderId: string) => {
    setDetailLoading(true);
    setSelected({ id: orderId });
    setDeliveryNote("");
    try {
      const r = await getOrder(orderId);
      setSelected(r.data);
      const notesWithText = (r.data.history || []).filter((h: any) => h.note);
      setDeliveryNote(notesWithText.length ? notesWithText[notesWithText.length - 1].note : "");
    } catch {
      alert("Failed to load order details");
      setSelected(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, status: string) => {
    setUpdating(true);
    try {
      await updateOrderStatus(orderId, status, deliveryNote || undefined);
      setDeliveryNote("");
      load();
      openDetails(orderId);
    } catch { alert("Update failed"); }
    finally { setUpdating(false); }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Orders</h2>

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
                  <th className="px-4 py-3 text-left">Items</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Payment</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => openDetails(o.id)}>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{o.id.slice(0, 8)}...</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{o.customer_name || "Guest"}</p>
                      <p className="text-xs text-gray-400">{o.customer_phone}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{o.item_count} item{Number(o.item_count) !== 1 ? "s" : ""}</td>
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
                      <button onClick={(e) => { e.stopPropagation(); openDetails(o.id); }}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">No orders found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {selected && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              {detailLoading ? (
                <div className="p-8 text-center text-gray-400">Loading order details...</div>
              ) : (
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">Order Details</h3>
                      <p className="text-xs font-mono text-gray-400">#{selected.id}</p>
                    </div>
                    <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-5 text-sm">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Customer</p>
                      <p className="font-medium text-gray-900">{selected.shipping_name || "—"}</p>
                      <p className="text-gray-600">{selected.shipping_phone || "—"}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Delivery Address</p>
                      <p className="text-gray-700">
                        {selected.shipping_address || "—"}
                        {selected.shipping_city ? `, ${selected.shipping_city}` : ""}
                        {selected.shipping_pincode ? ` — ${selected.shipping_pincode}` : ""}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Payment</p>
                      <p className="text-gray-700 capitalize">{selected.payment_method} · <span className={selected.payment_status === "paid" ? "text-green-600" : "text-yellow-600"}>{selected.payment_status}</span></p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Order Date</p>
                      <p className="text-gray-700">{selected.created_at ? new Date(selected.created_at).toLocaleString("en-IN") : "—"}</p>
                    </div>
                  </div>

                  {selected.notes && (
                    <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-3 mb-5 text-sm">
                      <p className="text-xs text-yellow-700 font-medium mb-1">Customer Note</p>
                      <p className="text-gray-700">{selected.notes}</p>
                    </div>
                  )}

                  <h4 className="font-semibold text-gray-800 text-sm mb-2">Items Ordered</h4>
                  <div className="border border-gray-100 rounded-lg overflow-hidden mb-5">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                        <tr>
                          <th className="px-3 py-2 text-left">Product</th>
                          <th className="px-3 py-2 text-center">Qty</th>
                          <th className="px-3 py-2 text-right">Price</th>
                          <th className="px-3 py-2 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {(selected.items || []).filter((it: any) => it && it.id).map((it: any) => (
                          <tr key={it.id}>
                            <td className="px-3 py-2 flex items-center gap-2">
                              {it.image_url ? (
                                <img src={it.image_url} alt={it.name} className="w-8 h-8 rounded object-cover" />
                              ) : (
                                <span className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-xs">📦</span>
                              )}
                              <span>{it.name || "Product removed"}</span>
                            </td>
                            <td className="px-3 py-2 text-center">{it.quantity}</td>
                            <td className="px-3 py-2 text-right">₹{it.price}</td>
                            <td className="px-3 py-2 text-right font-medium">₹{(it.price * it.quantity).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-gray-200">
                          <td colSpan={3} className="px-3 py-2 text-right font-semibold text-gray-700">Total</td>
                          <td className="px-3 py-2 text-right font-bold text-gray-900">₹{selected.total_amount}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {selected.history && selected.history.length > 0 && (
                    <>
                      <h4 className="font-semibold text-gray-800 text-sm mb-2">Status History</h4>
                      <div className="space-y-1 mb-5 text-xs text-gray-500">
                        {selected.history.map((h: any) => (
                          <p key={h.id}>
                            <span className="capitalize font-medium text-gray-700">{h.status}</span> — {new Date(h.created_at).toLocaleString("en-IN")}
                            {h.note ? ` · ${h.note}` : ""}
                          </p>
                        ))}
                      </div>
                    </>
                  )}

                  <h4 className="font-semibold text-gray-800 text-sm mb-2">Update Status</h4>
                  <div className="mb-3">
                    <label className="block text-xs text-gray-500 mb-1">Delivery note (delivery person name, courier & tracking ID, etc.)</label>
                    <div className="flex gap-2">
                      <input value={deliveryNote} onChange={(e) => setDeliveryNote(e.target.value)}
                        placeholder="e.g. Ramesh - bike delivery, or DTDC tracking DTC123456"
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                      <button type="button" disabled={updating || !deliveryNote}
                        onClick={() => handleStatusUpdate(selected.id, selected.order_status)}
                        className="bg-gray-900 text-white px-4 rounded-lg text-sm font-medium disabled:opacity-40">
                        Save Note
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Tip: "Save Note" keeps the current status. To change status too, just tap a status button below — it saves the note automatically.</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {STATUSES.map((s) => (
                      <button key={s} onClick={() => handleStatusUpdate(selected.id, s)} disabled={updating}
                        className={`py-2 rounded-lg text-sm capitalize border transition-colors ${selected.order_status === s ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 hover:bg-gray-50"}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
