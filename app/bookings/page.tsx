"use client";
import { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { getBookings, updateBookingStatus } from "../../lib/api";

const STATUSES = ["pending","assigned","in_progress","completed","cancelled"];
const STATUS_COLOR: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  assigned: "bg-blue-100 text-blue-800",
  in_progress: "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [note, setNote] = useState("");
  const [updating, setUpdating] = useState(false);

  const load = () => {
    setLoading(true);
    getBookings(filter ? { status: filter } : {})
      .then((r) => setBookings(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const handleUpdate = async (status: string) => {
    setUpdating(true);
    try {
      await updateBookingStatus(selected.id, { status, admin_notes: note });
      load();
      setSelected(null);
      setNote("");
    } catch { alert("Update failed"); }
    finally { setUpdating(false); }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Service Bookings</h2>

        <div className="flex gap-2 mb-6 flex-wrap">
          <button onClick={() => setFilter("")}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${!filter ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 text-gray-600"}`}>
            All
          </button>
          {STATUSES.map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors capitalize ${filter === s ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 text-gray-600"}`}>
              {s.replace("_"," ")}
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
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">Phone</th>
                  <th className="px-4 py-3 text-left">Service</th>
                  <th className="px-4 py-3 text-left">Preferred Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{b.customer_name || "—"}</p>
                      <p className="text-xs text-gray-400 truncate max-w-[150px]">{b.address}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{b.customer_phone}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{b.service_type}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {b.preferred_date ? new Date(b.preferred_date).toLocaleDateString("en-IN") : "Flexible"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLOR[b.status] || "bg-gray-100"}`}>
                        {b.status.replace("_"," ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => { setSelected(b); setNote(b.admin_notes || ""); }}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium">
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No bookings found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Manage Modal */}
        {selected && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
              <h3 className="font-semibold text-gray-900 mb-1">Manage Booking</h3>
              <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm space-y-1">
                <p><span className="font-medium">Customer:</span> {selected.customer_name}</p>
                <p><span className="font-medium">Phone:</span> {selected.customer_phone}</p>
                <p><span className="font-medium">Service:</span> {selected.service_type}</p>
                <p><span className="font-medium">Address:</span> {selected.address}</p>
                {selected.description && <p><span className="font-medium">Issue:</span> {selected.description}</p>}
              </div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Technician Assigned / Notes</label>
              <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                placeholder="e.g. Assigned to Pradeep, visiting tomorrow 10 AM" />
              <button type="button" disabled={updating || !note}
                onClick={() => handleUpdate(selected.status)}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium py-2 rounded-lg mb-4">
                Save Note (keep current status)
              </button>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {STATUSES.map((s) => (
                  <button key={s} onClick={() => handleUpdate(s)} disabled={updating}
                    className={`py-2 rounded-lg text-sm capitalize border transition-colors ${selected.status === s ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 hover:bg-gray-50"}`}>
                    {s.replace("_"," ")}
                  </button>
                ))}
              </div>
              <button onClick={() => setSelected(null)} className="w-full text-sm text-gray-500 hover:text-gray-700">Close</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
