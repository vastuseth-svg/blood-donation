"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  getDeferrals,
  updateDeferralStatus,
  DonorDeferral
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

function DeferralsReviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [deferrals, setDeferrals] = useState<DonorDeferral[]>([]);
  const [selectedCase, setSelectedCase] = useState<DonorDeferral | null>(null);

  // Form state
  const [decision, setDecision] = useState<DonorDeferral["status"]>("Approved");
  const [remarks, setRemarks] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const caseIdParam = searchParams.get("id");
    if (caseIdParam && deferrals.length > 0) {
      const match = deferrals.find(d => d.id === caseIdParam);
      if (match) {
        setSelectedCase(match);
        setDecision(match.status === "Pending" ? "Approved" : match.status);
        setRemarks("");
      }
    }
  }, [searchParams, deferrals]);

  const loadData = () => {
    const data = getDeferrals();
    setDeferrals(data);
  };

  const handleSelectCase = (c: DonorDeferral) => {
    setSelectedCase(c);
    setDecision(c.status === "Pending" ? "Approved" : c.status);
    setRemarks("");
    router.replace(`/medical/deferrals?id=${c.id}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;

    const res = updateDeferralStatus(selectedCase.id, decision);
    if (res.success) {
      setSuccessMsg(`Clinical decision recorded successfully: Donor is now flagged as "${decision}".`);
      setSelectedCase(null);
      loadData();
      router.replace("/medical/deferrals");
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      alert("Failed to submit clinical decision.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 text-slate-900">
      
      {/* Back link */}
      <Link href="/medical" className="text-slate-500 hover:text-slate-800 text-xs font-bold flex items-center gap-1 mb-6 transition">
        &larr; Back to Medical Console
      </Link>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Clinical Deferral Log</h1>
          <p className="text-slate-500 text-xs mt-1">Review flagged cases, hematology reports, or positive TTI tests to clear or defer donors.</p>
        </div>
        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm animate-fade-in flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            {successMsg}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: List of cases */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden">
            <div className="bg-slate-900 text-white p-5">
              <h2 className="font-extrabold text-base">Deferral Oversight Registry</h2>
              <p className="text-[10px] text-slate-400 mt-0.5">Click a record to input clinical decision</p>
            </div>

            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {deferrals.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No cases logged.
                </div>
              ) : (
                deferrals.map(c => {
                  const isSelected = selectedCase?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => handleSelectCase(c)}
                      className={`w-full text-left p-4 transition flex flex-col gap-1.5 ${
                        isSelected ? "bg-amber-50/70 border-l-4 border-amber-500" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="font-bold text-slate-900 text-sm">{c.name}</span>
                        <span className={`inline-block text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          c.status === "Pending" ? "bg-amber-100 text-amber-800 border border-amber-200" :
                          c.status === "Approved" ? "bg-teal-100 text-teal-800 border border-teal-200" :
                          c.status === "Temporary Deferral" ? "bg-indigo-100 text-indigo-800 border border-indigo-200" :
                          "bg-rose-100 text-rose-800 border border-rose-200"
                        }`}>
                          {c.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">{c.reason}</div>
                      <div className="text-[10px] text-slate-400 font-semibold">Flagged: {c.date}</div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Case Review Form */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCase ? (
            <div className="bg-white border border-slate-200 shadow-xl rounded-3xl overflow-hidden">
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 sm:p-8">
                <h2 className="text-xl font-extrabold tracking-tight">Clinical Case Review</h2>
                <p className="text-slate-400 text-xs mt-1">Donor: <span className="text-white font-bold">{selectedCase.name}</span> • ID: {selectedCase.donorId}</p>
              </div>

              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                
                {/* Deferral Details */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-2">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">Reason for Flagging</span>
                  <p className="text-sm font-semibold text-slate-700 leading-relaxed">{selectedCase.reason}</p>
                  <span className="block text-[10px] text-slate-400 pt-2 border-t border-slate-200/60">Logged on: {selectedCase.date}</span>
                </div>

                {/* Decisions options */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Clinical Disposition</label>
                  
                  <div className="grid md:grid-cols-3 gap-3">
                    
                    {/* Approve */}
                    <button
                      type="button"
                      onClick={() => setDecision("Approved")}
                      className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition text-center ${
                        decision === "Approved"
                          ? "bg-teal-50 border-teal-500 text-teal-700 font-bold shadow-sm"
                          : "bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-xl">✓</span>
                      <span className="text-xs">Approve Donor</span>
                      <span className="text-[9px] font-normal opacity-80">Eligible to donate</span>
                    </button>

                    {/* Temp Deferral */}
                    <button
                      type="button"
                      onClick={() => setDecision("Temporary Deferral")}
                      className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition text-center ${
                        decision === "Temporary Deferral"
                          ? "bg-indigo-50 border-indigo-500 text-indigo-700 font-bold shadow-sm"
                          : "bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-xl">⏳</span>
                      <span className="text-xs">Temp Deferral</span>
                      <span className="text-[9px] font-normal opacity-80">Deferred for 90 days</span>
                    </button>

                    {/* Permanent Deferral */}
                    <button
                      type="button"
                      onClick={() => setDecision("Permanent Deferral")}
                      className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition text-center ${
                        decision === "Permanent Deferral"
                          ? "bg-rose-50 border-rose-500 text-rose-700 font-bold shadow-sm"
                          : "bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-xl">✕</span>
                      <span className="text-xs">Perm Deferral</span>
                      <span className="text-[9px] font-normal opacity-80">Indefinitely deferred</span>
                    </button>

                  </div>
                </div>

                {/* Remarks */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Review Notes / Rationale</label>
                  <textarea
                    placeholder="Enter justification for this clinical decision..."
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-3 text-sm font-medium focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition"
                  />
                </div>

                {/* Disclaimer */}
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-900 text-[10px] leading-relaxed">
                  <strong>⚠️ Clinical Note:</strong> In accordance with NBTC criteria, applying a Permanent Deferral is non-reversible and blocks any subsequent donation check-ins. Temporary deferrals block for 90 days.
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3.5 px-6 rounded-xl shadow-lg transition duration-200 text-sm"
                >
                  Submit Decision
                </button>

              </form>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 p-12 text-center rounded-3xl text-slate-400">
              <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="font-bold text-slate-700 text-base">Select a Case to Review</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Click a record from the registry on the left to review the case details and input your clinical disposition.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default function DeferralsReviewPage() {
  return (
    <ProtectedRoute allowedRoles={["medical"]}>
      <Suspense fallback={<div className="p-8 text-center text-sm font-semibold text-slate-500">Loading components...</div>}>
        <DeferralsReviewContent />
      </Suspense>
    </ProtectedRoute>
  );
}
