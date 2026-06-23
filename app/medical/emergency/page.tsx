"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  getRequests,
  getInventory,
  getCompatibleGroups,
  updateRequestStatus,
  reserveInventoryUnits,
  BloodRequest,
  InventoryItem
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

function EmergencyApprovalsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<BloodRequest | null>(null);

  // Allocation selections
  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const requestIdParam = searchParams.get("requestId");
    if (requestIdParam && requests.length > 0) {
      const match = requests.find(r => r.id === requestIdParam);
      if (match) {
        setSelectedRequest(match);
        setSelectedUnitIds([]);
      }
    }
  }, [searchParams, requests]);

  const loadData = () => {
    setRequests(getRequests());
    setInventory(getInventory());
  };

  const handleSelectRequest = (r: BloodRequest) => {
    setSelectedRequest(r);
    setSelectedUnitIds([]);
    router.replace(`/medical/emergency?requestId=${r.id}`);
  };

  const handleToggleUnit = (unitId: string) => {
    setSelectedUnitIds(prev => 
      prev.includes(unitId) ? prev.filter(id => id !== unitId) : [...prev, unitId]
    );
  };

  const handleApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    if (selectedUnitIds.length === 0) {
      alert("Please allocate at least 1 blood unit to approve.");
      return;
    }

    // Reserve units
    const reserveRes = reserveInventoryUnits(selectedRequest.id, selectedUnitIds);
    if (!reserveRes.success) {
      alert(reserveRes.error || "Failed to reserve inventory units.");
      return;
    }

    // Update status to Approved
    const statusRes = updateRequestStatus(selectedRequest.id, "Approved");
    if (statusRes.success) {
      setSuccessMsg(`Emergency Requisition Approved: Allocated ${selectedUnitIds.length} units to ${selectedRequest.patientName}.`);
      setSelectedRequest(null);
      setSelectedUnitIds([]);
      loadData();
      router.replace("/medical/emergency");
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      alert("Failed to approve requisition.");
    }
  };

  const handleReject = () => {
    if (!selectedRequest) return;
    if (confirm("Are you sure you want to reject this emergency request?")) {
      const res = updateRequestStatus(selectedRequest.id, "Under Review"); // Or mark Rejected
      if (res.success) {
        setSuccessMsg("Requisition sent back to review state.");
        setSelectedRequest(null);
        loadData();
        router.replace("/medical/emergency");
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    }
  };

  // Only show Emergency requests needing approval (Submitted / Under Review status)
  const emergencyQueue = requests.filter(
    r => r.urgency === "Emergency" && (r.status === "Submitted" || r.status === "Under Review")
  );

  // Compatible inventory units in stock
  const compatibleGroups = selectedRequest ? getCompatibleGroups(selectedRequest.bloodGroup) : [];
  const compatibleInventory = inventory.filter(item => {
    if (!selectedRequest) return false;
    const isGroupCompatible = compatibleGroups.includes(item.bloodGroup);
    const isComponentMatch = item.component === selectedRequest.component;
    const isAvailable = item.status === "Available" && item.units > 0;
    return isGroupCompatible && isComponentMatch && isAvailable;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 text-slate-900">
      
      {/* Back button */}
      <Link href="/medical" className="text-slate-500 hover:text-slate-800 text-xs font-bold flex items-center gap-1 mb-6 transition">
        &larr; Back to Medical Console
      </Link>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Emergency Blood Allocation & Approval</h1>
          <p className="text-slate-500 text-xs mt-1">Review urgent clinical demands, cross-match stocks, and sign off emergency distributions.</p>
        </div>
        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm animate-fade-in flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            {successMsg}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: List of requisitions */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden">
            <div className="bg-slate-900 text-white p-5">
              <h2 className="font-extrabold text-base">Emergency Queue</h2>
              <p className="text-[10px] text-slate-400 mt-0.5">Transfusions awaiting clinical release</p>
            </div>

            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {emergencyQueue.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No emergency requisitions awaiting approval.
                </div>
              ) : (
                emergencyQueue.map(r => {
                  const isSelected = selectedRequest?.id === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => handleSelectRequest(r)}
                      className={`w-full text-left p-4 transition flex flex-col gap-1.5 ${
                        isSelected ? "bg-red-50/70 border-l-4 border-red-600" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="font-mono text-xs font-bold text-slate-600">{r.id}</span>
                        <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-1.5 py-0.5 rounded border border-rose-200 animate-pulse">
                          Emergency
                        </span>
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">Patient: {r.patientName}</div>
                        <div className="text-[11px] text-slate-500 font-medium">Group: {r.bloodGroup} • Component: {r.component}</div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Allocation Builder */}
        <div className="lg:col-span-2 space-y-6">
          {selectedRequest ? (
            <div className="bg-white border border-slate-200 shadow-xl rounded-3xl overflow-hidden">
              <div className="bg-gradient-to-r from-red-700 to-rose-600 text-white p-6 sm:p-8">
                <h2 className="text-xl font-extrabold tracking-tight">Cross-Match & Allocate</h2>
                <p className="text-red-100 text-xs mt-1">Requisition ID: <span className="font-mono text-white font-bold">{selectedRequest.id}</span> • Hospital: Ruby Hall Clinic</p>
              </div>

              <form onSubmit={handleApprove} className="p-6 sm:p-8 space-y-6">
                
                {/* Demand Summary Card */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between text-xs text-slate-600">
                  <div>
                    <span className="font-medium text-slate-400 block">Required Blood Group</span>
                    <span className="font-extrabold text-red-600 text-sm mt-0.5 block">
                      {selectedRequest.bloodGroup} ({selectedRequest.component})
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-400 block">Units Demanded</span>
                    <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                      {selectedRequest.units} Unit(s)
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-400 block">Urgency Priority</span>
                    <span className="font-bold text-rose-600 text-sm mt-0.5 block uppercase">
                      {selectedRequest.urgency}
                    </span>
                  </div>
                </div>

                {/* Stock Selector */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Available Compatible Stock</label>
                    <span className="text-[10px] text-slate-400 font-medium">Compatible Groups: {compatibleGroups.join(", ")}</span>
                  </div>

                  {compatibleInventory.length === 0 ? (
                    <div className="p-8 text-center text-rose-900 bg-rose-50/50 border border-rose-100 rounded-xl">
                      <p className="text-xs font-bold">⚠️ Critical Alert: Zero compatible units available in inventory.</p>
                      <p className="text-[10px] opacity-80 mt-0.5">Please check other regional storage nodes or call emergency drives.</p>
                    </div>
                  ) : (
                    <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                      {compatibleInventory.map(item => {
                        const isChecked = selectedUnitIds.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            onClick={() => handleToggleUnit(item.id)}
                            className={`p-3.5 flex justify-between items-center cursor-pointer transition ${
                              isChecked ? "bg-teal-50/50" : "hover:bg-slate-50/50"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {}} // Handled by div onClick
                                className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4 border-slate-300"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-black text-slate-900 text-sm">{item.bloodGroup}</span>
                                  <span className="text-[10px] text-slate-400 font-bold uppercase">{item.component}</span>
                                </div>
                                <div className="text-[10px] text-slate-400 font-medium mt-0.5">{item.location} • ID: {item.id}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="font-extrabold text-slate-800 text-sm">{item.units} Unit(s)</span>
                              <span className="block text-[9px] text-slate-400 font-medium">In Stock</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Allocation warning */}
                <div className="flex justify-between items-center text-xs border-t border-slate-100 pt-4">
                  <span className="font-bold text-slate-500">Allocated Units:</span>
                  <span className={`font-extrabold text-sm ${
                    selectedUnitIds.length >= selectedRequest.units ? "text-teal-600" : "text-amber-600"
                  }`}>
                    {selectedUnitIds.length} of {selectedRequest.units} units selected
                  </span>
                </div>

                {selectedUnitIds.length > 0 && selectedUnitIds.length < selectedRequest.units && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 text-[10px] leading-relaxed">
                    <strong>Note:</strong> You have selected fewer units than requested. Submitting will register a <strong>Partial Allocation approval</strong>.
                  </div>
                )}

                {/* Action Buttons */}
                <div className="grid grid-cols-3 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleReject}
                    className="col-span-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-3 px-4 rounded-xl text-xs transition"
                  >
                    Reject Order
                  </button>
                  <button
                    type="submit"
                    className="col-span-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3 px-6 rounded-xl shadow-lg transition text-xs flex items-center justify-center gap-1.5"
                  >
                    Confirm Clinical Release & Allocation
                  </button>
                </div>

              </form>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 p-12 text-center rounded-3xl text-slate-400">
              <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              <h3 className="font-bold text-slate-700 text-base">Select an Emergency Request to Match Stock</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Click a request from the emergency queue on the left to verify regional stock options and allocate matching units.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default function EmergencyApprovalsPage() {
  return (
    <ProtectedRoute allowedRoles={["medical"]}>
      <Suspense fallback={<div className="p-8 text-center text-sm font-semibold text-slate-500">Loading components...</div>}>
        <EmergencyApprovalsContent />
      </Suspense>
    </ProtectedRoute>
  );
}
