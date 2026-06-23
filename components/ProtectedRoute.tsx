"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getSession } from "@/lib/mockEngine";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: Array<"donor" | "hospital" | "staff" | "admin" | "medical">;
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const session = getSession();
      
      if (!session) {
        // Redirect guest to login with original destination state
        router.push(`/login?message=unauthorized&next=${encodeURIComponent(pathname)}`);
        return;
      }

      const userRole = session.user.role;
      if (!allowedRoles.includes(userRole)) {
        // Logged in user with incorrect role. Redirect them to their own home dashboard
        if (userRole === "hospital") {
          router.push("/hospital");
        } else if (userRole === "staff") {
          router.push("/staff");
        } else if (userRole === "medical") {
          router.push("/medical");
        } else if (userRole === "admin") {
          router.push("/admin");
        } else {
          router.push("/donor");
        }
        return;
      }

      setAuthorized(true);
      setChecking(false);
    };

    checkAuth();
  }, [pathname, allowedRoles, router]);

  if (checking) {
    return (
      <div className="flex-grow flex items-center justify-center p-12 bg-slate-50 min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-red-600 rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500 animate-pulse">Securing route...</p>
        </div>
      </div>
    );
  }

  return authorized ? <>{children}</> : null;
}
