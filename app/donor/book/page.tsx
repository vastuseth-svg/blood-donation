"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSession, User, checkEligibility, bookAppointment, getCamps, Camp } from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function BookingPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [camps, setCamps] = useState<Camp[]>([]);
  const [eligibility, setEligibility] = useState({ eligible: true, reason: "" });
  const [loading, setLoading] = useState(true);

  // Booking Flow State
  const [step, setStep] = useState(1);
  const [bookingType, setBookingType] = useState<"camp" | "direct">("camp");
  const [selectedTarget, setSelectedTarget] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("09:00 AM - 11:00 AM");
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session.user);
      
      const el = checkEligibility(session.user.lastDonationDate);
      setEligibility({
        eligible: el.eligible,
        reason: el.reason || ""
      });

      // Load active camps
      setCamps(getCamps());
    }
    setLoading(false);
  }, []);

  // Pre-fill date when target changes to camp
  useEffect(() => {
    if (bookingType === "camp" && selectedTarget) {
      const camp = camps.find(c => c.id === selectedTarget);
      if (camp) {
        setSelectedDate(camp.date);
      }
    } else {
      setSelectedDate("");
    }
  }, [selectedTarget, bookingType, camps]);

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-12 bg-background min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-border-custom border-t-red-650 rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-muted-custom animate-pulse">Loading booking wizard...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const handleNext = () => {
    if (step === 1) {
      // Clear target when switching types
      setSelectedTarget("");
      setStep(2);
    } else if (step === 2) {
      if (!selectedTarget) {
        setError(bookingType === "camp" ? "Please select a donation camp." : "Please select a facility blood bank.");
        return;
      }
      if (!selectedDate) {
        setError("Please choose a date.");
        return;
      }
      setError(null);
      setStep(3);
    }
  };

  const handleBack = () => {
    setError(null);
    if (step > 1) setStep(step - 1);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let locationName = "";
    if (bookingType === "camp") {
      const camp = camps.find(c => c.id === selectedTarget);
      if (camp) {
        locationName = camp.name + " (" + camp.location + ")";
      }
    } else {
      locationName = selectedTarget;
    }

    const bookingPayload = {
      donorId: user.id,
      date: selectedDate,
      time: selectedTime,
      type: bookingType,
      targetId: selectedTarget,
      location: locationName
    };

    const res = bookAppointment(bookingPayload);
    if (res.success && res.appointment) {
      setSuccess(true);
      setTimeout(() => {
        router.push("/donor");
      }, 1500);
    } else {
      setError(res.error || "Failed to confirm donation schedule slot.");
    }
  };

  return (
    <ProtectedRoute allowedRoles={["donor"]}>
      <div className="max-w-2xl mx-auto px-4 py-12 w-full flex-grow text-foreground">
        
        {/* Eligibility Block warning */}
        {!eligibility.eligible && (
          <div className="mb-6 p-5 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl flex items-start gap-3">
            <svg className="w-5 h-5 mt-0.5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h4 className="font-extrabold text-red-500 text-base">Booking Restricted</h4>
              <p className="text-sm mt-1">{eligibility.reason}</p>
              <Link
                href="/donor"
                className="inline-block mt-3 text-xs font-bold text-red-650 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg border border-red-500/20 transition-colors"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        )}

        {eligibility.eligible && (
          <div className="bg-card border border-border-custom shadow-sm rounded-2xl p-6 sm:p-10 relative">
            
            {success ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-green-500/10 text-green-500 border border-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold">Booking Confirmed!</h2>
                <p className="text-sm text-muted-custom mt-2">
                  Your appointment slot has been successfully scheduled. Redirecting to dashboard...
                </p>
              </div>
            ) : (
              <div>
                <div className="border-b border-border-custom/50 pb-5 mb-6 flex justify-between items-center">
                  <div>
                    <span className="text-xs font-bold text-red-605 uppercase tracking-widest block mb-1">Stepped Booking</span>
                    <h1 className="text-2xl font-extrabold tracking-tight">Schedule Donation Slot</h1>
                  </div>
                  <Link
                    href="/donor"
                    className="text-xs font-bold text-muted-custom hover:text-foreground bg-background hover:bg-background/85 border border-border-custom px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Cancel
                  </Link>
                </div>

                {/* Progress bar */}
                <div className="mb-8">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center w-full">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${step >= 1 ? "bg-red-600 text-white" : "bg-background border border-border-custom text-muted-custom"}`}>1</div>
                      <div className={`flex-1 h-0.5 mx-2 ${step >= 2 ? "bg-red-650" : "bg-border-custom"}`}></div>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${step >= 2 ? "bg-red-600 text-white" : "bg-background border border-border-custom text-muted-custom"}`}>2</div>
                      <div className={`flex-1 h-0.5 mx-2 ${step >= 3 ? "bg-red-650" : "bg-border-custom"}`}></div>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${step >= 3 ? "bg-red-600 text-white" : "bg-background border border-border-custom text-muted-custom"}`}>3</div>
                    </div>
                  </div>
                  <div className="flex justify-between text-[10px] sm:text-xs text-muted-custom font-bold uppercase tracking-wider mt-2">
                    <span>Select Type</span>
                    <span>Choose Location & Slot</span>
                    <span>Confirm Booking</span>
                  </div>
                </div>

                {error && (
                  <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg font-medium animate-fade-in">
                    {error}
                  </div>
                )}

                {/* STEP 1: Select Type */}
                {step === 1 && (
                  <div className="space-y-4">
                    <label className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                      Where would you like to donate?
                    </label>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setBookingType("camp")}
                        className={`p-6 rounded-xl border text-left transition-all cursor-pointer ${
                          bookingType === "camp"
                            ? "border-red-605 bg-red-500/10 shadow-sm"
                            : "border-border-custom hover:border-border-custom/80 bg-card"
                        }`}
                      >
                        <span className="text-2xl block mb-2">🎪</span>
                        <h4 className="font-bold text-foreground text-base">Donation Camp Drive</h4>
                        <p className="text-xs text-muted-custom mt-1 leading-normal">
                          Find active blood drives scheduled at public community centers and corporate hubs.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setBookingType("direct")}
                        className={`p-6 rounded-xl border text-left transition-all cursor-pointer ${
                          bookingType === "direct"
                            ? "border-red-605 bg-red-500/10 shadow-sm"
                            : "border-border-custom hover:border-border-custom/80 bg-card"
                        }`}
                      >
                        <span className="text-2xl block mb-2">🏥</span>
                        <h4 className="font-bold text-foreground text-base">Blood Bank Centre</h4>
                        <p className="text-xs text-muted-custom mt-1 leading-normal">
                          Book a direct appointment at a standard clinic storage facility for regular collections.
                        </p>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Choose Slot */}
                {step === 2 && (
                  <div className="space-y-5">
                    {bookingType === "camp" ? (
                      <div>
                        <label htmlFor="camp-select" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                          Select Upcoming Camp Drive
                        </label>
                        <select
                          id="camp-select"
                          value={selectedTarget}
                          onChange={(e) => setSelectedTarget(e.target.value)}
                          className="w-full rounded-lg border border-border-custom bg-background px-3 py-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                        >
                          <option value="" className="bg-card text-foreground">Choose a camp drive</option>
                          {camps.map(c => {
                            const isFull = c.registered >= c.slots;
                            return (
                              <option key={c.id} value={c.id} disabled={isFull} className="bg-card text-foreground">
                                {c.name} ({c.date}) {isFull ? "[FULLY BOOKED]" : ""}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label htmlFor="facility-select" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                          Select Blood Bank Facility
                        </label>
                        <select
                          id="facility-select"
                          value={selectedTarget}
                          onChange={(e) => setSelectedTarget(e.target.value)}
                          className="w-full rounded-lg border border-border-custom bg-background px-3 py-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                        >
                          <option value="" className="bg-card text-foreground">Choose a facility</option>
                          <option value="Pune Blood Bank (Shivaji Nagar, Pune)" className="bg-card text-foreground">Pune Central Blood Bank (Shivaji Nagar)</option>
                          <option value="Mumbai Central Storage Facility (Andheri West)" className="bg-card text-foreground">Mumbai District Bank (Andheri West)</option>
                          <option value="Nagpur District Blood Bank (Civil Lines)" className="bg-card text-foreground">Nagpur District Bank (Civil Lines)</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label htmlFor="date-picker" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                        Donation Date
                      </label>
                      <input
                        type="date"
                        id="date-picker"
                        value={selectedDate}
                        disabled={bookingType === "camp"} // Fixed date for camps
                        onChange={(e) => setSelectedDate(e.target.value)}
                        required
                        className="w-full rounded-lg border border-border-custom bg-background px-3 py-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                      />
                      {bookingType === "camp" && (
                        <p className="text-[10px] text-muted-custom mt-1">Donation date is pre-configured by camp organizer.</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="time-select" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                        Available Time Slot
                      </label>
                      <select
                        id="time-select"
                        value={selectedTime}
                        onChange={(e) => setSelectedTime(e.target.value)}
                        className="w-full rounded-lg border border-border-custom bg-background px-3 py-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
                      >
                        <option value="09:00 AM - 11:00 AM" className="bg-card text-foreground">09:00 AM - 11:00 AM</option>
                        <option value="11:00 AM - 01:00 PM" className="bg-card text-foreground">11:00 AM - 01:00 PM</option>
                        <option value="02:00 PM - 04:00 PM" className="bg-card text-foreground">02:00 PM - 04:00 PM</option>
                        <option value="04:00 PM - 06:00 PM" className="bg-card text-foreground">04:00 PM - 06:00 PM</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* STEP 3: Confirm Booking */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div className="p-5 rounded-xl border border-border-custom bg-background">
                      <span className="block text-xs font-bold text-muted-custom uppercase tracking-wider mb-4">Summary Confirmation</span>
                      
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between border-b border-border-custom/50 pb-2">
                          <span className="text-muted-custom font-medium">Donor Name:</span>
                          <span className="font-bold text-foreground">{user.name}</span>
                        </div>
                        <div className="flex justify-between border-b border-border-custom/50 pb-2">
                          <span className="text-muted-custom font-medium">Type:</span>
                          <span className="font-bold text-foreground capitalize">{bookingType} Appointment</span>
                        </div>
                        <div className="flex justify-between border-b border-border-custom/50 pb-2">
                          <span className="text-muted-custom font-medium">Location:</span>
                          <span className="font-bold text-foreground text-right max-w-xs leading-tight">
                            {bookingType === "camp" 
                              ? camps.find(c => c.id === selectedTarget)?.name
                              : selectedTarget}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-border-custom/50 pb-2">
                          <span className="text-muted-custom font-medium">Date:</span>
                          <span className="font-bold text-foreground">{selectedDate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-custom font-medium">Time Slot:</span>
                          <span className="font-bold text-foreground">{selectedTime}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs leading-normal">
                      By confirming, you certify that you feel healthy today and satisfy standard NBTC voluntary donation conditions.
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-between pt-6 border-t border-border-custom/50 gap-4 mt-8">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="px-6 py-2.5 border border-border-custom rounded-lg text-foreground bg-background hover:bg-background/80 font-semibold transition-colors w-1/3 text-center cursor-pointer"
                    >
                      Back
                    </button>
                  ) : (
                    <div className="w-1/3"></div>
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors shadow-sm w-1/3 text-center cursor-pointer"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      onClick={handleConfirmBooking}
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors shadow-sm w-1/2 text-center cursor-pointer"
                    >
                      Confirm Booking Slot
                    </button>
                  )}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
