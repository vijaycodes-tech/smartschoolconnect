import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts'
import { Users, GraduationCap, BookOpen, ClipboardCheck, Bell, TrendingUp, AlertTriangle, CheckCircle, UserCheck, Calendar, MessageSquare, Settings, LogOut, CreditCard, UserPlus, DollarSign, Shield, User, XCircle, Search, Filter, ShieldCheck, SlidersHorizontal, X } from "lucide-react"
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
  totalRevenue: number;
  pendingPayments: number;
}

interface PaymentStats {
  totalRevenue: number;
  monthlyRevenue: number;
  pendingAmount: number;
  overdueAmount: number;
  paidStudents: number;
  totalStudents: number;
}

export default function SuperAdminDashboard() {
  const { toast } = useToast()
  const { showUndoToast } = useUndoToast()
  const queryClient = useQueryClient()
  const [selectedTab, setSelectedTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [location, setLocation] = useLocation()
  
  // Search and filter states
  const [searchFilters, setSearchFilters] = useState({
    userType: "all", // all, student, teacher, admin
    attendanceStatus: "all", // all, present, absent
    assignmentStatus: "all", // all, completed, pending, overdue
    paymentStatus: "all", // all, paid, pending, overdue
    dateRange: "all", // all, today, week, month
    systemStatus: "all" // all, active, inactive, suspended
  })
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  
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

  // Search and filter functions
  const handleSearch = () => {
    // Trigger search with current query and filters
    queryClient.invalidateQueries({ queryKey: ['/api/students'] })
    queryClient.invalidateQueries({ queryKey: ['/api/teachers'] })
    queryClient.invalidateQueries({ queryKey: ['/api/users'] })
    
    toast({
      title: "Search Applied",
      description: `Filtering results for: "${searchQuery}"`,
    })
  }

  const clearAllFilters = () => {
    setSearchQuery("")
    setSearchFilters({
      userType: "all",
      attendanceStatus: "all",
      assignmentStatus: "all",
      paymentStatus: "all",
      dateRange: "all",
      systemStatus: "all"
    })
    setShowAdvancedFilters(false)
    
    // Refresh data
    queryClient.invalidateQueries({ queryKey: ['/api/students'] })
    queryClient.invalidateQueries({ queryKey: ['/api/teachers'] })
    queryClient.invalidateQueries({ queryKey: ['/api/users'] })
    
    toast({
      title: "Filters Cleared",
      description: "All search filters have been reset.",
    })
  }

  const updateFilter = (key: string, value: string) => {
    setSearchFilters(prev => ({ ...prev, [key]: value }))
  }

  const getActiveFiltersCount = () => {
    return Object.values(searchFilters).filter(value => value !== "all").length
  }
  
  // Mock super admin status (in production, this would be fetched from API)
  const isPresentToday = true // Super Admin can manually toggle or auto-detect
  const statusColor = isPresentToday ? 'text-green-600' : 'text-red-600'
  const statusIcon = isPresentToday ? CheckCircle : XCircle
  const StatusIcon = statusIcon

  // Fetch dashboard stats
  const { data: dashboardStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/dashboard/stats'],
    queryFn: () => dashboardAPI.getDashboardStats()
  })

  const { data: paymentStats } = useQuery({
    queryKey: ['/api/super-admin/payment-stats'],
    queryFn: () => adminAPI.getPaymentStats()
  })

  const { data: userStats, isLoading: userStatsLoading } = useQuery({
    queryKey: ['/api/admin/user-stats'],
    queryFn: () => adminAPI.getUserStats()
  })

  const { data: allStudents } = useQuery({
    queryKey: ['/api/students'],
    queryFn: () => studentAPI.getAllStudents()
  })

  const { data: allTeachers } = useQuery({
    queryKey: ['/api/teachers'],
    queryFn: () => teacherAPI.getAllTeachers()
  })

  // Mock data for charts
  const revenueData = [
    { month: 'Jan', revenue: 12000, expenses: 8000 },
    { month: 'Feb', revenue: 15000, expenses: 9000 },
    { month: 'Mar', revenue: 13500, expenses: 8500 },
    { month: 'Apr', revenue: 16000, expenses: 10000 },
    { month: 'May', revenue: 14500, expenses: 9500 },
    { month: 'Jun', revenue: 17000, expenses: 11000 }
  ]

  const paymentMethodData = [
    { name: 'Online', value: 60, color: '#00C49F' },
    { name: 'Cash', value: 30, color: '#0088FE' },
    { name: 'Cheque', value: 8, color: '#FFBB28' },
    { name: 'Bank Transfer', value: 2, color: '#FF8042' }
  ]

  if (statsLoading || userStatsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen dashboard-superadmin">
      <div className="space-y-6 p-6">
      {/* Header with Status and Search */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <User className="h-6 w-6 text-muted-foreground" />
                <h1 className="text-3xl font-bold tracking-tight">
                  Super Admin Dashboard
                </h1>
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

        {/* Search and Filter Section */}
        <div className="bg-white rounded-lg p-4 shadow-sm border space-y-4">
          {/* Main Search Bar */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                data-testid="search-input"
                placeholder="Search by User ID, Name, Email, Assignment, Attendance Record, or System Log..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button 
              data-testid="button-search"
              onClick={handleSearch}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Search className="h-4 w-4 mr-2" />
              Search All
            </Button>
            
            <Popover open={showAdvancedFilters} onOpenChange={setShowAdvancedFilters}>
              <PopoverTrigger asChild>
                <Button 
                  data-testid="button-advanced-filter"
                  variant="outline"
                  className="relative"
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Advanced Filter
                  {getActiveFiltersCount() > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-2 -right-2 h-5 w-5 text-xs p-0 flex items-center justify-center"
                    >
                      {getActiveFiltersCount()}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Advanced Filters</h4>
                    <Button
                      data-testid="button-clear-filters"
                      variant="outline" 
                      size="sm"
                      onClick={clearAllFilters}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Clear All
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {/* User Type Filter */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">User Type</label>
                      <Select value={searchFilters.userType} onValueChange={(value) => updateFilter('userType', value)}>
                        <SelectTrigger data-testid="select-user-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Users</SelectItem>
                          <SelectItem value="student">Students</SelectItem>
                          <SelectItem value="teacher">Teachers</SelectItem>
                          <SelectItem value="admin">Administrators</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Attendance Status Filter */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Attendance Status</label>
                      <Select value={searchFilters.attendanceStatus} onValueChange={(value) => updateFilter('attendanceStatus', value)}>
                        <SelectTrigger data-testid="select-attendance-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Statuses</SelectItem>
                          <SelectItem value="present">Present Today</SelectItem>
                          <SelectItem value="absent">Absent Today</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Assignment Status Filter */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Assignment Status</label>
                      <Select value={searchFilters.assignmentStatus} onValueChange={(value) => updateFilter('assignmentStatus', value)}>
                        <SelectTrigger data-testid="select-assignment-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Assignments</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="overdue">Overdue</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Payment Status Filter */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Payment Status</label>
                      <Select value={searchFilters.paymentStatus} onValueChange={(value) => updateFilter('paymentStatus', value)}>
                        <SelectTrigger data-testid="select-payment-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Payments</SelectItem>
                          <SelectItem value="paid">Paid</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="overdue">Overdue</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Date Range Filter */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Date Range</label>
                      <Select value={searchFilters.dateRange} onValueChange={(value) => updateFilter('dateRange', value)}>
                        <SelectTrigger data-testid="select-date-range">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Time</SelectItem>
                          <SelectItem value="today">Today</SelectItem>
                          <SelectItem value="week">This Week</SelectItem>
                          <SelectItem value="month">This Month</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* System Status Filter */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">System Status</label>
                      <Select value={searchFilters.systemStatus} onValueChange={(value) => updateFilter('systemStatus', value)}>
                        <SelectTrigger data-testid="select-system-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Statuses</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                          <SelectItem value="suspended">Suspended</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button 
                      data-testid="button-apply-filters"
                      onClick={() => {
                        handleSearch()
                        setShowAdvancedFilters(false)
                      }}
                      className="flex-1"
                    >
                      Apply Filters
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Active Filters Display */}
          {getActiveFiltersCount() > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-600">Active filters:</span>
              {Object.entries(searchFilters).map(([key, value]) => {
                if (value === "all") return null
                return (
                  <Badge 
                    key={key} 
                    variant="secondary" 
                    className="text-xs"
                    data-testid={`filter-badge-${key}`}
                  >
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: {value}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 ml-1 hover:bg-transparent"
                      onClick={() => updateFilter(key, "all")}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                )
              })}
            </div>
          )}
        </div>

      </div>

      {/* Super Admin Quick Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{paymentStats?.totalRevenue?.toLocaleString() || '1,25,000'}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{paymentStats?.pendingAmount?.toLocaleString() || '8,500'}</div>
            <p className="text-xs text-muted-foreground">
              {paymentStats?.totalStudents - paymentStats?.paidStudents || 15} students pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userStats?.totalUsers || 150}</div>
            <p className="text-xs text-muted-foreground">
              {userStats?.activeUsers || 142} active users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round((paymentStats?.paidStudents / paymentStats?.totalStudents) * 100) || 85}%
            </div>
            <p className="text-xs text-muted-foreground">
              {paymentStats?.paidStudents || 85}/{paymentStats?.totalStudents || 100} students paid
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="payments">Financial Management</TabsTrigger>
          <TabsTrigger value="users">Multi-Level Administration</TabsTrigger>
          <TabsTrigger value="system">System & Compliance</TabsTrigger>
          <TabsTrigger value="analytics">Advanced Analytics</TabsTrigger>
          <TabsTrigger value="dashboard-access">Dashboard Access</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Revenue Overview</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#8884d8" />
                    <Bar dataKey="expenses" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Payment Methods</CardTitle>
                <CardDescription>Distribution of payment methods</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <Pie
                      data={paymentMethodData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {paymentMethodData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{paymentStats?.monthlyRevenue?.toLocaleString() || '15,000'}</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">₹{paymentStats?.overdueAmount?.toLocaleString() || '2,300'}</div>
                <p className="text-xs text-muted-foreground">Requires immediate attention</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Payment Actions</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Button size="sm" className="w-full">Send Payment Reminders</Button>
                <Button size="sm" variant="outline" className="w-full">Generate Fee Reports</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <UserPlus className="h-5 w-5 mr-2" />
                  Create Administrators
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full">School Admin</Button>
                <Button className="w-full" variant="outline">District Admin</Button>
                <Button className="w-full" variant="outline">State Admin</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Administrative Levels</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Schools:</span>
                    <Badge>{userStats?.schools || 1}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Districts:</span>
                    <Badge>{userStats?.districts || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Admin Level:</span>
                    <Badge variant="secondary">{userStats?.adminLevel || 'school'}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full">Add Student</Button>
                <Button className="w-full" variant="outline">Add Teacher</Button>
                <Button className="w-full" variant="outline">Add Staff</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Permission Management</CardTitle>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  Manage Permissions
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  Grant and revoke administrative privileges
                </p>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Jurisdiction Overview</CardTitle>
              <CardDescription>{userStats?.jurisdiction || 'SmartSchool Connect Academy'}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center">
                  <div className="text-2xl font-bold">{userStats?.totalUsers?.toLocaleString() || '150'}</div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{userStats?.students?.toLocaleString() || '132'}</div>
                  <p className="text-sm text-muted-foreground">Students</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{userStats?.teachers?.toLocaleString() || '15'}</div>
                  <p className="text-sm text-muted-foreground">Teachers</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                  <span>All Systems Operational</span>
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                  Uptime: 99.8% | Last Check: 2 min ago
                </div>
                <Button size="sm" variant="outline" className="mt-2">View Details</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Dashboard</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Data Privacy</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">Compliant</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Financial Reporting</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">Up-to-date</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Academic Standards</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">Meeting</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Advanced Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button size="sm" variant="outline" className="w-full">Multi-School Sync</Button>
                <Button size="sm" variant="outline" className="w-full">Generate Reports</Button>
                <Button size="sm" variant="outline" className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  System Configuration
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Multi-Level Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} />
                    <Line type="monotone" dataKey="expenses" stroke="#82ca9d" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Administrative Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Key Metrics</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Administrative Efficiency</span>
                      <span className="text-green-600 font-medium">94%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Policy Compliance</span>
                      <span className="text-green-600 font-medium">98%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>User Satisfaction</span>
                      <span className="text-blue-600 font-medium">91%</span>
                    </div>
                  </div>
                </div>
                <Button variant="outline" className="w-full">Generate Detailed Report</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dashboard-access" className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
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
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2"
              onClick={() => setLocation('/admin-dashboard')}
            >
              <ShieldCheck className="h-8 w-8" />
              <div className="text-center">
                <div className="font-medium">Admin</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Read & Edit Access
                </div>
              </div>
            </Button>

            <Button
              variant="default"
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Shield className="h-8 w-8" />
              <div className="text-center">
                <div className="font-medium">Super Admin</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Primary Role
                </div>
              </div>
            </Button>
          </div>
        </TabsContent>
      </Tabs>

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