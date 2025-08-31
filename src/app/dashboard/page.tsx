"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  
  // Fetch session on mount
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/auth/session");
        const data = await response.json();
        console.log("Dashboard: Session data:", data);
        setSession(data.session);
      } catch (error) {
        console.error("Failed to fetch session:", error);
      } finally {
        setSessionLoading(false);
      }
    };
    
    fetchSession();
  }, []);
  
  // Use email from session to query Convex - SKIP if no email
  const currentUser = useQuery(
    api.users.getCurrentUserProfile, 
    session?.user?.email ? { email: session.user.email } : "skip"
  );

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
  };

  // Redirect to signin if no session after loading
  useEffect(() => {
    if (!sessionLoading && !session) {
      router.push("/signin");
    }
  }, [session, sessionLoading, router]);

  // Show loading while session is being fetched
  if (sessionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Loading...</h2>
          <p className="text-muted-foreground">Checking your session...</p>
        </div>
      </div>
    );
  }

  // No session - redirected by useEffect
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Redirecting...</h2>
          <p className="text-muted-foreground">Please wait</p>
        </div>
      </div>
    );
  }

  // Session exists but waiting for Convex query
  if (session && currentUser === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Loading...</h2>
          <p className="text-muted-foreground">Fetching your profile...</p>
        </div>
      </div>
    );
  }

  // Session exists but user not found in Convex
  if (session && currentUser === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2 text-red-600">Profile Not Found</h2>
          <p className="text-muted-foreground mb-2">
            Your user profile could not be found. This might happen if:
          </p>
          <ul className="text-sm text-muted-foreground mb-4">
            <li>• This is your first time signing in</li>
            <li>• The profile sync didn't complete</li>
          </ul>
          <Button onClick={() => router.push("/signin")} className="mt-4">
            Try Signing In Again
          </Button>
        </div>
      </div>
    );
  }

  // All good - render dashboard
  if (!currentUser) {
    // This shouldn't happen but just in case
    return null;
  }

  // Role-based color mapping
  const roleColors = {
    admin: "destructive",
    client: "secondary", 
    teacher: "default",
    student: "outline"
  } as const;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">Jaagrut Dashboard</h1>
              <Badge variant={roleColors[currentUser.role as keyof typeof roleColors] || "default"}>
                {currentUser.role}
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">
                Welcome, {currentUser.name || currentUser.email}
              </span>
              <Button variant="outline" onClick={handleSignOut}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* User Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>
              Your account details and role information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p className="text-lg">{currentUser.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Name</p>
                <p className="text-lg">{currentUser.name || "Not set"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Role</p>
                <p className="text-lg capitalize">{currentUser.role}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Status</p>
                <p className="text-lg">{currentUser.isActive ? "Active" : "Inactive"}</p>
              </div>
              {currentUser.organizationId && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Organization ID</p>
                  <p className="text-lg">{currentUser.organizationId}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Role-specific content */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Admin Actions */}
          {currentUser.role === "admin" && (
            <Card>
              <CardHeader>
                <CardTitle>Admin Actions</CardTitle>
                <CardDescription>
                  System administration tools
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" variant="outline">
                  Manage Users
                </Button>
                <Button className="w-full" variant="outline">
                  View System Logs
                </Button>
                <Button className="w-full" variant="outline">
                  System Settings
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Client Actions */}
          {currentUser.role === "client" && (
            <Card>
              <CardHeader>
                <CardTitle>Organization Management</CardTitle>
                <CardDescription>
                  Manage your organization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" variant="outline">
                  Organization Users
                </Button>
                <Button className="w-full" variant="outline">
                  Organization Settings
                </Button>
                <Button className="w-full" variant="outline">
                  Reports & Analytics
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Teacher Actions */}
          {currentUser.role === "teacher" && (
            <Card>
              <CardHeader>
                <CardTitle>Teaching Tools</CardTitle>
                <CardDescription>
                  Content and student management
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" variant="outline">
                  Manage Content
                </Button>
                <Button className="w-full" variant="outline">
                  Student Progress
                </Button>
                <Button className="w-full" variant="outline">
                  Create Assessments
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Student Actions */}
          {currentUser.role === "student" && (
            <Card>
              <CardHeader>
                <CardTitle>Learning</CardTitle>
                <CardDescription>
                  Your learning journey
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" variant="outline">
                  My Courses
                </Button>
                <Button className="w-full" variant="outline">
                  Assignments
                </Button>
                <Button className="w-full" variant="outline">
                  Progress Report
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Common Actions for all users */}
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>
                Manage your account preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" variant="outline">
                Edit Profile
              </Button>
              <Button className="w-full" variant="outline">
                Change Password
              </Button>
              <Button className="w-full" variant="outline">
                Notification Settings
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Development Mode Notice */}
        {process.env.NODE_ENV === "development" && (
          <Card className="mt-8 border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20">
            <CardHeader>
              <CardTitle className="text-yellow-800 dark:text-yellow-200">
                Development Mode
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-4">
                Running in development mode with local backend.
              </p>
              <div className="space-y-1 text-xs font-mono">
                <p>Convex: http://127.0.0.1:3210</p>
                <p>User: {currentUser.email}</p>
                <p>Role: {currentUser.role}</p>
                <p>ID: {currentUser._id}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}