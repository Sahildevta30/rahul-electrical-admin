"use client";
import { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { getInventory, updateStock } from "../../lib/api";

export default function InventoryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ id: string; stock: number; min_stock: number } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getInventory().then((r) => setItems(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await updateStock(editing.id, { stock: editing.stock, min_stock: editing.min_stock });
      load();
      setEditing(null);
    } catch { alert("Update failed"); }
    finally { setSaving(false); }
  };

  const stockBadge = (status: string) => {
    if (status === "out_of_stock") return "bg-red-100 text-red-700";
    if (status === "low_stock") return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Inventory</h2>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {["in_stock","low_stock","out_of_stock"].map((s) => {
            const count = items.filter((i) => i.stock_status === s).length;
            const labels: Record<string,string> = { in_stock:"In Stock", low_stock:"Low Stock", out_of_stock:"Out of Stock" };
            const colors: Record<string,string> = { in_stock:"border-green-500", low_stock:"border-yellow-500", out_of_stock:"border-red-500" };
            return (
              <div key={s} className={`bg-white rounded-xl p-4 shadow-sm border-l-4 ${colors[s]}`}>
                <p className="text-sm text-gray-500">{labels[s]}</p>
                <p className="text-2xl font-bold mt-1">{count}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Product</th>
                  <th className="px-4 py-3 text-left">SKU</th>
                  <th className="px-4 py-3 text-left">Current Stock</th>
                  <th className="px-4 py-3 text-left">Min Stock</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{item.name}</td>
                    <td className="px-4 py-3 text-gray-500 font-mono text-xs">{item.sku || "—"}</td>
                    <td className="px-4 py-3 font-bold text-gray-900">{item.stock}</td>
                    <td className="px-4 py-3 text-gray-500">{item.min_stock || 10}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${stockBadge(item.stock_status)}`}>
                        {item.stock_status.replace("_"," ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setEditing({ id: item.id, stock: item.stock, min_stock: item.min_stock || 10 })}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium">
                        Edit Stock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Edit Modal */}
        {editing && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Update Stock</h3>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Stock</label>
                  <input type="number" value={editing.stock}
                    onChange={(e) => setEditing({ ...editing, stock: parseInt(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Stock Alert</label>
                  <input type="number" value={editing.min_stock}
                    onChange={(e) => setEditing({ ...editing, min_stock: parseInt(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg text-sm font-medium disabled:opacity-60">
                  {saving ? "Saving..." : "Save"}
                </button>
                <button onClick={() => setEditing(null)}
                  className="flex-1 border border-gray-300 py-2 rounded-lg text-sm text-gray-600">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
