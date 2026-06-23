"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getSession,
  getDeferrals,
  getAdverseEvents,
  getRequests,
  User,
  DonorDeferral,
  AdverseEvent,
  BloodRequest
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";
import Button from "@/components/ui/Button";

export default function MedicalDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [deferrals, setDeferrals] = useState<DonorDeferral[]>([]);
  const [adverseEvents, setAdverseEvents] = useState<AdverseEvent[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setCurrentUser(session.user);
    }
    loadData();
  }, []);

  const loadData = () => {
    setDeferrals(getDeferrals());
    setAdverseEvents(getAdverseEvents());
    setRequests(getRequests());
    setLoading(false);
  };

  if (!currentUser) {
    return null; // ProtectedRoute handles redirect
  }

  // Pending reviews: Deferrals with status "Pending"
  const pendingDeferrals = deferrals.filter(d => d.status === "Pending");

  // Emergency requests: Requests with status "Submitted" or "Under Review" and urgency "Emergency"
  const emergencyRequests = requests.filter(
    r => r.urgency === "Emergency" && (r.status === "Submitted" || r.status === "Under Review")
  );

  // Severe adverse events (high alerts)
  const severeEvents = adverseEvents.filter(ev => ev.severity === "Severe");

  // Stats calculation
  const totalApprovalsToday = deferrals.filter(d => d.status === "Approved").length + 
                             requests.filter(r => r.status === "Approved" || r.status === "Completed").length;
  const totalRejections = deferrals.filter(d => d.status === "Permanent Deferral").length;
  const alertsCount = adverseEvents.length;

  const hasHighAlerts = severeEvents.length > 0 || emergencyRequests.length > 0;

  return (
    <ProtectedRoute allowedRoles={["medical"]}>
      <div className="relative overflow-hidden min-h-screen bg-background text-foreground pb-16 transition-colors duration-200 py-10">
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Welcome Header Card */}
          <div className="bg-card border border-border-custom rounded-2xl p-6 sm:p-8 shadow-sm mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors duration-200">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center font-extrabold text-xl shrink-0">
                🩺
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">Medical Director Console</h1>
                <p className="text-sm text-muted-custom">
                  Logged in as <span className="font-semibold text-foreground">{currentUser.name || "Dr. Ananya Ray"}</span> • Medical Director
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 w-full sm:w-auto">
              <Link href="/medical/deferrals">
                <Button variant="secondary" size="sm">
                  Donor Deferrals ({pendingDeferrals.length})
                </Button>
              </Link>
              <Link href="/medical/emergency">
                <Button variant="primary" size="sm">
                  Emergency Approvals ({emergencyRequests.length})
                </Button>
              </Link>
              <Link href="/medical/events">
                <Button variant="ghost" size="sm" className="border border-border-custom bg-card hover:bg-surface-raised">
                  Adverse Events
                </Button>
              </Link>
            </div>
          </div>

          {/* Dashboard Content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
            
            {/* Critical Warnings */}
            <div className="space-y-4 mb-8">
              {hasHighAlerts && (
                <div className="bg-rose-500/10 border-l-4 border-rose-600 p-4 rounded-r-xl shadow-sm flex items-start gap-3 animate-pulse transition-colors duration-200">
                  <span className="text-xl">🚨</span>
                  <div>
                    <h4 className="font-bold text-rose-600 dark:text-rose-450 text-sm">Critical Clinical Safety Alerts</h4>
                    <p className="text-xs text-rose-500 dark:text-rose-400 mt-0.5">
                      Action Required: There are {emergencyRequests.length} emergency transfusion approvals pending and {severeEvents.length} severe adverse events reported.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Pending Deferral Reviews</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-foreground">{pendingDeferrals.length}</h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Donors awaiting clearance</p>
                </div>
                <div className="p-3 bg-amber-500/10 text-amber-500 rounded-2xl">
                  👤
                </div>
              </div>

              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Emergency Approvals Awaiting</span>
                  <h3 className={`text-2xl font-extrabold mt-1 ${emergencyRequests.length > 0 ? "text-rose-600 animate-pulse" : "text-foreground"}`}>
                    {emergencyRequests.length}
                  </h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Critical hospital requests</p>
                </div>
                <div className="p-3 bg-rose-500/10 text-rose-500 rounded-2xl">
                  🏥
                </div>
              </div>

              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Total Approvals Today</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-teal-600">{totalApprovalsToday}</h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Clinical releases & clearances</p>
                </div>
                <div className="p-3 bg-teal-500/10 text-teal-500 rounded-2xl">
                  ✓
                </div>
              </div>

              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Hemovigilance Events Logged</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-foreground">{alertsCount}</h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Donor/Transfusion reactions</p>
                </div>
                <div className="p-3 bg-background text-muted-custom rounded-2xl">
                  🩺
                </div>
              </div>
            </div>

            {/* Central Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left: Pending Deferrals Queue */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Deferrals review card */}
                <div className="bg-card rounded-2xl border border-border-custom shadow-sm overflow-hidden transition-colors duration-200">
                  <div className="p-6 border-b border-border-custom/50 flex justify-between items-center bg-background/50">
                    <div>
                      <h2 className="text-lg font-bold text-foreground">Donor Deferral Queue</h2>
                      <p className="text-xs text-muted-custom mt-0.5">Review clinical conditions and decide donor eligibility</p>
                    </div>
                    <span className="bg-amber-500/10 text-amber-550 text-xs px-2.5 py-1 rounded-full font-bold">
                      {pendingDeferrals.length} Cases
                    </span>
                  </div>
                  
                  {pendingDeferrals.length === 0 ? (
                    <div className="p-12 text-center text-muted-custom">
                      <p className="font-semibold text-sm">No donor deferrals currently pending review.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-foreground">
                        <thead className="bg-background text-[10px] uppercase font-bold text-muted-custom border-b border-border-custom/50">
                          <tr>
                            <th className="px-6 py-3.5">Donor Name</th>
                            <th className="px-6 py-3.5">Reason for flag</th>
                            <th className="px-6 py-3.5">Flagged Date</th>
                            <th className="px-6 py-3.5 text-right">Review</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-custom/50">
                          {pendingDeferrals.map(def => (
                            <tr key={def.id} className="hover:bg-background/50 transition">
                              <td className="px-6 py-4">
                                <span className="font-bold text-foreground text-sm">{def.name}</span>
                                <div className="text-[10px] text-muted-custom">ID: {def.donorId}</div>
                              </td>
                              <td className="px-6 py-4 text-xs font-medium text-muted-custom max-w-xs truncate">
                                {def.reason}
                              </td>
                              <td className="px-6 py-4 text-xs text-muted-custom">
                                {def.date}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <Link
                                  href={`/medical/deferrals?id=${def.id}`}
                                  className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm transition"
                                >
                                  Review Case
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Emergency Requisition Oversight */}
                <div className="bg-card rounded-2xl border border-border-custom shadow-sm overflow-hidden transition-colors duration-200">
                  <div className="p-6 border-b border-border-custom/50 flex justify-between items-center bg-background/50">
                    <div>
                      <h2 className="text-lg font-bold text-foreground">Pending Emergency Approvals</h2>
                      <p className="text-xs text-muted-custom mt-0.5">Critical orders demanding clinical clearance and stock allocation</p>
                    </div>
                    <span className="bg-rose-500/10 text-rose-550 text-xs px-2.5 py-1 rounded-full font-bold animate-pulse">
                      {emergencyRequests.length} High Urgency
                    </span>
                  </div>
                  
                  {emergencyRequests.length === 0 ? (
                    <div className="p-12 text-center text-muted-custom">
                      <p className="font-semibold text-sm text-muted-custom">No emergency requests pending approval.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-foreground">
                        <thead className="bg-background text-[10px] uppercase font-bold text-muted-custom border-b border-border-custom/50">
                          <tr>
                            <th className="px-6 py-3.5">Hospital</th>
                            <th className="px-6 py-3.5">Patient Details</th>
                            <th className="px-6 py-3.5">Requirements</th>
                            <th className="px-6 py-3.5 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-custom/50">
                          {emergencyRequests.map(req => (
                            <tr key={req.id} className="hover:bg-background/50 transition">
                              <td className="px-6 py-4 font-bold text-foreground">
                                Ruby Hall Clinic
                                <div className="text-[10px] text-muted-custom font-medium">Req ID: {req.id}</div>
                              </td>
                              <td className="px-6 py-4 text-xs">
                                <span className="font-bold text-foreground">{req.patientName}</span>
                                <div className="text-[10px] text-muted-custom mt-0.5">Needed By: {req.requiredBy}</div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-extrabold text-red-605 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded text-xs">
                                    {req.bloodGroup}
                                  </span>
                                  <span className="font-bold text-foreground text-xs">{req.component}</span>
                                </div>
                                <div className="text-[10px] text-muted-custom font-semibold mt-0.5">{req.units} Unit(s) requested</div>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <Link
                                  href={`/medical/emergency?requestId=${req.id}`}
                                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm transition inline-block"
                                >
                                  Clear Order
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Quick actions & Hemovigilance Feed */}
              <div className="space-y-6">
                
                {/* Clinical Quick Links */}
                <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom transition-colors duration-200">
                  <h3 className="font-bold text-foreground text-xs uppercase tracking-wider mb-4">Quick Links</h3>
                  <div className="space-y-3">
                    <Link
                      href="/medical/deferrals"
                      className="w-full flex items-center justify-between p-3.5 bg-background hover:bg-background/80 rounded-xl border border-border-custom/60 font-bold text-foreground text-sm transition group"
                    >
                      <span>Manage Deferrals</span>
                      <span className="text-muted-custom group-hover:text-foreground transition">&rarr;</span>
                    </Link>

                    <Link
                      href="/medical/emergency"
                      className="w-full flex items-center justify-between p-3.5 bg-background hover:bg-background/80 rounded-xl border border-border-custom/60 font-bold text-foreground text-sm transition group"
                    >
                      <span>Emergency Approvals</span>
                      <span className="text-muted-custom group-hover:text-foreground transition">&rarr;</span>
                    </Link>

                    <Link
                      href="/medical/events"
                      className="w-full flex items-center justify-between p-3.5 bg-background hover:bg-background/80 rounded-xl border border-border-custom/60 font-bold text-foreground text-sm transition group"
                    >
                      <span>Hemovigilance Log</span>
                      <span className="text-muted-custom group-hover:text-foreground transition">&rarr;</span>
                    </Link>
                  </div>
                </div>

                {/* Recent Adverse Events feed */}
                <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom transition-colors duration-200">
                  <h3 className="font-bold text-foreground text-xs uppercase tracking-wider mb-4">Recent Safety Feed</h3>
                  
                  {adverseEvents.length === 0 ? (
                    <p className="text-muted-custom text-xs">No adverse reaction reports logged.</p>
                  ) : (
                    <div className="space-y-4">
                      {adverseEvents.slice(0, 3).map(ev => (
                        <div key={ev.id} className="border-b border-border-custom/50 pb-3 last:border-0 last:pb-0">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-foreground text-xs">{ev.type}</span>
                            <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                              ev.severity === "Severe" ? "bg-rose-500/10 text-rose-500 border border-rose-500/20" :
                              ev.severity === "Moderate" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                              "bg-background text-muted-custom border border-border-custom"
                            }`}>
                              {ev.severity}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-custom mt-1 line-clamp-2">{ev.description}</p>
                          <div className="text-[9px] text-muted-custom mt-1 font-medium">Logged on: {ev.createdAt}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
