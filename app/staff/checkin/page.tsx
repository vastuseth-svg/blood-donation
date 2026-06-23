"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  getUsers,
  getAppointments,
  checkEligibility,
  recordCheckinDonation,
  checkInDonor,
  User,
  Appointment
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

function CheckinFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [searchPhone, setSearchPhone] = useState("");
  const [searched, setSearched] = useState(false);
  const [foundDonor, setFoundDonor] = useState<User | null>(null);
  
  // Form fields
  const [units, setUnits] = useState(1);
  const [collectionType, setCollectionType] = useState("Whole Blood");
  const [notes, setNotes] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [successData, setSuccessData] = useState<{ id: string } | null>(null);

  // Auto-fill from query params if available
  useEffect(() => {
    const phoneParam = searchParams.get("phone");
    if (phoneParam) {
      setSearchPhone(phoneParam);
      handleSearch(phoneParam);
    }
  }, [searchParams]);

  const handleSearch = (phoneVal: string) => {
    const term = (phoneVal || searchPhone).trim();
    if (!term) return;

    const users = getUsers();
    const match = users.find(u => u.phone === term && u.role === "donor");
    
    setSearched(true);
    if (match) {
      setFoundDonor(match);
      setBloodGroup(match.bloodGroup || "O+");
      setSuccessData(null);
    } else {
      setFoundDonor(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundDonor) return;

    const eligibility = checkEligibility(foundDonor.lastDonationDate, foundDonor.id);
    if (!eligibility.eligible) {
      alert(`Donor is not eligible: ${eligibility.reason}`);
      return;
    }

    // Complete appointment if one exists for today
    const TODAY_STR = "2026-06-23";
    const appointments = getAppointments();
    const todayApp = appointments.find(
      a => a.donorId === foundDonor.id && a.date === TODAY_STR && a.status === "Scheduled"
    );

    if (todayApp) {
      checkInDonor(todayApp.id);
    }

    // Record donation
    const result = recordCheckinDonation({
      donorId: foundDonor.id,
      units,
      location: "Pune Blood Bank", // Staff duty location
      collectionType,
      notes: notes || `Healthy donor donation. ${collectionType} collection.`
    });

    if (result.success && result.donation) {
      setSuccessData({ id: result.donation.id });
      // Reset form
      setNotes("");
      setUnits(1);
    } else {
      alert("Failed to record donation collection.");
    }
  };

  const eligibility = foundDonor ? checkEligibility(foundDonor.lastDonationDate, foundDonor.id) : null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back button */}
      <Link href="/staff" className="text-slate-500 hover:text-slate-800 text-xs font-bold flex items-center gap-1 mb-6 transition">
        &larr; Back to Staff Dashboard
      </Link>

      <div className="bg-white border border-slate-200 shadow-xl rounded-3xl overflow-hidden">
        <div className="bg-gradient-to-r from-red-600 to-rose-600 p-6 sm:p-8 text-white">
          <h1 className="text-2xl font-extrabold tracking-tight">Donor Check-in & Blood Collection</h1>
          <p className="text-red-100 text-xs mt-1">
            Search for registered donors by phone, verify physical eligibility, and log the donation unit details.
          </p>
        </div>

        <div className="p-6 sm:p-10 space-y-8">
          
          {/* Search Card */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">1. Search Donor by Phone</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-sm font-bold">
                  +91
                </span>
                <input
                  type="tel"
                  placeholder="Enter 10-digit Phone Number"
                  value={searchPhone}
                  onChange={(e) => setSearchPhone(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl py-3 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSearch(searchPhone)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-xl shadow-sm text-sm transition"
              >
                Search Donor
              </button>
            </div>
          </div>

          {/* Success Dialog */}
          {successData && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-emerald-800 text-sm">Donation Collection Logged Successfully!</h3>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Donation ID: <span className="font-mono font-bold bg-emerald-100 px-1.5 py-0.5 rounded text-emerald-900">{successData.id}</span>
                  </p>
                  <p className="text-[10px] text-emerald-600 mt-1">
                    The unit is queued for Lab testing. Results must be positive/negative cleared before issue.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/staff/tests?donationId=${successData.id}`}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition"
                >
                  Go to Lab Tests &rarr;
                </Link>
                <button
                  onClick={() => setSuccessData(null)}
                  className="text-emerald-700 hover:text-emerald-900 text-xs font-bold px-3 py-2"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Not Found View */}
          {searched && !foundDonor && !successData && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-rose-900">
              <svg className="w-12 h-12 text-rose-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h3 className="font-bold text-rose-800 text-sm">Donor Not Registered</h3>
              <p className="text-xs text-rose-700 mt-1 max-w-md mx-auto">
                No donor account was found matching "+91 {searchPhone}". Donors must create a profile online or register as a donor before checking in.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <Link
                  href="/donor-entry"
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-sm"
                >
                  Register New Donor
                </Link>
                <button
                  onClick={() => { setSearched(false); setSearchPhone(""); }}
                  className="border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 font-bold text-xs px-4 py-2 rounded-xl transition"
                >
                  Clear Search
                </button>
              </div>
            </div>
          )}

          {/* Donor Found & Validation details */}
          {foundDonor && eligibility && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80">
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">2. Verify Donor Identity & Eligibility</h2>
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-2.5 text-sm">
                    <p className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400 font-medium">Full Name:</span>
                      <span className="font-bold text-slate-800">{foundDonor.name}</span>
                    </p>
                    <p className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400 font-medium">Donor ID:</span>
                      <span className="font-mono text-xs font-bold text-slate-800">{foundDonor.id}</span>
                    </p>
                    <p className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400 font-medium">Blood Group:</span>
                      <span className="font-extrabold text-slate-800 bg-red-50 text-red-700 px-1.5 rounded text-xs">{foundDonor.bloodGroup || "Not Set"}</span>
                    </p>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    <p className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400 font-medium">Age / Gender:</span>
                      <span className="font-semibold text-slate-800">{foundDonor.age || "N/A"} years • {foundDonor.gender || "N/A"}</span>
                    </p>
                    <p className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400 font-medium">Last Donation:</span>
                      <span className="font-semibold text-slate-800">{foundDonor.lastDonationDate || "Never Donated"}</span>
                    </p>
                    <p className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400 font-medium">Next Eligible Date:</span>
                      <span className="font-semibold text-slate-800">{eligibility.nextDate}</span>
                    </p>
                  </div>
                </div>

                {/* Eligibility status badge */}
                {eligibility.eligible ? (
                  <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-center gap-3">
                    <span className="w-8 h-8 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
                      ✓
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-teal-800">Donor Eligible to Donate</h4>
                      <p className="text-xs text-teal-600 mt-0.5">Physical health standards, last donation interval, and guidelines check out.</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
                    <span className="w-8 h-8 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                      ✕
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-rose-800">Donor Deferred / Not Eligible</h4>
                      <p className="text-xs text-rose-600 mt-0.5 font-medium">{eligibility.reason}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Record donation form */}
              {eligibility.eligible && (
                <form onSubmit={handleSubmit} className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 space-y-5">
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">3. Record Blood Donation Collection</h2>
                  
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Collection Type</label>
                      <select
                        value={collectionType}
                        onChange={(e) => setCollectionType(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl p-3 text-sm font-medium focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors"
                      >
                        <option value="Whole Blood">Whole Blood (Standard)</option>
                        <option value="Single Donor Platelets">Single Donor Platelets (Apheresis)</option>
                        <option value="Double Red Cells">Double Red Cells</option>
                        <option value="Plasma Collection">Plasma Collection</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Volume Collected (Units)</label>
                      <select
                        value={units}
                        onChange={(e) => setUnits(Number(e.target.value))}
                        className="w-full bg-white border border-slate-300 rounded-xl p-3 text-sm font-medium focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors"
                      >
                        <option value={1}>1 Unit (Standard 350ml-450ml)</option>
                        <option value={2}>2 Units</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Remarks / Notes</label>
                    <textarea
                      placeholder="Enter physical observations, blood bag batch, or comments (optional)"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-3 text-sm font-medium focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold py-3.5 px-6 rounded-xl shadow-lg hover:shadow-xl transition duration-200 text-sm flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Log Donation & Move to testing queue
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default function CheckinForm() {
  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <Suspense fallback={<div className="p-8 text-center text-sm font-semibold text-slate-500">Loading components...</div>}>
        <CheckinFormContent />
      </Suspense>
    </ProtectedRoute>
  );
}
