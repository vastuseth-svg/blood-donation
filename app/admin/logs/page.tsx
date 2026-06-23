"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getAuditLogs,
  AuditLog
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [searchAction, setSearchAction] = useState("");

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = () => {
    setLogs(getAuditLogs());
  };

  const handleClearLogs = () => {
    if (confirm("Are you sure you want to purge all mock audit logs?")) {
      localStorage.setItem("bdms_audit_logs", JSON.stringify([]));
      loadLogs();
    }
  };

  // Filter logs
  const filteredLogs = logs.filter(log => {
    const emailMatch = !searchEmail || log.userEmail.toLowerCase().includes(searchEmail.trim().toLowerCase());
    const actionMatch = !searchAction || log.action.toLowerCase().includes(searchAction.trim().toLowerCase()) || log.entity.toLowerCase().includes(searchAction.trim().toLowerCase());
    return emailMatch && actionMatch;
  });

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
            <h1 className="text-2xl font-extrabold tracking-tight">System Activity Audit Trail</h1>
            <p className="text-muted-custom text-xs mt-1">Chronological record of account sessions, allocations, clinical results, and configuration logs.</p>
          </div>
          <button
            onClick={handleClearLogs}
            className="bg-card hover:bg-rose-500/10 hover:text-rose-500 text-foreground font-bold text-xs px-4 py-2 rounded-xl transition border border-border-custom"
          >
            Clear Log History
          </button>
        </div>

        {/* Filters */}
        <div className="bg-card p-4 rounded-2xl border border-border-custom shadow-sm flex flex-col md:flex-row gap-4 mb-6 transition-colors duration-200">
          <div className="flex-grow">
            <label className="block text-[9px] font-bold text-muted-custom uppercase mb-1">Filter by User Email</label>
            <input
              type="text"
              placeholder="e.g. staff@test.com"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              className="w-full bg-background border border-border-custom rounded-xl py-2 px-3 text-xs font-semibold focus:ring-2 focus:ring-slate-500/10 focus:border-slate-500 text-foreground"
            />
          </div>
          <div className="flex-grow">
            <label className="block text-[9px] font-bold text-muted-custom uppercase mb-1">Filter by Action or Entity</label>
            <input
              type="text"
              placeholder="e.g. collection, allocation"
              value={searchAction}
              onChange={(e) => setSearchAction(e.target.value)}
              className="w-full bg-background border border-border-custom rounded-xl py-2 px-3 text-xs font-semibold focus:ring-2 focus:ring-slate-500/10 focus:border-slate-500 text-foreground"
            />
          </div>
        </div>

        {/* Logs Table Card */}
        <div className="bg-card border border-border-custom shadow-sm rounded-3xl overflow-hidden transition-colors duration-200">
          {filteredLogs.length === 0 ? (
            <div className="p-12 text-center text-muted-custom text-xs">
              No audit logs matches filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-foreground">
                <thead className="bg-background text-[10px] uppercase font-bold text-muted-custom border-b border-border-custom/50">
                  <tr>
                    <th className="px-6 py-3.5">Log Reference ID</th>
                    <th className="px-6 py-3.5">Timestamp</th>
                    <th className="px-6 py-3.5">Operator Session</th>
                    <th className="px-6 py-3.5">Action Activity</th>
                    <th className="px-6 py-3.5 text-right">Target Entity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-custom/50 font-medium">
                  {filteredLogs.map(log => (
                    <tr key={log.id} className="hover:bg-background/50 transition">
                      <td className="px-6 py-4 font-mono text-xs text-muted-custom">
                        {log.id}
                      </td>
                      <td className="px-6 py-4 text-xs text-muted-custom">
                        {log.timestamp}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-foreground text-xs">{log.userEmail}</span>
                      </td>
                      <td className="px-6 py-4 text-xs text-foreground">
                        {log.action}
                      </td>
                      <td className="px-6 py-4 text-xs text-right font-semibold text-muted-custom">
                        {log.entity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </ProtectedRoute>
  );
}
