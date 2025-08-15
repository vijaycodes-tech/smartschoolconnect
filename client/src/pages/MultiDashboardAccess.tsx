import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, GraduationCap, UserCheck, Shield, Settings, LogOut, User, CheckCircle } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"

import StudentDashboard from "./StudentDashboard"
import TeacherDashboard from "./TeacherDashboard"
import AdminDashboard from "./AdminDashboard"
import SuperAdminDashboard from "./SuperAdminDashboard"

// Define role hierarchy and access levels
const ROLE_HIERARCHY = {
  student: {
    level: 1,
    accessibleRoles: ['student'],
    name: 'Student',
    icon: GraduationCap,
    color: 'bg-blue-100 text-blue-800'
  },
  teacher: {
    level: 2,
    accessibleRoles: ['student', 'teacher'],
    name: 'Teacher',
    icon: UserCheck,
    color: 'bg-green-100 text-green-800'
  },
  admin: {
    level: 3,
    accessibleRoles: ['student', 'teacher', 'admin'],
    name: 'Admin',
    icon: Users,
    color: 'bg-orange-100 text-orange-800'
  },
  super_admin: {
    level: 4,
    accessibleRoles: ['student', 'teacher', 'admin', 'super_admin'],
    name: 'Super Admin',
    icon: Shield,
    color: 'bg-purple-100 text-purple-800'
  }
}

interface MultiDashboardAccessProps {
  userRole?: string;
}

export default function MultiDashboardAccess({ userRole: propUserRole }: MultiDashboardAccessProps) {
  const { user } = useAuth()
  const [selectedDashboard, setSelectedDashboard] = useState("")
  const [isActive] = useState(true)

  // Use prop role or fallback to user role, default to 'student'
  const currentUserRole = propUserRole || user?.role || 'student'
  const currentRoleConfig = ROLE_HIERARCHY[currentUserRole as keyof typeof ROLE_HIERARCHY] || ROLE_HIERARCHY.student
  const accessibleRoles = currentRoleConfig.accessibleRoles

  // Set initial dashboard based on user's primary role
  useEffect(() => {
    if (!selectedDashboard && currentUserRole) {
      setSelectedDashboard(currentUserRole)
    }
  }, [currentUserRole, selectedDashboard])

  const getCurrentDashboard = () => {
    switch (selectedDashboard) {
      case 'student':
        return <StudentDashboard />
      case 'teacher':
        return <TeacherDashboard />
      case 'admin':
        return <AdminDashboard />
      case 'super_admin':
        return <SuperAdminDashboard />
      default:
        return <StudentDashboard />
    }
  }

  const getRoleIcon = (role: string) => {
    const config = ROLE_HIERARCHY[role as keyof typeof ROLE_HIERARCHY]
    const IconComponent = config?.icon || GraduationCap
    return <IconComponent className="h-4 w-4" />
  }

  const getRoleColor = (role: string) => {
    return ROLE_HIERARCHY[role as keyof typeof ROLE_HIERARCHY]?.color || 'bg-gray-100 text-gray-800'
  }

  const getRoleName = (role: string) => {
    return ROLE_HIERARCHY[role as keyof typeof ROLE_HIERARCHY]?.name || 'Unknown'
  }

  return (
    <div className="space-y-6 p-6">
      {/* Clean Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Multi-Dashboard Access - {user?.firstName} {user?.lastName}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <Badge variant="default" className={currentRoleConfig.color}>
                {getRoleIcon(currentUserRole)}
                <span className="ml-1">Primary Role: {currentRoleConfig.name}</span>
              </Badge>
              <Badge variant="outline" className="text-xs ml-2">
                Active
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button 
            variant="destructive" 
            size="sm"
            onClick={() => window.location.href = '/api/logout'}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Tabbed Interface */}
      <Tabs defaultValue="dashboards" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="dashboards">Dashboard Selection</TabsTrigger>
          <TabsTrigger value="access-info">Access Information</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboards" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Select Dashboard</CardTitle>
              <CardDescription>
                Choose any dashboard you have access to based on your role hierarchy.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                {accessibleRoles.map((role) => (
                  <Button
                    key={role}
                    variant={selectedDashboard === role ? "default" : "outline"}
                    className="h-auto p-4 flex flex-col items-center gap-2"
                    onClick={() => setSelectedDashboard(role)}
                    disabled={!isActive}
                  >
                    {getRoleIcon(role)}
                    <div className="text-center">
                      <div className="font-medium">{getRoleName(role)}</div>
                      <div className="text-xs text-muted-foreground">
                        {role === currentUserRole ? "Primary Role" : "Accessible"}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access-info" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Your Access Permissions</CardTitle>
              <CardDescription>
                Overview of all dashboards you can access with full read and edit permissions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="default" className={currentRoleConfig.color}>
                    Access Level {currentRoleConfig.level}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Can access {accessibleRoles.length} dashboard(s) with full permissions
                  </span>
                </div>
                
                <div className="grid gap-2">
                  {accessibleRoles.map((role) => (
                    <div key={role} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {getRoleIcon(role)}
                        <div>
                          <div className="font-medium">{getRoleName(role)} Dashboard</div>
                          <div className="text-xs text-muted-foreground">
                            {role === currentUserRole ? "Your primary role" : "Downstream access"}
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        ✓ Read & Edit Access
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Selected Dashboard Content */}
      <div className="border-t pt-6">
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <Badge variant="default" className={getRoleColor(selectedDashboard)}>
              {getRoleIcon(selectedDashboard)}
              <span className="ml-1">Currently Viewing: {getRoleName(selectedDashboard)} Dashboard</span>
            </Badge>
            <Badge variant="outline" className="text-xs">
              Full Access - Read & Edit Permissions
            </Badge>
          </div>
        </div>
        
        {/* Render Selected Dashboard */}
        {getCurrentDashboard()}
      </div>
    </div>
  )
}