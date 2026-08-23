"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface SimpleDraftAuthCheckProps {
  children: React.ReactNode;
}

export default function SimpleDraftAuthCheck({ children }: SimpleDraftAuthCheckProps) {
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const response = await fetch("/api/posts/drafts/auth-check", {
          method: "GET",
          credentials: "include",
        });

        const result = await response.json();
        setIsAuthorized(result.authorized === true);
      } catch (error) {
        console.error("Draft access check error:", error);
        setIsAuthorized(false);
      }
    };

    checkAccess();
  }, []);

  if (isAuthorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
          <p className="mt-2 text-sm text-gray-600">Checking access...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Restricted</h2>
          <p className="text-gray-600 mb-6">
            Draft management is restricted to signed-in blog users.
          </p>
          <button
            onClick={() => router.push("/admin/home")}
            className="w-full px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
          >
            Back to Admin Home
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
