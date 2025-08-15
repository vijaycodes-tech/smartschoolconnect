import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { User, GraduationCap, Users, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function RoleSelector() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [selectedRole, setSelectedRole] = useState<string>(user?.role || "student");

  const updateRoleMutation = useMutation({
    mutationFn: async (role: string) => {
      const response = await fetch(`/api/admin/users/${user?.id}/role`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!response.ok) throw new Error("Failed to update role");
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Role Updated Successfully!",
        description: `You are now a ${selectedRole}. Redirecting to your dashboard...`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      
      // Redirect to appropriate dashboard after role change
      setTimeout(() => {
        switch (selectedRole) {
          case "student":
            setLocation("/student");
            break;
          case "teacher":
            setLocation("/teacher");
            break;
          case "admin":
            setLocation("/admin");
            break;
          default:
            setLocation("/");
        }
      }, 1500);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update role",
        variant: "destructive",
      });
    },
  });

  const goToDashboard = (role: string) => {
    switch (role) {
      case "student":
        setLocation("/student");
        break;
      case "teacher":
        setLocation("/teacher");
        break;
      case "admin":
        setLocation("/admin");
        break;
      default:
        setLocation("/");
    }
  };

  const handleRoleUpdate = () => {
    if (selectedRole && selectedRole !== user?.role) {
      updateRoleMutation.mutate(selectedRole);
    } else {
      goToDashboard(selectedRole);
    }
  };

  const roles = [
    { 
      value: "student", 
      label: "Student", 
      icon: GraduationCap, 
      description: "View assignments, grades, attendance, and announcements",
      color: "blue"
    },
    { 
      value: "teacher", 
      label: "Teacher", 
      icon: User, 
      description: "Manage classes, create assignments, track student progress",
      color: "green"
    },
    { 
      value: "admin", 
      label: "Administrator", 
      icon: Users, 
      description: "System administration, user management, and analytics",
      color: "purple"
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">SmartSchool Connect</h1>
          <p className="text-xl text-gray-600 mb-2">
            Welcome, {user?.firstName || user?.email}!
          </p>
          <p className="text-gray-500">
            Current Role: <span className="font-semibold text-blue-600 capitalize">{user?.role}</span>
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Choose Your Dashboard</CardTitle>
            <p className="text-gray-600">Select a role to access the corresponding features</p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {roles.map((role) => (
                <div
                  key={role.value}
                  className={`p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedRole === role.value
                      ? `border-${role.color}-500 bg-${role.color}-50 shadow-lg`
                      : "border-gray-200 hover:border-gray-300 hover:shadow-md"
                  }`}
                  onClick={() => setSelectedRole(role.value)}
                >
                  <div className="text-center">
                    <role.icon className={`h-12 w-12 mx-auto mb-4 ${
                      selectedRole === role.value ? `text-${role.color}-600` : "text-gray-400"
                    }`} />
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">{role.label}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{role.description}</p>
                    
                    {user?.role === role.value && (
                      <div className="mt-3 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full inline-block">
                        Current Role
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Button
                onClick={handleRoleUpdate}
                disabled={updateRoleMutation.isPending}
                size="lg"
                className="px-8 py-3 text-lg font-semibold"
              >
                {updateRoleMutation.isPending ? (
                  "Updating..."
                ) : selectedRole === user?.role ? (
                  <>
                    Go to {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                ) : (
                  `Switch to ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} & Continue`
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-3 text-center">
          <div className="bg-white p-4 rounded-lg shadow">
            <h4 className="font-semibold text-blue-900 mb-2">Student Features</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• View attendance records</li>
              <li>• Check assignments & grades</li>
              <li>• Read announcements</li>
              <li>• Message center</li>
            </ul>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h4 className="font-semibold text-green-900 mb-2">Teacher Features</h4>
            <ul className="text-sm text-green-800 space-y-1">
              <li>• Manage class attendance</li>
              <li>• Create & grade assignments</li>
              <li>• Parent communication</li>
              <li>• Student progress tracking</li>
            </ul>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h4 className="font-semibold text-purple-900 mb-2">Admin Features</h4>
            <ul className="text-sm text-purple-800 space-y-1">
              <li>• System overview & analytics</li>
              <li>• User & role management</li>
              <li>• Fee collection tracking</li>
              <li>• Generate reports</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}