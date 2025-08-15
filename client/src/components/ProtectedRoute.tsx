import { useEffect, ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: string[];
  redirectTo?: string;
}

export default function ProtectedRoute({ 
  children, 
  allowedRoles, 
  redirectTo = "/" 
}: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        toast({
          title: "Authentication Required",
          description: "Please log in to access this page.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 1000);
        return;
      }

      if (user && !allowedRoles.includes(user.role)) {
        toast({
          title: "Access Denied",
          description: `This page is restricted to ${allowedRoles.join(", ")} users only.`,
          variant: "destructive",
        });
        
        // Redirect to appropriate dashboard based on user role
        setTimeout(() => {
          switch (user.role) {
            case "student":
              setLocation("/student");
              break;
            case "teacher":
              setLocation("/teacher");
              break;
            case "admin":
              setLocation("/admin");
              break;
            case "super_admin":
              setLocation("/super-admin");
              break;
            default:
              setLocation(redirectTo);
          }
        }, 1500);
      }
    }
  }, [user, isLoading, isAuthenticated, allowedRoles, setLocation, toast, redirectTo]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
          <p className="text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">
            You don't have permission to access this page.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Required roles: {allowedRoles.join(", ")}
          </p>
          <p className="text-sm text-gray-500">
            Your role: {user?.role}
          </p>
          <p className="text-sm text-gray-500 mt-4">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}