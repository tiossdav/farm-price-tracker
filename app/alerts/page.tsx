"use client";
// app/alerts/page.tsx

import { useState, useEffect } from "react";
import { Bell, BellOff, Plus, Trash2, AlertCircle } from "lucide-react";
import { getAlerts, saveAlert, deleteAlert, updatePref } from "@/lib/db";
import { formatNaira } from "@/lib/utils";
import { MOCK_PRICES } from "@/lib/mockPrices";
import type { PriceAlert } from "@/types";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [permissionState, setPermissionState] = useState<NotificationPermission>("default");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ cropId: "", condition: "below" as "above" | "below", targetPrice: "" });

  useEffect(() => {
    if ("Notification" in window) setPermissionState(Notification.permission);
    getAlerts().then(setAlerts);
  }, []);

  const requestPermission = async () => {
    if (!("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setPermissionState(perm);
    await updatePref("alertsEnabled", perm === "granted");
  };

  const addAlert = async () => {
    if (!form.cropId || !form.targetPrice) return;
    const crop = MOCK_PRICES.find((p) => p.id === form.cropId);
    if (!crop) return;

    const alert: PriceAlert = {
      id: `alert-${Date.now()}`,
      cropId: form.cropId,
      cropName: crop.crop,
      condition: form.condition,
      targetPrice: parseInt(form.targetPrice),
      active: true,
      createdAt: new Date().toISOString(),
    };
    await saveAlert(alert);
    setAlerts((prev) => [...prev, alert]);
    setShowForm(false);
    setForm({ cropId: "", condition: "below", targetPrice: "" });
  };

  const removeAlert = async (id: string) => {
    await deleteAlert(id);
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <main className="max-w-2xl mx-auto px-4 pt-12 pb-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-xl font-bold text-ocean">Price Alerts</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 bg-sky text-white px-3 py-2 rounded-xl text-sm font-semibold shadow active:scale-95 transition-transform"
        >
          <Plus size={16} /> New Alert
        </button>
      </div>

      {/* Permission banner */}
      {permissionState !== "granted" && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex gap-3 items-start">
          <AlertCircle size={20} className="text-amber-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-amber-800 text-sm">Notifications disabled</p>
            <p className="text-xs text-amber-700 mt-0.5">Enable notifications to receive price alerts.</p>
            <button
              onClick={requestPermission}
              className="mt-2 bg-amber-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
            >
              Enable Notifications
            </button>
          </div>
        </div>
      )}

      {/* Add alert form */}
      {showForm && (
        <div className="bg-white border border-blue-200 rounded-2xl p-4 mb-5 shadow-sm animate-fade-up">
          <h2 className="font-semibold text-sm text-ocean mb-3">Create New Alert</h2>
          <div className="space-y-3">
            <select
              value={form.cropId}
              onChange={(e) => setForm((f) => ({ ...f, cropId: e.target.value }))}
              className="w-full border border-blue-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky/40"
            >
              <option value="">Select crop…</option>
              {MOCK_PRICES.map((p) => (
                <option key={p.id} value={p.id}>{p.emoji} {p.crop} — {p.state}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <select
                value={form.condition}
                onChange={(e) => setForm((f) => ({ ...f, condition: e.target.value as "above" | "below" }))}
                className="border border-blue-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky/40"
              >
                <option value="below">Falls below</option>
                <option value="above">Rises above</option>
              </select>
              <input
                type="number"
                value={form.targetPrice}
                onChange={(e) => setForm((f) => ({ ...f, targetPrice: e.target.value }))}
                placeholder="Price (₦/kg)"
                className="flex-1 border border-blue-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky/40"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowForm(false)} className="flex-1 border border-blue-200 rounded-xl py-2.5 text-sm text-navy">Cancel</button>
              <button onClick={addAlert} className="flex-1 bg-sky text-white rounded-xl py-2.5 text-sm font-semibold">Save Alert</button>
            </div>
          </div>
        </div>
      )}

      {/* Alert list */}
      {alerts.length === 0 ? (
        <div className="text-center py-16 text-navy/40">
          <BellOff size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-semibold">No alerts yet</p>
          <p className="text-sm mt-1">Tap "New Alert" to get notified when prices change.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div key={alert.id} className="bg-white border border-blue-100 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
              <div className="bg-mist rounded-xl p-2.5">
                <Bell size={18} className="text-sky" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-ocean">{alert.cropName}</p>
                <p className="text-xs text-navy/60 mt-0.5">
                  Alert when price {alert.condition === "below" ? "falls below" : "rises above"}{" "}
                  <span className="font-mono font-medium text-sky">{formatNaira(alert.targetPrice)}/kg</span>
                </p>
              </div>
              <button
                onClick={() => removeAlert(alert.id)}
                className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
