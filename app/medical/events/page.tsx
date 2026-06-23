"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getAdverseEvents,
  addAdverseEvent,
  AdverseEvent
} from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function AdverseEventsPage() {
  const [events, setEvents] = useState<AdverseEvent[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [type, setType] = useState<AdverseEvent["type"]>("Donor Reaction");
  const [severity, setSeverity] = useState<AdverseEvent["severity"]>("Mild");
  const [relatedId, setRelatedId] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setEvents(getAdverseEvents());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !relatedId.trim()) {
      alert("Please enter description and related ID.");
      return;
    }

    addAdverseEvent({
      type,
      severity,
      relatedId: relatedId.trim(),
      description: description.trim()
    });

    setSuccessMsg("Adverse event report logged successfully under Hemovigilance.");
    setDescription("");
    setRelatedId("");
    setType("Donor Reaction");
    setSeverity("Mild");
    loadData();
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <ProtectedRoute allowedRoles={["medical"]}>
      <div className="max-w-7xl mx-auto px-4 py-8 text-slate-900">
        
        {/* Back button */}
        <Link href="/medical" className="text-slate-500 hover:text-slate-800 text-xs font-bold flex items-center gap-1 mb-6 transition">
          &larr; Back to Medical Console
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Adverse Event Registry (Hemovigilance)</h1>
            <p className="text-slate-500 text-xs mt-1">Record donor reactions, post-transfusion complications, and flag safety hazards.</p>
          </div>
          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm animate-fade-in flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
              {successMsg}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-5">
              <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider border-b border-slate-100 pb-3">
                Log Adverse Reaction
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Event Classification</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  >
                    <option value="Donor Reaction">Donor Reaction (Vasovagal, Hematoma)</option>
                    <option value="Transfusion Reaction">Transfusion Reaction (Febrile, Hemolytic)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Severity Rating</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Mild", "Moderate", "Severe"].map(sev => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setSeverity(sev as any)}
                        className={`py-2 rounded-lg border text-xs font-bold transition ${
                          severity === sev
                            ? sev === "Severe" ? "bg-rose-50 border-rose-500 text-rose-700" :
                              sev === "Moderate" ? "bg-amber-50 border-amber-500 text-amber-700" :
                              "bg-slate-100 border-slate-400 text-slate-700"
                            : "bg-slate-50/50 border-slate-200 text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Related ID (Donation / Request ID)</label>
                  <input
                    type="text"
                    placeholder="e.g. don_123 or req_456"
                    value={relatedId}
                    onChange={(e) => setRelatedId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Clinical Description & Symptoms</label>
                  <textarea
                    placeholder="Describe reaction symptoms, clinical indicators, and interventions applied..."
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-lg text-xs transition shadow-sm"
                >
                  Submit Hemovigilance Report
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Event History */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden">
              <div className="bg-slate-900 text-white p-5">
                <h2 className="font-extrabold text-base">Hemovigilance Registry History</h2>
                <p className="text-[10px] text-slate-400 mt-0.5">Logged reactions and complications logs</p>
              </div>

              {events.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No adverse events recorded in the history log.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-700">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-3.5">Reference ID</th>
                        <th className="px-6 py-3.5">Event Details</th>
                        <th className="px-6 py-3.5">Severity</th>
                        <th className="px-6 py-3.5">Description</th>
                        <th className="px-6 py-3.5">Logged Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {events.map(ev => (
                        <tr key={ev.id} className="hover:bg-slate-50/50 transition">
                          <td className="px-6 py-4 font-mono text-xs text-slate-500">
                            {ev.id}
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800 text-xs">{ev.type}</div>
                            <div className="text-[9px] text-slate-400 font-medium">Link Ref: {ev.relatedId}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-block text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                              ev.severity === "Severe" ? "bg-rose-100 text-rose-800 border border-rose-200" :
                              ev.severity === "Moderate" ? "bg-amber-100 text-amber-800 border border-amber-200" :
                              "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}>
                              {ev.severity}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-600 font-medium max-w-xs truncate">
                            {ev.description}
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-500">
                            {ev.createdAt}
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

      </div>
    </ProtectedRoute>
  );
}
