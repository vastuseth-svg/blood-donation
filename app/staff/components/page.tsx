"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getDonations,
  getUsers,
  processComponentSeparation,
  DonationRecord,
  User
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function ComponentSeparationPage() {
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedDonation, setSelectedDonation] = useState<DonationRecord | null>(null);

  // Form split inputs
  const [rbc, setRbc] = useState(1);
  const [plasma, setPlasma] = useState(1);
  const [platelets, setPlatelets] = useState(1);
  
  const [successId, setSuccessId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setDonations(getDonations());
    setUsers(getUsers());
  };

  const handleSelectDonation = (don: DonationRecord) => {
    setSelectedDonation(don);
    setRbc(1);
    setPlasma(1);
    setPlatelets(1);
    setSuccessId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDonation) return;

    if (rbc < 0 || plasma < 0 || platelets < 0) {
      alert("Split values cannot be negative.");
      return;
    }

    const res = processComponentSeparation(selectedDonation.id, {
      rbc,
      plasma,
      platelets
    });

    if (res.success) {
      setSuccessId(selectedDonation.id);
      setSelectedDonation(null);
      loadData();
    } else {
      alert(res.error || "Failed to process component separation.");
    }
  };

  // Eligible for component split: Status is Completed (cleared tests) and component is Whole Blood
  const eligibleDonations = donations.filter(
    d => d.status === "Completed" && d.component === "Whole Blood"
  );

  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <div className="max-w-7xl mx-auto px-4 py-8 text-slate-900">
        
        {/* Back link */}
        <Link href="/staff" className="text-slate-500 hover:text-slate-800 text-xs font-bold flex items-center gap-1 mb-6 transition">
          &larr; Back to Staff Dashboard
        </Link>

        {/* Page title */}
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight">Blood Component Separation (Centrifugation)</h1>
          <p className="text-slate-500 text-xs mt-1">
            Centrifuge whole blood units into Packed Red Blood Cells (PRBC), Fresh Frozen Plasma (FFP), and Random Donor Platelets (RDP).
          </p>
        </div>

        {/* Main Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left panel: Eligible donations list */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden">
              <div className="bg-slate-900 text-white p-5">
                <h2 className="font-extrabold text-base">Tested Whole Blood Units</h2>
                <p className="text-[10px] text-slate-400 mt-0.5">Cleared whole blood stock ready for separation</p>
              </div>

              <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                {eligibleDonations.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <svg className="w-10 h-10 text-slate-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <p className="text-xs font-semibold">No whole blood ready for separation.</p>
                    <p className="text-[10px] text-slate-400 mt-1">Ensure donor checks-in, logs a donation, and TTI screening tests clear negative first.</p>
                  </div>
                ) : (
                  eligibleDonations.map(don => {
                    const donor = users.find(u => u.id === don.donorId);
                    const isSelected = selectedDonation?.id === don.id;
                    return (
                      <button
                        key={don.id}
                        onClick={() => handleSelectDonation(don)}
                        className={`w-full text-left p-4 transition flex flex-col gap-1.5 ${
                          isSelected ? "bg-red-50/70 border-l-4 border-red-600" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex justify-between items-center w-full">
                          <span className="font-mono text-xs font-bold text-slate-600">{don.id}</span>
                          <span className="bg-green-100 text-green-800 text-[10px] font-extrabold px-1.5 py-0.5 rounded border border-green-200/50">
                            TTI Clear
                          </span>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{donor?.name}</div>
                          <div className="text-[11px] text-slate-500 font-medium">Group: {donor?.bloodGroup || "Pending"} • Date: {don.date}</div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right panel: Processing Form / Success Alert */}
          <div className="lg:col-span-2 space-y-6">
            
            {successId && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-955 rounded-3xl p-6 shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 font-bold">
                  ✓
                </div>
                <div>
                  <h3 className="font-bold text-emerald-800 text-sm">Separation Processed Successfully!</h3>
                  <p className="text-xs text-emerald-700 mt-1">
                    Whole blood donation unit <span className="font-mono font-bold">{successId}</span> was removed from inventory.
                  </p>
                  <p className="text-[10px] text-emerald-600 mt-1">
                    PRBC, FFP, and RDP stock components were added to active inventory and are available for reservation/issue.
                  </p>
                  <button
                    onClick={() => setSuccessId(null)}
                    className="mt-3 text-xs font-bold underline text-emerald-700 hover:text-emerald-900"
                  >
                    Dismiss notification
                  </button>
                </div>
              </div>
            )}

            {selectedDonation ? (
              <div className="bg-white border border-slate-200 shadow-xl rounded-3xl overflow-hidden">
                
                <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white p-6 sm:p-8">
                  <h2 className="text-xl font-extrabold tracking-tight">Component Fractionation Builder</h2>
                  <p className="text-red-100 text-xs mt-1">Fractionate Whole Blood unit <span className="font-mono font-bold text-white">{selectedDonation.id}</span></p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                  
                  {/* Summary Card */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between text-xs text-slate-600">
                    <div>
                      <span className="font-medium text-slate-400 block">Donor Name</span>
                      <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                        {users.find(u => u.id === selectedDonation.donorId)?.name || "Unknown"}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-slate-400 block">Blood Group</span>
                      <span className="font-extrabold text-red-600 text-sm mt-0.5 block">
                        {users.find(u => u.id === selectedDonation.donorId)?.bloodGroup || "Pending"}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-slate-400 block">Original Quantity</span>
                      <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                        {selectedDonation.units} Whole Blood Unit
                      </span>
                    </div>
                  </div>

                  {/* Component splits */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Separated Component Output (Units)</h3>
                    
                    {/* PRBC */}
                    <div className="p-4 bg-slate-50/50 border border-slate-200 rounded-xl flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">Packed Red Blood Cells (PRBC)</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Used for oxygen-carrying support, surgical, anemia patients</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRbc(prev => Math.max(0, prev - 1))}
                          className="w-8 h-8 bg-white border border-slate-300 rounded-lg font-bold hover:bg-slate-100"
                        >
                          -
                        </button>
                        <span className="font-black text-slate-800 text-sm w-6 text-center">{rbc}</span>
                        <button
                          type="button"
                          onClick={() => setRbc(prev => prev + 1)}
                          className="w-8 h-8 bg-white border border-slate-300 rounded-lg font-bold hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* FFP */}
                    <div className="p-4 bg-slate-50/50 border border-slate-200 rounded-xl flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">Fresh Frozen Plasma (FFP)</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Rich in clotting factors, used for burn, liver, coagulation disorders</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPlasma(prev => Math.max(0, prev - 1))}
                          className="w-8 h-8 bg-white border border-slate-300 rounded-lg font-bold hover:bg-slate-100"
                        >
                          -
                        </button>
                        <span className="font-black text-slate-800 text-sm w-6 text-center">{plasma}</span>
                        <button
                          type="button"
                          onClick={() => setPlasma(prev => prev + 1)}
                          className="w-8 h-8 bg-white border border-slate-300 rounded-lg font-bold hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* RDP */}
                    <div className="p-4 bg-slate-50/50 border border-slate-200 rounded-xl flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">Random Donor Platelets (RDP)</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Used for low platelets, chemotherapy, dengue patients</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPlatelets(prev => Math.max(0, prev - 1))}
                          className="w-8 h-8 bg-white border border-slate-300 rounded-lg font-bold hover:bg-slate-100"
                        >
                          -
                        </button>
                        <span className="font-black text-slate-800 text-sm w-6 text-center">{platelets}</span>
                        <button
                          type="button"
                          onClick={() => setPlatelets(prev => prev + 1)}
                          className="w-8 h-8 bg-white border border-slate-300 rounded-lg font-bold hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Fractionation guidelines */}
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-900 text-[11px] font-medium space-y-1">
                    <p className="font-bold">⚠️ Fractional Rules:</p>
                    <p>1. Splitting removes 1 unit of "Whole Blood" from stock and creates 1 unit of each active chosen component.</p>
                    <p>2. Components will be stored under the donor's blood group ({users.find(u => u.id === selectedDonation.donorId)?.bloodGroup}) at Pune Blood Bank storage facility.</p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold py-3.5 px-6 rounded-xl shadow-lg transition duration-200 text-sm"
                    >
                      Confirm Centrifuge & Process Components
                    </button>
                  </div>

                </form>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 p-12 text-center rounded-3xl text-slate-400">
                <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <h3 className="font-bold text-slate-700 text-base">Select a cleared unit to separate</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Only Whole Blood units with confirmed negative TTI panels are listed. Choose a donation from the left column to run centrifuge split operations.
                </p>
              </div>
            )}

          </div>

        </div>

      </div>
    </ProtectedRoute>
  );
}
