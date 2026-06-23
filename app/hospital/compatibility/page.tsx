"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSession, User, getInventory, getCompatibleGroups, searchInventory, getRequests, reserveInventoryUnits, InventoryItem, BloodRequest } from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function CompatibilityPage() {
  const [user, setUser] = useState<User | null>(null);
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [city, setCity] = useState("Pune");
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>([]);
  const [activeRequests, setActiveRequests] = useState<BloodRequest[]>([]);
  
  // Selection States
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [targetRequest, setTargetRequest] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session.user);
      
      // Load active pending requests
      const reqs = getRequests().filter(r => r.hospitalId === session.user.id && (r.status === "Submitted" || r.status === "Approved"));
      setActiveRequests(reqs);
    }
    
    // Initial inventory search
    const timer = setTimeout(() => {
      setInventoryList(searchInventory(bloodGroup, city));
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    setSelectedUnits([]);

    setTimeout(() => {
      setInventoryList(searchInventory(bloodGroup, city));
      setLoading(false);
    }, 300);
  };

  const handleToggleSelectUnit = (id: string) => {
    if (selectedUnits.includes(id)) {
      setSelectedUnits(selectedUnits.filter(uid => uid !== id));
    } else {
      setSelectedUnits([...selectedUnits, id]);
    }
  };

  const handleReserve = () => {
    setError(null);
    setSuccessMsg(null);

    if (selectedUnits.length === 0) {
      setError("Please select at least one compatible blood unit row.");
      return;
    }
    if (!targetRequest) {
      setError("Please select a pending hospital request order to link these units.");
      return;
    }

    const res = reserveInventoryUnits(targetRequest, selectedUnits);
    if (res.success) {
      setSuccessMsg(`Stock reserved successfully! Linked ${selectedUnits.length} units to request ID ${targetRequest}.`);
      setSelectedUnits([]);
      // Reload inventory and requests
      setInventoryList(searchInventory(bloodGroup, city));
      const reqs = getRequests().filter(r => r.hospitalId === user?.id && (r.status === "Submitted" || r.status === "Approved"));
      setActiveRequests(reqs);
    } else {
      setError(res.error || "Failed to reserve stock units.");
    }
  };

  if (!user) return null;

  return (
    <ProtectedRoute allowedRoles={["hospital"]}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow text-slate-900">
        
        <div className="md:flex md:items-center md:justify-between mb-8">
          <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-1">Cross-match Check</span>
            <h1 className="text-3xl font-bold leading-7 text-slate-900 sm:text-4xl tracking-tight">
              Compatibility & Unit Selection
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Query compatible storage groups and reserve specific unit batches for your pending requisition orders.
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <Link
              href="/hospital"
              className="text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 border border-slate-200 px-4 py-2 rounded-lg transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-xl font-medium">
            {successMsg}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Query Filter panel */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Compatibility Parameters</h2>
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label htmlFor="blood-group" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Target Group Needed
                </label>
                <select
                  id="blood-group"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                >
                  {["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"].map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label htmlFor="city" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Location (City)
                </label>
                <input
                  type="text"
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Pune"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors shadow-sm"
              >
                Scan Inventory
              </button>
            </form>

            <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500">
              <h4 className="font-bold text-slate-700 uppercase tracking-wider mb-1">Compatible Matches</h4>
              Compatible donors for <span className="font-bold text-red-600">{bloodGroup}</span>:{" "}
              <span className="font-bold text-slate-800">{getCompatibleGroups(bloodGroup).join(", ")}</span>.
            </div>
          </div>

          {/* Compatibility Results table */}
          <div className="lg:col-span-2 space-y-6">
            {loading ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="h-6 w-1/4 bg-slate-200 rounded animate-pulse"></div>
                <div className="space-y-3 pt-4">
                  {[...Array(3)].map((_, idx) => (
                    <div key={idx} className="h-10 bg-slate-100 rounded animate-pulse"></div>
                  ))}
                </div>
              </div>
            ) : inventoryList.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
                <svg className="w-12 h-12 text-red-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
                <h3 className="text-lg font-semibold text-slate-800">No Compatible Stock Found</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                  No storage units match compatibility filters for "{bloodGroup}" in "{city}".
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Inventory Stock matches */}
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left print:hidden"></th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Group</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Component</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Units Available</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-150">
                      {inventoryList.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-4 whitespace-nowrap text-center">
                            <input
                              type="checkbox"
                              checked={selectedUnits.includes(item.id)}
                              disabled={item.units === 0}
                              onChange={() => handleToggleSelectUnit(item.id)}
                              className="text-red-600 focus:ring-red-500 rounded cursor-pointer disabled:opacity-50"
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-red-600">{item.bloodGroup}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{item.component}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                            {item.units > 0 ? `${item.units} Units` : "Reserved / Depleted"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.location}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Reservation Action Card */}
                {selectedUnits.length > 0 && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-md space-y-4">
                    <h3 className="font-bold text-slate-800 text-base">Reserve Selected Units ({selectedUnits.length} Selected)</h3>
                    <p className="text-xs text-slate-500">
                      Select which of your pending requests to allocate these units towards. This will hold the stock at the center.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 items-end">
                      <div className="flex-1 w-full">
                        <label htmlFor="req-link" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                          Select Pending Hospital Request
                        </label>
                        <select
                          id="req-link"
                          value={targetRequest}
                          onChange={(e) => setTargetRequest(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                        >
                          <option value="">Select active order</option>
                          {activeRequests.map(r => (
                            <option key={r.id} value={r.id}>
                              Patient: {r.patientName} | Group: {r.bloodGroup} | Needed: {r.units} Units
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        onClick={handleReserve}
                        className="w-full sm:w-auto px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer text-sm"
                      >
                        Allocate & Reserve Stock
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
