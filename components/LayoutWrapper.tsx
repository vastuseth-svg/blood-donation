"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import BloodCellsAnimation from "./BloodCellsAnimation";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isDashboard = /^\/(donor|hospital|staff|medical|admin)($|\/)/.test(pathname);

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-200 relative">
      <BloodCellsAnimation density="medium" />
      <div className={`flex-grow flex ${isDashboard ? "flex-col md:flex-row" : "flex-col"} relative z-10`}>
        <Navbar />
        <div className={`flex-grow flex flex-col min-w-0 ${isDashboard ? "md:pl-[280px]" : ""}`}>
          <main className="flex-grow flex flex-col">
            {children}
          </main>
          {!isDashboard && (
            <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-6 text-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-sm">
                <p>&copy; {new Date().getFullYear()} Agrozone PVT.LTD. Compliant with NBTC guidelines & Indian healthcare standards.</p>
              </div>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}
