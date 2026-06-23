"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getSession,
  getUsers,
  getInventory,
  getDonations,
  getRequests,
  getAuditLogs,
  User,
  InventoryItem,
  DonationRecord,
  BloodRequest,
  AuditLog
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";
import Button from "@/components/ui/Button";

export default function AdminDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setCurrentUser(session.user);
    }
    loadData();
  }, []);

  const loadData = () => {
    setUsers(getUsers());
    setInventory(getInventory());
    setDonations(getDonations());
    setRequests(getRequests());
    setLogs(getAuditLogs());
    setLoading(false);
  };

  if (!currentUser) {
    return null; // ProtectedRoute will redirect
  }

  // Aggregate KPI Stats
  const totalDonors = users.filter(u => u.role === "donor").length;
  const totalCollectedUnits = donations
    .filter(d => d.status === "Completed" || d.status === "Processed")
    .reduce((sum, d) => sum + d.units, 0);
  const activeRequests = requests.filter(r => r.status === "Submitted" || r.status === "Under Review" || r.status === "Approved");
  const fulfilledRequestsCount = requests.filter(r => r.status === "Issued" || r.status === "Completed").length;

  // Inventory Summary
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

  // Alerts Count
  const emergencyRequestsCount = requests.filter(r => r.urgency === "Emergency" && (r.status === "Submitted" || r.status === "Under Review")).length;
  const failedTestsCount = donations.filter(d => d.status === "Rejected").length;

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="relative overflow-hidden min-h-screen bg-background text-foreground pb-16 transition-colors duration-200 py-10">
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Welcome Header Card */}
          <div className="bg-card border border-border-custom rounded-2xl p-6 sm:p-8 shadow-sm mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors duration-200">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center font-extrabold text-xl shrink-0">
                ⚙️
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">System Administration Overview</h1>
                <p className="text-sm text-muted-custom">
                  Logged in as <span className="font-semibold text-foreground">{currentUser.name || "Administrator"}</span> • System Control
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 w-full sm:w-auto">
              <Link href="/admin/users">
                <Button variant="secondary" size="sm">
                  Manage Users ({users.length})
                </Button>
              </Link>
              <Link href="/admin/config">
                <Button variant="secondary" size="sm">
                  Configure Rules
                </Button>
              </Link>
              <Link href="/admin/logs">
                <Button variant="ghost" size="sm" className="border border-border-custom bg-card hover:bg-surface-raised">
                  Audit Logs
                </Button>
              </Link>
            </div>
          </div>

          {/* Dashboard Grid */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
            
            {/* Global Alert Notification */}
            <div className="space-y-4 mb-8">
              {(criticalStockGroups.length > 0 || emergencyRequestsCount > 0) && (
                <div className="bg-rose-500/10 border-l-4 border-rose-600 p-4 rounded-r-xl shadow-sm flex items-start gap-3">
                  <span className="text-lg">🚨</span>
                  <div>
                    <h4 className="font-bold text-rose-600 dark:text-rose-450 text-sm">Critical System Shortages & Demands</h4>
                    <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                      Action required: {emergencyRequestsCount} Emergency requests pending approval. The following blood groups are critically low:{" "}
                      {criticalStockGroups.map(c => c.group).join(", ")}.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Global KPIs Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Registered Donors</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-foreground">{totalDonors}</h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Total donor database size</p>
                </div>
                <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl font-bold">👥</div>
              </div>

              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Units Collected</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-teal-500">{totalCollectedUnits} Units</h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Cleared donation history</p>
                </div>
                <div className="p-3 bg-teal-500/10 text-teal-500 rounded-2xl font-bold">🩸</div>
              </div>

              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Active Requisitions</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-foreground">{activeRequests.length}</h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Hospital orders pending fulfillment</p>
                </div>
                <div className="p-3 bg-background/80 text-muted-custom rounded-2xl font-bold">📋</div>
              </div>

              <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom flex items-center justify-between transition-colors duration-200">
                <div>
                  <span className="text-xs text-muted-custom font-bold uppercase tracking-wider">Fulfilled Requests</span>
                  <h3 className="text-2xl font-extrabold mt-1 text-teal-550">{fulfilledRequestsCount} Orders</h3>
                  <p className="text-[10px] text-muted-custom mt-0.5">Hospital orders issued successfully</p>
                </div>
                <div className="p-3 bg-teal-500/10 text-teal-500 rounded-2xl font-bold">✓</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left: Inventory Breakdown & Alerts */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Blood Stock Breakdown Card */}
                <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom transition-colors duration-200">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="font-bold text-foreground text-base">Blood Stock Reserves</h3>
                      <p className="text-xs text-muted-custom mt-0.5">Available stock across all components</p>
                    </div>
                    <span className="bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs px-2.5 py-1 rounded-full font-bold">
                      Safe Reserves
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(group => {
                      const count = groupInventory[group] || 0;
                      const isCritical = count < 5;
                      const isLow = count < 10;
                      return (
                        <div
                          key={group}
                          className={`p-4 rounded-xl border flex flex-col justify-between transition ${
                            count === 0 ? "bg-background border-border-custom/50 text-muted-custom" :
                            isCritical ? "bg-rose-500/10 border-rose-500/25 text-rose-505" :
                            isLow ? "bg-amber-500/10 border-amber-500/25 text-amber-500" :
                            "bg-teal-500/10 border-teal-500/25 text-teal-500"
                          }`}
                        >
                          <span className="font-black text-lg">{group}</span>
                          <div className="flex justify-between items-baseline mt-2">
                            <span className="text-xs text-muted-custom font-medium">Units</span>
                            <span className="text-xl font-extrabold">{count}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic Trends Section */}
                <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom transition-colors duration-200">
                  <h3 className="font-bold text-foreground text-base mb-6">Global Activity Trends</h3>
                  
                  <div className="grid md:grid-cols-2 gap-8">
                    
                    {/* Donations trend */}
                    <div>
                      <span className="text-xs text-muted-custom font-bold uppercase tracking-wider mb-3 block">Weekly Donation Intake</span>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-muted-custom mb-1">
                            <span>Pune Center</span>
                            <span>45 units (60%)</span>
                          </div>
                          <div className="w-full bg-background h-2.5 rounded-full overflow-hidden">
                            <div className="bg-red-650 h-full rounded-full" style={{ width: "60%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-muted-custom mb-1">
                            <span>Mumbai Center</span>
                            <span>23 units (30%)</span>
                          </div>
                          <div className="w-full bg-background h-2.5 rounded-full overflow-hidden">
                            <div className="bg-red-650 h-full rounded-full" style={{ width: "30%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-muted-custom mb-1">
                            <span>Nagpur Center</span>
                            <span>8 units (10%)</span>
                          </div>
                          <div className="w-full bg-background h-2.5 rounded-full overflow-hidden">
                            <div className="bg-red-655 h-full rounded-full" style={{ width: "10%" }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Requisition trend */}
                    <div>
                      <span className="text-xs text-muted-custom font-bold uppercase tracking-wider mb-3 block">Requisition urgencies</span>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-muted-custom mb-1">
                            <span>Normal priority</span>
                            <span>10 requests (25%)</span>
                          </div>
                          <div className="w-full bg-background h-2.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-650 h-full rounded-full" style={{ width: "25%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-muted-custom mb-1">
                            <span>Urgent requisitions</span>
                            <span>15 requests (45%)</span>
                          </div>
                          <div className="w-full bg-background h-2.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-655 h-full rounded-full" style={{ width: "45%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-muted-custom mb-1">
                            <span>Emergency demands</span>
                            <span>12 requests (30%)</span>
                          </div>
                          <div className="w-full bg-background h-2.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-660 h-full rounded-full" style={{ width: "30%" }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Right Column: Alerts Summary & Logs */}
              <div className="space-y-6">
                
                {/* Alert Center */}
                <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom transition-colors duration-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-muted-custom mb-4">Security & Safety Indicators</h3>
                  
                  <div className="space-y-3">
                    <div className="p-3.5 bg-background/40 rounded-xl border border-border-custom/60 flex items-center justify-between text-xs transition-colors duration-200">
                      <span className="text-muted-custom font-semibold">Failed TTI Screens:</span>
                      <span className="font-extrabold text-rose-600 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">{failedTestsCount} units</span>
                    </div>

                    <div className="p-3.5 bg-background/40 rounded-xl border border-border-custom/60 flex items-center justify-between text-xs transition-colors duration-200">
                      <span className="text-muted-custom font-semibold">Low Stock Warnings:</span>
                      <span className="font-extrabold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">{lowStockGroups.length} groups</span>
                    </div>

                    <div className="p-3.5 bg-background/40 rounded-xl border border-border-custom/60 flex items-center justify-between text-xs transition-colors duration-200">
                      <span className="text-muted-custom font-semibold">Active Emergency Reqs:</span>
                      <span className="font-extrabold text-rose-600 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 animate-pulse">{emergencyRequestsCount} pending</span>
                    </div>
                  </div>
                </div>

                {/* Recent Audit Feed */}
                <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom transition-colors duration-200">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-muted-custom">Recent Audit Feed</h3>
                    <Link href="/admin/logs" className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
                      View All &rarr;
                    </Link>
                  </div>
                  
                  <div className="space-y-4">
                    {logs.slice(0, 3).map(log => (
                      <div key={log.id} className="border-b border-border-custom/50 pb-3 last:border-0 last:pb-0 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-foreground truncate max-w-[120px]">{log.userEmail}</span>
                          <span className="text-[10px] text-muted-custom">{log.timestamp}</span>
                        </div>
                        <p className="text-muted-custom mt-0.5 leading-snug">{log.action}</p>
                        <span className="text-[10px] text-muted-custom font-semibold mt-1 block">Entity: {log.entity}</span>
                      </div>
                    ))}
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
