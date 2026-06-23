"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getInventory,
  saveInventory,
  InventoryItem
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function ManageInventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [searchGroup, setSearchGroup] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = () => {
    setInventory(getInventory());
  };

  const handleAdjustUnits = (id: string, delta: number) => {
    const updated = inventory.map(item => {
      if (item.id === id) {
        const newUnits = Math.max(0, item.units + delta);
        return { ...item, units: newUnits };
      }
      return item;
    });
    setInventory(updated);
    saveInventory(updated);
    showTempMessage("Stock quantity adjusted successfully!");
  };

  const handleChangeStatus = (id: string, status: InventoryItem["status"]) => {
    const updated = inventory.map(item => {
      if (item.id === id) {
        return { ...item, status };
      }
      return item;
    });
    setInventory(updated);
    saveInventory(updated);
    showTempMessage("Item status updated successfully!");
  };

  const handleDeleteItem = (id: string) => {
    if (confirm("Are you sure you want to remove this inventory item?")) {
      const updated = inventory.filter(item => item.id !== id);
      setInventory(updated);
      saveInventory(updated);
      showTempMessage("Inventory item removed.");
    }
  };

  const handleAddCustomStock = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const bloodGroup = formData.get("bloodGroup") as string;
    const component = formData.get("component") as string;
    const units = Number(formData.get("units"));
    const location = formData.get("location") as string;
    const status = formData.get("status") as InventoryItem["status"];

    if (!bloodGroup || !component || units < 0 || !location) {
      alert("Please fill all details correctly.");
      return;
    }

    const newItem: InventoryItem = {
      id: "inv_" + Math.random().toString(36).substr(2, 9),
      bloodGroup,
      component,
      units,
      location,
      status
    };

    const updated = [...inventory, newItem];
    setInventory(updated);
    saveInventory(updated);
    e.currentTarget.reset();
    showTempMessage("New stock item added to inventory successfully!");
  };

  const showTempMessage = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 3000);
  };

  // Filter logic
  const filteredInventory = inventory.filter(item => {
    const matchesStatus = filterStatus === "All" || item.status === filterStatus;
    const matchesGroup = !searchGroup || item.bloodGroup.toLowerCase().includes(searchGroup.trim().toLowerCase());
    return matchesStatus && matchesGroup;
  });

  // Calculate stock alert level
  const getStockAlert = (units: number, status: string) => {
    if (status !== "Available") return { label: "N/A", class: "bg-slate-100 text-slate-500" };
    if (units === 0) return { label: "Out of Stock", class: "bg-rose-100 text-rose-800 border border-rose-200" };
    if (units < 5) return { label: "Critical Stock", class: "bg-rose-50 text-rose-700 border border-rose-100 animate-pulse font-extrabold" };
    if (units < 10) return { label: "Low Stock", class: "bg-amber-50 text-amber-700 border border-amber-100" };
    return { label: "Optimal Stock", class: "bg-teal-50 text-teal-700 border border-teal-100" };
  };

  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <div className="max-w-7xl mx-auto px-4 py-8 text-slate-900">
        
        {/* Back navigation */}
        <Link href="/staff" className="text-slate-500 hover:text-slate-800 text-xs font-bold flex items-center gap-1 mb-6 transition">
          &larr; Back to Staff Dashboard
        </Link>

        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Active Blood Stock Inventory</h1>
            <p className="text-slate-500 text-xs mt-1">
              Monitor reserves, adjust units, manage quarantines, and register incoming units.
            </p>
          </div>
          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm animate-fade-in flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
              {successMsg}
            </div>
          )}
        </div>

        {/* Dashboard Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left panel - Add Stock Form & Quick stats */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Quick Stats */}
            <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-sm space-y-4">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Inventory Health</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Total Units:</span>
                  <span className="font-extrabold text-base">{inventory.reduce((sum, item) => sum + item.units, 0)} units</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Available:</span>
                  <span className="font-extrabold text-teal-400 text-base">{inventory.filter(i => i.status === "Available").reduce((sum, item) => sum + item.units, 0)} units</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Quarantined:</span>
                  <span className="font-extrabold text-rose-400 text-base">{inventory.filter(i => i.status === "Quarantined").reduce((sum, item) => sum + item.units, 0)} units</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Expired:</span>
                  <span className="font-extrabold text-slate-400 text-base">{inventory.filter(i => i.status === "Expired").reduce((sum, item) => sum + item.units, 0)} units</span>
                </div>
              </div>
            </div>

            {/* Add Custom Stock Form */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider mb-4 border-b border-slate-100 pb-3">Add Stock Entry</h3>
              <form onSubmit={handleAddCustomStock} className="space-y-4">
                
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Blood Group</label>
                  <select name="bloodGroup" className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:ring-2 focus:ring-red-500/20">
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Component Type</label>
                  <select name="component" className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:ring-2 focus:ring-red-500/20">
                    <option value="PRBC">Packed Red Blood Cells (PRBC)</option>
                    <option value="FFP">Fresh Frozen Plasma (FFP)</option>
                    <option value="RDP">Random Donor Platelets (RDP)</option>
                    <option value="Whole Blood">Whole Blood</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Initial Units</label>
                  <input type="number" name="units" defaultValue={1} min={0} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:ring-2 focus:ring-red-500/20" />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Storage Location</label>
                  <input type="text" name="location" defaultValue="Pune Blood Bank" className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:ring-2 focus:ring-red-500/20" />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Initial Status</label>
                  <select name="status" className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:ring-2 focus:ring-red-500/20">
                    <option value="Available">Available</option>
                    <option value="Quarantined">Quarantined</option>
                    <option value="Under Testing">Under Testing</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-lg text-xs transition"
                >
                  Create Stock Item
                </button>
              </form>
            </div>

          </div>

          {/* Right panel - Filtering & Table list */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex flex-wrap gap-2">
                {["All", "Available", "Quarantined", "Expired", "Reserved"].map(status => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition border ${
                      filterStatus === status
                        ? "bg-red-50 text-red-700 border-red-200"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/60"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-64">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  🔍
                </span>
                <input
                  type="text"
                  placeholder="Search group (e.g. O+)"
                  value={searchGroup}
                  onChange={(e) => setSearchGroup(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs font-semibold focus:ring-2 focus:ring-slate-500/10 focus:border-slate-500"
                />
              </div>
            </div>

            {/* Inventory table card */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden">
              {filteredInventory.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <svg className="w-12 h-12 mx-auto text-slate-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <p className="font-bold text-slate-700 text-sm">No inventory records match filters.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-700">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-3.5">Group</th>
                        <th className="px-6 py-3.5">Component</th>
                        <th className="px-6 py-3.5">Quantity (Units)</th>
                        <th className="px-6 py-3.5">Status Check</th>
                        <th className="px-6 py-3.5">Status Select</th>
                        <th className="px-6 py-3.5 text-right">Delete</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredInventory.map(item => {
                        const alertInfo = getStockAlert(item.units, item.status);
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 transition">
                            {/* Group */}
                            <td className="px-6 py-4">
                              <span className="font-black text-slate-900 text-base bg-slate-100 px-2 py-0.5 rounded">
                                {item.bloodGroup}
                              </span>
                            </td>
                            {/* Component */}
                            <td className="px-6 py-4">
                              <div className="font-bold text-slate-800 text-sm">{item.component}</div>
                              <div className="text-[10px] text-slate-400 font-medium">{item.location}</div>
                            </td>
                            {/* Quantity units */}
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleAdjustUnits(item.id, -1)}
                                  className="w-7 h-7 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 rounded-lg flex items-center justify-center font-bold text-slate-600 transition"
                                >
                                  -
                                </button>
                                <span className="font-black text-slate-800 text-base w-8 text-center">{item.units}</span>
                                <button
                                  onClick={() => handleAdjustUnits(item.id, 1)}
                                  className="w-7 h-7 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 rounded-lg flex items-center justify-center font-bold text-slate-600 transition"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            {/* Status Alert Badge */}
                            <td className="px-6 py-4">
                              <span className={`inline-block px-2 py-1 rounded-md text-[10px] uppercase font-bold ${alertInfo.class}`}>
                                {alertInfo.label}
                              </span>
                            </td>
                            {/* Change status select */}
                            <td className="px-6 py-4">
                              <select
                                value={item.status}
                                onChange={(e) => handleChangeStatus(item.id, e.target.value as any)}
                                className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs rounded-lg p-1.5 transition cursor-pointer focus:ring-2 focus:ring-slate-500/10"
                              >
                                <option value="Available">Available</option>
                                <option value="Quarantined">Quarantined</option>
                                <option value="Under Testing">Under Testing</option>
                                <option value="Reserved">Reserved</option>
                                <option value="Expired">Expired</option>
                              </select>
                            </td>
                            {/* Action delete */}
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => handleDeleteItem(item.id)}
                                className="text-slate-300 hover:text-rose-600 font-bold transition text-xs p-1"
                              >
                                ✕
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </ProtectedRoute>
  );
}
