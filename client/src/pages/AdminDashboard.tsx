import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts'
import { Users, GraduationCap, BookOpen, ClipboardCheck, Bell, TrendingUp, AlertTriangle, CheckCircle, UserCheck, Calendar, MessageSquare, Settings, LogOut, User, XCircle, Search, Filter, Shield, ShieldCheck, Receipt } from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { dashboardAPI, userAPI, adminAPI, studentAPI, teacherAPI, attendanceAPI, assignmentAPI, notificationAPI } from "@/lib/api"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { useLocation } from "wouter"
import { ConfirmationDialog } from "@/components/ConfirmationDialog"
import { useUndoToast } from "@/components/UndoToast"

interface DashboardStats {
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  todayAttendance: number;
  pendingAssignments: number;
  recentNotifications: number;
  systemHealth: string;
}

interface UserStats {
  totalUsers: number;
  activeUsers: number;
  verifiedUsers: number;
  inactiveUsers: number;
  admins: number;
  teachers: number;
  students: number;
}

interface RecentActivity {
  id: number;
  type: string;
  description: string;
  user: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error' | 'info';
}

export default function AdminDashboard() {
  const { toast } = useToast()
  const { showUndoToast } = useUndoToast()
  const queryClient = useQueryClient()
  const [selectedTab, setSelectedTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [location, setLocation] = useLocation()
  const [systemAccessPopup, setSystemAccessPopup] = useState(false)
  

  
  // Confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean
    title: string
    description: string
    action: () => void
    isLoading: boolean
    variant?: "default" | "destructive"
  }>({
    open: false,
    title: "",
    description: "",
    action: () => {},
    isLoading: false
  })
  
  // Helper functions
  const showConfirmation = (title: string, description: string, action: () => void, variant?: "default" | "destructive") => {
    setConfirmDialog({
      open: true,
      title,
      description,
      action,
      isLoading: false,
      variant
    })
  }

  const executeAction = async () => {
    setConfirmDialog(prev => ({ ...prev, isLoading: true }))
    try {
      await confirmDialog.action()
      setConfirmDialog(prev => ({ ...prev, open: false, isLoading: false }))
    } catch (error) {
      setConfirmDialog(prev => ({ ...prev, isLoading: false }))
      toast({
        title: "Error",
        description: "Action failed. Please try again.",
        variant: "destructive"
      })
    }
  }

  const saveWithUndo = (actionType: string, data: any, undoAction: () => void, successMessage: string) => {
    showUndoToast({
      message: successMessage,
      onUndo: undoAction
    })
  }
  
  // Mock admin status (in production, this would be fetched from API)
  const isPresentToday = true // Admin can manually toggle or auto-detect
  const statusColor = isPresentToday ? 'text-green-600' : 'text-red-600'
  const statusIcon = isPresentToday ? CheckCircle : XCircle
  const StatusIcon = statusIcon

  // Fetch dashboard data
  const { data: dashboardStats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
    queryFn: () => dashboardAPI.getQuickStats()
  })

  const { data: userStats, isLoading: userStatsLoading } = useQuery<UserStats>({
    queryKey: ['/api/users/stats'],
    queryFn: () => userAPI.getUserStats()
  })

  const { data: recentActivities, isLoading: activitiesLoading } = useQuery<RecentActivity[]>({
    queryKey: ['/api/dashboard/recent-activities'],
    queryFn: () => dashboardAPI.getRecentActivities()
  })

  const { data: systemHealth } = useQuery({
    queryKey: ['/api/dashboard/system-health'],
    queryFn: () => dashboardAPI.getSystemHealth()
  })

  const { data: allUsers, isLoading: usersLoading } = useQuery({
    queryKey: ['/api/users'],
    queryFn: () => userAPI.getAllUsers()
  })

  const { data: allStudents } = useQuery({
    queryKey: ['/api/students'],
    queryFn: () => studentAPI.getAllStudents()
  })

  const { data: allTeachers } = useQuery({
    queryKey: ['/api/teachers'],
    queryFn: () => teacherAPI.getAllTeachers()
  })

  const { data: assignmentStats } = useQuery({
    queryKey: ['/api/assignments/stats'],
    queryFn: () => assignmentAPI.getAssignmentStats()
  })

  const { data: notificationStats } = useQuery({
    queryKey: ['/api/notifications/stats'],
    queryFn: () => notificationAPI.getNotificationStats()
  })

  // Mock data for charts (replace with real data from APIs)
  const attendanceData = [
    { name: 'Mon', attendance: 85 },
    { name: 'Tue', attendance: 90 },
    { name: 'Wed', attendance: 78 },
    { name: 'Thu', attendance: 92 },
    { name: 'Fri', attendance: 88 },
    { name: 'Sat', attendance: 95 },
  ]

  const performanceData = [
    { name: 'Excellent', value: 25, color: '#00C49F' },
    { name: 'Good', value: 35, color: '#0088FE' },
    { name: 'Average', value: 30, color: '#FFBB28' },
    { name: 'Below Average', value: 10, color: '#FF8042' }
  ]

  const enrollmentTrend = [
    { month: 'Jan', students: 120, teachers: 12 },
    { month: 'Feb', students: 125, teachers: 13 },
    { month: 'Mar', students: 130, teachers: 13 },
    { month: 'Apr', students: 128, teachers: 14 },
    { month: 'May', students: 135, teachers: 15 },
    { month: 'Jun', students: 142, teachers: 15 }
  ]

  if (statsLoading || userStatsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen dashboard-admin">
      <div className="space-y-6 p-6">
      {/* Header with Status and Search */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <User className="h-6 w-6 text-muted-foreground" />
                <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <StatusIcon className={`h-4 w-4 ${statusColor}`} />
                <Badge variant={isPresentToday ? "default" : "destructive"} className="text-xs">
                  {isPresentToday ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          </div>
        <div className="flex items-center space-x-2">
          <Badge variant={systemHealth?.status === 'healthy' ? 'default' : 'destructive'}>
            {systemHealth?.status === 'healthy' ? '🟢 System Healthy' : '🔴 System Issues'}
          </Badge>
          <Button 
            variant="outline" 
            className="shadow-sm"
            onClick={() => setSystemAccessPopup(!systemAccessPopup)}
          >
            <Settings className="h-4 w-4 mr-2" />
            System Access
          </Button>
          <Button 
            onClick={() => setLocation("/fee-management")}
            data-testid="button-fee-management"
          >
            <Receipt className="h-4 w-4 mr-2" />
            Fee Management
          </Button>
          <Button 
            onClick={() => setLocation("/overdue-payment-management")}
            variant="outline"
            className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
            data-testid="button-overdue-management"
          >
            <AlertTriangle className="h-4 w-4 mr-2" />
            Overdue Management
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
        
        {/* Administrative Search Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              System-wide Search & Administration
            </CardTitle>
            <CardDescription>Search users, students, teachers, assignments, attendance records, or system logs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="Search by User ID, Name, Email, Assignment, Attendance Record, or System Log..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={() => {
                  // Mock administrative search functionality
                  toast({
                    title: "Administrative Search",
                    description: `Searching system records for: ${searchQuery}`
                  })
                }}
              >
                <Search className="h-4 w-4 mr-2" />
                Search All
              </Button>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Advanced Filter
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userStats?.totalUsers || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{userStats?.activeUsers || 0} active users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allStudents?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Across all classes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allTeachers?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Active faculty members
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Assignments</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignmentStats?.pendingAssignments || 0}</div>
            <p className="text-xs text-muted-foreground">
              Due this week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">Dashboard</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="classes">Classes</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Attendance Chart */}
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Weekly Attendance Overview</CardTitle>
                <CardDescription>
                  Student attendance rates for the current week
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={attendanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="attendance" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>
                  Latest system activities and updates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-8">
                  {activitiesLoading ? (
                    <div className="text-center text-sm text-muted-foreground">
                      Loading activities...
                    </div>
                  ) : recentActivities && recentActivities.length > 0 ? (
                    recentActivities.slice(0, 5).map((activity) => (
                      <div key={activity.id} className="flex items-center">
                        <div className="space-y-1">
                          <p className="text-sm font-medium leading-none">
                            {activity.description}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {activity.user} • {format(new Date(activity.timestamp), 'MMM dd, HH:mm')}
                          </p>
                        </div>
                        <div className="ml-auto">
                          <Badge 
                            variant={activity.status === 'success' ? 'default' : 
                                   activity.status === 'error' ? 'destructive' : 'secondary'}
                          >
                            {activity.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-sm text-muted-foreground">
                      No recent activities
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance & Enrollment Charts */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Student Performance Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={performanceData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {performanceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Enrollment Trend</CardTitle>
                <CardDescription>Student and teacher enrollment over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={enrollmentTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="students" stroke="#8884d8" strokeWidth={2} />
                    <Line type="monotone" dataKey="teachers" stroke="#82ca9d" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>User Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Users</span>
                    <Badge>{userStats?.totalUsers || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Users</span>
                    <Badge variant="secondary">{userStats?.activeUsers || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Verified Users</span>
                    <Badge variant="outline">{userStats?.verifiedUsers || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Admins</span>
                    <Badge variant="destructive">{userStats?.admins || 0}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Role Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Students</span>
                    <Badge>{userStats?.students || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Teachers</span>
                    <Badge variant="secondary">{userStats?.teachers || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Administrators</span>
                    <Badge variant="outline">{userStats?.admins || 0}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>User Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button className="w-full" variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    Manage Users
                  </Button>
                  <Button className="w-full" variant="outline">
                    <UserCheck className="h-4 w-4 mr-2" />
                    Add New User
                  </Button>
                  <Button className="w-full" variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    User Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Classes & Timetables Tab */}
        <TabsContent value="classes" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Class Management</CardTitle>
                <CardDescription>Manage teacher-class allocation and timetables</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{allTeachers?.length || 15}</div>
                    <p className="text-sm text-muted-foreground">Total Teachers</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">24</div>
                    <p className="text-sm text-muted-foreground">Active Classes</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">180</div>
                    <p className="text-sm text-muted-foreground">Weekly Hours</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button>Assign Teacher to Class</Button>
                  <Button variant="outline">Modify Timetable</Button>
                  <Button variant="outline">View Schedule</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Assignment Oversight</CardTitle>
                <CardDescription>Monitor all assignments and student submissions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{assignmentStats?.totalAssignments || 25}</div>
                    <p className="text-sm text-muted-foreground">Total Assignments</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{assignmentStats?.pendingAssignments || 8}</div>
                    <p className="text-sm text-muted-foreground">Pending</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">78%</div>
                    <p className="text-sm text-muted-foreground">Submission Rate</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">5</div>
                    <p className="text-sm text-muted-foreground">Late Submissions</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium">Assignments by Class Standard</h4>
                  
                  {/* Class 6 */}
                  <div className="border rounded-lg p-3">
                    <h5 className="font-medium text-sm mb-2">Class 6 (Grade 6)</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span>English Essay - Class 6A</span>
                        <Badge variant="outline">18/20 submitted</Badge>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span>Math Problems - Class 6B</span>
                        <Badge>20/22 submitted</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Class 7 */}
                  <div className="border rounded-lg p-3">
                    <h5 className="font-medium text-sm mb-2">Class 7 (Grade 7)</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span>Science Project - Class 7A</span>
                        <Badge variant="destructive">3 overdue</Badge>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span>History Assignment - Class 7B</span>
                        <Badge>15/18 submitted</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Class 8 */}
                  <div className="border rounded-lg p-3">
                    <h5 className="font-medium text-sm mb-2">Class 8 (Grade 8)</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span>Math Quiz - Class 8A</span>
                        <Badge>19/20 submitted</Badge>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span>Physics Lab Report - Class 8B</span>
                        <Badge variant="destructive">2 overdue</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Class 9 */}
                  <div className="border rounded-lg p-3">
                    <h5 className="font-medium text-sm mb-2">Class 9 (Grade 9)</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span>Chemistry Assignment - Class 9A</span>
                        <Badge>22/25 submitted</Badge>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span>Literature Review - Class 9B</span>
                        <Badge>20/23 submitted</Badge>
                      </div>
                    </div>
                  </div>
                </div>
                <Button>View All Assignments</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Attendance Monitoring</CardTitle>
                <CardDescription>Real-time and historical attendance tracking</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">89%</div>
                    <p className="text-sm text-muted-foreground">Today's Attendance</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">12</div>
                    <p className="text-sm text-muted-foreground">Students Absent</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">3</div>
                    <p className="text-sm text-muted-foreground">Late Arrivals</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">5</div>
                    <p className="text-sm text-muted-foreground">Low Attendance (&lt;75%)</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Attendance Alerts</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-2 bg-red-50 rounded">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <span className="text-sm">Class 8B: 10 students absent today</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-yellow-50 rounded">
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm">John Doe: Attendance below 75% this month</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button>Export Reports</Button>
                  <Button variant="outline">View Trends</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Communication Center</CardTitle>
                <CardDescription>Messages from teachers and upper administrative roles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold">8</div>
                    <p className="text-sm text-muted-foreground">Unread Messages</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">156</div>
                    <p className="text-sm text-muted-foreground">WhatsApp Sent</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">89</div>
                    <p className="text-sm text-muted-foreground">Push Notifications</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Recent Messages (Teachers & Upper Roles Only)</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <div>
                        <span className="text-sm font-medium">Super Admin - District Office</span>
                        <p className="text-xs text-muted-foreground">Budget approval required for new computer lab equipment</p>
                      </div>
                      <Badge>New</Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <div>
                        <span className="text-sm font-medium">Teacher - Alice Johnson</span>
                        <p className="text-xs text-muted-foreground">Class 8A needs additional resources for science lab</p>
                      </div>
                      <Badge>New</Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <div>
                        <span className="text-sm font-medium">Admin - John Wilson</span>
                        <p className="text-xs text-muted-foreground">Coordination needed for upcoming parent-teacher meeting</p>
                      </div>
                      <Badge variant="outline">Read</Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <div>
                        <span className="text-sm font-medium">Teacher - Michael Brown</span>
                        <p className="text-xs text-muted-foreground">Request for extended deadline for Class 7B math assignment</p>
                      </div>
                      <Badge variant="outline">Read</Badge>
                    </div>
                  </div>
                  <div className="mt-3 p-2 bg-blue-50 rounded text-sm">
                    <p className="text-blue-700">ℹ️ Note: Admin only receives messages from Teachers, Admins, and Super Admins. Student and parent communications are handled through appropriate channels.</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button>Send Announcement</Button>
                  <Button variant="outline">Emergency Alert</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>System Analytics</CardTitle>
                <CardDescription>Comprehensive system performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center text-muted-foreground">
                  Analytics dashboard will be available soon with detailed insights.
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Notification Management</CardTitle>
                <CardDescription>Manage system-wide notifications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Notifications</span>
                    <Badge>{notificationStats?.totalNotifications || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending</span>
                    <Badge variant="secondary">{notificationStats?.pendingNotifications || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Sent</span>
                    <Badge variant="outline">{notificationStats?.sentNotifications || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Failed</span>
                    <Badge variant="destructive">{notificationStats?.failedNotifications || 0}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* System Tab */}
        <TabsContent value="system" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Monitor system performance and health</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>All services operational</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Database connection healthy</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>API Gateway responsive</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    <span>High memory usage detected</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dashboard-access" className="space-y-4">
          <div className="grid gap-3 md:grid-cols-1 lg:grid-cols-3">
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2"
              onClick={() => setLocation('/student-dashboard')}
            >
              <GraduationCap className="h-8 w-8" />
              <div className="text-center">
                <div className="font-medium">Student</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Read & Edit Access
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2"
              onClick={() => setLocation('/teacher-dashboard')}
            >
              <Users className="h-8 w-8" />
              <div className="text-center">
                <div className="font-medium">Teacher</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Read & Edit Access
                </div>
              </div>
            </Button>

            <Button
              variant="default"
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <ShieldCheck className="h-8 w-8" />
              <div className="text-center">
                <div className="font-medium">Admin</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Primary Role
                </div>
              </div>
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* System Access Popup */}
      {systemAccessPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">System Access</h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSystemAccessPopup(false)}
                  className="h-8 w-8 p-0"
                >
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="space-y-4">
                <div className="grid gap-3">
                  {/* Admin can access Teacher and Student dashboards (downstream roles) */}
                  <Button 
                    variant="outline" 
                    className="w-full justify-start h-12"
                    onClick={() => {
                      setLocation('/teacher-dashboard')
                      setSystemAccessPopup(false)
                    }}
                  >
                    <Users className="h-5 w-5 mr-3" />
                    <div className="text-left">
                      <div className="font-medium">Teacher Dashboard</div>
                      <div className="text-xs text-muted-foreground">Teaching interface</div>
                    </div>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full justify-start h-12"
                    onClick={() => {
                      setLocation('/student-dashboard')
                      setSystemAccessPopup(false)
                    }}
                  >
                    <GraduationCap className="h-5 w-5 mr-3" />
                    <div className="text-left">
                      <div className="font-medium">Student Dashboard</div>
                      <div className="text-xs text-muted-foreground">Student portal view</div>
                    </div>
                  </Button>
                </div>
                
                <hr className="my-4" />
                
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-3">
                    Quick access to different system dashboards
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSystemAccessPopup(false)}
                    className="w-full"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}
        title={confirmDialog.title}
        description={confirmDialog.description}
        onConfirm={executeAction}
        isLoading={confirmDialog.isLoading}
        variant={confirmDialog.variant}
      />
      </div>
    </div>
  )
}