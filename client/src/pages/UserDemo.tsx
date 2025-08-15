import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, GraduationCap, Crown, LogIn } from "lucide-react";

interface DemoUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  description: string;
  features: string[];
}

export default function UserDemo() {
  const [selectedUser, setSelectedUser] = useState<DemoUser | null>(null);

  const demoUsers: DemoUser[] = [
    {
      id: "user_001",
      email: "john.student@school.edu",
      firstName: "John",
      lastName: "Smith",
      role: "student",
      description: "High school student in Grade 10-A",
      features: [
        "View attendance records",
        "Check assignments and grades",
        "Read school announcements",
        "Access class schedule",
        "Message teachers and parents"
      ]
    },
    {
      id: "user_002", 
      email: "mary.teacher@school.edu",
      firstName: "Mary",
      lastName: "Johnson",
      role: "teacher",
      description: "Mathematics teacher for Grade 10",
      features: [
        "Manage class attendance",
        "Create and grade assignments",
        "Communicate with parents",
        "Track student progress",
        "Post class announcements"
      ]
    },
    {
      id: "user_003",
      email: "admin@school.edu", 
      firstName: "School",
      lastName: "Administrator",
      role: "admin",
      description: "System administrator with full access",
      features: [
        "System overview and analytics",
        "User and role management",
        "Fee collection tracking",
        "Generate reports",
        "Manage all school operations"
      ]
    }
  ];

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "student":
        return <GraduationCap className="h-6 w-6 text-blue-600" />;
      case "teacher":
        return <User className="h-6 w-6 text-green-600" />;
      case "admin":
        return <Crown className="h-6 w-6 text-purple-600" />;
      default:
        return <User className="h-6 w-6 text-gray-600" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "student":
        return "bg-blue-100 text-blue-800";
      case "teacher":
        return "bg-green-100 text-green-800";
      case "admin":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const simulateLogin = (user: DemoUser) => {
    // In real application, this would redirect to the authentication provider
    // with the user's credentials pre-filled or selected
    alert(`In a real application, this would log you in as:\n\nName: ${user.firstName} ${user.lastName}\nEmail: ${user.email}\nRole: ${user.role}\n\nYou would then be automatically redirected to your ${user.role} dashboard.`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">SmartSchool Connect</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">Role-Based Authentication Demo</h2>
          <p className="text-gray-600 max-w-3xl mx-auto">
            This demonstrates how different users access their respective dashboards based on their authenticated credentials and assigned roles.
            Each user can only access features appropriate to their role.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          {demoUsers.map((user) => (
            <Card 
              key={user.id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                selectedUser?.id === user.id ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => setSelectedUser(user)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getRoleIcon(user.role)}
                    <div>
                      <CardTitle className="text-lg">{user.firstName} {user.lastName}</CardTitle>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                  </div>
                  <Badge className={getRoleColor(user.role)}>
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 mb-4">{user.description}</p>
                <div className="space-y-1">
                  <p className="font-medium text-sm">Dashboard Features:</p>
                  {user.features.slice(0, 3).map((feature, index) => (
                    <p key={index} className="text-xs text-gray-600">• {feature}</p>
                  ))}
                  {user.features.length > 3 && (
                    <p className="text-xs text-gray-500">+ {user.features.length - 3} more features</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {selectedUser && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                {getRoleIcon(selectedUser.role)}
                <span>{selectedUser.firstName} {selectedUser.lastName} - {selectedUser.role.charAt(0).toUpperCase() + selectedUser.role.slice(1)} Dashboard Preview</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-semibold mb-3">User Information</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Name:</strong> {selectedUser.firstName} {selectedUser.lastName}</p>
                    <p><strong>Email:</strong> {selectedUser.email}</p>
                    <p><strong>Role:</strong> <Badge className={getRoleColor(selectedUser.role)}>{selectedUser.role}</Badge></p>
                    <p><strong>Description:</strong> {selectedUser.description}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Available Features</h4>
                  <ul className="space-y-1 text-sm">
                    {selectedUser.features.map((feature, index) => (
                      <li key={index} className="text-gray-700">• {feature}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t">
                <Button 
                  onClick={() => simulateLogin(selectedUser)}
                  className="w-full md:w-auto"
                  size="lg"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Simulate Login as {selectedUser.firstName}
                </Button>
                <p className="text-xs text-gray-500 mt-2">
                  * In production, users would authenticate with their own credentials through the secure login system
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>How Role-Based Authentication Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 mb-2">1</div>
                <h4 className="font-semibold mb-2">User Authentication</h4>
                <p className="text-sm text-gray-600">Users log in with their unique credentials (email/password or OAuth)</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600 mb-2">2</div>
                <h4 className="font-semibold mb-2">Role Verification</h4>
                <p className="text-sm text-gray-600">System verifies user role from database and validates permissions</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 mb-2">3</div>
                <h4 className="font-semibold mb-2">Dashboard Access</h4>
                <p className="text-sm text-gray-600">User is automatically redirected to their role-specific dashboard</p>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">Security Features:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• <strong>Protected Routes:</strong> Each dashboard is protected by role-based access control</li>
                <li>• <strong>API Security:</strong> Backend APIs verify user authentication and role permissions</li>
                <li>• <strong>Automatic Redirection:</strong> Users are redirected to appropriate dashboards based on their role</li>
                <li>• <strong>Access Denial:</strong> Unauthorized access attempts are blocked with proper error messages</li>
                <li>• <strong>Session Management:</strong> Secure session handling with automatic logout on token expiry</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}