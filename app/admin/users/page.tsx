"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getSession,
  getUsers,
  updateUserRoleAndStatus,
  User
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function UserManagementPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setCurrentUser(session.user);
    }
    loadData();
  }, []);

  const loadData = () => {
    setUsers(getUsers());
  };

  const handleUpdateUser = (userId: string, role: User["role"], status: "Active" | "Suspended") => {
    if (currentUser && currentUser.id === userId) {
      alert("Safety Block: You cannot change your own administrator role or status.");
      return;
    }

    const res = updateUserRoleAndStatus(userId, role, status);
    if (res.success) {
      setSuccessMsg(`User settings updated successfully.`);
      loadData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } else {
      alert("Failed to update user parameters.");
    }
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="max-w-7xl mx-auto px-4 py-8 text-foreground transition-colors duration-200">
        
        {/* Back Link */}
        <Link href="/admin" className="text-muted-custom hover:text-foreground text-xs font-bold flex items-center gap-1 mb-6 transition">
          &larr; Back to Admin Console
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">System User Directory</h1>
            <p className="text-muted-custom text-xs mt-1">Review accounts, adjust credentials/permissions, and manage active system status.</p>
          </div>
          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm animate-fade-in flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
              {successMsg}
            </div>
          )}
        </div>

        {/* User Table card */}
        <div className="bg-card border border-border-custom shadow-sm rounded-3xl overflow-hidden transition-colors duration-200">
          {users.length === 0 ? (
            <div className="p-12 text-center text-muted-custom">
              No users registered in system.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-foreground">
                <thead className="bg-background text-[10px] uppercase font-bold text-muted-custom border-b border-border-custom/50">
                  <tr>
                    <th className="px-6 py-3.5">User Profile Name</th>
                    <th className="px-6 py-3.5">Phone Contact</th>
                    <th className="px-6 py-3.5">Assigned Role</th>
                    <th className="px-6 py-3.5">Status Check</th>
                    <th className="px-6 py-3.5 text-right">Access Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-custom/50">
                  {users.map(u => {
                    const isSelf = currentUser?.id === u.id;
                    const isActive = u.status === "Active" || !u.status;
                    return (
                      <tr key={u.id} className={`hover:bg-background/50 transition-colors ${isSelf ? "bg-background/30" : ""}`}>
                        {/* Name */}
                        <td className="px-6 py-4">
                          <div className="font-bold text-foreground text-sm flex items-center gap-2">
                            {u.name || "Unnamed Account"}
                            {isSelf && (
                              <span className="bg-border-custom text-foreground text-[8px] font-black uppercase px-1.5 py-0.5 rounded">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-muted-custom font-medium">User ID: {u.id}</div>
                        </td>
                        
                        {/* Contact details */}
                        <td className="px-6 py-4">
                          <div className="text-xs font-semibold text-foreground">{u.phone || "No Phone"}</div>
                          <div className="text-[10px] text-muted-custom font-medium">{u.email || "No Email"}</div>
                        </td>

                        {/* Role dropdown selector */}
                        <td className="px-6 py-4">
                          <select
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) => handleUpdateUser(u.id, e.target.value as any, u.status || "Active")}
                            className="bg-background border border-border-custom text-foreground font-bold text-xs rounded-lg p-1.5 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <option value="donor">Donor / Supply</option>
                            <option value="hospital">Hospital / Requester</option>
                            <option value="staff">Staff / Technician</option>
                            <option value="medical">Medical Officer</option>
                            <option value="admin">System Administrator</option>
                          </select>
                        </td>

                        {/* Status Check badge */}
                        <td className="px-6 py-4">
                          <span className={`inline-block text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            isActive ? "bg-teal-500/10 text-teal-500 border border-teal-500/20" : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                          }`}>
                            {isActive ? "Active" : "Suspended"}
                          </span>
                        </td>

                        {/* Action buttons */}
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleUpdateUser(u.id, u.role, isActive ? "Suspended" : "Active")}
                            className={`font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm transition border disabled:opacity-50 disabled:cursor-not-allowed ${
                              isActive
                                ? "bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border-rose-500/20"
                                : "bg-teal-500/10 hover:bg-teal-500/20 text-teal-500 border-teal-500/20"
                            }`}
                          >
                            {isActive ? "Suspend Access" : "Activate User"}
                          </button>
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
    </ProtectedRoute>
  );
}
