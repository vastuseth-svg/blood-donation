"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSession, saveSession, getUsers, saveUsers, User, checkEligibility } from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function DonorProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    bloodGroup: "",
    phone: "",
    city: "",
    lastDonationDate: "",
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [showToast, setShowToast] = useState(false);
  const [eligibilityPreview, setEligibilityPreview] = useState<{ eligible: boolean; nextDate: string; reason?: string }>({ eligible: true, nextDate: "" });

  useEffect(() => {
    const session = getSession();
    if (session) {
      const u = session.user;
      setUser(u);
      setFormData({
        name: u.name || "",
        age: u.age ? String(u.age) : "",
        gender: u.gender || "",
        bloodGroup: u.bloodGroup || "",
        phone: u.phone || "",
        city: u.city || "",
        lastDonationDate: u.lastDonationDate || "",
      });
      // Get initial eligibility
      setEligibilityPreview(checkEligibility(u.lastDonationDate));
    }
  }, []);

  // Update eligibility preview in real-time as they edit lastDonationDate
  useEffect(() => {
    setEligibilityPreview(checkEligibility(formData.lastDonationDate));
  }, [formData.lastDonationDate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) errors.name = "Name cannot be empty.";
    
    const parsedAge = parseInt(formData.age, 10);
    if (isNaN(parsedAge) || parsedAge < 18 || parsedAge > 65) {
      errors.age = "NBTC criteria: Age must be between 18 and 65.";
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      errors.phone = "Phone number must be exactly 10 digits.";
    }

    if (!formData.city.trim()) errors.city = "City cannot be empty.";

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors({});

    if (user) {
      const updatedUser: User = {
        ...user,
        name: formData.name,
        age: parsedAge,
        gender: formData.gender,
        bloodGroup: formData.bloodGroup,
        phone: formData.phone,
        city: formData.city,
        lastDonationDate: formData.lastDonationDate || undefined,
      };

      // Save to mock database users list
      const users = getUsers();
      saveUsers(users.map(u => u.id === user.id ? updatedUser : u));

      // Save updated user to active session
      saveSession({
        user: updatedUser,
        token: getSession()?.token || "mock_token",
      });

      // Notify Navbar
      window.dispatchEvent(new Event("bdms_auth_change"));

      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
        router.push("/donor");
      }, 1500);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["donor"]}>
      <div className="max-w-2xl mx-auto px-4 py-12 w-full flex-grow text-foreground">
        
        {/* Success Toast */}
        {showToast && (
          <div className="mb-6 p-4 rounded-xl border bg-green-500/10 border-green-500/20 text-green-500 flex items-center gap-2">
            <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-bold">Profile updated successfully! Recalculating eligibility...</span>
          </div>
        )}

        <div className="bg-card border border-border-custom shadow-sm rounded-2xl p-6 sm:p-10 relative">
          <div className="border-b border-border-custom/50 pb-5 mb-6 flex justify-between items-center">
            <div>
              <span className="text-xs font-bold text-red-605 uppercase tracking-widest block mb-1">Donor Management</span>
              <h1 className="text-2xl font-extrabold tracking-tight">Edit Profile Details</h1>
            </div>
            <Link
              href="/donor"
              className="text-xs font-bold text-muted-custom hover:text-foreground bg-background hover:bg-background/80 border border-border-custom px-3 py-1.5 rounded-lg transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>

          <form onSubmit={handleUpdate} className="space-y-6">
            
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full rounded-lg border px-3 py-2 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors ${
                    validationErrors.name ? "border-red-500/30 bg-red-500/10 text-red-500" : "border-border-custom"
                  }`}
                />
                {validationErrors.name && <p className="text-red-550 text-xs mt-1 font-semibold">{validationErrors.name}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Mobile Number
                </label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`w-full rounded-lg border px-3 py-2 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors ${
                    validationErrors.phone ? "border-red-500/30 bg-red-500/10 text-red-500" : "border-border-custom"
                  }`}
                />
                {validationErrors.phone && <p className="text-red-550 text-xs mt-1 font-semibold">{validationErrors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label htmlFor="age" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Age
                </label>
                <input
                  type="number"
                  id="age"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  className={`w-full rounded-lg border px-3 py-2 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors ${
                    validationErrors.age ? "border-red-500/30 bg-red-500/10 text-red-500" : "border-border-custom"
                  }`}
                />
                {validationErrors.age && <p className="text-red-550 text-xs mt-1 font-semibold leading-tight">{validationErrors.age}</p>}
              </div>

              <div>
                <label htmlFor="gender" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Gender
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-border-custom bg-background text-foreground px-3 py-2 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                >
                  <option value="Male" className="bg-card text-foreground">Male</option>
                  <option value="Female" className="bg-card text-foreground">Female</option>
                  <option value="Other" className="bg-card text-foreground">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="bloodGroup" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Blood Group
                </label>
                <select
                  id="bloodGroup"
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-border-custom bg-background text-foreground px-3 py-2 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                >
                  {["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"].map(bg => (
                    <option key={bg} value={bg} className="bg-card text-foreground">{bg}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  City / District
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className={`w-full rounded-lg border px-3 py-2 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors ${
                    validationErrors.city ? "border-red-500/30 bg-red-500/10 text-red-500" : "border-border-custom"
                  }`}
                />
                {validationErrors.city && <p className="text-red-550 text-xs mt-1 font-semibold">{validationErrors.city}</p>}
              </div>

              <div>
                <label htmlFor="lastDonationDate" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Last Donation Date
                </label>
                <input
                  type="date"
                  id="lastDonationDate"
                  name="lastDonationDate"
                  value={formData.lastDonationDate}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-border-custom bg-background text-foreground px-3 py-2 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                />
              </div>
            </div>

            {/* Live Eligibility Preview Panel */}
            <div className="p-5 rounded-xl border border-border-custom bg-background">
              <span className="block text-xs font-bold text-muted-custom uppercase tracking-wider mb-3">Live Eligibility Preview</span>
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2.5 h-2.5 rounded-full ${eligibilityPreview.eligible ? "bg-green-500 animate-pulse" : "bg-red-500"}`}></div>
                <span className={`text-sm font-bold ${eligibilityPreview.eligible ? "text-green-600 dark:text-green-400" : "text-red-650 dark:text-red-400"}`}>
                  {eligibilityPreview.eligible ? "Eligible" : "Temporarily Deferred"}
                </span>
              </div>
              <p className="text-xs text-muted-custom leading-normal">
                {eligibilityPreview.eligible 
                  ? "Based on this date, you are eligible to book appointments immediately." 
                  : eligibilityPreview.reason}
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors shadow-sm focus:outline-none cursor-pointer"
            >
              Update Profile Details
            </button>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}
