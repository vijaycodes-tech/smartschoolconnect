import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { User, GraduationCap, Crown, AlertCircle, Key } from "lucide-react";

export default function AuthDemo() {
  const [selectedRole, setSelectedRole] = useState("student");
  const [username, setUsername] = useState("student123");
  const [language, setLanguage] = useState("English");

  const demoCredentials = {
    student: { username: "student123", password: "password" },
    teacher: { username: "teacher123", password: "password" },
    admin: { username: "admin123", password: "password" }
  };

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

  const handleRoleChange = (role: string) => {
    setSelectedRole(role);
    setUsername(demoCredentials[role as keyof typeof demoCredentials].username);
  };

  const handleLogin = () => {
    // Redirect to the actual Replit authentication
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-blue-500 rounded-xl w-fit">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">SmartSchool Connect</CardTitle>
          <p className="text-gray-600">Sign in to your account</p>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Demo Mode:</strong> This interface demonstrates role-based authentication. 
              In production, users would log in with their actual credentials through the secure authentication system.
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <label className="text-sm font-medium">Username</label>
            <Input 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-gray-100"
              disabled
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Password</label>
            <Input 
              type="password"
              value="••••••••"
              className="bg-gray-100"
              disabled
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Login as</label>
            <Select value={selectedRole} onValueChange={handleRoleChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">
                  <div className="flex items-center space-x-2">
                    <GraduationCap className="h-4 w-4" />
                    <span>Student</span>
                  </div>
                </SelectItem>
                <SelectItem value="teacher">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>Teacher</span>
                  </div>
                </SelectItem>
                <SelectItem value="admin">
                  <div className="flex items-center space-x-2">
                    <Crown className="h-4 w-4" />
                    <span>Admin</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Language / भाषा / భాష</label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Hindi">हिंदी</SelectItem>
                <SelectItem value="Telugu">తెలుగు</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            className="w-full text-white bg-blue-500 hover:bg-blue-600" 
            size="lg"
            onClick={handleLogin}
          >
            <Key className="h-4 w-4 mr-2" />
            Sign In
          </Button>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-3 text-center">Demo Credentials:</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <GraduationCap className="h-4 w-4 text-blue-600" />
                  <span><strong>Student:</strong></span>
                </span>
                <span className="text-gray-600">student123 / password</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-green-600" />
                  <span><strong>Teacher:</strong></span>
                </span>
                <span className="text-gray-600">teacher123 / password</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <Crown className="h-4 w-4 text-purple-600" />
                  <span><strong>Admin:</strong></span>
                </span>
                <span className="text-gray-600">admin123 / password</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">How Role Testing Works:</h4>
            <p className="text-xs text-blue-800 leading-relaxed">
              Since this uses Replit OAuth, all logins authenticate as your Replit account. 
              To test different roles, an admin can change your role through the Role Management panel, 
              or you can use the demo interface to see different role features.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}