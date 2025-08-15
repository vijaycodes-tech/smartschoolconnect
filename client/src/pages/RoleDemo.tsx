import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { useToast } from "@/hooks/use-toast";
import { User, GraduationCap, Users } from "lucide-react";

export default function RoleDemo() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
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
        title: "Success",
        description: "Role updated successfully! Please refresh the page to see changes.",
      });
      // Invalidate user query to refetch with new role
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      // Refresh page after short delay
      setTimeout(() => {
        window.location.reload();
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

  const handleRoleUpdate = () => {
    if (selectedRole && selectedRole !== user?.role) {
      updateRoleMutation.mutate(selectedRole);
    }
  };

  const roles = [
    { value: "student", label: "Student", icon: GraduationCap, description: "Access student dashboard with assignments, grades, and attendance" },
    { value: "teacher", label: "Teacher", icon: User, description: "Manage classes, assignments, and communicate with parents" },
    { value: "admin", label: "Administrator", icon: Users, description: "System administration, user management, and analytics" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">SmartSchool Connect - Role Demo</h1>
          <p className="text-gray-600">
            Switch between different user roles to experience the full platform functionality.
          </p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Current User Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><strong>Name:</strong> {user?.firstName} {user?.lastName}</p>
                <p><strong>Email:</strong> {user?.email}</p>
                <p><strong>Current Role:</strong> <span className="capitalize font-semibold text-blue-600">{user?.role}</span></p>
                <p><strong>User ID:</strong> {user?.id}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Switch Role</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4">
                  {roles.map((role) => (
                    <div
                      key={role.value}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedRole === role.value
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedRole(role.value)}
                    >
                      <div className="flex items-start space-x-3">
                        <role.icon className="h-6 w-6 text-gray-600 mt-1" />
                        <div>
                          <h3 className="font-semibold text-gray-900">{role.label}</h3>
                          <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                        </div>
                        {selectedRole === role.value && (
                          <div className="ml-auto">
                            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={handleRoleUpdate}
                  disabled={updateRoleMutation.isPending || selectedRole === user?.role}
                  className="w-full"
                >
                  {updateRoleMutation.isPending
                    ? "Updating..."
                    : selectedRole === user?.role
                    ? "Already " + selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)
                    : `Switch to ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}`}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dashboard Features Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Student Dashboard</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• View attendance records</li>
                    <li>• Check assignments and grades</li>
                    <li>• Read announcements</li>
                    <li>• Access class schedule</li>
                  </ul>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">Teacher Dashboard</h4>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• Manage class attendance</li>
                    <li>• Create and grade assignments</li>
                    <li>• Communicate with parents</li>
                    <li>• Track student progress</li>
                  </ul>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-purple-900 mb-2">Admin Dashboard</h4>
                  <ul className="text-sm text-purple-800 space-y-1">
                    <li>• System overview and analytics</li>
                    <li>• User and role management</li>
                    <li>• Fee collection tracking</li>
                    <li>• Generate reports</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}