"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const syncUser = useMutation(api.users.syncUser);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get session from Better Auth API
        console.log("Auth callback: Fetching session...");
        const response = await fetch("/api/auth/session");
        const data = await response.json();
        console.log("Auth callback: Session response:", data);
        
        if (data?.session?.user) {
          console.log("Auth callback: Syncing user to Convex:", {
            email: data.session.user.email,
            name: data.session.user.name
          });
          
          // Sync user to Convex
          await syncUser({
            email: data.session.user.email || "",
            name: data.session.user.name || "",
            image: data.session.user.image || undefined,
          });
          
          console.log("Auth callback: User synced successfully, redirecting to dashboard");
          
          // Redirect to dashboard
          const redirectTo = searchParams.get("redirectTo") || "/dashboard";
          router.push(redirectTo);
        } else {
          console.error("Auth callback: No session found in response");
          setError("Authentication failed. Please try again.");
          setTimeout(() => router.push("/signin"), 2000);
        }
      } catch (error) {
        console.error("Auth callback error:", error);
        setError("Failed to complete authentication. Please try again.");
        setTimeout(() => router.push("/signin"), 2000);
      }
    };

    handleCallback();
  }, [syncUser, router, searchParams]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2 text-red-600">Error</h2>
          <p className="text-muted-foreground">{error}</p>
          <p className="text-sm text-muted-foreground mt-2">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-2">Completing sign in...</h2>
        <p className="text-muted-foreground">Please wait while we set up your account</p>
        <div className="mt-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    </div>
  );
}