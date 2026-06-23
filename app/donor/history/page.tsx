"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSession, User, getDonations, DonationRecord } from "@/lib/mockEngine";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function DonationHistoryPage() {
  const [user, setUser] = useState<User | null>(null);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDonation, setSelectedDonation] = useState<DonationRecord | null>(null);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session.user);
      const allDons = getDonations().filter(d => d.donorId === session.user.id);
      setDonations(allDons);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-12 bg-background min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-border-custom border-t-red-650 rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-muted-custom animate-pulse">Loading history logs...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const handlePrintCertificate = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <ProtectedRoute allowedRoles={["donor"]}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow text-foreground">
        
        <div className="md:flex md:items-center md:justify-between mb-8">
          <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-red-605 uppercase tracking-widest block mb-1">Voluntary Ledger</span>
            <h1 className="text-3xl font-bold leading-7 text-foreground sm:text-4xl tracking-tight">
              Donation History
            </h1>
            <p className="mt-2 text-sm text-muted-custom">
              Review your voluntary blood donation logs and download accredited medical certificates.
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <Link
              href="/donor"
              className="text-xs font-bold text-muted-custom hover:text-foreground bg-background hover:bg-background/80 border border-border-custom px-4 py-2 rounded-lg transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* History Table */}
        {donations.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border-custom p-12 text-center shadow-sm">
            <svg className="w-12 h-12 text-muted-custom mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-semibold text-foreground">No Donations Logged</h3>
            <p className="text-sm text-muted-custom mt-1 max-w-sm mx-auto">
              You haven't completed any donations with RaktSeva yet. Book an appointment slot to begin your lifesaver journey.
            </p>
            <Link
              href="/donor/book"
              className="mt-6 inline-flex px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold transition-colors"
            >
              Book Slot
            </Link>
          </div>
        ) : (
          <div className="bg-card rounded-2xl border border-border-custom overflow-hidden shadow-sm">
            <table className="min-w-full divide-y divide-border-custom">
              <thead className="bg-background">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Donation ID</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Location</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Units</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Component</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-muted-custom uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-card divide-y divide-border-custom/50">
                {donations.map((don) => (
                  <tr key={don.id} className="hover:bg-background/70 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-mono font-bold text-muted-custom">{don.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-foreground">{don.date}</td>
                    <td className="px-6 py-4 text-sm text-foreground/80 leading-normal">{don.location}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-foreground">{don.units} Unit</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-custom">{don.component}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <button
                        onClick={() => setSelectedDonation(don)}
                        className="inline-flex px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 rounded font-semibold transition-colors cursor-pointer"
                      >
                        View Certificate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Certificate Modal */}
        {selectedDonation && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border-custom rounded-2xl w-full max-w-xl shadow-xl overflow-hidden relative print:p-0 print:border-none print:shadow-none animate-scale-in">
              
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-border-custom/50 flex justify-between items-center bg-background print:hidden">
                <span className="font-bold text-foreground text-sm">Accredited Certificate Preview</span>
                <button
                  onClick={() => setSelectedDonation(null)}
                  className="text-muted-custom hover:text-foreground focus:outline-none cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Certificate Border Frame */}
              <div className="p-8 sm:p-12 text-center" id="printable-certificate">
                <div className="border-4 border-double border-red-600/30 p-6 sm:p-8 rounded-xl flex flex-col items-center bg-card">
                  
                  {/* Badge */}
                  <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center font-extrabold text-xl mb-4 border border-red-500/20">
                    🩸
                  </div>
                  
                  <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Certificate of Voluntary Donation</h2>
                  <p className="text-[10px] text-red-605 font-bold uppercase tracking-widest mt-1">RaktSeva India - Smart Blood Network</p>

                  <div className="my-8 text-foreground/80 text-sm leading-relaxed max-w-sm">
                    This certifies that <strong className="text-foreground text-base">{user.name}</strong> has voluntarily and unremuneratedly donated whole blood units on <strong className="text-foreground">{selectedDonation.date}</strong> at <strong className="text-foreground">{selectedDonation.location}</strong>.
                  </div>

                  <div className="flex justify-between items-end w-full border-t border-border-custom/50 pt-6 text-left mt-4">
                    <div>
                      <span className="block text-[9px] font-bold text-muted-custom uppercase">Donation ID Reference</span>
                      <span className="font-mono text-xs font-bold text-foreground">{selectedDonation.id}</span>
                      <span className="block text-[9px] font-semibold text-muted-custom mt-2">Verified Blood Group: <span className="font-extrabold text-red-500">{user.bloodGroup}</span></span>
                    </div>

                    <div className="text-right flex flex-col items-end">
                      {/* Mock QR code visual using CSS */}
                      <div className="w-12 h-12 bg-background border border-border-custom rounded p-1 mb-2 grid grid-cols-3 gap-0.5">
                        <div className="bg-foreground"></div><div className="bg-background"></div><div className="bg-foreground"></div>
                        <div className="bg-background"></div><div className="bg-foreground"></div><div className="bg-background"></div>
                        <div className="bg-foreground"></div><div className="bg-foreground"></div><div className="bg-foreground"></div>
                      </div>
                      <span className="block text-[8px] font-bold text-muted-custom uppercase">Authorized Registrar</span>
                      <span className="text-[10px] italic font-bold text-foreground/80">Dr. Mayur Bodade</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Actions footer */}
              <div className="bg-background border-t border-border-custom/50 px-6 py-4 flex justify-end gap-3 print:hidden">
                <button
                  onClick={() => setSelectedDonation(null)}
                  className="px-4 py-2 border border-border-custom rounded text-xs font-semibold text-foreground bg-card hover:bg-background transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={handlePrintCertificate}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold transition-colors shadow-sm cursor-pointer"
                >
                  Print / Save PDF
                </button>
              </div>

            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
