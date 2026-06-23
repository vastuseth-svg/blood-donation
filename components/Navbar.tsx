"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSession, saveSession, getUsers } from "@/lib/mockEngine";
import { useTheme } from "@/components/ThemeProvider";

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [session, setSession] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkSession = () => {
      const sess = getSession();
      if (sess) {
        const users = getUsers();
        const dbUser = users.find(u => u.id === sess.user.id);
        if (dbUser && dbUser.name !== sess.user.name) {
          sess.user.name = dbUser.name;
          saveSession(sess);
        }
      }
      setSession(sess);
    };
    checkSession();

    window.addEventListener("storage", checkSession);
    window.addEventListener("bdms_auth_change", checkSession);
    return () => {
      window.removeEventListener("storage", checkSession);
      window.removeEventListener("bdms_auth_change", checkSession);
    };
  }, []);

  const handleLogout = () => {
    saveSession(null);
    setSession(null);
    window.dispatchEvent(new Event("bdms_auth_change"));
    window.location.href = "/";
  };

  const role = session?.user?.role;
  const isDashboard = /^\/(donor|hospital|staff|medical|admin)($|\/)/.test(pathname);

  const getDashboardLink = () => {
    if (!session) return "/signup";
    if (role === "hospital") return "/hospital";
    if (role === "staff") return "/staff";
    if (role === "medical") return "/medical";
    if (role === "admin") return "/admin";
    return "/donor";
  };

  const getDashboardLabel = () => {
    if (!session) return "Dashboard";
    if (role === "hospital") return "Hospital Portal";
    if (role === "staff") return "Staff Portal";
    if (role === "medical") return "MO Panel";
    if (role === "admin") return "Admin Console";
    const firstName = session.user.name ? session.user.name.split(" ")[0] : "Donor";
    return `Dashboard (${firstName})`;
  };

  // Role-aware sidebar links
  const navLinks = role === "hospital" ? [
    { href: "/hospital", label: "Dashboard" },
    { href: "/hospital/request", label: "Request Blood" },
    { href: "/hospital/compatibility", label: "Cross-Match" },
    { href: "/hospital/track", label: "Order Tracker" }
  ] : role === "staff" ? [
    { href: "/staff", label: "Dashboard" },
    { href: "/staff/checkin", label: "Donor Check-In" },
    { href: "/staff/tests", label: "TTI Lab Tests" },
    { href: "/staff/inventory", label: "Inventory Stock" },
    { href: "/staff/components", label: "Centrifuge" }
  ] : role === "medical" ? [
    { href: "/medical", label: "Oversight Console" },
    { href: "/medical/deferrals", label: "Donor Deferrals" },
    { href: "/medical/emergency", label: "Emergency Orders" },
    { href: "/medical/events", label: "Hemovigilance Logs" }
  ] : role === "admin" ? [
    { href: "/admin", label: "KPI Console" },
    { href: "/admin/users", label: "User Accounts" },
    { href: "/admin/config", label: "Config Rules" },
    { href: "/admin/logs", label: "Audit Logs" }
  ] : role === "donor" ? [
    { href: "/donor", label: "Dashboard" },
    { href: "/donor/book", label: "Book Donation" },
    { href: "/donor/history", label: "Donation History" },
    { href: "/donor/profile", label: "Profile Settings" }
  ] : [
    { href: "/", label: "Home" },
    { href: "/search", label: "Find Blood" },
    { href: "/camps", label: "Donation Camps" },
    { href: "/donor-entry", label: "Become a Donor" }
  ];

  // PUBLIC NAVIGATION BAR (Header style)
  if (!isDashboard) {
    return (
      <nav className="bg-card/85 backdrop-blur-md border-b border-border-custom sticky top-0 z-50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link href="/" className="flex-shrink-0 flex items-center gap-2 hover:opacity-90 transition-opacity">
                <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                </svg>
                <span className="text-lg font-bold tracking-tight text-foreground font-sans">
                  Rakt<span className="text-primary font-black">Seva</span>
                </span>
              </Link>
              
              <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "border-secondary text-foreground font-semibold"
                          : "border-transparent text-muted-custom hover:border-border-custom hover:text-foreground"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </div>
            
            <div className="hidden sm:ml-6 sm:flex sm:items-center sm:gap-4">
              {mounted && (
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg text-muted-custom hover:text-foreground hover:bg-surface-raised transition-all duration-200 focus:outline-none"
                  aria-label="Toggle theme"
                >
                  {theme === "light" ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                    </svg>
                  )}
                </button>
              )}

              {session ? (
                <>
                  <Link
                    href={getDashboardLink()}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-semibold rounded-lg text-white bg-primary hover:bg-primary-hover transition-colors"
                  >
                    {getDashboardLabel()}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center px-4 py-2 border border-border-custom text-sm font-medium rounded-lg text-foreground bg-card hover:bg-surface-raised transition-colors"
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <Link
                  href="/signup"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-semibold rounded-lg text-white bg-primary hover:bg-primary-hover transition-colors"
                >
                  Register / Sign In
                </Link>
              )}
            </div>
            
            <div className="-mr-2 flex items-center sm:hidden gap-2">
              {mounted && (
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg text-muted-custom hover:text-foreground transition-all duration-200 focus:outline-none"
                  aria-label="Toggle theme"
                >
                  {theme === "light" ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                    </svg>
                  )}
                </button>
              )}
              
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-muted-custom hover:text-foreground hover:bg-surface-raised focus:outline-none"
              >
                {isOpen ? (
                  <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {isOpen && (
          <div className="sm:hidden bg-card border-b border-border-custom">
            <div className="pt-2 pb-3 space-y-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium transition-colors ${
                      isActive
                        ? "border-secondary bg-secondary/5 text-secondary font-semibold"
                        : "border-transparent text-muted-custom hover:bg-surface-raised hover:text-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
            <div className="pt-4 pb-3 border-t border-border-custom">
              <div className="flex flex-col gap-2 px-4">
                {session ? (
                  <>
                    <Link
                      href={getDashboardLink()}
                      onClick={() => setIsOpen(false)}
                      className="w-full text-center px-4 py-2 border border-transparent text-base font-semibold rounded-lg text-white bg-primary hover:bg-primary-hover transition-colors"
                    >
                      {getDashboardLabel()}
                    </Link>
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        handleLogout();
                      }}
                      className="w-full text-center px-4 py-2 border border-border-custom text-base font-semibold rounded-lg text-foreground bg-card hover:bg-surface-raised transition-colors"
                    >
                      Log Out
                    </button>
                  </>
                ) : (
                  <Link
                    href="/signup"
                    onClick={() => setIsOpen(false)}
                    className="w-full text-center px-4 py-2 border border-transparent text-base font-semibold rounded-lg text-white bg-primary hover:bg-primary-hover transition-colors"
                  >
                    Register / Sign In
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    );
  }

  // CLINICAL LEFT SIDEBAR LAYOUT FOR DASHBOARD ROUTES
  return (
    <>
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between h-14 px-4 bg-card border-b border-border-custom sticky top-0 z-45 w-full">
        <Link href="/" className="flex items-center gap-2">
          <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
          <span className="text-sm font-bold tracking-tight text-foreground font-sans">
            Rakt<span className="text-primary font-black">Seva</span>
          </span>
        </Link>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 rounded-md text-muted-custom hover:text-foreground focus:outline-none"
          aria-label="Toggle sidebar"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            {isOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Main Sidebar Container */}
      <aside
        className={`fixed top-14 md:top-0 bottom-0 left-0 w-[280px] bg-card border-r border-border-custom z-40 flex flex-col justify-between transition-transform duration-200 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Logo & Workspace */}
          <div className="hidden md:flex items-center gap-2.5 px-6 h-16 border-b border-border-custom bg-card flex-shrink-0">
            <svg className="w-6 h-6 text-primary shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-foreground font-sans">
                Rakt<span className="text-primary font-black">Seva</span>
              </span>
              <span className="text-[10px] text-muted-custom font-medium uppercase tracking-wider -mt-0.5">
                {role === "hospital" ? "Clinical Portal" : role === "staff" ? "Operations Lab" : role === "medical" ? "Medical Oversight" : role === "admin" ? "Admin Console" : "Donor Center"}
              </span>
            </div>
          </div>

          {/* Alerts Pinned (Always top in red for clinical portals) */}
          {role && role !== "donor" && (
            <div className="px-4 pt-4 flex-shrink-0">
              <div className="px-3 py-2 bg-primary/10 border border-primary/20 text-primary rounded-lg text-xs font-bold flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse shrink-0" />
                Live Stock Connection Active
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-1 font-sans">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all duration-150 border-l-4 ${
                    isActive
                      ? "border-secondary bg-secondary/5 text-secondary font-bold"
                      : "border-transparent text-muted-custom hover:bg-surface-raised hover:text-foreground font-medium"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer User & Actions */}
        <div className="border-t border-border-custom p-4 bg-card flex-shrink-0 space-y-3 font-sans">
          {session?.user && (
            <div className="flex items-center gap-3 px-2">
              <div className="w-8 h-8 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-sm font-bold flex items-center justify-center shrink-0">
                {session.user.name ? session.user.name[0] : "U"}
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-foreground truncate">{session.user.name}</span>
                <span className="block text-[10px] text-muted-custom uppercase font-medium tracking-wider truncate">
                  {session.user.role}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1.5">
            {mounted && (
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center p-2 rounded-lg text-muted-custom hover:text-foreground hover:bg-surface-raised border border-border-custom transition-all duration-150 flex-1"
                aria-label="Toggle theme"
              >
                {theme === "light" ? (
                  <span className="text-xs font-semibold flex items-center gap-1.5">🌙 Dark</span>
                ) : (
                  <span className="text-xs font-semibold flex items-center gap-1.5">☀️ Light</span>
                )}
              </button>
            )}
            <button
              onClick={handleLogout}
              className="text-xs font-bold text-error border border-error/20 hover:bg-error/5 py-2 px-3 rounded-lg flex-1 transition-all duration-150"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
