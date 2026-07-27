"use client";
import { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { getSettings, updateSettings } from "../../lib/api";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSettings().then((r) => setSettings(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const set = (key: string, value: string) => setSettings((s) => ({ ...s, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch { alert("Failed to save"); }
    finally { setSaving(false); }
  };

  const field = (label: string, key: string, type = "text") => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input type={type} value={settings[key] || ""} onChange={(e) => set(key, e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500" />
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8 max-w-2xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>

        {loading ? (
          <div className="text-gray-400">Loading...</div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Shop Information</h3>
              <div className="space-y-4">
                {field("Shop Name", "shop_name")}
                {field("Phone", "shop_phone")}
                {field("WhatsApp Number", "shop_whatsapp")}
                {field("Email", "shop_email", "email")}
                {field("Address", "shop_address")}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Payment Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Cash on Delivery</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={settings["cod_enabled"] === "true"}
                      onChange={(e) => set("cod_enabled", e.target.checked ? "true" : "false")}
                      className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-yellow-500 peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Razorpay</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={settings["razorpay_enabled"] === "true"}
                      onChange={(e) => set("razorpay_enabled", e.target.checked ? "true" : "false")}
                      className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-yellow-500 peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                  </label>
                </div>
                {settings["razorpay_enabled"] === "true" && (
                  <div className="space-y-3 pt-2">
                    {field("Razorpay Key ID", "razorpay_key_id")}
                    {field("Razorpay Key Secret", "razorpay_key_secret", "password")}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-1">Service Pricing</h3>
              <p className="text-xs text-gray-400 mb-4">Update starting prices shown on the public website's "Book Service" page — change these anytime as material/copper rates change.</p>
              <div className="space-y-4">
                {field("AC & DC Motor Rewinding", "price_motor_rewinding")}
                {field("Transformer Repair", "price_transformer_repair")}
                {field("House Wiring", "price_house_wiring")}
                {field("Fan Rewinding", "price_fan_rewinding")}
                {field("Pump Installation & Repair", "price_pump_repair")}
                {field("ABC & Starter Repair", "price_abc_starter")}
                {field("MCL Industrial Work", "price_mcl_work")}
                {field("General Electrical Repair", "price_general_repair")}
              </div>
            </div>

            <button onClick={handleSave} disabled={saving}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2.5 rounded-lg font-medium text-sm disabled:opacity-60">
              {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Settings"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
