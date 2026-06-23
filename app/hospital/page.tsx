"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSession, User, getRequests, getInventory, BloodRequest } from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function HospitalDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [criticalAlert, setCriticalAlert] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session.user);
      
      // Load requests for this hospital
      const allReqs = getRequests().filter(r => r.hospitalId === session.user.id);
      setRequests(allReqs);

      // Check for inventory shortages (O- units < 5)
      const inventory = getInventory();
      const oNegStock = inventory
        .filter(item => item.bloodGroup === "O-" && item.status === "Available")
        .reduce((sum, item) => sum + item.units, 0);

      if (oNegStock <= 5) {
        setCriticalAlert(`Critical Shortage Alert: O- Blood Group units in local storage are critically low (${oNegStock} units remaining). Please prioritize voluntary O- donor drives.`);
      }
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

  // Compute Stats
  const totalRequests = requests.length;
  const fulfilledRequests = requests.filter(r => r.status === "Completed").length;
  const pendingRequests = totalRequests - fulfilledRequests;

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-500/10 text-green-500";
      case "Issued":
        return "bg-blue-500/10 text-blue-500";
      case "Approved":
        return "bg-indigo-500/10 text-indigo-500";
      case "Under Review":
        return "bg-yellow-500/15 text-yellow-600";
      default:
        return "bg-background text-muted-custom border border-border-custom/50";
    }
  };

  const getUrgencyBadgeClass = (urgency: string) => {
    switch (urgency) {
      case "Emergency":
        return "bg-red-500/10 text-red-500 font-bold border border-red-500/20 animate-pulse";
      case "Urgent":
        return "bg-orange-500/10 text-orange-500 font-semibold";
      default:
        return "bg-background text-muted-custom border border-border-custom/50";
    }
  };

  return (
    <ProtectedRoute allowedRoles={["hospital"]}>
      <div className="relative overflow-hidden w-full flex-grow text-foreground transition-colors duration-200 py-10">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Shortage Warning Banner */}
          {criticalAlert && (
            <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl flex items-start gap-3 transition-colors duration-200">
              <svg className="w-5 h-5 mt-0.5 text-red-650 flex-shrink-0 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <h4 className="font-extrabold text-red-500 dark:text-red-400">Critical Blood Shortage Notice</h4>
                <p className="text-xs mt-1 leading-normal text-red-400 dark:text-red-300">{criticalAlert}</p>
              </div>
            </div>
          )}

          {/* Welcome Header */}
          <div className="bg-card border border-border-custom rounded-2xl p-6 sm:p-8 shadow-sm mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors duration-200">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center font-extrabold text-xl">
                🏥
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">{user.name || "Hospital Facility"}</h1>
                <p className="text-sm text-muted-custom">Registered City: {user.city || "Pune"} | B2B Clinical Requester</p>
              </div>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <Link
                href="/hospital/request"
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-sm transition-colors text-center cursor-pointer"
              >
                Create Blood Request
              </Link>
              <Link
                href="/hospital/compatibility"
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-sm font-bold text-foreground bg-background hover:bg-background/80 transition-colors text-center border border-border-custom cursor-pointer"
              >
                Compatibility Check
              </Link>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
            <div className="bg-card border border-border-custom p-6 rounded-2xl shadow-sm text-center transition-colors duration-200">
              <span className="block text-sm font-bold uppercase tracking-wider text-muted-custom">Total Submissions</span>
              <span className="block text-4xl font-extrabold text-foreground mt-2">{totalRequests}</span>
            </div>
            <div className="bg-card border border-border-custom p-6 rounded-2xl shadow-sm text-center transition-colors duration-200">
              <span className="block text-sm font-bold uppercase tracking-wider text-muted-custom">Fulfilled Requests</span>
              <span className="block text-4xl font-extrabold text-green-600 mt-2">{fulfilledRequests}</span>
            </div>
            <div className="bg-card border border-border-custom p-6 rounded-2xl shadow-sm text-center transition-colors duration-200">
              <span className="block text-sm font-bold uppercase tracking-wider text-muted-custom">Pending Actions</span>
              <span className="block text-4xl font-extrabold text-red-600 mt-2">{pendingRequests}</span>
            </div>
          </div>

          {/* Active Requests List */}
          <div className="bg-card border border-border-custom rounded-2xl overflow-hidden shadow-sm transition-colors duration-200">
            <div className="p-5 border-b border-border-custom/50 flex justify-between items-center bg-background/50">
              <h3 className="font-bold text-foreground">Hospital Blood Requisition Orders</h3>
              <span className="text-xs font-semibold text-muted-custom">
                {requests.length} order{requests.length === 1 ? "" : "s"} logged
              </span>
            </div>
            
            {requests.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-12 h-12 text-muted-custom mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="text-lg font-semibold text-foreground">No Requisition Logs Found</h3>
                <p className="text-sm text-muted-custom mt-1 max-w-sm mx-auto">
                  Your facility has not submitted any blood supply requests yet. Click create request to begin.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border-custom/50">
                  <thead className="bg-background">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Patient Name</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Blood Group</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Component</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Units Required</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Urgency</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-bold text-muted-custom uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-card divide-y divide-border-custom/50">
                    {requests.map((req) => (
                      <tr key={req.id} className="hover:bg-background/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-foreground">{req.patientName}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-red-600">{req.bloodGroup}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-custom">{req.component}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-foreground">{req.units} Unit{req.units > 1 ? "s" : ""}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium ${getUrgencyBadgeClass(req.urgency)}`}>
                            {req.urgency}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(req.status)}`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <Link
                            href={`/hospital/track?id=${req.id}`}
                            className="inline-flex px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 rounded font-semibold transition-colors cursor-pointer"
                          >
                            Track Progress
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
      </div>
    </ProtectedRoute>
  );
}
