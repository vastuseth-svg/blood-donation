"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getSystemConfig,
  saveSystemConfig,
  addAuditLog,
  SystemConfig
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function SystemConfigPage() {
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(65);
  const [donationGapDays, setDonationGapDays] = useState(90);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = () => {
    const cfg = getSystemConfig();
    setConfig(cfg);
    setMinAge(cfg.minAge);
    setMaxAge(cfg.maxAge);
    setDonationGapDays(cfg.donationGapDays);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (minAge <= 0 || maxAge <= minAge || donationGapDays < 0) {
      alert("Invalid configuration values. Please cross-check limits.");
      return;
    }

    const updated = {
      minAge,
      maxAge,
      donationGapDays
    };

    saveSystemConfig(updated);
    addAuditLog("admin@test.com", `Updated System Configuration: minAge=${minAge}, maxAge=${maxAge}, donationGapDays=${donationGapDays}`, "SystemConfig");
    
    setSuccessMsg("Global system configurations saved. Eligibility rules updated.");
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="max-w-4xl mx-auto px-4 py-8 text-foreground transition-colors duration-200">
        
        {/* Back navigation */}
        <Link href="/admin" className="text-muted-custom hover:text-foreground text-xs font-bold flex items-center gap-1 mb-6 transition">
          &larr; Back to Admin Console
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Master Data & Configuration</h1>
            <p className="text-muted-custom text-xs mt-1">Configure clinical eligibility criteria, storage parameters, and core thresholds.</p>
          </div>
          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm animate-fade-in flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
              {successMsg}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Rules Editor Form */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-card border border-border-custom shadow-sm rounded-3xl p-6 transition-colors duration-200">
              <h3 className="font-extrabold text-foreground text-sm uppercase tracking-wider mb-6 border-b border-border-custom/50 pb-3">Clinical Rules config</h3>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-muted-custom uppercase mb-1">Minimum Donor Age</label>
                    <input
                      type="number"
                      value={minAge}
                      onChange={(e) => setMinAge(Number(e.target.value))}
                      className="w-full bg-background border border-border-custom rounded-lg p-2.5 text-xs font-semibold focus:ring-2 focus:ring-red-500/20 text-foreground"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-muted-custom uppercase mb-1">Maximum Donor Age</label>
                    <input
                      type="number"
                      value={maxAge}
                      onChange={(e) => setMaxAge(Number(e.target.value))}
                      className="w-full bg-background border border-border-custom rounded-lg p-2.5 text-xs font-semibold focus:ring-2 focus:ring-red-500/20 text-foreground"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-muted-custom uppercase mb-1">Donation Gap Threshold (Days)</label>
                  <input
                    type="number"
                    value={donationGapDays}
                    onChange={(e) => setDonationGapDays(Number(e.target.value))}
                    className="w-full bg-background border border-border-custom rounded-lg p-2.5 text-xs font-semibold focus:ring-2 focus:ring-red-500/20 text-foreground"
                    required
                  />
                  <p className="text-[10px] text-muted-custom mt-1">Minimum gap required between donations (Standard Whole Blood gap: 90 days).</p>
                </div>

                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-500 dark:text-red-400 text-[10px] leading-relaxed">
                  <strong>⚠️ Critical Notice:</strong> Altering these properties will immediately update dynamic eligibility calculations. Decreasing the gap threshold or expanding age ranges changes donor clearance check limits.
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold py-2.5 rounded-lg text-xs transition shadow-sm"
                >
                  Save Global Configurations
                </button>
              </form>
            </div>
          </div>

          {/* Right sidebar: Master lists details */}
          <div className="space-y-6">
            
            {/* Blood Groups list */}
            <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom text-xs transition-colors duration-200">
              <h3 className="font-extrabold text-muted-custom text-xs uppercase tracking-wider mb-3">Supported Blood Groups</h3>
              <div className="flex flex-wrap gap-1.5">
                {["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"].map(bg => (
                  <span key={bg} className="font-extrabold bg-background border border-border-custom px-2 py-0.5 rounded text-foreground">
                    {bg}
                  </span>
                ))}
              </div>
            </div>

            {/* Active Components List */}
            <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom text-xs transition-colors duration-200">
              <h3 className="font-extrabold text-muted-custom text-xs uppercase tracking-wider mb-3">Active Storage Components</h3>
              <div className="space-y-2">
                <div className="p-2 bg-background border border-border-custom/60 rounded font-semibold text-foreground">PRBC (Red Cells)</div>
                <div className="p-2 bg-background border border-border-custom/60 rounded font-semibold text-foreground">FFP (Plasma)</div>
                <div className="p-2 bg-background border border-border-custom/60 rounded font-semibold text-foreground">RDP (Platelets)</div>
                <div className="p-2 bg-background border border-border-custom/60 rounded font-semibold text-foreground">Whole Blood</div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </ProtectedRoute>
  );
}
