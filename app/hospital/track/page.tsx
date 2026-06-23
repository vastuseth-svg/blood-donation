"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getSession, User, getRequests, updateRequestStatus, BloodRequest } from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

function TrackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = searchParams.get("id");

  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [currentRequest, setCurrentRequest] = useState<BloodRequest | null>(null);
  const [simulatedStatus, setSimulatedStatus] = useState<BloodRequest["status"]>("Submitted");
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session.user);
      const allReqs = getRequests().filter(r => r.hospitalId === session.user.id);
      setRequests(allReqs);

      if (requestId) {
        const found = allReqs.find(r => r.id === requestId);
        if (found) {
          setCurrentRequest(found);
          setSimulatedStatus(found.status);
        }
      }
    }
  }, [requestId]);

  const handleSelectRequestChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (id) {
      router.push(`/hospital/track?id=${id}`);
    } else {
      router.push("/hospital/track");
      setCurrentRequest(null);
    }
  };

  const handleSimulateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentRequest) {
      const res = updateRequestStatus(currentRequest.id, simulatedStatus);
      if (res.success && res.request) {
        setCurrentRequest(res.request);
        setSuccess(`Status successfully simulated to "${simulatedStatus}"! Dashboard metrics are updated.`);
        setTimeout(() => setSuccess(null), 3000);
      }
    }
  };

  const getStepIndex = (status: string) => {
    const steps = ["Submitted", "Under Review", "Approved", "Issued", "Completed"];
    return steps.indexOf(status);
  };

  const steps = ["Submitted", "Under Review", "Approved", "Issued", "Completed"];
  const currentStepIdx = currentRequest ? getStepIndex(currentRequest.status) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 w-full flex-grow text-slate-900">
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 sm:p-10">
        
        <div className="border-b border-slate-100 pb-5 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-1">Requisition Tracking</span>
            <h1 className="text-2xl font-extrabold tracking-tight">Order Lifecycle Tracker</h1>
          </div>
          <div className="flex gap-2">
            <select
              value={requestId || ""}
              onChange={handleSelectRequestChange}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 bg-slate-50 focus:outline-none"
            >
              <option value="">Choose another request</option>
              {requests.map(r => (
                <option key={r.id} value={r.id}>
                  {r.patientName} ({r.bloodGroup})
                </option>
              ))}
            </select>
            <Link
              href="/hospital"
              className="text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg transition-colors flex items-center"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-xl font-medium">
            {success}
          </div>
        )}

        {!currentRequest ? (
          <div className="text-center py-12">
            <svg className="w-12 h-12 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="text-lg font-semibold text-slate-800">No Request Selected</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Please choose a request from the select dropdown in the header or return to the hospital dashboard to select one.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Request Summary details */}
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 grid sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <p><span className="font-semibold text-slate-500">Order ID:</span> <span className="font-mono text-slate-800 font-bold">{currentRequest.id}</span></p>
                <p><span className="font-semibold text-slate-500">Patient Name:</span> <span className="text-slate-800 font-semibold">{currentRequest.patientName}</span></p>
                <p><span className="font-semibold text-slate-500">Blood Group:</span> <span className="font-black text-red-600">{currentRequest.bloodGroup}</span> | {currentRequest.component}</p>
              </div>
              <div className="space-y-2">
                <p><span className="font-semibold text-slate-500">Units Requested:</span> <span className="font-bold text-slate-800">{currentRequest.units} Units</span></p>
                <p><span className="font-semibold text-slate-500">Urgency:</span> <span className="font-bold text-red-600">{currentRequest.urgency}</span></p>
                <p><span className="font-semibold text-slate-500">Needed By:</span> <span className="text-slate-800 font-semibold">{currentRequest.requiredBy}</span></p>
              </div>
            </div>

            {/* Visual Stepper timeline */}
            <div className="py-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 sm:gap-0 relative">
                {/* Connecting bar for Desktop */}
                <div className="hidden sm:block absolute left-4 right-4 top-4 h-0.5 bg-slate-200 z-0">
                  <div
                    className="h-full bg-red-600 transition-all duration-500"
                    style={{ width: `${(currentStepIdx / (steps.length - 1)) * 100}%` }}
                  ></div>
                </div>

                {/* Steps */}
                {steps.map((label, index) => {
                  const isCompleted = index < currentStepIdx;
                  const isCurrent = index === currentStepIdx;
                  
                  return (
                    <div key={label} className="flex sm:flex-col items-center gap-3 sm:gap-2 z-10 sm:w-1/5 text-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border transition-all ${
                          isCompleted
                            ? "bg-red-600 border-red-600 text-white"
                            : isCurrent
                            ? "bg-white border-red-600 text-red-600 ring-4 ring-red-100"
                            : "bg-white border-slate-200 text-slate-400"
                        }`}
                      >
                        {isCompleted ? (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          index + 1
                        )}
                      </div>
                      <div className="text-left sm:text-center">
                        <span className={`block text-xs font-bold uppercase tracking-wider ${isCurrent ? "text-red-600" : isCompleted ? "text-slate-800" : "text-slate-400"}`}>
                          {label}
                        </span>
                        <span className="block text-[10px] text-slate-400">
                          {isCompleted ? "Verified" : isCurrent ? "Processing" : "Pending"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Simulation controls panel */}
            <div className="border-t border-slate-100 pt-6 mt-8 bg-slate-50 p-6 rounded-xl border border-slate-200">
              <h3 className="font-bold text-slate-800 text-base mb-2">Simulate Operations Workflow</h3>
              <p className="text-xs text-slate-500 mb-4">
                Advance this request's lifecycle status below to verify real-time routing logic (Demo Panel).
              </p>

              <form onSubmit={handleSimulateStatus} className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                  <label htmlFor="sim-status" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Move Order Status to:
                  </label>
                  <select
                    id="sim-status"
                    value={simulatedStatus}
                    onChange={(e) => setSimulatedStatus(e.target.value as BloodRequest["status"])}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors bg-white text-sm"
                  >
                    {steps.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer text-sm"
                >
                  Apply Status Change
                </button>
              </form>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <ProtectedRoute allowedRoles={["hospital"]}>
      <Suspense fallback={<div className="flex-grow flex items-center justify-center p-12 text-slate-500">Loading tracking logs...</div>}>
        <TrackContent />
      </Suspense>
    </ProtectedRoute>
  );
}
