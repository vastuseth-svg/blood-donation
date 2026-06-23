"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  getDonations,
  getUsers,
  submitLabTest,
  DonationRecord,
  User
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

function TestEntryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedDonation, setSelectedDonation] = useState<DonationRecord | null>(null);

  // Form states
  const [hiv, setHiv] = useState<"Positive" | "Negative">("Negative");
  const [hbv, setHbv] = useState<"Positive" | "Negative">("Negative");
  const [hcv, setHcv] = useState<"Positive" | "Negative">("Negative");
  const [remarks, setRemarks] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submittedStatus, setSubmittedStatus] = useState<"Completed" | "Rejected" | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const donationIdParam = searchParams.get("donationId");
    if (donationIdParam && donations.length > 0) {
      const match = donations.find(d => d.id === donationIdParam && d.status === "Pending Test");
      if (match) {
        setSelectedDonation(match);
        // Reset results state
        setHiv("Negative");
        setHbv("Negative");
        setHcv("Negative");
        setRemarks("");
        setSubmittedId(null);
      }
    }
  }, [searchParams, donations]);

  const loadData = () => {
    setDonations(getDonations());
    setUsers(getUsers());
  };

  const handleSelectDonation = (don: DonationRecord) => {
    setSelectedDonation(don);
    setHiv("Negative");
    setHbv("Negative");
    setHcv("Negative");
    setRemarks("");
    setSubmittedId(null);
    // Sync with router param without full page reload
    router.replace(`/staff/tests?donationId=${don.id}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDonation) return;

    const res = submitLabTest({
      donationId: selectedDonation.id,
      hiv,
      hbv,
      hcv,
      remarks: remarks || "Screened negative for major TTIs. Safe for component separation."
    });

    if (res.success && res.donation) {
      setSubmittedId(selectedDonation.id);
      setSubmittedStatus(res.donation.status as any);
      setSelectedDonation(null);
      loadData();
      router.replace("/staff/tests");
    } else {
      alert("Error submitting lab test results.");
    }
  };

  const pendingDonations = donations.filter(d => d.status === "Pending Test");

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Back to dashboard */}
      <Link href="/staff" className="text-slate-500 hover:text-slate-800 text-xs font-bold flex items-center gap-1 mb-6 transition">
        &larr; Back to Staff Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Pending Queue */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden">
            <div className="bg-slate-900 text-white p-5 border-b border-slate-800">
              <h2 className="font-extrabold text-base">TTI Testing Queue</h2>
              <p className="text-[10px] text-slate-400 mt-0.5">Select a blood unit to record screening results</p>
            </div>

            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {pendingDonations.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <svg className="w-10 h-10 text-slate-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xs font-semibold">No pending screenings.</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">All collected units have been cleared or rejected.</p>
                </div>
              ) : (
                pendingDonations.map(don => {
                  const donor = users.find(u => u.id === don.donorId);
                  const isSelected = selectedDonation?.id === don.id;
                  return (
                    <button
                      key={don.id}
                      onClick={() => handleSelectDonation(don)}
                      className={`w-full text-left p-4 transition flex flex-col gap-1.5 ${
                        isSelected ? "bg-amber-50/70 border-l-4 border-amber-500" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="font-mono text-xs font-bold text-slate-700">{don.id}</span>
                        <span className="bg-slate-100 text-slate-600 font-extrabold text-[10px] px-1.5 py-0.5 rounded">
                          {don.units} Unit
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

        {/* Right Side: Form / Success details */}
        <div className="lg:col-span-2 space-y-6">
          
          {submittedId && (
            <div className={`p-6 rounded-3xl border flex items-start gap-4 transition shadow-md ${
              submittedStatus === "Completed"
                ? "bg-teal-50 border-teal-200 text-teal-900"
                : "bg-rose-50 border-rose-200 text-rose-900"
            }`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                submittedStatus === "Completed" ? "bg-teal-100 text-teal-600" : "bg-rose-100 text-rose-600"
              }`}>
                {submittedStatus === "Completed" ? "✓" : "✕"}
              </div>
              <div>
                <h3 className="font-bold text-sm">
                  {submittedStatus === "Completed"
                    ? "Unit Screened: APPROVED & ENTERED STOCK"
                    : "Unit Screened: REJECTED & QUARANTINED"}
                </h3>
                <p className="text-xs mt-1">
                  Donation ID <span className="font-mono font-bold">{submittedId}</span> test processing completed.
                </p>
                <p className="text-[10px] opacity-80 mt-1">
                  {submittedStatus === "Completed"
                    ? "Whole blood has been logged in stock and is eligible for component separation split."
                    : "The blood unit did not meet NBTC safety standards. It has been isolated in quarantined storage."}
                </p>
                <button
                  onClick={() => setSubmittedId(null)}
                  className="mt-3 text-xs font-bold underline block"
                >
                  Dismiss Message
                </button>
              </div>
            </div>
          )}

          {selectedDonation ? (
            <div className="bg-white border border-slate-200 shadow-xl rounded-3xl overflow-hidden">
              <div className="bg-gradient-to-r from-slate-800 to-slate-700 text-white p-6 sm:p-8">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-xl font-extrabold tracking-tight">Record Screening Results</h1>
                    <p className="text-slate-400 text-xs mt-1">Donation Reference: <span className="font-mono text-white font-bold">{selectedDonation.id}</span></p>
                  </div>
                  <span className="bg-amber-500/20 text-amber-200 text-xs px-2.5 py-1 rounded-full font-bold border border-amber-500/20">
                    Awaiting Lab Submission
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                
                {/* Donor Details Card */}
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
                    <span className="font-medium text-slate-400 block">Collection Details</span>
                    <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                      {selectedDonation.collectionType || "Whole Blood"} ({selectedDonation.units} unit)
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Mandatory TTI Screening Panels</h3>
                  
                  <div className="space-y-4">
                    {/* HIV Panel */}
                    <div className={`p-4 rounded-xl border flex items-center justify-between transition ${
                      hiv === "Positive" ? "bg-rose-50 border-rose-200" : "bg-slate-50/50 border-slate-200"
                    }`}>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">HIV (Human Immunodeficiency Virus)</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Screening for HIV-1 and HIV-2 antibodies/antigens</p>
                      </div>
                      <div className="flex bg-slate-200/80 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setHiv("Negative")}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                            hiv === "Negative" ? "bg-teal-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          Negative
                        </button>
                        <button
                          type="button"
                          onClick={() => setHiv("Positive")}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                            hiv === "Positive" ? "bg-rose-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-955"
                          }`}
                        >
                          Positive
                        </button>
                      </div>
                    </div>

                    {/* HBV Panel */}
                    <div className={`p-4 rounded-xl border flex items-center justify-between transition ${
                      hbv === "Positive" ? "bg-rose-50 border-rose-200" : "bg-slate-50/50 border-slate-200"
                    }`}>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">HBV (Hepatitis B Virus)</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Screening for Hepatitis B surface Antigen (HBsAg)</p>
                      </div>
                      <div className="flex bg-slate-200/80 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setHbv("Negative")}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                            hbv === "Negative" ? "bg-teal-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          Negative
                        </button>
                        <button
                          type="button"
                          onClick={() => setHbv("Positive")}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                            hbv === "Positive" ? "bg-rose-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-955"
                          }`}
                        >
                          Positive
                        </button>
                      </div>
                    </div>

                    {/* HCV Panel */}
                    <div className={`p-4 rounded-xl border flex items-center justify-between transition ${
                      hcv === "Positive" ? "bg-rose-50 border-rose-200" : "bg-slate-50/50 border-slate-200"
                    }`}>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">HCV (Hepatitis C Virus)</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Screening for antibodies to Hepatitis C virus</p>
                      </div>
                      <div className="flex bg-slate-200/80 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setHcv("Negative")}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                            hcv === "Negative" ? "bg-teal-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          Negative
                        </button>
                        <button
                          type="button"
                          onClick={() => setHcv("Positive")}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                            hcv === "Positive" ? "bg-rose-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-955"
                          }`}
                        >
                          Positive
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Safety Warning */}
                {(hiv === "Positive" || hbv === "Positive" || hcv === "Positive") && (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3 text-rose-900 text-xs">
                    <span className="text-lg font-bold">⚠️</span>
                    <div>
                      <h4 className="font-bold text-rose-800">Infectious Marker Detected</h4>
                      <p className="mt-0.5">
                        Submitting a "Positive" marker triggers quarantine procedures. The unit will be permanently rejected, marked unsafe, and placed in strict quarantine.
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Remarks / Lab Findings</label>
                  <textarea
                    placeholder="Enter details on assay kits used or specific findings..."
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-3 text-sm font-medium focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className={`w-full text-white font-extrabold py-3.5 px-6 rounded-xl shadow-lg transition duration-200 text-sm ${
                      hiv === "Positive" || hbv === "Positive" || hcv === "Positive"
                        ? "bg-rose-600 hover:bg-rose-700 shadow-rose-600/10"
                        : "bg-slate-900 hover:bg-slate-800 shadow-slate-900/10"
                    }`}
                  >
                    Submit Results to Database
                  </button>
                </div>

              </form>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 p-12 text-center rounded-3xl text-slate-400">
              <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              <h3 className="font-bold text-slate-700 text-base">Select a Donation to Start Screening</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No donation selected. Click a pending unit from the TTI testing queue on the left to begin entering lab values.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default function LabTestPage() {
  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <Suspense fallback={<div className="p-8 text-center text-sm font-semibold text-slate-500">Loading components...</div>}>
        <TestEntryContent />
      </Suspense>
    </ProtectedRoute>
  );
}
