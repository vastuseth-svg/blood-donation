"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPreDonorData, saveSession, getUsers, saveUsers, User, clearPreDonorData } from "@/lib/mockEngine";

export default function SignupPage() {
  const router = useRouter();
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [role, setRole] = useState<"donor" | "hospital" | "staff" | "medical" | "admin">("donor");
  const [otpMode, setOtpMode] = useState(false);
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [preOnboardedData, setPreOnboardedData] = useState<any>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Check if we have pre-signup data from step 4
    const preData = getPreDonorData();
    if (preData) {
      setPreOnboardedData(preData);
      if (preData.phone) setPhoneOrEmail(preData.phone);
      if (preData.role === "donor" || preData.role === "hospital") {
        setRole(preData.role);
      }
    }
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpMode && timer > 0) {
      interval = setInterval(() => {
        setTimer((t) => t - 1);
      }, 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [otpMode, timer]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneOrEmail.trim()) {
      setError("Please enter a valid phone or email.");
      return;
    }
    
    setLoading(true);
    setError(null);

    // Simulate server OTP send latency
    setTimeout(() => {
      setLoading(false);
      setOtpMode(true);
      setTimer(30);
      setCanResend(false);
    }, 600);
  };

  const handleResendOtp = () => {
    if (!canResend) return;
    setError(null);
    setOtp("");
    setTimer(30);
    setCanResend(false);
    alert("Resending OTP: Use 123456");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== "123456") {
      setError("Invalid OTP. For demo purposes, use 123456.");
      return;
    }

    setLoading(true);
    setError(null);

    setTimeout(() => {
      // Find or create user
      const users = getUsers();
      let user = users.find(u => u.phone === phoneOrEmail || u.email === phoneOrEmail);

      if (user && user.status === "Suspended") {
        setError("Login Blocked: Your account has been suspended by the administrator.");
        setLoading(false);
        return;
      }

      if (!user) {
        // Create new user record
        user = {
          id: "u_" + Math.random().toString(36).substr(2, 9),
          phone: phoneOrEmail.includes("@") ? "" : phoneOrEmail,
          email: phoneOrEmail.includes("@") ? phoneOrEmail : "",
          role: role,
          isVerified: true,
          name: preOnboardedData?.name || (role === "donor" ? "New Donor" : role === "hospital" ? "New Hospital Representative" : role === "staff" ? "New Staff Member" : role === "medical" ? "New Medical Officer" : "New Administrator"),
          age: preOnboardedData?.age || undefined,
          gender: preOnboardedData?.gender || undefined,
          city: preOnboardedData?.city || undefined,
          status: "Active"
        };
        saveUsers([...users, user]);
      } else {
        // Update existing user with any pre-onboarded data if profile details are fresh
        if (preOnboardedData) {
          user.name = preOnboardedData.name || user.name;
          user.age = preOnboardedData.age || user.age;
          user.gender = preOnboardedData.gender || user.gender;
          user.city = preOnboardedData.city || user.city;
        }
        user.isVerified = true;
        saveUsers(users.map(u => u.id === user!.id ? user! : u));
      }

      // Save active login session
      saveSession({
        user: user,
        token: "demo_token_" + Math.random().toString(36).substr(2, 9),
      });

      // Clear temp onboarding data
      clearPreDonorData();

      // Trigger auth event for Navbar
      window.dispatchEvent(new Event("bdms_auth_change"));

      setSuccess(true);
      setLoading(false);

      // Redirect based on database user role (ponytail: inline role check avoids extra login components)
      setTimeout(() => {
        const targetRole = user?.role || role;
        if (targetRole === "hospital") {
          router.push("/hospital");
        } else if (targetRole === "staff") {
          router.push("/staff");
        } else if (targetRole === "medical") {
          router.push("/medical");
        } else if (targetRole === "admin") {
          router.push("/admin");
        } else {
          router.push("/donor");
        }
      }, 1000);
    }, 600);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 w-full flex-grow flex flex-col justify-center text-foreground animate-scale-in opacity-0">
      <div className="bg-card border border-border-custom shadow-sm rounded-2xl p-6 sm:p-10 hover:shadow-md transition-all duration-300">
        
        {success ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 bg-green-500/10 text-green-500 border border-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-foreground">OTP Verified!</h2>
            <p className="text-sm text-muted-custom mt-2">
              Authentication successful. Redirecting to your dashboard...
            </p>
          </div>
        ) : !otpMode ? (
          /* STEP A: Role Selection & Phone/Email */
          <div>
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-1">
              Secure Sign Up
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight mb-6">Create your Account</h1>

            {preOnboardedData && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-500 dark:text-red-400 leading-normal flex gap-2">
                <svg className="w-4 h-4 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <span>
                  We found your pre-screening details for <strong className="text-foreground">{preOnboardedData.name}</strong>. Signing up will link this profile.
                </span>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg font-medium animate-fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Choose Role
                </label>
                <div className="grid grid-cols-5 gap-1">
                  <button
                    type="button"
                    onClick={() => !preOnboardedData && setRole("donor")}
                    disabled={preOnboardedData !== null}
                    className={`py-3 rounded-xl border text-[9px] font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-center cursor-pointer ${
                      role === "donor"
                        ? "border-red-605 bg-red-500/10 text-red-500 font-bold shadow-sm shadow-red-500/5"
                        : "border-border-custom text-muted-custom hover:bg-background/80"
                    } ${preOnboardedData ? "opacity-75 cursor-not-allowed" : ""}`}
                  >
                    Donor
                  </button>
                  <button
                    type="button"
                    onClick={() => !preOnboardedData && setRole("hospital")}
                    disabled={preOnboardedData !== null}
                    className={`py-3 rounded-xl border text-[9px] font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-center cursor-pointer ${
                      role === "hospital"
                        ? "border-red-605 bg-red-500/10 text-red-500 font-bold shadow-sm shadow-red-500/5"
                        : "border-border-custom text-muted-custom hover:bg-background/80"
                    } ${preOnboardedData ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    Hospital
                  </button>
                  <button
                    type="button"
                    onClick={() => !preOnboardedData && setRole("staff")}
                    disabled={preOnboardedData !== null}
                    className={`py-3 rounded-xl border text-[9px] font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-center cursor-pointer ${
                      role === "staff"
                        ? "border-red-605 bg-red-500/10 text-red-500 font-bold shadow-sm shadow-red-500/5"
                        : "border-border-custom text-muted-custom hover:bg-background/80"
                    } ${preOnboardedData ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    Staff
                  </button>
                  <button
                    type="button"
                    onClick={() => !preOnboardedData && setRole("medical")}
                    disabled={preOnboardedData !== null}
                    className={`py-3 rounded-xl border text-[9px] font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-center cursor-pointer ${
                      role === "medical"
                        ? "border-red-605 bg-red-500/10 text-red-500 font-bold shadow-sm shadow-red-500/5"
                        : "border-border-custom text-muted-custom hover:bg-background/80"
                    } ${preOnboardedData ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    Medical
                  </button>
                  <button
                    type="button"
                    onClick={() => !preOnboardedData && setRole("admin")}
                    disabled={preOnboardedData !== null}
                    className={`py-3 rounded-xl border text-[9px] font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-center cursor-pointer ${
                      role === "admin"
                        ? "border-red-605 bg-red-500/10 text-red-500 font-bold shadow-sm shadow-red-500/5"
                        : "border-border-custom text-muted-custom hover:bg-background/80"
                    } ${preOnboardedData ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    Admin
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="identifier" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Mobile Number or Email
                </label>
                <input
                  type="text"
                  id="identifier"
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="e.g. 9876543210 or name@clinic.com"
                  required
                  className="w-full rounded-xl border border-border-custom bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition-all duration-200"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-red-600 hover:bg-red-700 hover:scale-[1.01] active:scale-[0.99] text-white rounded-xl font-semibold transition-all duration-200 shadow-sm disabled:bg-slate-400 cursor-pointer"
              >
                {loading ? "Sending..." : "Send OTP Verification"}
              </button>
            </form>
          </div>
        ) : (
          /* STEP B: OTP Entry & Verification */
          <div>
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-1">
              One-Time Password
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight mb-2">Verify Mobile</h1>
            <p className="text-xs text-muted-custom mb-6">
              Enter the 6-digit code sent to <span className="font-semibold text-foreground">{phoneOrEmail}</span>.
            </p>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg font-medium animate-fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label htmlFor="otp" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Verification Code (OTP)
                </label>
                <input
                  type="text"
                  id="otp"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 123456"
                  required
                  className="w-full text-center tracking-widest text-lg font-bold rounded-lg border border-border-custom bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors shadow-sm focus:outline-none disabled:bg-slate-400 cursor-pointer"
              >
                {loading ? "Verifying..." : "Verify & Sign In"}
              </button>

              <div className="flex justify-between text-xs text-muted-custom font-medium pt-2">
                <span>Didn't receive code?</span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={!canResend}
                  className={`text-red-655 font-semibold ${
                    canResend ? "hover:underline cursor-pointer" : "opacity-50 cursor-not-allowed"
                  }`}
                >
                  {canResend ? "Resend OTP" : `Resend in ${timer}s`}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOtpMode(false);
                  setError(null);
                }}
                className="w-full text-center text-xs text-muted-custom hover:text-foreground hover:underline mt-4 cursor-pointer"
              >
                Go back & edit details
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
