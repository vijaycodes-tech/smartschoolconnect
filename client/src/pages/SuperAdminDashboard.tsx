import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts'
import { Users, GraduationCap, BookOpen, ClipboardCheck, Bell, TrendingUp, AlertTriangle, CheckCircle, UserCheck, Calendar, MessageSquare, Settings, LogOut, CreditCard, UserPlus, DollarSign, Shield, User, XCircle, Search, Filter, ShieldCheck, SlidersHorizontal, X, Car, Tag, Calculator } from "lucide-react"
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
          <TabsTrigger value="fee-management">Fee Structure & Pricing</TabsTrigger>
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

        <TabsContent value="payments" className="space-y-4">
          {/* Enhanced Financial Overview */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{paymentStats?.totalRevenue?.toLocaleString() || '1,25,000'}</div>
                <p className="text-xs text-muted-foreground">All-time revenue</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{paymentStats?.monthlyRevenue?.toLocaleString() || '15,000'}</div>
                <p className="text-xs text-muted-foreground">This month (+8.2%)</p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">₹{paymentStats?.overdueAmount?.toLocaleString() || '2,300'}</div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">3 students with overdue payments</p>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full mt-2"
                    data-testid="button-view-overdue-details"
                    onClick={() => showConfirmation(
                      "View Overdue Payment Details",
                      "Access detailed information about overdue payments, student contact details, and automated follow-up history.",
                      () => toast({ title: "Overdue Details", description: "Opening detailed overdue payment tracking..." })
                    )}
                  >
                    View Overdue Details
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Payment Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">94.5%</div>
                <p className="text-xs text-muted-foreground">On-time payment rate</p>
              </CardContent>
            </Card>
          </div>

          {/* Budget Management & Expense Tracking */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Budget & Expense Management
                </CardTitle>
                <CardDescription>Track budgets and manage operational expenses</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Monthly Budget</span>
                    <span className="text-sm">₹50,000</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: "68%" }}></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Used: ₹34,000</span>
                    <span>Remaining: ₹16,000</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Recent Expenses</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Teacher Salaries</span>
                      <span className="text-red-600">-₹22,000</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Infrastructure</span>
                      <span className="text-red-600">-₹8,500</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Learning Materials</span>
                      <span className="text-red-600">-₹3,500</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    data-testid="button-add-expense"
                    onClick={() => showConfirmation(
                      "Add New Expense",
                      "Record a new operational expense to track budget utilization.",
                      () => toast({ title: "Expense Added", description: "New expense has been recorded." })
                    )}
                  >
                    Add Expense
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    View Reports
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Revenue Forecasting & Analytics
                </CardTitle>
                <CardDescription>Predict future revenue and analyze trends</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Projected Revenue (Next Month)</span>
                    <span className="text-sm font-medium text-green-600">₹18,500</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Growth Rate</span>
                    <span className="text-sm text-blue-600">+12.3%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Confidence Level</span>
                    <span className="text-sm">87%</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Revenue Sources</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Tuition Fees</span>
                      <span className="text-green-600">₹12,000 (65%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Activity Fees</span>
                      <span className="text-green-600">₹3,500 (19%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Additional Services</span>
                      <span className="text-green-600">₹3,000 (16%)</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" className="flex-1">
                    Update Forecast
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    Export Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Overdue Payment Management & Automated Communication */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Overdue Payment Tracking
                </CardTitle>
                <CardDescription>Detailed overdue analysis and automated follow-ups</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>1-7 days overdue</span>
                    <span className="font-medium text-yellow-600">₹1,200 (2 students)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>8-15 days overdue</span>
                    <span className="font-medium text-orange-600">₹800 (1 student)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>15+ days overdue</span>
                    <span className="font-medium text-red-600">₹300 (1 student)</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Auto-Follow Up Status</h4>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span>WhatsApp reminders sent: 3</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                      <span>IVR calls completed: 2</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                      <span>Email notifications: 5</span>
                    </div>
                  </div>
                </div>
                
                <Button 
                  size="sm" 
                  className="w-full"
                  data-testid="button-view-overdue-list"
                  onClick={() => showConfirmation(
                    "View Detailed Overdue List",
                    "Access complete list of overdue payments with student contact information and follow-up history.",
                    () => toast({ title: "Overdue List", description: "Opening detailed overdue payment list..." })
                  )}
                >
                  View Detailed List
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Automated Communication
                </CardTitle>
                <CardDescription>WhatsApp & IVR follow-up system</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Communication Preferences</h4>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span>WhatsApp Enabled</span>
                      <span className="text-green-600">85% parents</span>
                    </div>
                    <div className="flex justify-between">
                      <span>IVR Call Enabled</span>
                      <span className="text-blue-600">92% parents</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Email Notifications</span>
                      <span className="text-purple-600">78% parents</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Button 
                    size="sm" 
                    className="w-full"
                    data-testid="button-send-whatsapp-reminders"
                    onClick={() => showConfirmation(
                      "Send WhatsApp Reminders",
                      "Send automated WhatsApp payment reminders to all parents with overdue payments.",
                      () => saveWithUndo("whatsapp-reminder", null, () => {}, "WhatsApp reminders sent successfully!")
                    )}
                  >
                    Send WhatsApp Reminders
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    data-testid="button-schedule-ivr-calls"
                    onClick={() => showConfirmation(
                      "Schedule IVR Calls",
                      "Schedule automated IVR calls for overdue payment follow-ups.",
                      () => saveWithUndo("ivr-schedule", null, () => {}, "IVR calls scheduled successfully!")
                    )}
                  >
                    Schedule IVR Calls
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    data-testid="button-communication-settings"
                    onClick={() => showConfirmation(
                      "Communication Settings",
                      "Configure automated communication preferences and templates.",
                      () => toast({ title: "Settings", description: "Opening communication configuration..." })
                    )}
                  >
                    Configure Settings
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Financial Reports & Analytics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-monthly-report"
                  onClick={() => showConfirmation(
                    "Generate Monthly Report",
                    "Generate comprehensive monthly financial report including revenue, expenses, and profitability analysis.",
                    () => toast({ title: "Report Generated", description: "Monthly financial report is ready for download." })
                  )}
                >
                  Monthly Report
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-overdue-report"
                  onClick={() => showConfirmation(
                    "Generate Overdue Report",
                    "Create detailed report of all overdue payments with student contact information and follow-up history.",
                    () => toast({ title: "Overdue Report", description: "Generating overdue payment report..." })
                  )}
                >
                  Overdue Payment Report
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-communication-log"
                  onClick={() => showConfirmation(
                    "View Communication Log",
                    "Access complete log of all WhatsApp messages, IVR calls, and email notifications sent to parents.",
                    () => toast({ title: "Communication Log", description: "Opening communication history..." })
                  )}
                >
                  Communication Log
                </Button>
              </CardContent>
            </Card>
          </div>


        </TabsContent>

        <TabsContent value="fee-management" className="space-y-4">
          {/* Fee Structure Overview */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Tuition Fee</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹1,200</div>
                <p className="text-xs text-muted-foreground">Base monthly fee</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Activity Fee</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹300</div>
                <p className="text-xs text-muted-foreground">Monthly activity fee</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Transport Fee</CardTitle>
                <Car className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹400</div>
                <p className="text-xs text-muted-foreground">Monthly transport (optional)</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Discounts</CardTitle>
                <Tag className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">Discount schemes active</p>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Fee Structure Management */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Fee Structure Configuration
                </CardTitle>
                <CardDescription>Manage base fees and additional charges</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Core Academic Fees</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 border rounded">
                        <span className="text-sm">Monthly Tuition Fee</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">₹1,200</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center p-2 border rounded">
                        <span className="text-sm">Annual Registration Fee</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">₹500</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center p-2 border rounded">
                        <span className="text-sm">Exam Fee (per semester)</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">₹200</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Additional Services</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 border rounded">
                        <span className="text-sm">Activity Fee</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">₹300</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center p-2 border rounded">
                        <span className="text-sm">Transport Fee</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">₹400</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center p-2 border rounded">
                        <span className="text-sm">Lunch Fee</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">₹250</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <Button 
                  className="w-full"
                  data-testid="button-add-new-fee"
                  onClick={() => showConfirmation(
                    "Add New Fee Category",
                    "Create a new fee category with custom pricing and rules.",
                    () => toast({ title: "Fee Category", description: "Opening fee creation form..." })
                  )}
                >
                  Add New Fee Category
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Discount & Scholarship Management
                </CardTitle>
                <CardDescription>Configure discounts and scholarship programs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Active Discount Programs</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 border rounded bg-green-50">
                        <div>
                          <div className="text-sm font-medium">Sibling Discount</div>
                          <div className="text-xs text-muted-foreground">10% off on 2nd child, 15% off on 3rd+ child</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center p-2 border rounded bg-blue-50">
                        <div>
                          <div className="text-sm font-medium">Merit Scholarship</div>
                          <div className="text-xs text-muted-foreground">15% off for students with 90%+ marks</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="default" className="bg-blue-100 text-blue-800">Active</Badge>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center p-2 border rounded bg-yellow-50">
                        <div>
                          <div className="text-sm font-medium">Early Payment Discount</div>
                          <div className="text-xs text-muted-foreground">5% off for payments made before 5th of month</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="default" className="bg-yellow-100 text-yellow-800">Active</Badge>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    className="flex-1"
                    data-testid="button-add-discount"
                    onClick={() => showConfirmation(
                      "Create New Discount",
                      "Set up a new discount program with eligibility criteria and percentage rules.",
                      () => toast({ title: "New Discount", description: "Opening discount creation form..." })
                    )}
                  >
                    Add New Discount
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    data-testid="button-scholarship-program"
                    onClick={() => showConfirmation(
                      "Scholarship Program",
                      "Configure scholarship programs with merit-based or need-based criteria.",
                      () => toast({ title: "Scholarship Program", description: "Opening scholarship configuration..." })
                    )}
                  >
                    Scholarship Program
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Plans & Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Plans & Methods Configuration
              </CardTitle>
              <CardDescription>Configure flexible payment options for different student needs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-4">
                  <h4 className="font-medium">Payment Plan Options</h4>
                  <div className="space-y-3">
                    <div className="p-3 border rounded bg-blue-50">
                      <div className="flex justify-between items-center mb-2">
                        <div className="font-medium text-sm">Monthly Payment Plan</div>
                        <Badge variant="default" className="bg-blue-100 text-blue-800">Most Popular</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>• Payment due: 5th of every month</div>
                        <div>• Late fee: ₹50 after 10th</div>
                        <div>• Auto-reminder: 3 days before due date</div>
                        <div className="font-medium text-green-600">85% of students use this plan</div>
                      </div>
                    </div>
                    
                    <div className="p-3 border rounded">
                      <div className="flex justify-between items-center mb-2">
                        <div className="font-medium text-sm">Quarterly Payment Plan</div>
                        <Badge variant="outline">Available</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>• Payment due: Every 3 months</div>
                        <div>• Discount: 3% on total fees</div>
                        <div>• Payment dates: 1st Jan, Apr, Jul, Oct</div>
                        <div className="font-medium text-blue-600">12% of students use this plan</div>
                      </div>
                    </div>
                    
                    <div className="p-3 border rounded">
                      <div className="flex justify-between items-center mb-2">
                        <div className="font-medium text-sm">Annual Payment Plan</div>
                        <Badge variant="outline">Available</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>• Payment due: Once per year</div>
                        <div>• Discount: 8% on total fees</div>
                        <div>• Payment date: 1st April</div>
                        <div className="font-medium text-green-600">3% of students use this plan</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium">Payment Methods & Processing</h4>
                  <div className="space-y-3">
                    <div className="p-3 border rounded">
                      <div className="font-medium text-sm mb-2">Online Payment Gateway</div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>• UPI, Net Banking, Cards accepted</div>
                        <div>• Processing fee: 2% (absorbed by school)</div>
                        <div>• Instant payment confirmation</div>
                        <div className="font-medium text-green-600">78% of payments</div>
                      </div>
                    </div>
                    
                    <div className="p-3 border rounded">
                      <div className="font-medium text-sm mb-2">Cash Payment</div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>• Accepted at school office</div>
                        <div>• Office hours: 8 AM - 4 PM</div>
                        <div>• Receipt generated immediately</div>
                        <div className="font-medium text-blue-600">18% of payments</div>
                      </div>
                    </div>
                    
                    <div className="p-3 border rounded">
                      <div className="font-medium text-sm mb-2">Bank Transfer</div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>• Direct transfer to school account</div>
                        <div>• Reference: Student ID mandatory</div>
                        <div>• Confirmation within 24 hours</div>
                        <div className="font-medium text-purple-600">4% of payments</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium">Special Payment Programs</h4>
                  <div className="space-y-3">
                    <div className="p-3 border rounded bg-green-50">
                      <div className="font-medium text-sm mb-2">Installment Plan (EMI)</div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>• Split fees into 2-4 installments</div>
                        <div>• Available for annual fees above ₹10,000</div>
                        <div>• Processing fee: ₹100 per installment</div>
                        <div>• Must be pre-approved by admin</div>
                      </div>
                    </div>
                    
                    <div className="p-3 border rounded bg-yellow-50">
                      <div className="font-medium text-sm mb-2">Financial Assistance Program</div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>• Income-based fee reduction</div>
                        <div>• Documentation required</div>
                        <div>• Up to 50% fee waiver possible</div>
                        <div>• Review every academic year</div>
                      </div>
                    </div>
                    
                    <div className="p-3 border rounded bg-blue-50">
                      <div className="font-medium text-sm mb-2">Corporate Payment Plans</div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>• For employees of partner companies</div>
                        <div>• Direct company billing available</div>
                        <div>• Special rates negotiated</div>
                        <div>• Streamlined approval process</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2 mt-6 pt-4 border-t">
                <Button 
                  data-testid="button-configure-payment-plans"
                  onClick={() => showConfirmation(
                    "Configure Payment Plans",
                    "Modify payment plan options, due dates, and discount structures.",
                    () => saveWithUndo("payment-plan-config", null, () => {}, "Payment plan configuration updated!")
                  )}
                >
                  Configure Payment Plans
                </Button>
                <Button 
                  variant="outline"
                  data-testid="button-payment-gateway-settings"
                  onClick={() => showConfirmation(
                    "Payment Gateway Settings",
                    "Configure online payment methods and processing options.",
                    () => toast({ title: "Gateway Settings", description: "Opening payment gateway configuration..." })
                  )}
                >
                  Payment Gateway Settings
                </Button>
                <Button 
                  variant="outline"
                  data-testid="button-installment-approval"
                  onClick={() => showConfirmation(
                    "Manage Installment Requests",
                    "Review and approve student requests for installment payment plans.",
                    () => toast({ title: "Installment Requests", description: "Opening installment management panel..." })
                  )}
                >
                  Installment Requests
                </Button>
                <Button 
                  variant="outline"
                  data-testid="button-fee-reports"
                  onClick={() => showConfirmation(
                    "Generate Fee Reports",
                    "Create comprehensive reports on fee collection, payment patterns, and discount utilization.",
                    () => toast({ title: "Fee Reports", description: "Generating comprehensive fee analysis..." })
                  )}
                >
                  Generate Fee Reports
                </Button>
              </div>
            </CardContent>
          </Card>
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
          {/* System Monitoring & Performance */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  System Health & Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                  <span>All Systems Operational</span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Uptime</span>
                    <span className="text-green-600">99.8%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Response Time</span>
                    <span>142ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Users</span>
                    <span>1,247</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Check</span>
                    <span>2 min ago</span>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-system-details"
                  onClick={() => showConfirmation(
                    "View System Details",
                    "Access comprehensive system health monitoring and performance analytics.",
                    () => toast({ title: "System Details", description: "Opening system monitoring dashboard..." })
                  )}
                >
                  View Detailed Metrics
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security & Compliance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Data Privacy (GDPR)</span>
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
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Security Audit</span>
                    <Badge variant="default" className="bg-yellow-100 text-yellow-800">Due Soon</Badge>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-compliance-report"
                  onClick={() => showConfirmation(
                    "Generate Compliance Report",
                    "Create comprehensive compliance report covering all regulatory requirements.",
                    () => toast({ title: "Compliance Report", description: "Generating compliance documentation..." })
                  )}
                >
                  Generate Compliance Report
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Advanced Administrative Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-multi-school-sync"
                  onClick={() => showConfirmation(
                    "Multi-School Synchronization",
                    "Synchronize data across multiple school branches and locations.",
                    () => saveWithUndo("multi-school-sync", null, () => {}, "Multi-school sync initiated successfully!")
                  )}
                >
                  Multi-School Sync
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-backup-restore"
                  onClick={() => showConfirmation(
                    "Backup & Restore",
                    "Access system backup and data recovery options.",
                    () => toast({ title: "Backup System", description: "Opening backup management console..." })
                  )}
                >
                  Backup & Restore
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-system-config"
                  onClick={() => showConfirmation(
                    "System Configuration",
                    "Access advanced system settings and configuration options.",
                    () => toast({ title: "System Config", description: "Opening system configuration panel..." })
                  )}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  System Configuration
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Data Analytics & Insights */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Platform Analytics & Usage Statistics
                </CardTitle>
                <CardDescription>Monitor platform usage and user engagement</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">24,567</div>
                    <p className="text-sm text-muted-foreground">Total Logins (This Month)</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">8.7h</div>
                    <p className="text-sm text-muted-foreground">Avg. Session Duration</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">94.2%</div>
                    <p className="text-sm text-muted-foreground">User Satisfaction</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">1,247</div>
                    <p className="text-sm text-muted-foreground">Peak Concurrent Users</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Most Used Features</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Attendance Management</span>
                      <span>78%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Assignment Tracking</span>
                      <span>65%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Communication Tools</span>
                      <span>52%</span>
                    </div>
                  </div>
                </div>

                <Button 
                  size="sm" 
                  className="w-full"
                  data-testid="button-detailed-analytics"
                  onClick={() => showConfirmation(
                    "View Detailed Analytics",
                    "Access comprehensive platform analytics and user behavior insights.",
                    () => toast({ title: "Analytics Dashboard", description: "Opening detailed analytics panel..." })
                  )}
                >
                  View Detailed Analytics
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  System Alerts & Notifications
                </CardTitle>
                <CardDescription>Monitor critical system events and alerts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="h-2 w-2 bg-red-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">High Priority</p>
                      <p className="text-xs text-muted-foreground">Server maintenance required - Schedule downtime</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-2 w-2 bg-yellow-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Medium Priority</p>
                      <p className="text-xs text-muted-foreground">15 students have pending assignments</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-2 w-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Information</p>
                      <p className="text-xs text-muted-foreground">Monthly backup completed successfully</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-2 w-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">System Update</p>
                      <p className="text-xs text-muted-foreground">Platform updated to version 2.4.1</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    data-testid="button-configure-alerts"
                    onClick={() => showConfirmation(
                      "Configure Alert Settings",
                      "Set up custom alert thresholds and notification preferences.",
                      () => toast({ title: "Alert Configuration", description: "Opening alert settings panel..." })
                    )}
                  >
                    Configure Alerts
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1"
                    data-testid="button-view-logs"
                    onClick={() => showConfirmation(
                      "View System Logs",
                      "Access comprehensive system logs and audit trail.",
                      () => toast({ title: "System Logs", description: "Opening system log viewer..." })
                    )}
                  >
                    View All Logs
                  </Button>
                </div>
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

        <TabsContent value="enterprise" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Enterprise Controls & System Management</h3>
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

          {/* Advanced Controls */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Multi-School Management
                </CardTitle>
                <CardDescription>Manage multiple school branches and operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <div className="font-medium text-sm">SmartSchool Main Campus</div>
                      <div className="text-xs text-muted-foreground">1,250 students • 85 teachers • Active</div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" data-testid="button-manage-main">Manage</Button>
                      <Button size="sm" variant="outline" data-testid="button-reports-main">Reports</Button>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <div className="font-medium text-sm">SmartSchool East Branch</div>
                      <div className="text-xs text-muted-foreground">850 students • 62 teachers • Active</div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" data-testid="button-manage-east">Manage</Button>
                      <Button size="sm" variant="outline" data-testid="button-reports-east">Reports</Button>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <div className="font-medium text-sm">SmartSchool West Branch</div>
                      <div className="text-xs text-muted-foreground">950 students • 71 teachers • Active</div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" data-testid="button-manage-west">Manage</Button>
                      <Button size="sm" variant="outline" data-testid="button-reports-west">Reports</Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2 pt-4 border-t">
                  <Button data-testid="button-add-branch">Add New Branch</Button>
                  <Button variant="outline" data-testid="button-consolidated-report">Consolidated Report</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  System Configuration
                </CardTitle>
                <CardDescription>Global settings, integrations, and system-wide configurations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Button size="sm" variant="outline" data-testid="button-email-settings">
                      Email Configuration
                    </Button>
                    <Button size="sm" variant="outline" data-testid="button-sms-settings">
                      SMS Gateway Setup
                    </Button>
                    <Button size="sm" variant="outline" data-testid="button-whatsapp-config">
                      WhatsApp Business API
                    </Button>
                    <Button size="sm" variant="outline" data-testid="button-payment-gateway">
                      Payment Gateways
                    </Button>
                    <Button size="sm" variant="outline" data-testid="button-notification-rules">
                      Notification Rules
                    </Button>
                    <Button size="sm" variant="outline" data-testid="button-data-retention">
                      Data Retention Policy
                    </Button>
                  </div>
                </div>
                
                <div className="pt-4 border-t space-y-2">
                  <h4 className="font-medium text-sm">Integration Status</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between">
                      <span>Email Service:</span>
                      <span className="text-green-600">✓ Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span>SMS Gateway:</span>
                      <span className="text-green-600">✓ Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span>WhatsApp API:</span>
                      <span className="text-green-600">✓ Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Payment Gateway:</span>
                      <span className="text-green-600">✓ Active</span>
                    </div>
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
                  data-testid="button-maintenance-mode"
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