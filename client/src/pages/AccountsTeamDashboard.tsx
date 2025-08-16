import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { DollarSign, Users, BookOpen, CreditCard, AlertTriangle, TrendingUp, Calculator, Receipt, FileText, MessageSquare, Phone, Mail, Download, Upload, Search, Filter, Calendar, Building2, User, Settings, LogOut, XCircle, Shield } from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { ConfirmationDialog } from "@/components/ConfirmationDialog"
import { useUndoToast } from "@/components/UndoToast"
import { useLocation } from "wouter"

interface FinancialSummary {
  totalRevenue: number;
  monthlyCollection: number;
  pendingPayments: number;
  overdueAccounts: number;
  totalStudents: number;
  paidStudents: number;
}

interface PaymentAnalytics {
  month: string;
  revenue: number;
  expenses: number;
  netProfit: number;
}

export default function AccountsTeamDashboard() {
  const { toast } = useToast()
  const { showUndoToast } = useUndoToast()
  const queryClient = useQueryClient()
  const [, setLocation] = useLocation()
  const [selectedTab, setSelectedTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [systemAccessPopup, setSystemAccessPopup] = useState(false)

  // Financial Analytics Data
  const financialData: PaymentAnalytics[] = [
    { month: "Jan", revenue: 450000, expenses: 320000, netProfit: 130000 },
    { month: "Feb", revenue: 465000, expenses: 315000, netProfit: 150000 },
    { month: "Mar", revenue: 478000, expenses: 330000, netProfit: 148000 },
    { month: "Apr", revenue: 492000, expenses: 325000, netProfit: 167000 },
    { month: "May", revenue: 505000, expenses: 340000, netProfit: 165000 },
    { month: "Jun", revenue: 520000, expenses: 355000, netProfit: 165000 },
  ]

  // Financial Summary Query
  const { data: financialSummary } = useQuery<FinancialSummary>({
    queryKey: ['/api/accounts/financial-summary'],
    enabled: true
  })

  const safeFinancialData = financialSummary || {
    totalRevenue: 2950000,
    monthlyCollection: 520000,
    pendingPayments: 78000,
    overdueAccounts: 15000,
    totalStudents: 1250,
    paidStudents: 1180
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-semibold">
              <Calculator className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                  Financial Management Center
                </h1>
                <Badge variant="default" className="bg-green-600">Accounts Team</Badge>
              </div>
              <p className="text-muted-foreground mt-1">
                Comprehensive financial oversight and payment management system
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              className="shadow-sm"
              onClick={() => setSystemAccessPopup(!systemAccessPopup)}
            >
              <Settings className="h-4 w-4 mr-2" />
              System Access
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

        {/* Financial KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-green-200 bg-green-50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-800">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">
                ₹{(safeFinancialData.totalRevenue / 100000).toFixed(1)}L
              </div>
              <p className="text-xs text-green-700">
                +12.5% from last period
              </p>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-blue-50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-800">Monthly Collection</CardTitle>
              <Receipt className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">
                ₹{(safeFinancialData.monthlyCollection / 1000).toFixed(0)}K
              </div>
              <p className="text-xs text-blue-700">
                {Math.round((safeFinancialData.paidStudents / safeFinancialData.totalStudents) * 100)}% collection rate
              </p>
            </CardContent>
          </Card>

          <Card className="border-orange-200 bg-orange-50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-800">Pending Payments</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-900">
                ₹{(safeFinancialData.pendingPayments / 1000).toFixed(0)}K
              </div>
              <p className="text-xs text-orange-700">
                {safeFinancialData.totalStudents - safeFinancialData.paidStudents} students pending
              </p>
            </CardContent>
          </Card>

          <Card className="border-red-200 bg-red-50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800">Overdue Accounts</CardTitle>
              <CreditCard className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-900">
                ₹{(safeFinancialData.overdueAccounts / 1000).toFixed(0)}K
              </div>
              <p className="text-xs text-red-700">
                Requires immediate attention
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Financial Overview</TabsTrigger>
            <TabsTrigger value="collections">Payment Collections</TabsTrigger>
            <TabsTrigger value="analytics">Revenue Analytics</TabsTrigger>
            <TabsTrigger value="accounts">Account Management</TabsTrigger>
            <TabsTrigger value="reports">Financial Reports</TabsTrigger>
            <TabsTrigger value="settings">System Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              {/* Revenue Trends Chart */}
              <Card className="col-span-4">
                <CardHeader>
                  <CardTitle>Revenue & Expense Analysis</CardTitle>
                  <CardDescription>Monthly financial performance tracking</CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={financialData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value: number) => [`₹${(value/1000).toFixed(0)}K`, '']} />
                      <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={3} name="Revenue" />
                      <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} name="Expenses" />
                      <Line type="monotone" dataKey="netProfit" stroke="#3b82f6" strokeWidth={3} name="Net Profit" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Payment Status Distribution */}
              <Card className="col-span-3">
                <CardHeader>
                  <CardTitle>Payment Status Overview</CardTitle>
                  <CardDescription>Current payment distribution across all students</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium">Paid</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{safeFinancialData.paidStudents}</div>
                        <div className="text-xs text-muted-foreground">
                          {Math.round((safeFinancialData.paidStudents / safeFinancialData.totalStudents) * 100)}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                        <span className="text-sm font-medium">Pending</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{safeFinancialData.totalStudents - safeFinancialData.paidStudents}</div>
                        <div className="text-xs text-muted-foreground">
                          {Math.round(((safeFinancialData.totalStudents - safeFinancialData.paidStudents) / safeFinancialData.totalStudents) * 100)}%
                        </div>
                      </div>
                    </div>

                    <div className="pt-3">
                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        <Download className="h-4 w-4 mr-2" />
                        Export Payment Report
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="collections" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Payment Collections</CardTitle>
                <CardDescription>Latest payment transactions and collection status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search by student name, ID, or amount..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select defaultValue="all">
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Payment Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Payments</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">John Doe</TableCell>
                        <TableCell>Class 10A</TableCell>
                        <TableCell>₹15,000</TableCell>
                        <TableCell>Aug 15, 2025</TableCell>
                        <TableCell>
                          <Badge variant="default">Paid</Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">
                            <Receipt className="h-4 w-4 mr-1" />
                            Receipt
                          </Button>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Jane Smith</TableCell>
                        <TableCell>Class 9B</TableCell>
                        <TableCell>₹14,500</TableCell>
                        <TableCell>Aug 20, 2025</TableCell>
                        <TableCell>
                          <Badge variant="secondary">Pending</Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">
                            <MessageSquare className="h-4 w-4 mr-1" />
                            Remind
                          </Button>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Revenue Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={financialData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value: number) => [`₹${(value/1000).toFixed(0)}K`, '']} />
                      <Bar dataKey="revenue" fill="#22c55e" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Profit Margin Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={financialData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value: number) => [`₹${(value/1000).toFixed(0)}K`, '']} />
                      <Line type="monotone" dataKey="netProfit" stroke="#3b82f6" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="accounts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Account Management Tools</CardTitle>
                <CardDescription>Manage student accounts and payment structures</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <Button className="h-20 flex flex-col items-center gap-2">
                    <Users className="h-8 w-8" />
                    <span>Student Accounts</span>
                  </Button>
                  <Button className="h-20 flex flex-col items-center gap-2" variant="outline">
                    <Calculator className="h-8 w-8" />
                    <span>Fee Structures</span>
                  </Button>
                  <Button className="h-20 flex flex-col items-center gap-2" variant="outline">
                    <FileText className="h-8 w-8" />
                    <span>Billing Management</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Financial Reports & Documentation</CardTitle>
                <CardDescription>Generate and download comprehensive financial reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Button className="h-24 flex flex-col items-center gap-2" variant="outline">
                    <Download className="h-8 w-8" />
                    <span className="text-sm">Monthly Report</span>
                  </Button>
                  <Button className="h-24 flex flex-col items-center gap-2" variant="outline">
                    <FileText className="h-8 w-8" />
                    <span className="text-sm">Annual Summary</span>
                  </Button>
                  <Button className="h-24 flex flex-col items-center gap-2" variant="outline">
                    <TrendingUp className="h-8 w-8" />
                    <span className="text-sm">Analytics Report</span>
                  </Button>
                  <Button className="h-24 flex flex-col items-center gap-2" variant="outline">
                    <AlertTriangle className="h-8 w-8" />
                    <span className="text-sm">Overdue Report</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Financial System Configuration</CardTitle>
                <CardDescription>Configure payment methods, fee structures, and system settings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Button className="h-16 justify-start" variant="outline">
                      <CreditCard className="h-6 w-6 mr-3" />
                      <div>
                        <div className="font-medium">Payment Gateway Settings</div>
                        <div className="text-xs text-muted-foreground">Configure payment methods</div>
                      </div>
                    </Button>
                    <Button className="h-16 justify-start" variant="outline">
                      <Calculator className="h-6 w-6 mr-3" />
                      <div>
                        <div className="font-medium">Fee Structure Management</div>
                        <div className="text-xs text-muted-foreground">Update class-wise fees</div>
                      </div>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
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
                    {/* Return to Super Admin Dashboard */}
                    <Button 
                      variant="outline" 
                      className="w-full justify-start h-12"
                      onClick={() => {
                        setLocation('/super-admin-dashboard')
                        setSystemAccessPopup(false)
                      }}
                    >
                      <Shield className="h-5 w-5 mr-3" />
                      <div className="text-left">
                        <div className="font-medium">Leadership Dashboard</div>
                        <div className="text-xs text-muted-foreground">Return to main dashboard</div>
                      </div>
                    </Button>
                  </div>
                  
                  <hr className="my-4" />
                  
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-3">
                      Currently viewing Financial Management Center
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
      </div>
    </div>
  )
}