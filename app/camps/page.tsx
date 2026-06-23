"use client";

import { useEffect, useState } from "react";
import { getCamps, registerForCamp, Camp } from "@/lib/mockEngine";

export default function CampsPage() {
  const [camps, setCamps] = useState<Camp[]>([]);
  const [loading, setLoading] = useState(true);
  const [cityFilter, setCityFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [userRegistrations, setUserRegistrations] = useState<string[]>([]);
  const [alertMessage, setAlertMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    // Load camps and user's registrations from storage
    const loadData = () => {
      setCamps(getCamps());
      if (typeof window !== "undefined") {
        const regs = localStorage.getItem("bdms_camp_registrations");
        if (regs) {
          setUserRegistrations(JSON.parse(regs));
        }
      }
      setLoading(false);
    };

    const timer = setTimeout(loadData, 300);
    return () => clearTimeout(timer);
  }, []);

  const handleRegister = (campId: string) => {
    // Duplicate check
    if (userRegistrations.includes(campId)) {
      setAlertMessage({ type: "error", text: "You have already registered for this camp." });
      return;
    }

    const res = registerForCamp(campId);
    if (res.success && res.camp) {
      const updatedRegs = [...userRegistrations, campId];
      setUserRegistrations(updatedRegs);
      localStorage.setItem("bdms_camp_registrations", JSON.stringify(updatedRegs));
      
      // Update local camps state
      setCamps(camps.map(c => c.id === campId ? res.camp! : c));
      
      setAlertMessage({
        type: "success",
        text: `Successfully registered for "${res.camp.name}"! We have saved your slot.`
      });
      // Auto-hide alert after 4s
      setTimeout(() => setAlertMessage(null), 4000);
    } else {
      setAlertMessage({ type: "error", text: res.error || "Failed to register." });
    }
  };

  // Filtering logic
  const filteredCamps = camps.filter(camp => {
    const cityMatch = !cityFilter || camp.location.toLowerCase().includes(cityFilter.toLowerCase().trim());
    const dateMatch = !dateFilter || camp.date === dateFilter;
    return cityMatch && dateMatch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow text-foreground">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold leading-7 sm:text-4xl tracking-tight">
            Upcoming Donation Camps
          </h1>
          <p className="mt-2 text-sm text-muted-custom">
            Browse blood donation events in Maharashtra and register in advance to reserve your time slot.
          </p>
        </div>
      </div>

      {/* Alert toast */}
      {alertMessage && (
        <div
          className={`mb-6 p-4 rounded-xl border flex items-start gap-3 justify-between ${
            alertMessage.type === "success"
              ? "bg-green-500/10 border-green-500/20 text-green-505"
              : "bg-red-500/10 border-red-500/20 text-red-505"
          }`}
        >
          <div className="flex items-center gap-2">
            {alertMessage.type === "success" ? (
              <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-red-650 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <span className="text-sm font-semibold">{alertMessage.text}</span>
          </div>
          <button onClick={() => setAlertMessage(null)} className="text-muted-custom hover:text-foreground cursor-pointer">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Filters Panel */}
      <div className="bg-card p-5 rounded-2xl border border-border-custom shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label htmlFor="city-filter" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
            Filter by City
          </label>
          <input
            type="text"
            id="city-filter"
            placeholder="e.g. Pune, Mumbai"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full rounded-lg border border-border-custom bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
          />
        </div>
        <div className="flex-1 w-full">
          <label htmlFor="date-filter" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
            Filter by Date
          </label>
          <input
            type="date"
            id="date-filter"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full rounded-lg border border-border-custom bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
          />
        </div>
        <button
          onClick={() => {
            setCityFilter("");
            setDateFilter("");
          }}
          className="w-full md:w-auto px-6 py-2.5 border border-border-custom rounded-lg text-foreground bg-background hover:bg-background/80 font-semibold transition-colors cursor-pointer"
        >
          Reset Filters
        </button>
      </div>

      {/* Camps List Grid */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse bg-card border border-border-custom rounded-2xl p-6 h-52">
              <div className="h-4 bg-border-custom rounded w-1/3 mb-4 animate-pulse"></div>
              <div className="h-6 bg-border-custom rounded w-3/4 mb-3 animate-pulse"></div>
              <div className="h-4 bg-border-custom rounded w-1/2 mb-6 animate-pulse"></div>
              <div className="h-8 bg-background rounded w-full animate-pulse"></div>
            </div>
          ))}
        </div>
      ) : filteredCamps.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border-custom p-12 text-center shadow-sm">
          <svg className="w-12 h-12 text-muted-custom mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-lg font-semibold text-foreground">No Camps Scheduled</h3>
          <p className="text-sm text-muted-custom mt-1 max-w-sm mx-auto">
            Try adjusting your search filters or check back later for newly announced drives.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCamps.map((camp) => {
            const isRegistered = userRegistrations.includes(camp.id);
            const isFull = camp.registered >= camp.slots;
            
            return (
              <div
                key={camp.id}
                className="bg-card rounded-2xl border border-border-custom p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/10 text-red-505">
                      {camp.date}
                    </span>
                    <span className="text-xs text-muted-custom font-medium">ID: {camp.id}</span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground leading-tight">{camp.name}</h3>
                  <div className="mt-3 flex items-start gap-2 text-foreground/80 text-sm">
                    <svg className="w-4 h-4 text-muted-custom mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>{camp.location}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border-custom/50 flex flex-col gap-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-custom">Capacity & Occupancy</span>
                    <span className="font-semibold text-foreground">
                      {camp.registered} / {camp.slots} slots taken
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-background rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-300 ${isFull ? "bg-red-650" : "bg-red-500"}`}
                      style={{ width: `${Math.min((camp.registered / camp.slots) * 100, 100)}%` }}
                    ></div>
                  </div>

                  <button
                    onClick={() => handleRegister(camp.id)}
                    disabled={isRegistered || isFull}
                    className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors text-center focus:outline-none cursor-pointer ${
                      isRegistered
                        ? "bg-background text-muted-custom border border-border-custom cursor-not-allowed"
                        : isFull
                        ? "bg-red-500/10 text-red-500/40 cursor-not-allowed border border-red-500/10"
                        : "bg-red-600 hover:bg-red-700 text-white shadow-sm"
                    }`}
                  >
                    {isRegistered ? "Registered" : isFull ? "Camp Full" : "Register / Book Slot"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
