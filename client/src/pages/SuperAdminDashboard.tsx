import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts'
import { Users, GraduationCap, BookOpen, ClipboardCheck, Bell, TrendingUp, AlertTriangle, CheckCircle, UserCheck, Calendar, MessageSquare, Settings, LogOut, CreditCard, UserPlus, DollarSign, Shield, User, XCircle, Search, Filter, ShieldCheck, SlidersHorizontal, X, Car, Tag, Calculator, Receipt } from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { dashboardAPI, userAPI, adminAPI, studentAPI, teacherAPI, attendanceAPI, assignmentAPI, notificationAPI } from "@/lib/api"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { useLocation } from "wouter"
import { ConfirmationDialog } from "@/components/ConfirmationDialog"
import { useUndoToast } from "@/components/UndoToast"

export default function SuperAdminDashboard() {
  const { toast } = useToast()
  const { showUndoToast } = useUndoToast()
  const queryClient = useQueryClient()
  const [, setLocation] = useLocation()
  const [selectedTab, setSelectedTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: "",
    description: "",
    action: null as (() => void) | null,
    isLoading: false,
    variant: "default" as "default" | "destructive"
  })

  // Search filters state
  const [searchFilters, setSearchFilters] = useState({
    userType: "all",
    attendanceStatus: "all", 
    assignmentStatus: "all",
    paymentStatus: "all",
    dateRange: "all",
    systemStatus: "all"
  })

  // Mock data for charts
  const revenueData = [
    { month: "Jan", revenue: 45000, expenses: 32000 },
    { month: "Feb", revenue: 52000, expenses: 34000 },
    { month: "Mar", revenue: 48000, expenses: 31000 },
    { month: "Apr", revenue: 61000, expenses: 35000 },
    { month: "May", revenue: 55000, expenses: 33000 },
    { month: "Jun", revenue: 67000, expenses: 36000 }
  ]

  const paymentMethodData = [
    { name: "Online", value: 65, color: "#0088FE" },
    { name: "Cash", value: 25, color: "#00C49F" },
    { name: "Bank Transfer", value: 10, color: "#FFBB28" }
  ]

  // Query for dashboard stats
  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    retry: false
  })

  // Query for user stats
  const { data: userStats } = useQuery({
    queryKey: ["/api/admin/user-stats"],
    retry: false
  })

  // Query for payment stats
  const { data: paymentStats } = useQuery({
    queryKey: ["/api/super-admin/payment-stats"],
    retry: false
  })

  // Query for students list
  const { data: students } = useQuery({
    queryKey: ["/api/students"],
    retry: false
  })

  // Query for teachers list
  const { data: teachers } = useQuery({
    queryKey: ["/api/teachers"],
    retry: false
  })

  // Safe data access with fallbacks
  const safePaymentStats = paymentStats || {}
  const safeUserStats = userStats || {}
  const safeStudents = students || []
  const safeTeachers = teachers || []

  // Check if user is present today
  const isPresentToday = true
  const StatusIcon = isPresentToday ? CheckCircle : XCircle
  const statusColor = isPresentToday ? "text-green-500" : "text-red-500"

  // Helper functions
  const updateFilter = (key: string, value: string) => {
    setSearchFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearAllFilters = () => {
    setSearchFilters({
      userType: "all",
      attendanceStatus: "all",
      assignmentStatus: "all", 
      paymentStatus: "all",
      dateRange: "all",
      systemStatus: "all"
    })
    setShowAdvancedFilters(false)
  }

  const getActiveFiltersCount = () => {
    return Object.values(searchFilters).filter(value => value !== "all").length
  }

  const handleSearch = () => {
    toast({
      title: "Search Initiated",
      description: `Searching for "${searchQuery}" with ${getActiveFiltersCount()} active filters...`
    })
  }

  const showConfirmation = (title: string, description: string, action: () => void, variant: "default" | "destructive" = "default") => {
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
    if (confirmDialog.action) {
      setConfirmDialog(prev => ({ ...prev, isLoading: true }))
      await confirmDialog.action()
      setConfirmDialog(prev => ({ ...prev, isLoading: false, open: false }))
    }
  }

  const saveWithUndo = (
    operation: string,
    data: any,
    onSave: () => void,
    successMessage: string
  ) => {
    onSave()
    showUndoToast(
      successMessage,
      () => {
        toast({ title: "Undo Complete", description: `${operation} has been reverted.` })
      }
    )
  }

  return (
    <div className="flex-col md:flex">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-muted-foreground" />
                <h1 className="text-3xl font-bold tracking-tight">
                  Leadership Dashboard
                </h1>
                <Badge variant="secondary" className="ml-2">Principal | Board Member | Partnership</Badge>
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
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setLocation("/accounts-dashboard")}
            data-testid="accounts-dashboard-button"
          >
            <Calculator className="h-4 w-4 mr-2" />
            Accounts Team
          </Button>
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
                          <SelectItem value="submitted">Submitted</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="graded">Graded</SelectItem>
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
                          <SelectItem value="quarter">This Quarter</SelectItem>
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
                          <SelectItem value="all">All Systems</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                          <SelectItem value="error">Error</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Active Filters Display */}
          {getActiveFiltersCount() > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Active filters:</span>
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
            <div className="text-2xl font-bold">₹{(safePaymentStats as any)?.totalRevenue?.toLocaleString() || '1,25,000'}</div>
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
            <div className="text-2xl font-bold">₹{(safePaymentStats as any)?.pendingAmount?.toLocaleString() || '8,500'}</div>
            <p className="text-xs text-muted-foreground">
              {((safePaymentStats as any)?.totalStudents - (safePaymentStats as any)?.paidStudents) || 15} students pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(safeUserStats as any)?.totalUsers || 150}</div>
            <p className="text-xs text-muted-foreground">
              {(safeUserStats as any)?.activeUsers || 142} active users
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
              {Math.round(((safePaymentStats as any)?.paidStudents / (safePaymentStats as any)?.totalStudents) * 100) || 85}%
            </div>
            <p className="text-xs text-muted-foreground">
              {(safePaymentStats as any)?.paidStudents || 85}/{(safePaymentStats as any)?.totalStudents || 100} students paid
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="user-management">User Management</TabsTrigger>
          <TabsTrigger value="users">Multi-Level Administration</TabsTrigger>
          <TabsTrigger value="system">System & Compliance</TabsTrigger>
          <TabsTrigger value="analytics">Advanced Analytics</TabsTrigger>
          <TabsTrigger value="enterprise">Enterprise Controls</TabsTrigger>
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

        <TabsContent value="user-management" className="space-y-4">
          {/* User Management Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-lg font-medium">Comprehensive User Management</h3>
              <p className="text-sm text-muted-foreground">Manage all platform users: Students, Teachers, Admins, Principals, Board Members, and Partnership Members</p>
            </div>
            <div className="flex space-x-2">
              <Button data-testid="button-add-user">
                <UserPlus className="h-4 w-4 mr-2" />
                Add New User
              </Button>
              <Button variant="outline" data-testid="button-bulk-actions">
                Bulk Actions
              </Button>
              <Button variant="outline" data-testid="button-user-reports">
                Generate Reports
              </Button>
            </div>
          </div>

          {/* User Statistics Overview */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(safeUserStats as any)?.totalUsers || 150}</div>
                <p className="text-xs text-muted-foreground">All registered users</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Students</CardTitle>
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{safeStudents?.length || 85}</div>
                <p className="text-xs text-muted-foreground">Active students</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Teachers</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{safeTeachers?.length || 12}</div>
                <p className="text-xs text-muted-foreground">Teaching staff</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Leadership</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs text-muted-foreground">Principals, Board & Partners</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Today</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(safeUserStats as any)?.activeUsers || 142}</div>
                <p className="text-xs text-muted-foreground">Currently active</p>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced User Search and Filters */}
          <Card>
            <CardHeader>
              <CardTitle>User Search & Advanced Filters</CardTitle>
              <CardDescription>Search and filter users by multiple criteria</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    data-testid="user-search-input"
                    placeholder="Search by name, email, user ID, phone number, or role..."
                    className="pl-10"
                  />
                </div>
                <Button data-testid="button-user-search">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>

              <div className="grid gap-3 md:grid-cols-5">
                <Select>
                  <SelectTrigger data-testid="select-user-role-filter">
                    <SelectValue placeholder="Filter by Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="student">Students</SelectItem>
                    <SelectItem value="teacher">Teachers</SelectItem>
                    <SelectItem value="admin">Admins</SelectItem>
                    <SelectItem value="principal">Principals</SelectItem>
                    <SelectItem value="board-member">Board Members</SelectItem>
                    <SelectItem value="partnership">Partnership Members</SelectItem>
                  </SelectContent>
                </Select>

                <Select>
                  <SelectTrigger data-testid="select-user-status-filter">
                    <SelectValue placeholder="User Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="pending">Pending Approval</SelectItem>
                  </SelectContent>
                </Select>

                <Select>
                  <SelectTrigger data-testid="select-registration-date">
                    <SelectValue placeholder="Registration Date" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="year">This Year</SelectItem>
                  </SelectContent>
                </Select>

                <Select>
                  <SelectTrigger data-testid="select-last-login">
                    <SelectValue placeholder="Last Login" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="never">Never Logged In</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" data-testid="button-clear-user-filters">
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* User Management Actions Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* User Operations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  User Operations
                </CardTitle>
                <CardDescription>Add, modify, and manage user accounts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full" 
                  data-testid="button-create-single-user"
                  onClick={() => showConfirmation(
                    "Create New User",
                    "Add a new user account with role assignment and profile setup.",
                    () => toast({ title: "User Creation", description: "Opening user creation form..." })
                  )}
                >
                  Create Single User
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-bulk-user-import"
                  onClick={() => showConfirmation(
                    "Bulk User Import",
                    "Import multiple users from CSV file with automatic role assignment.",
                    () => toast({ title: "Bulk Import", description: "Opening bulk user import wizard..." })
                  )}
                >
                  Bulk User Import
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-user-templates"
                  onClick={() => showConfirmation(
                    "User Templates",
                    "Create and manage user account templates for quick user creation.",
                    () => toast({ title: "User Templates", description: "Opening user template manager..." })
                  )}
                >
                  User Templates
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-duplicate-users"
                  onClick={() => showConfirmation(
                    "Find Duplicate Users",
                    "Scan for and resolve duplicate user accounts in the system.",
                    () => toast({ title: "Duplicate Scanner", description: "Scanning for duplicate accounts..." })
                  )}
                >
                  Find Duplicates
                </Button>
              </CardContent>
            </Card>

            {/* Role & Permission Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Role & Permissions
                </CardTitle>
                <CardDescription>Manage user roles, permissions, and access levels</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full" 
                  data-testid="button-role-assignment"
                  onClick={() => showConfirmation(
                    "Role Assignment",
                    "Assign or modify user roles and permissions across the platform.",
                    () => toast({ title: "Role Management", description: "Opening role assignment panel..." })
                  )}
                >
                  Assign Roles
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-permission-matrix"
                  onClick={() => showConfirmation(
                    "Permission Matrix",
                    "View and edit detailed permission matrix for all user roles.",
                    () => toast({ title: "Permissions", description: "Opening permission matrix..." })
                  )}
                >
                  Permission Matrix
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-access-control"
                  onClick={() => showConfirmation(
                    "Access Control Rules",
                    "Configure advanced access control rules and restrictions.",
                    () => toast({ title: "Access Control", description: "Opening access control settings..." })
                  )}
                >
                  Access Control
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-role-hierarchy"
                  onClick={() => showConfirmation(
                    "Role Hierarchy",
                    "Define and manage hierarchical relationships between user roles.",
                    () => toast({ title: "Role Hierarchy", description: "Opening role hierarchy manager..." })
                  )}
                >
                  Role Hierarchy
                </Button>
              </CardContent>
            </Card>

            {/* User Status Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Status & Security
                </CardTitle>
                <CardDescription>Manage user status, security, and account actions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full" 
                  data-testid="button-user-activation"
                  onClick={() => showConfirmation(
                    "User Activation/Deactivation",
                    "Activate or deactivate user accounts and manage their access status.",
                    () => toast({ title: "User Status", description: "Opening user status management..." })
                  )}
                >
                  Activate/Deactivate
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-password-reset"
                  onClick={() => showConfirmation(
                    "Password Management",
                    "Reset passwords, enforce password changes, and manage security policies.",
                    () => toast({ title: "Password Management", description: "Opening password management panel..." })
                  )}
                >
                  Password Reset
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-suspend-users"
                  onClick={() => showConfirmation(
                    "Suspend Users",
                    "Temporarily suspend user accounts and set suspension duration.",
                    () => toast({ title: "User Suspension", description: "Opening user suspension panel..." })
                  )}
                >
                  Suspend Users
                </Button>
                
                <Button 
                  variant="destructive" 
                  className="w-full" 
                  data-testid="button-delete-users"
                  onClick={() => showConfirmation(
                    "Delete Users",
                    "Permanently delete user accounts and associated data. This action cannot be undone.",
                    () => toast({ title: "User Deletion", description: "Opening user deletion panel..." }),
                    "destructive"
                  )}
                >
                  Delete Users
                </Button>
              </CardContent>
            </Card>

            {/* User Analytics & Reports */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Analytics & Reports
                </CardTitle>
                <CardDescription>User activity analytics and comprehensive reporting</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full" 
                  data-testid="button-user-activity"
                  onClick={() => showConfirmation(
                    "User Activity Reports",
                    "Generate detailed reports on user login patterns, activity, and engagement.",
                    () => toast({ title: "Activity Reports", description: "Generating user activity analytics..." })
                  )}
                >
                  Activity Reports
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-login-analytics"
                  onClick={() => showConfirmation(
                    "Login Analytics",
                    "Analyze login patterns, failed attempts, and access trends.",
                    () => toast({ title: "Login Analytics", description: "Opening login analytics dashboard..." })
                  )}
                >
                  Login Analytics
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-role-distribution"
                  onClick={() => showConfirmation(
                    "Role Distribution",
                    "View distribution of users across different roles and permissions.",
                    () => toast({ title: "Role Distribution", description: "Generating role distribution report..." })
                  )}
                >
                  Role Distribution
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-user-growth"
                  onClick={() => showConfirmation(
                    "User Growth Trends",
                    "Analyze user registration trends, growth patterns, and platform adoption.",
                    () => toast({ title: "Growth Analytics", description: "Opening growth trend analysis..." })
                  )}
                >
                  Growth Trends
                </Button>
              </CardContent>
            </Card>

            {/* Communication & Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Communication
                </CardTitle>
                <CardDescription>Send notifications and manage user communication</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full" 
                  data-testid="button-send-announcements"
                  onClick={() => showConfirmation(
                    "Send Announcements",
                    "Send system-wide or targeted announcements to specific user groups.",
                    () => toast({ title: "Announcements", description: "Opening announcement composer..." })
                  )}
                >
                  Send Announcements
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-notification-settings"
                  onClick={() => showConfirmation(
                    "Notification Settings",
                    "Configure notification preferences and delivery methods for users.",
                    () => toast({ title: "Notifications", description: "Opening notification settings..." })
                  )}
                >
                  Notification Settings
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-welcome-messages"
                  onClick={() => showConfirmation(
                    "Welcome Messages",
                    "Customize welcome messages and onboarding communications for new users.",
                    () => toast({ title: "Welcome Messages", description: "Opening welcome message editor..." })
                  )}
                >
                  Welcome Messages
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-communication-log"
                  onClick={() => showConfirmation(
                    "Communication Log",
                    "View complete log of all communications sent to users.",
                    () => toast({ title: "Communication Log", description: "Opening communication history..." })
                  )}
                >
                  Communication Log
                </Button>
              </CardContent>
            </Card>

            {/* Data Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Data Management
                </CardTitle>
                <CardDescription>Export, import, and backup user data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full" 
                  data-testid="button-export-users"
                  onClick={() => showConfirmation(
                    "Export User Data",
                    "Export user information to various formats (CSV, Excel, PDF) with custom filters.",
                    () => toast({ title: "Data Export", description: "Preparing user data export..." })
                  )}
                >
                  Export User Data
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-data-backup"
                  onClick={() => showConfirmation(
                    "Create Data Backup",
                    "Create complete backup of all user data and configurations.",
                    () => toast({ title: "Data Backup", description: "Creating user data backup..." })
                  )}
                >
                  Data Backup
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-data-cleanup"
                  onClick={() => showConfirmation(
                    "Data Cleanup",
                    "Clean up inactive accounts, temporary data, and optimize user database.",
                    () => toast({ title: "Data Cleanup", description: "Starting data cleanup process..." })
                  )}
                >
                  Data Cleanup
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-audit-trail"
                  onClick={() => showConfirmation(
                    "User Audit Trail",
                    "View complete audit trail of all user account changes and modifications.",
                    () => toast({ title: "Audit Trail", description: "Opening user audit trail..." })
                  )}
                >
                  Audit Trail
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent User Activities */}
          <Card>
            <CardHeader>
              <CardTitle>Recent User Activities</CardTitle>
              <CardDescription>Latest user registrations, logins, and account changes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">New Registrations (Today)</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Sarah Johnson (Student)</span>
                        <span className="text-muted-foreground">2:30 PM</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Mike Wilson (Teacher)</span>
                        <span className="text-muted-foreground">1:15 PM</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Emma Davis (Student)</span>
                        <span className="text-muted-foreground">11:45 AM</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Recent Logins</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>John Doe (Admin)</span>
                        <span className="text-muted-foreground">3:45 PM</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Alice Johnson (Teacher)</span>
                        <span className="text-muted-foreground">3:30 PM</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Bob Smith (Student)</span>
                        <span className="text-muted-foreground">3:15 PM</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Account Changes</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Role updated: Lisa Brown</span>
                        <span className="text-muted-foreground">2:00 PM</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Password reset: Tom Garcia</span>
                        <span className="text-muted-foreground">1:30 PM</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Account suspended: Mark Lee</span>
                        <span className="text-muted-foreground">12:15 PM</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button 
                    size="sm" 
                    data-testid="button-view-all-activities"
                    onClick={() => showConfirmation(
                      "View All Activities",
                      "Open comprehensive view of all user activities and system events.",
                      () => toast({ title: "User Activities", description: "Opening complete activity log..." })
                    )}
                  >
                    View All Activities
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    data-testid="button-activity-filters"
                    onClick={() => showConfirmation(
                      "Activity Filters",
                      "Apply custom filters to view specific types of user activities.",
                      () => toast({ title: "Activity Filters", description: "Opening activity filter options..." })
                    )}
                  >
                    Apply Filters
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    data-testid="button-export-activities"
                    onClick={() => showConfirmation(
                      "Export Activities",
                      "Export user activity data to spreadsheet or PDF format.",
                      () => toast({ title: "Export Activities", description: "Preparing activity data export..." })
                    )}
                  >
                    Export Data
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Students</CardTitle>
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{safeStudents?.length || 85}</div>
                <p className="text-xs text-muted-foreground">
                  Active students
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Teachers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{safeTeachers?.length || 12}</div>
                <p className="text-xs text-muted-foreground">
                  Teaching staff
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Admins</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">5</div>
                <p className="text-xs text-muted-foreground">
                  Administrative staff
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <UserPlus className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(safeUserStats as any)?.totalUsers || 102}</div>
                <p className="text-xs text-muted-foreground">
                  All platform users
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Overall system performance metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Server Uptime</span>
                    <span className="text-sm font-medium text-green-600">99.9%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Database Health</span>
                    <span className="text-sm font-medium text-green-600">Excellent</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Response Time</span>
                    <span className="text-sm font-medium text-green-600">120ms</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Status</CardTitle>
                <CardDescription>Security and compliance overview</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">SSL Certificate</span>
                    <span className="text-sm font-medium text-green-600">Valid</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Data Encryption</span>
                    <span className="text-sm font-medium text-green-600">Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Backup Status</span>
                    <span className="text-sm font-medium text-green-600">Updated</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance</CardTitle>
                <CardDescription>Regulatory compliance status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Data Protection</span>
                    <span className="text-sm font-medium text-green-600">Compliant</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Privacy Policy</span>
                    <span className="text-sm font-medium text-green-600">Updated</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Terms of Service</span>
                    <span className="text-sm font-medium text-green-600">Current</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Usage Statistics</CardTitle>
                <CardDescription>Platform usage analytics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Daily Active Users</span>
                    <span className="text-sm font-medium text-blue-600">89</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Weekly Active Users</span>
                    <span className="text-sm font-medium text-blue-600">142</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Monthly Active Users</span>
                    <span className="text-sm font-medium text-blue-600">150</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>System performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Page Load Time</span>
                    <span className="text-sm font-medium text-green-600">1.2s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Error Rate</span>
                    <span className="text-sm font-medium text-green-600">0.1%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">User Satisfaction</span>
                    <span className="text-sm font-medium text-blue-600">94%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Growth Trends</CardTitle>
                <CardDescription>Platform growth analytics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">User Growth</span>
                    <span className="text-sm font-medium text-green-600">+8.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Revenue Growth</span>
                    <span className="text-sm font-medium text-green-600">+12.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Engagement Rate</span>
                    <span className="text-sm font-medium text-blue-600">87%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="enterprise" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-lg font-medium">Leadership Controls & Institutional Management</h3>
              <p className="text-sm text-muted-foreground">High-level system oversight for Principals, Board Members, and Partnership stakeholders</p>
            </div>
            <div className="flex space-x-2">
              <Button data-testid="button-system-backup">System Backup</Button>
              <Button variant="outline" data-testid="button-maintenance-mode">Maintenance Mode</Button>
            </div>
          </div>

          {/* Enterprise Control Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Database Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Database Management
                </CardTitle>
                <CardDescription>Database operations, backups, and data integrity</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Button size="sm" className="w-full" data-testid="button-create-backup">
                    Create Full Backup
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" data-testid="button-restore-backup">
                    Restore from Backup
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" data-testid="button-data-integrity">
                    Run Data Integrity Check
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" data-testid="button-cleanup-logs">
                    Cleanup System Logs
                  </Button>
                </div>
                
                <div className="pt-3 border-t">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div>Last Backup: Aug 14, 2025 10:30 PM</div>
                    <div>Database Size: 2.8 GB</div>
                    <div>Backup Status: ✓ Healthy</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Security */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" />
                  Security Management
                </CardTitle>
                <CardDescription>Security policies, access controls, and monitoring</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Button size="sm" className="w-full" data-testid="button-security-audit">
                    Run Security Audit
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" data-testid="button-access-logs">
                    View Access Logs
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" data-testid="button-failed-logins">
                    Failed Login Attempts
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" data-testid="button-password-policy">
                    Password Policy Settings
                  </Button>
                </div>
                
                <div className="pt-3 border-t">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div>Active Sessions: 142</div>
                    <div>Failed Logins (24h): 3</div>
                    <div>Security Level: ✓ High</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Performance Monitoring
                </CardTitle>
                <CardDescription>System performance, resources, and optimization</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Button size="sm" className="w-full" data-testid="button-system-health">
                    System Health Check
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" data-testid="button-performance-report">
                    Performance Report
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" data-testid="button-resource-usage">
                    Resource Usage Analysis
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" data-testid="button-optimization">
                    Auto-Optimization
                  </Button>
                </div>
                
                <div className="pt-3 border-t">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div>CPU Usage: 28%</div>
                    <div>Memory: 4.2GB / 16GB</div>
                    <div>System Status: ✓ Optimal</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Emergency Controls */}
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-5 w-5" />
                Emergency Controls
              </CardTitle>
              <CardDescription>Critical system controls for emergency situations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <Button 
                  variant="destructive" 
                  size="sm" 
                  data-testid="button-maintenance-mode-emergency"
                  className="h-auto py-3"
                >
                  <div className="text-center">
                    <div className="font-medium">Maintenance Mode</div>
                    <div className="text-xs mt-1">Lock system for maintenance</div>
                  </div>
                </Button>
                
                <Button 
                  variant="destructive" 
                  size="sm" 
                  data-testid="button-emergency-backup"
                  className="h-auto py-3"
                >
                  <div className="text-center">
                    <div className="font-medium">Emergency Backup</div>
                    <div className="text-xs mt-1">Immediate full system backup</div>
                  </div>
                </Button>
                
                <Button 
                  variant="destructive" 
                  size="sm" 
                  data-testid="button-reset-passwords"
                  className="h-auto py-3"
                >
                  <div className="text-center">
                    <div className="font-medium">Reset All Passwords</div>
                    <div className="text-xs mt-1">Force password reset for all users</div>
                  </div>
                </Button>
                
                <Button 
                  variant="destructive" 
                  size="sm" 
                  data-testid="button-emergency-contact"
                  className="h-auto py-3"
                >
                  <div className="text-center">
                    <div className="font-medium">Emergency Contact</div>
                    <div className="text-xs mt-1">Send alerts to all stakeholders</div>
                  </div>
                </Button>
              </div>
              
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                <strong>Warning:</strong> Emergency controls affect the entire system. Use only when necessary and with proper authorization.
              </div>
            </CardContent>
          </Card>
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
                <div className="font-medium">Leadership Panel</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Principal | Board | Partnership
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
  )
}