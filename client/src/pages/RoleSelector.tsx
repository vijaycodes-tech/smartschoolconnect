import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import AdminRoleManager from "@/components/AdminRoleManager";
import Navigation from "@/components/Navigation";
import Sidebar from "@/components/Sidebar";

export default function RoleSelector() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && user) {
      // Only allow admins to access this page
      if (user.role !== 'admin') {
        toast({
          title: "Access Denied",
          description: "Only administrators can access role management.",
          variant: "destructive",
        });
        
        // Redirect to their appropriate dashboard
        setTimeout(() => {
          switch (user.role) {
            case "student":
              setLocation("/student");
              break;
            case "teacher":
              setLocation("/teacher");
              break;
            default:
              setLocation("/");
          }
        }, 1500);
      }
    }
  }, [user, isLoading, setLocation, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">Only administrators can access this page.</p>
          <p className="text-sm text-gray-500 mt-2">Redirecting you back...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 ml-64">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Role Management</h1>
              <p className="text-gray-600">
                Manage user roles and permissions across the SmartSchool Connect system.
              </p>
            </div>

            <AdminRoleManager />
          </div>
        </main>
      </div>
    </div>
  );
}