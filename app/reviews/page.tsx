"use client";
import { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { getReviews, moderateReview } from "../../lib/api";

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("");

  const load = () => {
    setLoading(true);
    const params = filter !== "" ? { approved: filter } : {};
    getReviews(params).then((r) => setReviews(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const handle = async (id: string, action: string) => {
    if (action === "delete" && !confirm("Delete this review?")) return;
    try {
      await moderateReview(id, action);
      load();
    } catch { alert("Action failed"); }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Reviews</h2>

        <div className="flex gap-2 mb-6">
          {[["", "All"], ["false", "Pending"], ["true", "Approved"]].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${filter === val ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 text-gray-600"}`}>
              {label}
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
                  <th className="px-4 py-3 text-left">Product</th>
                  <th className="px-4 py-3 text-left">Rating</th>
                  <th className="px-4 py-3 text-left">Review</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{r.user_name || "—"}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{r.product_name || <span className="italic text-gray-400">General / Shop Review</span>}</td>
                    <td className="px-4 py-3">
                      <span className="text-yellow-500">{"★".repeat(r.rating)}</span>
                      <span className="text-gray-300">{"★".repeat(5 - r.rating)}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{r.comment || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${r.approved ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {r.approved ? "Approved" : "Pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {!r.approved && (
                          <button onClick={() => handle(r.id, "approve")} className="text-green-600 hover:text-green-800 text-xs font-medium">Approve</button>
                        )}
                        {r.approved && (
                          <button onClick={() => handle(r.id, "hide")} className="text-yellow-600 hover:text-yellow-800 text-xs font-medium">Hide</button>
                        )}
                        <button onClick={() => handle(r.id, "delete")} className="text-red-600 hover:text-red-800 text-xs font-medium">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {reviews.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No reviews found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
