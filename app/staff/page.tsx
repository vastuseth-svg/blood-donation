"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getSession,
  getAppointments,
  getDonations,
  getInventory,
  getUsers,
  checkInDonor,
  User,
  Appointment,
  DonationRecord,
  InventoryItem
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";
import Button from "@/components/ui/Button";

export default function StaffDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Today's date in YYYY-MM-DD format (seeding date is 2026-06-23)
  const TODAY_STR = "2026-06-23";

  useEffect(() => {
    const session = getSession();
    if (session) {
      setCurrentUser(session.user);
    }
    loadData();
  }, []);

  const loadData = () => {
    setAppointments(getAppointments());
    setDonations(getDonations());
    setInventory(getInventory());
    setUsers(getUsers());
    setLoading(false);
  };

  const handleCheckIn = (appId: string) => {
    const res = checkInDonor(appId);
    if (res.success) {
      loadData();
    } else {
      alert(res.error || "Failed to check-in donor.");
    }
  };

  if (!currentUser) {
    return null; // ProtectedRoute will handle redirect
  }

  // Filter today's appointments
  const todaysAppointments = appointments.filter(app => app.date === TODAY_STR);
  
  // Pending lab tests (donations with status "Pending Test")
  const pendingTests = donations.filter(don => don.status === "Pending Test");

  // Sum of available units by group
  const groupInventory = inventory.reduce((acc, item) => {
    if (item.status === "Available") {
      acc[item.bloodGroup] = (acc[item.bloodGroup] || 0) + item.units;
    }
    return acc;
  }, {} as Record<string, number>);

  const lowStockGroups = Object.entries(groupInventory)
    .filter(([_, units]) => units < 10)
    .map(([group, units]) => ({ group, units }));

  const criticalStockGroups = Object.entries(groupInventory)
    .filter(([_, units]) => units < 5)
    .map(([group, units]) => ({ group, units }));

  const totalStockUnits = Object.values(groupInventory).reduce((a, b) => a + b, 0);

  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <div className="relative overflow-hidden min-h-screen bg-background text-foreground pb-16 transition-colors duration-200 py-10">
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Welcome Header Card */}
          <div className="bg-card border border-border-custom rounded-2xl p-6 sm:p-8 shadow-sm mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors duration-200">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center font-extrabold text-xl shrink-0">
                🔬
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">Technician Control Center</h1>
                <p className="text-sm text-muted-custom">
                  Logged in as <span className="font-semibold text-foreground">{currentUser.name || "Technician"}</span> • Location: {currentUser.city || "Nagpur"}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 w-full sm:w-auto">
              <Link href="/staff/checkin">
                <Button variant="secondary" size="sm" className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  Donor Check-in
                </Button>
              </Link>
              <Link href="/staff/tests">
                <Button variant="primary" size="sm" className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                  Lab Testing ({pendingTests.length})
                </Button>
              </Link>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="w-full">
            
            {/* Backlog / Warning Alerts */}
            <div className="space-y-4 mb-8">
              {pendingTests.length > 2 && (
                <div className="bg-amber-500/10 border-l-4 border-amber-500 p-4 rounded-r-xl shadow-sm flex items-start gap-3 animate-pulse transition-colors duration-200">
                  <svg className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h4 className="font-bold text-amber-600 dark:text-amber-400 text-sm">Testing Queue Backlog Alert</h4>
                    <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                      There are currently {pendingTests.length} donations awaiting TTI screening. Prompt processing is required to avoid component expiration.
                    </p>
                  </div>
                </div>
              )}

              {criticalStockGroups.length > 0 && (
                <div className="bg-rose-500/10 border-l-4 border-rose-500 p-4 rounded-r-xl shadow-sm flex items-start gap-3 transition-colors duration-200">
                  <svg className="w-5 h-5 text-rose-605 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h4 className="font-bold text-rose-650 dark:text-rose-400 text-sm">Critical Blood Stock Shortage</h4>
                    <p className="text-xs text-rose-700 dark:text-rose-350 mt-0.5">
                      The following groups are below safe reserves (&lt; 5 units):{" "}
                      {criticalStockGroups.map(g => (
                        <span key={g.group} className="font-extrabold mr-2 bg-rose-500/20 px-1.5 py-0.5 rounded text-rose-500">
                          {g.group} ({g.units} units)
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Today's Appointments</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-foreground">{todaysAppointments.length}</h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Date: {TODAY_STR}</p>
                </div>
                <div className="p-3 bg-red-500/10 text-red-655 rounded-2xl">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>

              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Pending TTI Tests</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-amber-600">{pendingTests.length}</h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Units in lab quarantine</p>
                </div>
                <div className="p-3 bg-amber-500/10 text-amber-600 rounded-2xl">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
              </div>

              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Total Active Stock</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-teal-600">{totalStockUnits} <span className="text-xs font-normal text-muted-custom">units</span></h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Available across all centers</p>
                </div>
                <div className="p-3 bg-teal-500/10 text-teal-650 rounded-2xl">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                </div>
              </div>

              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Low Stock Warning</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-rose-600">{lowStockGroups.length} <span className="text-xs font-normal text-muted-custom">groups</span></h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Below optimal stock level</p>
                </div>
                <div className="p-3 bg-rose-500/10 text-rose-650 rounded-2xl">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Today's Donor List - 2 Cols */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-card rounded-2xl border border-border-custom shadow-sm overflow-hidden transition-colors duration-200">
                  <div className="p-6 border-b border-border-custom/50 flex justify-between items-center bg-background/50">
                    <div>
                      <h2 className="text-lg font-bold text-foreground">Today's Appointment Queue</h2>
                      <p className="text-xs text-muted-custom mt-0.5">Donors scheduled to visit today</p>
                    </div>
                    <span className="bg-red-500/10 text-red-500 text-xs px-2.5 py-1 rounded-full font-bold">
                      {todaysAppointments.length} Booked
                    </span>
                  </div>
                  
                  {todaysAppointments.length === 0 ? (
                    <div className="p-12 text-center text-muted-custom">
                      <svg className="w-12 h-12 mx-auto text-muted-custom mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="font-semibold">No appointments scheduled for today.</p>
                      <Link href="/staff/checkin" className="text-red-600 hover:text-red-700 font-bold text-xs mt-2 inline-block">
                        Perform Direct Walk-in Check-in &rarr;
                      </Link>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-foreground">
                        <thead className="bg-background text-[10px] uppercase font-bold text-muted-custom border-b border-border-custom/50">
                          <tr>
                            <th className="px-6 py-3">Donor Name / Details</th>
                            <th className="px-6 py-3">Time Slot</th>
                            <th className="px-6 py-3">Type / Target</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-custom/50">
                          {todaysAppointments.map(app => {
                            const donor = users.find(u => u.id === app.donorId);
                            return (
                              <tr key={app.id} className="hover:bg-background/50 transition">
                                <td className="px-6 py-4">
                                  <div className="font-bold text-foreground">{donor?.name || "Unknown Donor"}</div>
                                  <div className="text-xs text-muted-custom mt-0.5">{donor?.phone} • {donor?.bloodGroup || "Pending"}</div>
                                </td>
                                <td className="px-6 py-4 font-medium text-muted-custom">
                                  {app.time}
                                </td>
                                <td className="px-6 py-4 text-xs text-muted-custom">
                                  <span className={`capitalize inline-block px-2 py-0.5 rounded-md font-semibold ${app.type === "camp" ? "bg-purple-500/10 text-purple-500 border border-purple-500/20" : "bg-blue-500/10 text-blue-500 border border-blue-500/20"}`}>
                                    {app.type}
                                  </span>
                                  <div className="mt-0.5 font-medium">{app.location}</div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                    app.status === "Scheduled" ? "bg-amber-500/15 text-amber-600" :
                                    app.status === "Completed" ? "bg-green-500/15 text-green-600" :
                                    "bg-background text-muted-custom"
                                  }`}>
                                    {app.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  {app.status === "Scheduled" ? (
                                    <button
                                      onClick={() => handleCheckIn(app.id)}
                                      className="bg-red-650 hover:bg-red-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm transition"
                                    >
                                      Check In
                                    </button>
                                  ) : (
                                    <Link
                                      href={`/staff/checkin?phone=${donor?.phone || ""}`}
                                      className="text-muted-custom hover:text-red-655 text-xs font-bold transition inline-block"
                                    >
                                      Record Blood &rarr;
                                    </Link>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Pending Lab Test Queue */}
                <div className="bg-card rounded-2xl border border-border-custom shadow-sm overflow-hidden transition-colors duration-200">
                  <div className="p-6 border-b border-border-custom/50 flex justify-between items-center bg-background/50">
                    <div>
                      <h2 className="text-lg font-bold text-foreground">Pending Lab Tests (TTI Screening)</h2>
                      <p className="text-xs text-muted-custom mt-0.5">Donations awaiting infectious disease testing before component separation / issue</p>
                    </div>
                    <span className="bg-amber-500/10 text-amber-655 text-xs px-2.5 py-1 rounded-full font-bold">
                      {pendingTests.length} Pending
                    </span>
                  </div>
                  
                  {pendingTests.length === 0 ? (
                    <div className="p-12 text-center text-muted-custom">
                      <svg className="w-12 h-12 mx-auto text-muted-custom mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="font-semibold text-muted-custom">All tests are up to date. Excellent work!</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-foreground">
                        <thead className="bg-background text-[10px] uppercase font-bold text-muted-custom border-b border-border-custom/50">
                          <tr>
                            <th className="px-6 py-3">Donation ID</th>
                            <th className="px-6 py-3">Donor / Blood Group</th>
                            <th className="px-6 py-3">Collected Date</th>
                            <th className="px-6 py-3">Volume (Units)</th>
                            <th className="px-6 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-custom/50">
                          {pendingTests.map(don => {
                            const donor = users.find(u => u.id === don.donorId);
                            return (
                              <tr key={don.id} className="hover:bg-background/50 transition">
                                <td className="px-6 py-4 font-mono text-xs text-muted-custom font-semibold">
                                  {don.id}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="font-bold text-foreground">{donor?.name || "Unknown"}</div>
                                  <div className="text-xs text-muted-custom mt-0.5">{donor?.bloodGroup || "Pending"}</div>
                                </td>
                                <td className="px-6 py-4 text-xs text-muted-custom">
                                  {don.date}
                                </td>
                                <td className="px-6 py-4 font-medium text-foreground">
                                  {don.units} Unit(s)
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <Link
                                    href={`/staff/tests?donationId=${don.id}`}
                                    className="inline-block bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm transition"
                                  >
                                    Enter Results
                                  </Link>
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

              {/* Right Panel - Inventory Stats and Quick Actions */}
              <div className="space-y-6">
                
                {/* Quick Actions Panel */}
                <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom transition-colors duration-200">
                  <h3 className="font-bold text-foreground mb-4 text-sm uppercase tracking-wider">Quick Actions</h3>
                  <div className="space-y-3">
                    <Link
                      href="/staff/checkin"
                      className="w-full flex items-center justify-between p-3.5 bg-background hover:bg-background/80 rounded-xl border border-border-custom/60 font-bold text-foreground text-sm transition group"
                    >
                      <span>Check-in & Record Blood</span>
                      <span className="text-muted-custom group-hover:text-foreground transition">&rarr;</span>
                    </Link>

                    <Link
                      href="/staff/tests"
                      className="w-full flex items-center justify-between p-3.5 bg-background hover:bg-background/80 rounded-xl border border-border-custom/60 font-bold text-foreground text-sm transition group"
                    >
                      <span>Record TTI Test Results</span>
                      <span className="text-muted-custom group-hover:text-foreground transition">&rarr;</span>
                    </Link>

                    <Link
                      href="/staff/components"
                      className="w-full flex items-center justify-between p-3.5 bg-background hover:bg-background/80 rounded-xl border border-border-custom/60 font-bold text-foreground text-sm transition group"
                    >
                      <span>Component Separation</span>
                      <span className="text-muted-custom group-hover:text-foreground transition">&rarr;</span>
                    </Link>

                    <Link
                      href="/staff/inventory"
                      className="w-full flex items-center justify-between p-3.5 bg-background hover:bg-background/80 rounded-xl border border-border-custom/60 font-bold text-foreground text-sm transition group"
                    >
                      <span>Manage Active Inventory</span>
                      <span className="text-muted-custom group-hover:text-foreground transition">&rarr;</span>
                    </Link>
                  </div>
                </div>

                {/* Blood Stock Breakdown Card */}
                <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom transition-colors duration-200">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-foreground text-sm uppercase tracking-wider">Stock by Group</h3>
                    <span className="text-xs text-muted-custom font-medium">Available Only</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(group => {
                      const count = groupInventory[group] || 0;
                      const isCritical = count < 5;
                      const isLow = count < 10;
                      return (
                        <div
                          key={group}
                          className={`p-3 rounded-xl border flex flex-col justify-between transition ${
                            count === 0 ? "bg-background border-border-custom/50 text-muted-custom" :
                            isCritical ? "bg-rose-500/10 border-rose-500/25 text-rose-505" :
                            isLow ? "bg-amber-500/10 border-amber-500/25 text-amber-500" :
                            "bg-teal-500/10 border-teal-500/25 text-teal-500"
                          }`}
                        >
                          <span className="font-black text-lg">{group}</span>
                          <div className="flex justify-between items-baseline mt-1">
                            <span className="text-xs text-muted-custom font-medium">Units</span>
                            <span className="text-xl font-extrabold">{count}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 pt-4 border-t border-border-custom/50 flex items-center justify-between text-xs text-muted-custom font-medium">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-rose-500 rounded-full"></span> Critical (&lt;5)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-amber-500 rounded-full"></span> Low (&lt;10)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-teal-500 rounded-full"></span> Safe
                    </span>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
