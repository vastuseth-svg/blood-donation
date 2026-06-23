"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getSession, loginUser, saveSession } from "@/lib/mockEngine";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isOtpLogin, setIsOtpLogin] = useState(false);
  const [otpMode, setOtpMode] = useState(false);
  const [otp, setOtp] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  // Auto-login check
  useEffect(() => {
    const session = getSession();
    if (session) {
      redirectUser(session.user.role);
    }
  }, []);

  // OTP Countdown timer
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

  // Get route guard messages
  const authMessage = searchParams.get("message");
  const nextRoute = searchParams.get("next");

  const redirectUser = (role: string) => {
    if (nextRoute) {
      router.push(nextRoute);
      return;
    }
    if (role === "hospital") router.push("/hospital");
    else if (role === "staff") router.push("/staff");
    else if (role === "medical") router.push("/medical");
    else if (role === "admin") router.push("/admin");
    else router.push("/donor");
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneOrEmail.trim()) {
      setError("Please enter your phone or email.");
      return;
    }

    setLoading(true);
    setError(null);

    // Verify user exists first
    const res = loginUser(phoneOrEmail);
    if (!res.success || !res.user) {
      setTimeout(() => {
        setError(res.error || "User not found.");
        setLoading(false);
      }, 500);
      return;
    }

    if (res.user.status === "Suspended") {
      setTimeout(() => {
        setError("Login Blocked: Your account has been suspended by the administrator.");
        setLoading(false);
      }, 500);
      return;
    }

    if (isOtpLogin) {
      // Send OTP flow
      setTimeout(() => {
        setLoading(false);
        setOtpMode(true);
        setTimer(30);
        setCanResend(false);
      }, 600);
    } else {
      // Password flow (accepts any password for demo)
      setTimeout(() => {
        saveSession({
          user: res.user!,
          token: "demo_token_" + Math.random().toString(36).substr(2, 9),
        });
        window.dispatchEvent(new Event("bdms_auth_change"));
        setSuccess(true);
        setLoading(false);
        setTimeout(() => redirectUser(res.user!.role), 800);
      }, 600);
    }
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
      const res = loginUser(phoneOrEmail);
      if (res.success && res.user) {
        if (res.user.status === "Suspended") {
          setError("Login Blocked: Your account has been suspended by the administrator.");
          setLoading(false);
          return;
        }
        saveSession({
          user: res.user,
          token: "demo_token_" + Math.random().toString(36).substr(2, 9),
        });
        window.dispatchEvent(new Event("bdms_auth_change"));
        setSuccess(true);
        setLoading(false);
        setTimeout(() => redirectUser(res.user!.role), 800);
      } else {
        setError("Error restoring user session.");
        setLoading(false);
      }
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

  return (
    <div className="max-w-md mx-auto px-4 py-16 w-full flex-grow flex flex-col justify-center text-foreground animate-scale-in opacity-0">
      <div className="bg-card border border-border-custom shadow-sm rounded-2xl p-6 sm:p-10 hover:shadow-md transition-all duration-300">
        
        {/* Redirection Alert Message */}
        {authMessage === "unauthorized" && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/25 rounded-xl text-xs text-yellow-600 dark:text-yellow-450 leading-normal flex gap-2">
            <svg className="w-4 h-4 text-yellow-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>Authentication required. Please log in to access that dashboard.</span>
          </div>
        )}

        {success ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 bg-green-500/10 text-green-500 border border-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-foreground">Sign In Successful</h2>
            <p className="text-sm text-muted-custom mt-2">Opening your secure session...</p>
          </div>
        ) : !otpMode ? (
          /* Password or Identifier Entry */
          <div>
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-1">
              RaktSeva Portal
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight mb-6">Sign In to BDMS</h1>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg font-medium animate-fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-id" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                  Mobile Number or Email
                </label>
                <input
                  type="text"
                  id="login-id"
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="Registered phone or email"
                  required
                  className="w-full rounded-xl border border-border-custom bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition-all duration-200"
                />
              </div>

              {!isOtpLogin && (
                <div>
                  <label htmlFor="pass" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                    Password (Demo: any value)
                  </label>
                  <input
                    type="password"
                    id="pass"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    className="w-full rounded-xl border border-border-custom bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition-all duration-200"
                  />
                </div>
              )}

              {/* Login Method Toggle */}
              <div className="flex items-center justify-between py-1 text-xs">
                <button
                  type="button"
                  onClick={() => setIsOtpLogin(!isOtpLogin)}
                  className="text-red-605 hover:underline font-semibold cursor-pointer"
                >
                  {isOtpLogin ? "Sign in using Password" : "Sign in using OTP code"}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-red-600 hover:bg-red-700 hover:scale-[1.01] active:scale-[0.99] text-white rounded-xl font-semibold transition-all duration-200 shadow-sm disabled:bg-slate-400 cursor-pointer"
              >
                {loading ? "Checking..." : isOtpLogin ? "Send OTP" : "Sign In"}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-border-custom/50 text-center text-xs text-muted-custom">
              New to RaktSeva?{" "}
              <Link href="/donor-entry" className="text-red-605 hover:underline font-semibold">
                Register as Donor
              </Link>{" "}
              or{" "}
              <Link href="/signup" className="text-red-605 hover:underline font-semibold">
                Sign Up
              </Link>
            </div>
          </div>
        ) : (
          /* OTP verification code form */
          <div>
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-1">
              OTP Verification
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight mb-2">Verify OTP</h1>
            <p className="text-xs text-muted-custom mb-6">
              Enter code sent to <span className="font-semibold text-foreground">{phoneOrEmail}</span>.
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
                {loading ? "Verifying..." : "Verify & Log In"}
              </button>

              <div className="flex justify-between text-xs text-muted-custom font-medium pt-2">
                <span>Didn't receive code?</span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={!canResend}
                  className={`text-red-605 font-semibold ${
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

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex-grow flex items-center justify-center p-12 text-muted-custom">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
