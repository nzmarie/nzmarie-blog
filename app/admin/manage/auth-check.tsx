"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../../lib/store/auth";

interface AuthCheckProps {
  children: React.ReactNode;
}

export default function AuthCheck({ children }: AuthCheckProps) {
  const [status, setStatus] = useState<"checking" | "ok" | "denied">("checking");
  const router = useRouter();
  const { setUser, setReady } = useAuthStore();

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const response = await fetch("/api/auth/session");
        const data = await response.json();
        if (cancelled) return;
        if (data.user) {
          setUser(data.user);
          setReady(true);
          setStatus("ok");
        } else {
          await fetch("/api/auth/logout", { method: "POST" });
          if (cancelled) return;
          setUser(null);
          setReady(true);
          setStatus("denied");
          router.replace("/admin");
        }
      } catch {
        if (!cancelled) setStatus("denied");
      }
    };

    check();

    return () => {
      cancelled = true;
    };
  }, [router, setUser, setReady]);

  if (status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
          <p className="mt-2 text-sm text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-4">
            You need to be logged in to access this page.
          </p>
          <button
            onClick={() => router.push("/admin")}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
