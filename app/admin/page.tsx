"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../lib/store/auth";

const errorMessages: Record<string, string> = {
  access_denied: "This Google account does not have admin access.",
  invalid_state: "Sign in session expired. Please try again.",
  missing_code: "Sign in was cancelled. Please try again.",
  token_exchange_failed: "Google sign in failed. Please try again.",
  not_configured: "Google sign in is not configured on this deployment.",
};

function describeError(code: string | null): string {
  if (!code) return "";
  return (
    errorMessages[code] ?? `Sign in failed: ${code.replace(/_/g, " ")}.`
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const { setUser, setReady } = useAuthStore();

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const params = new URLSearchParams(window.location.search);
      const message = describeError(params.get("error"));
      if (!cancelled && message) {
        setError(message);
      }

      try {
        const response = await fetch("/api/auth/session");
        const data = await response.json();
        if (cancelled) return;
        if (data.user) {
          setUser(data.user);
          router.replace("/admin/home");
        } else {
          setReady(true);
        }
      } catch {
        if (!cancelled) setReady(true);
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [router, setUser, setReady]);

  const handleGoogleSignIn = () => {
    setIsSigningIn(true);
    window.location.href = "/api/auth/google";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">NZMarie Blog Admin</h1>
          <p className="mt-2 text-sm text-gray-600">
            Sign in with your Google account to continue
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isSigningIn}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {isSigningIn ? (
            <>
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-indigo-600"></span>
              Redirecting to Google...
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M4.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l2.66-2.84z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l2.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Sign in with Google
            </>
          )}
        </button>

        <p className="text-center text-xs text-gray-500">
          Only accounts authorized by the site owner can access the dashboard.
        </p>
      </div>
    </div>
  );
}
