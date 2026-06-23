"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSession, User, getAppointments, getDonations, checkEligibility, DonationRecord, Appointment } from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function DonorDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [eligibility, setEligibility] = useState({ eligible: true, daysLeft: 0, nextDate: "", reason: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session.user);
      
      // Load donor specific data
      const donorId = session.user.id;
      const allDons = getDonations().filter(d => d.donorId === donorId);
      const allApps = getAppointments().filter(a => a.donorId === donorId && a.status === "Scheduled");
      
      setDonations(allDons);
      setAppointments(allApps);
      
      // Calculate eligibility based on user's last donation date
      const el = checkEligibility(session.user.lastDonationDate);
      setEligibility({
        eligible: el.eligible,
        daysLeft: el.daysLeft,
        nextDate: el.nextDate,
        reason: el.reason || ""
      });
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-12 bg-background min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-border-custom border-t-red-600 rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-muted-custom animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <ProtectedRoute allowedRoles={["donor"]}>
      <div className="relative overflow-hidden w-full flex-grow text-foreground transition-colors duration-200 py-10">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Welcome Banner */}
          <div className="bg-card border border-border-custom rounded-2xl p-6 sm:p-8 shadow-sm mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors duration-200">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-red-500/10 text-red-650 rounded-full flex items-center justify-center font-extrabold text-xl">
                {user.name ? user.name[0] : "D"}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">Welcome, {user.name || "Donor"}</h1>
                <p className="text-sm text-muted-custom">Blood Group: <span className="font-bold text-red-600">{user.bloodGroup || "O+"}</span> | City: {user.city || "Pune"}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link
                href="/donor/book"
                className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-sm transition-colors text-center ${
                  eligibility.eligible
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-slate-400 cursor-not-allowed"
                }`}
                onClick={(e) => !eligibility.eligible && e.preventDefault()}
              >
                Book Donation
              </Link>
              <Link
                href="/donor/profile"
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-foreground bg-background hover:bg-background/80 transition-colors text-center border border-border-custom"
              >
                Edit Profile
              </Link>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Dashboard Left Cards */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Stats Cards Section */}
              <div className="grid sm:grid-cols-3 gap-6">
                <div className="bg-card border border-border-custom p-6 rounded-2xl shadow-sm text-center transition-colors duration-200">
                  <span className="block text-sm font-bold uppercase tracking-wider text-muted-custom">Total Donations</span>
                  <span className="block text-4xl font-extrabold text-red-600 mt-2">{donations.length}</span>
                  <span className="block text-xs text-muted-custom mt-2">Times Donated</span>
                </div>
                <div className="bg-card border border-border-custom p-6 rounded-2xl shadow-sm text-center transition-colors duration-200">
                  <span className="block text-sm font-bold uppercase tracking-wider text-muted-custom">Lives Impacted</span>
                  <span className="block text-4xl font-extrabold text-foreground mt-2">{donations.length * 3}</span>
                  <span className="block text-xs text-muted-custom mt-2">At 3 lives saved per unit</span>
                </div>
                <div className="bg-card border border-border-custom p-6 rounded-2xl shadow-sm text-center transition-colors duration-200">
                  <span className="block text-sm font-bold uppercase tracking-wider text-muted-custom">Last Donated</span>
                  <span className="block text-lg font-bold text-foreground mt-4">
                    {user.lastDonationDate ? user.lastDonationDate : "Never"}
                  </span>
                  <span className="block text-xs text-muted-custom mt-3">NBTC tracking logs</span>
                </div>
              </div>

              {/* Upcoming Appointment Section */}
              <div className="bg-card border border-border-custom rounded-2xl p-6 shadow-sm transition-colors duration-200">
                <h2 className="text-lg font-bold text-foreground border-b border-border-custom/50 pb-3 mb-4">Upcoming Schedule</h2>
                {appointments.length === 0 ? (
                  <div className="text-center py-8">
                    <svg className="w-10 h-10 text-muted-custom mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm text-muted-custom font-medium">No donation slots currently scheduled.</p>
                    {eligibility.eligible ? (
                      <Link
                        href="/donor/book"
                        className="inline-flex mt-4 text-xs font-bold text-red-600 hover:text-red-700"
                      >
                        Schedule your slot now &rarr;
                      </Link>
                    ) : (
                      <p className="text-xs text-red-500 mt-2 font-semibold">You will become eligible to schedule after your deferral ends.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {appointments.map(app => (
                      <div key={app.id} className="p-5 rounded-xl border border-border-custom bg-background flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 mb-2">
                            {app.type === "camp" ? "Camp Drive" : "Hospital Centre"}
                          </span>
                          <h4 className="font-bold text-foreground text-base">{app.location}</h4>
                          <p className="text-xs text-muted-custom mt-1">Date: <span className="font-semibold text-foreground">{app.date}</span> | Time: <span className="font-semibold text-foreground">{app.time}</span></p>
                        </div>
                        <div className="flex sm:flex-col gap-2 items-start sm:items-end text-xs">
                          <span className="px-2.5 py-1 rounded bg-green-500/10 text-green-500 font-bold uppercase tracking-wide">
                            {app.status}
                          </span>
                          <span className="text-[10px] text-muted-custom">Appointment ID: {app.id}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Eligibility & Quick Actions */}
            <div className="space-y-8">
              
              {/* Eligibility Card */}
              <div className="bg-card border border-border-custom rounded-2xl p-6 shadow-sm transition-colors duration-200">
                <h2 className="text-lg font-bold text-foreground border-b border-border-custom/50 pb-3 mb-4">Medical Eligibility</h2>
                
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-3 h-3 rounded-full ${eligibility.eligible ? "bg-green-500 animate-pulse" : "bg-red-500"}`}></div>
                  <span className={`text-base font-bold ${eligibility.eligible ? "text-green-600 dark:text-green-400" : "text-red-650 dark:text-red-400"}`}>
                    {eligibility.eligible ? "Eligible to Donate" : "Temporarily Deferred"}
                  </span>
                </div>

                {eligibility.eligible ? (
                  <div className="p-4 bg-green-500/10 rounded-xl border border-green-500/20 text-xs text-green-600 dark:text-green-400 leading-relaxed mb-4">
                    You satisfy the 90-day whole blood interval criteria. Your donation can save lives today.
                  </div>
                ) : (
                  <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/20 text-xs text-red-500 dark:text-red-400 leading-relaxed mb-4">
                    <strong>Status Warning:</strong> {eligibility.reason}
                  </div>
                )}

                <div className="text-xs text-muted-custom space-y-1.5 border-t border-border-custom/50 pt-4">
                  <div className="flex justify-between">
                    <span>Last Donation:</span>
                    <span className="font-bold text-foreground">{user.lastDonationDate || "Never"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next Possible Date:</span>
                    <span className="font-bold text-foreground">{eligibility.nextDate || "Immediately"}</span>
                  </div>
                  {!eligibility.eligible && (
                    <div className="flex justify-between border-t border-dashed border-border-custom/50 pt-2 mt-2 text-red-605 font-bold">
                      <span>Days Remaining:</span>
                      <span>{eligibility.daysLeft} days</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions Grid */}
              <div className="bg-card border border-border-custom rounded-2xl p-6 shadow-sm transition-colors duration-200">
                <h2 className="text-lg font-bold text-foreground border-b border-border-custom/50 pb-3 mb-4">Quick Navigation</h2>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/donor/book"
                    className={`p-3 rounded-xl border border-border-custom text-center flex flex-col items-center gap-2 hover:bg-background/80 transition-colors ${
                      !eligibility.eligible ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                    onClick={(e) => !eligibility.eligible && e.preventDefault()}
                  >
                    <span className="text-xl">📅</span>
                    <span className="text-xs font-bold text-foreground">Book Slot</span>
                  </Link>
                  <Link
                    href="/donor/history"
                    className="p-3 rounded-xl border border-border-custom text-center flex flex-col items-center gap-2 hover:bg-background/80 transition-colors"
                  >
                    <span className="text-xl">📜</span>
                    <span className="text-xs font-bold text-foreground">Donations</span>
                  </Link>
                  <Link
                    href="/camps"
                    className="p-3 rounded-xl border border-border-custom text-center flex flex-col items-center gap-2 hover:bg-background/80 transition-colors"
                  >
                    <span className="text-xl">🎪</span>
                    <span className="text-xs font-bold text-foreground">Find Camps</span>
                  </Link>
                  <Link
                    href="/donor/profile"
                    className="p-3 rounded-xl border border-border-custom text-center flex flex-col items-center gap-2 hover:bg-background/80 transition-colors"
                  >
                    <span className="text-xl">👤</span>
                    <span className="text-xs font-bold text-foreground">My Profile</span>
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
