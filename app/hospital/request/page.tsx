"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSession, User, createRequest } from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function RequestFormPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    patientName: "",
    bloodGroup: "O+",
    component: "PRBC",
    units: "1",
    urgency: "Normal" as "Normal" | "Urgent" | "Emergency",
    requiredBy: "",
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session.user);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!formData.patientName.trim()) {
      errors.patientName = "Patient Name is required.";
    }

    const unitsVal = parseInt(formData.units, 10);
    if (isNaN(unitsVal) || unitsVal <= 0) {
      errors.units = "Units Required must be at least 1 unit.";
    } else if (unitsVal > 15) {
      errors.units = "Maximum single requisition limit is 15 units. Please contact Blood Bank directly for bulk supplies.";
    }

    if (!formData.requiredBy) {
      errors.requiredBy = "Required By date is required.";
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const reqDate = new Date(formData.requiredBy);
      if (reqDate < today) {
        errors.requiredBy = "Required date cannot be in the past.";
      }
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors({});
    setLoading(true);

    setTimeout(() => {
      if (user) {
        createRequest({
          hospitalId: user.id,
          patientName: formData.patientName,
          bloodGroup: formData.bloodGroup,
          component: formData.component,
          units: parseInt(formData.units, 10),
          urgency: formData.urgency,
          requiredBy: formData.requiredBy,
        });

        setSuccess(true);
        setLoading(false);
        setTimeout(() => {
          router.push("/hospital");
        }, 1500);
      }
    }, 600);
  };

  if (!user) return null;

  return (
    <ProtectedRoute allowedRoles={["hospital"]}>
      <div className="max-w-2xl mx-auto px-4 py-12 w-full flex-grow text-slate-900">
        
        {success ? (
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-10 text-center">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold">Request Submitted!</h2>
            <p className="text-sm text-slate-500 mt-2">
              Your requisition order has been successfully recorded. Redirecting to dashboard...
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 sm:p-10 relative">
            <div className="border-b border-slate-100 pb-5 mb-6 flex justify-between items-center">
              <div>
                <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-1">Hospital Request</span>
                <h1 className="text-2xl font-extrabold tracking-tight">Blood Requisition Form</h1>
              </div>
              <Link
                href="/hospital"
                className="text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg transition-colors"
              >
                Back to Dashboard
              </Link>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div>
                <label htmlFor="patientName" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Patient Full Name
                </label>
                <input
                  type="text"
                  id="patientName"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleInputChange}
                  placeholder="e.g. Suhana Sen"
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors ${
                    validationErrors.patientName ? "border-red-500 bg-red-50" : "border-slate-300"
                  }`}
                />
                {validationErrors.patientName && <p className="text-red-600 text-xs mt-1 font-semibold">{validationErrors.patientName}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bloodGroup" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Blood Group Required
                  </label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors text-slate-900"
                  >
                    {["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="component" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Component Type
                  </label>
                  <select
                    id="component"
                    name="component"
                    value={formData.component}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors text-slate-900"
                  >
                    <option value="PRBC">Packed Red Blood Cells (PRBC)</option>
                    <option value="RDP">Random Donor Platelets (RDP)</option>
                    <option value="FFP">Fresh Frozen Plasma (FFP)</option>
                    <option value="Cryoprecipitate">Cryoprecipitate</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="units" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Units Required
                  </label>
                  <input
                    type="number"
                    id="units"
                    name="units"
                    value={formData.units}
                    onChange={handleInputChange}
                    placeholder="1"
                    className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors ${
                      validationErrors.units ? "border-red-500 bg-red-50" : "border-slate-300"
                    }`}
                  />
                  {validationErrors.units && <p className="text-red-600 text-xs mt-1 font-semibold">{validationErrors.units}</p>}
                </div>

                <div>
                  <label htmlFor="urgency" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Urgency Level
                  </label>
                  <select
                    id="urgency"
                    name="urgency"
                    value={formData.urgency}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors text-slate-900"
                  >
                    <option value="Normal">Normal (Routine Supply)</option>
                    <option value="Urgent">Urgent (Within 6 Hours)</option>
                    <option value="Emergency">Emergency (Immediate Allocation)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="requiredBy" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Needed By Date
                </label>
                <input
                  type="date"
                  id="requiredBy"
                  name="requiredBy"
                  value={formData.requiredBy}
                  onChange={handleInputChange}
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors text-slate-900 ${
                    validationErrors.requiredBy ? "border-red-500 bg-red-50" : "border-slate-300"
                  }`}
                />
                {validationErrors.requiredBy && <p className="text-red-600 text-xs mt-1 font-semibold">{validationErrors.requiredBy}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors shadow-sm focus:outline-none disabled:bg-slate-400"
              >
                {loading ? "Submitting..." : "Submit Requisition Order"}
              </button>
            </form>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
