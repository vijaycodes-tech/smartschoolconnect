import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { DollarSign, Users, BookOpen, CreditCard, AlertTriangle, TrendingUp, Calculator, Receipt, FileText, MessageSquare, Phone, Mail, Download, Upload, Search, Filter, Calendar, Tag, Car, Settings } from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { ConfirmationDialog } from "@/components/ConfirmationDialog"
import { useUndoToast } from "@/components/UndoToast"

interface ClassFeeStructure {
  id: number;
  className: string;
  grade: string;
  monthlyTuition: number;
  activityFee: number;
  transportFee: number;
  lunchFee: number;
  totalStudents: number;
  totalMonthlyRevenue: number;
  pendingAmount: number;
  overdueAmount: number;
}

interface PaymentRecord {
  id: number;
  studentName: string;
  className: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'paid' | 'pending' | 'overdue';
  paymentMethod?: string;
}

export default function AccountsDashboard() {
  const { toast } = useToast()
  const { showUndoToast } = useUndoToast()
  const queryClient = useQueryClient()
  const [selectedTab, setSelectedTab] = useState("overview")
  const [selectedClass, setSelectedClass] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [confirmConfig, setConfirmConfig] = useState({ title: "", description: "", onConfirm: () => {} })

  // Mock data for class-specific fee structures
  const classFeeData: ClassFeeStructure[] = [
    {
      id: 1,
      className: "Class 1A",
      grade: "1st Grade",
      monthlyTuition: 1000,
      activityFee: 250,
      transportFee: 350,
      lunchFee: 200,
      totalStudents: 25,
      totalMonthlyRevenue: 45000,
      pendingAmount: 2000,
      overdueAmount: 500
    },
    {
      id: 2,
      className: "Class 2A",
      grade: "2nd Grade",
      monthlyTuition: 1100,
      activityFee: 275,
      transportFee: 350,
      lunchFee: 200,
      totalStudents: 28,
      totalMonthlyRevenue: 54600,
      pendingAmount: 1650,
      overdueAmount: 0
    },
    {
      id: 3,
      className: "Class 3A",
      grade: "3rd Grade",
      monthlyTuition: 1200,
      activityFee: 300,
      transportFee: 400,
      lunchFee: 250,
      totalStudents: 30,
      totalMonthlyRevenue: 64500,
      pendingAmount: 3600,
      overdueAmount: 1200
    },
    {
      id: 4,
      className: "Class 4A",
      grade: "4th Grade",
      monthlyTuition: 1300,
      activityFee: 325,
      transportFee: 400,
      lunchFee: 250,
      totalStudents: 26,
      totalMonthlyRevenue: 71500,
      pendingAmount: 2600,
      overdueAmount: 650
    },
    {
      id: 5,
      className: "Class 5A",
      grade: "5th Grade",
      monthlyTuition: 1400,
      activityFee: 350,
      transportFee: 450,
      lunchFee: 300,
      totalStudents: 24,
      totalMonthlyRevenue: 72000,
      pendingAmount: 4200,
      overdueAmount: 1400
    }
  ]

  // Mock payment records data
  const paymentRecords: PaymentRecord[] = [
    { id: 1, studentName: "Rahul Kumar", className: "Class 1A", amount: 1800, dueDate: "2025-08-05", status: "overdue" },
    { id: 2, studentName: "Priya Singh", className: "Class 2A", amount: 1925, dueDate: "2025-08-05", paidDate: "2025-08-03", status: "paid", paymentMethod: "UPI" },
    { id: 3, studentName: "Amit Sharma", className: "Class 3A", amount: 2150, dueDate: "2025-08-05", status: "pending" },
    { id: 4, studentName: "Sneha Patel", className: "Class 4A", amount: 2275, dueDate: "2025-08-05", paidDate: "2025-08-04", status: "paid", paymentMethod: "Net Banking" },
    { id: 5, studentName: "Vikash Gupta", className: "Class 5A", amount: 2500, dueDate: "2025-08-05", status: "overdue" }
  ]

  // Calculate totals
  const totalStudents = classFeeData.reduce((sum, cls) => sum + cls.totalStudents, 0)
  const totalMonthlyRevenue = classFeeData.reduce((sum, cls) => sum + cls.totalMonthlyRevenue, 0)
  const totalPending = classFeeData.reduce((sum, cls) => sum + cls.pendingAmount, 0)
  const totalOverdue = classFeeData.reduce((sum, cls) => sum + cls.overdueAmount, 0)

  const showConfirmation = (title: string, description: string, onConfirm: () => void) => {
    setConfirmConfig({ title, description, onConfirm })
    setShowConfirmDialog(true)
  }

  const saveWithUndo = (action: string, data: any, callback: () => void, successMessage: string) => {
    callback()
    showUndoToast(successMessage, () => {
      // Undo logic here
      toast({ title: "Action Undone", description: `${action} has been reverted.` })
    })
  }

  // Chart data for revenue by class
  const revenueByClassData = classFeeData.map(cls => ({
    name: cls.className,
    revenue: cls.totalMonthlyRevenue,
    pending: cls.pendingAmount,
    overdue: cls.overdueAmount
  }))

  const paymentStatusData = [
    { name: 'Paid', value: paymentRecords.filter(p => p.status === 'paid').length, color: '#22c55e' },
    { name: 'Pending', value: paymentRecords.filter(p => p.status === 'pending').length, color: '#f59e0b' },
    { name: 'Overdue', value: paymentRecords.filter(p => p.status === 'overdue').length, color: '#ef4444' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="space-y-6 p-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Accounts Team Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Button data-testid="button-export-reports">
            <Download className="mr-2 h-4 w-4" />
            Export Reports
          </Button>
          <Button variant="outline" data-testid="button-import-data">
            <Upload className="mr-2 h-4 w-4" />
            Import Data
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">Across all classes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalMonthlyRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Expected monthly collection</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">₹{totalPending.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Current month pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₹{totalOverdue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Requires immediate action</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="class-fees">Class Fee Management</TabsTrigger>
          <TabsTrigger value="payment-tracking">Payment Tracking</TabsTrigger>
          <TabsTrigger value="expenses">Non-Staff Expenses</TabsTrigger>
          <TabsTrigger value="overdue-management">Overdue Management</TabsTrigger>
          <TabsTrigger value="reports">Financial Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Class</CardTitle>
                <CardDescription>Monthly revenue distribution across classes</CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={revenueByClassData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#3b82f6" />
                    <Bar dataKey="pending" fill="#f59e0b" />
                    <Bar dataKey="overdue" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Status Distribution</CardTitle>
                <CardDescription>Current payment status overview</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <Pie
                      data={paymentStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {paymentStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Quick Payment Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  className="w-full"
                  data-testid="button-send-reminders"
                  onClick={() => showConfirmation(
                    "Send Payment Reminders",
                    "Send automated payment reminders to all students with pending dues.",
                    () => saveWithUndo("payment-reminder", null, () => {}, "Payment reminders sent successfully!")
                  )}
                >
                  Send Payment Reminders
                </Button>
                <Button variant="outline" className="w-full" data-testid="button-generate-invoices">
                  Generate Monthly Invoices
                </Button>
                <Button variant="outline" className="w-full" data-testid="button-process-refunds">
                  Process Refunds
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Communication Center
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  className="w-full"
                  data-testid="button-whatsapp-broadcast"
                  onClick={() => showConfirmation(
                    "WhatsApp Broadcast",
                    "Send WhatsApp messages to parents with overdue payments.",
                    () => saveWithUndo("whatsapp-broadcast", null, () => {}, "WhatsApp messages sent!")
                  )}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  WhatsApp Broadcast
                </Button>
                <Button variant="outline" className="w-full" data-testid="button-schedule-calls">
                  <Phone className="mr-2 h-4 w-4" />
                  Schedule IVR Calls
                </Button>
                <Button variant="outline" className="w-full" data-testid="button-email-alerts">
                  <Mail className="mr-2 h-4 w-4" />
                  Email Alerts
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Financial Reports
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  className="w-full"
                  data-testid="button-daily-collection"
                  onClick={() => showConfirmation(
                    "Generate Daily Collection Report",
                    "Create daily collection report with payment details.",
                    () => toast({ title: "Report Generated", description: "Daily collection report is ready for download." })
                  )}
                >
                  Daily Collection
                </Button>
                <Button variant="outline" className="w-full" data-testid="button-overdue-report">
                  Overdue Report
                </Button>
                <Button variant="outline" className="w-full" data-testid="button-class-wise-analysis">
                  Class-wise Analysis
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="class-fees" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Class-wise Fee Structure Management</h3>
            <Button data-testid="button-add-new-class">Add New Class</Button>
          </div>

          <div className="grid gap-4">
            {classFeeData.map((classData) => (
              <Card key={classData.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5" />
                        {classData.className} - {classData.grade}
                      </CardTitle>
                      <CardDescription>{classData.totalStudents} students enrolled</CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">₹{classData.totalMonthlyRevenue.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">Monthly Revenue</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="space-y-2">
                      <h4 className="font-medium">Fee Structure</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Monthly Tuition</span>
                          <span className="font-medium">₹{classData.monthlyTuition}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Activity Fee</span>
                          <span className="font-medium">₹{classData.activityFee}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Transport Fee</span>
                          <span className="font-medium">₹{classData.transportFee}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Lunch Fee</span>
                          <span className="font-medium">₹{classData.lunchFee}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t font-medium">
                          <span>Total per Student</span>
                          <span>₹{classData.monthlyTuition + classData.activityFee + classData.transportFee + classData.lunchFee}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Collection Status</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Expected Revenue</span>
                          <span className="font-medium">₹{classData.totalMonthlyRevenue.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Pending Amount</span>
                          <span className="font-medium text-yellow-600">₹{classData.pendingAmount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Overdue Amount</span>
                          <span className="font-medium text-red-600">₹{classData.overdueAmount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t">
                          <span>Collection Rate</span>
                          <span className="font-medium text-green-600">
                            {Math.round(((classData.totalMonthlyRevenue - classData.pendingAmount - classData.overdueAmount) / classData.totalMonthlyRevenue) * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Payment Analytics</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>On-time Payments</span>
                          <span className="font-medium">78%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Late Payments</span>
                          <span className="font-medium">18%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Defaulters</span>
                          <span className="font-medium">4%</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t">
                          <span>Avg. Payment Day</span>
                          <span className="font-medium">8th of month</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Actions</h4>
                      <div className="space-y-2">
                        <Button 
                          size="sm" 
                          className="w-full"
                          data-testid={`button-edit-fee-${classData.id}`}
                          onClick={() => showConfirmation(
                            `Edit Fee Structure - ${classData.className}`,
                            "Modify the fee structure for this class. Changes will affect future billing cycles.",
                            () => saveWithUndo("fee-edit", classData, () => {}, `Fee structure updated for ${classData.className}!`)
                          )}
                        >
                          Edit Fee Structure
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="w-full"
                          data-testid={`button-view-students-${classData.id}`}
                        >
                          View Students
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="w-full"
                          data-testid={`button-send-reminders-${classData.id}`}
                          onClick={() => showConfirmation(
                            `Send Reminders - ${classData.className}`,
                            "Send payment reminders to all students in this class with pending dues.",
                            () => saveWithUndo("class-reminder", classData, () => {}, `Reminders sent to ${classData.className} students!`)
                          )}
                        >
                          Send Reminders
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="payment-tracking" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Payment Tracking & Management</h3>
            <div className="flex items-center space-x-2">
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  {classFeeData.map((cls) => (
                    <SelectItem key={cls.id} value={cls.className}>{cls.className}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search students..." 
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-students"
                />
              </div>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Payment Records</CardTitle>
              <CardDescription>Track and manage student payments across all classes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.studentName}</TableCell>
                      <TableCell>{record.className}</TableCell>
                      <TableCell>₹{record.amount.toLocaleString()}</TableCell>
                      <TableCell>{record.dueDate}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={record.status === 'paid' ? 'default' : record.status === 'pending' ? 'outline' : 'destructive'}
                          className={
                            record.status === 'paid' ? 'bg-green-100 text-green-800' : 
                            record.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                            'bg-red-100 text-red-800'
                          }
                        >
                          {record.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{record.paymentMethod || 'N/A'}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" data-testid={`button-view-${record.id}`}>
                            View
                          </Button>
                          {record.status !== 'paid' && (
                            <Button 
                              size="sm" 
                              data-testid={`button-send-reminder-${record.id}`}
                              onClick={() => showConfirmation(
                                "Send Payment Reminder",
                                `Send payment reminder to ${record.studentName} for ₹${record.amount}.`,
                                () => saveWithUndo("individual-reminder", record, () => {}, "Payment reminder sent successfully!")
                              )}
                            >
                              Remind
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Non-Staff Expenses Management</h3>
            <div className="flex space-x-2">
              <Button data-testid="button-add-expense">Add New Expense</Button>
              <Button variant="outline" data-testid="button-expense-categories">Manage Categories</Button>
            </div>
          </div>

          {/* Expense Overview Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Transport Expenses</CardTitle>
                <Car className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹45,600</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Miscellaneous</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹12,800</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Utilities</CardTitle>
                <Settings className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹28,500</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹86,900</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>
          </div>

          {/* Expense Categories Management */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="h-5 w-5" />
                  Transport Expenses
                </CardTitle>
                <CardDescription>Vehicle maintenance, fuel, and transportation costs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <div className="font-medium text-sm">School Bus Fuel</div>
                      <div className="text-xs text-muted-foreground">Monthly fuel expenses for school buses</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">₹25,600</div>
                      <div className="text-xs text-muted-foreground">This month</div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <div className="font-medium text-sm">Vehicle Maintenance</div>
                      <div className="text-xs text-muted-foreground">Bus servicing and repairs</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">₹12,000</div>
                      <div className="text-xs text-muted-foreground">This month</div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <div className="font-medium text-sm">Driver Allowances</div>
                      <div className="text-xs text-muted-foreground">Travel and meal allowances</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">₹8,000</div>
                      <div className="text-xs text-muted-foreground">This month</div>
                    </div>
                  </div>
                </div>
                
                <Button 
                  size="sm" 
                  className="w-full"
                  data-testid="button-add-transport-expense"
                  onClick={() => showConfirmation(
                    "Add Transport Expense",
                    "Record a new transport-related expense with receipt and details.",
                    () => toast({ title: "Transport Expense", description: "Opening expense entry form..." })
                  )}
                >
                  Add Transport Expense
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Miscellaneous Expenses
                </CardTitle>
                <CardDescription>Office supplies, maintenance, and other operational costs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <div className="font-medium text-sm">Office Supplies</div>
                      <div className="text-xs text-muted-foreground">Stationery, printing, and materials</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">₹5,200</div>
                      <div className="text-xs text-muted-foreground">This month</div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <div className="font-medium text-sm">Building Maintenance</div>
                      <div className="text-xs text-muted-foreground">Cleaning, repairs, and upkeep</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">₹4,800</div>
                      <div className="text-xs text-muted-foreground">This month</div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <div className="font-medium text-sm">Event Expenses</div>
                      <div className="text-xs text-muted-foreground">School events and activities</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">₹2,800</div>
                      <div className="text-xs text-muted-foreground">This month</div>
                    </div>
                  </div>
                </div>
                
                <Button 
                  size="sm" 
                  className="w-full"
                  data-testid="button-add-misc-expense"
                  onClick={() => showConfirmation(
                    "Add Miscellaneous Expense",
                    "Record a new miscellaneous expense with appropriate categorization.",
                    () => toast({ title: "Miscellaneous Expense", description: "Opening expense entry form..." })
                  )}
                >
                  Add Miscellaneous Expense
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Utilities and Other Expenses */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Utilities & Infrastructure Expenses
              </CardTitle>
              <CardDescription>Electricity, water, internet, and infrastructure maintenance costs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-3">
                  <h4 className="font-medium">Utilities</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Electricity Bill</span>
                      <span className="font-medium">₹18,500</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Water Bill</span>
                      <span className="font-medium">₹3,200</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Internet & Phone</span>
                      <span className="font-medium">₹4,800</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Gas/Cooking</span>
                      <span className="font-medium">₹2,000</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Equipment & Technology</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Computer Maintenance</span>
                      <span className="font-medium">₹8,500</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Software Licenses</span>
                      <span className="font-medium">₹6,200</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Audio/Visual Equipment</span>
                      <span className="font-medium">₹3,800</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Security System</span>
                      <span className="font-medium">₹2,500</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Compliance & Legal</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Insurance Premiums</span>
                      <span className="font-medium">₹12,000</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Legal Consultancy</span>
                      <span className="font-medium">₹5,000</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Audit Fees</span>
                      <span className="font-medium">₹8,000</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm">Regulatory Compliance</span>
                      <span className="font-medium">₹3,500</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-6 pt-4 border-t">
                <Button 
                  data-testid="button-add-utility-expense"
                  onClick={() => showConfirmation(
                    "Add Utility Expense",
                    "Record utility bills and infrastructure expenses with bill details.",
                    () => toast({ title: "Utility Expense", description: "Opening utility expense form..." })
                  )}
                >
                  Add Utility Expense
                </Button>
                <Button 
                  variant="outline" 
                  data-testid="button-bulk-upload-expenses"
                  onClick={() => showConfirmation(
                    "Bulk Upload Expenses",
                    "Upload multiple expenses from Excel/CSV file for batch processing.",
                    () => toast({ title: "Bulk Upload", description: "Opening bulk expense upload..." })
                  )}
                >
                  Bulk Upload Expenses
                </Button>
                <Button 
                  variant="outline" 
                  data-testid="button-expense-approval"
                  onClick={() => showConfirmation(
                    "Expense Approval Workflow",
                    "Configure approval workflow for different expense categories and amounts.",
                    () => toast({ title: "Approval Workflow", description: "Opening expense approval settings..." })
                  )}
                >
                  Approval Workflow
                </Button>
                <Button 
                  variant="outline" 
                  data-testid="button-expense-analytics"
                  onClick={() => showConfirmation(
                    "Expense Analytics",
                    "View detailed analytics and trends for all expense categories.",
                    () => toast({ title: "Expense Analytics", description: "Generating expense analytics report..." })
                  )}
                >
                  View Analytics
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overdue-management" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Overdue Payment Management</h3>
            <Button data-testid="button-bulk-reminder">Send Bulk Reminders</Button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  1-7 Days Overdue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">₹2,350</div>
                <p className="text-sm text-muted-foreground">3 students</p>
                <Button size="sm" className="w-full mt-3" data-testid="button-reminder-1-7-days">
                  Send Gentle Reminders
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  8-15 Days Overdue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">₹1,400</div>
                <p className="text-sm text-muted-foreground">2 students</p>
                <Button size="sm" className="w-full mt-3" data-testid="button-reminder-8-15-days">
                  Send Firm Reminders
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  15+ Days Overdue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">₹500</div>
                <p className="text-sm text-muted-foreground">1 student</p>
                <Button size="sm" className="w-full mt-3" data-testid="button-reminder-15-plus-days">
                  Schedule IVR Calls
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Automated Communication Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Automated Communication Configuration
              </CardTitle>
              <CardDescription>Configure automated follow-up sequences for overdue payments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium">Communication Sequence</h4>
                  <div className="space-y-3">
                    <div className="p-3 border rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">Day 1 - Gentle Reminder</span>
                        <Badge variant="outline">WhatsApp + Email</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">Friendly reminder about upcoming due date</p>
                    </div>
                    <div className="p-3 border rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">Day 5 - Payment Due</span>
                        <Badge variant="outline">WhatsApp + SMS</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">Payment due notification with payment link</p>
                    </div>
                    <div className="p-3 border rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">Day 10 - Overdue Notice</span>
                        <Badge variant="outline">All Channels</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">Overdue notice with late fee information</p>
                    </div>
                    <div className="p-3 border rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">Day 15 - Final Notice</span>
                        <Badge variant="outline">IVR + Email</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">Final notice before escalation</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Communication Analytics</h4>
                  <div className="space-y-3">
                    <div className="p-3 border rounded bg-green-50">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium">WhatsApp Messages</span>
                        <span className="text-sm font-bold text-green-600">98% Delivered</span>
                      </div>
                      <div className="text-xs text-muted-foreground">45 sent today, 44 delivered, 32 read</div>
                    </div>
                    <div className="p-3 border rounded bg-blue-50">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium">IVR Calls</span>
                        <span className="text-sm font-bold text-blue-600">85% Connected</span>
                      </div>
                      <div className="text-xs text-muted-foreground">12 calls scheduled, 10 connected, 8 completed</div>
                    </div>
                    <div className="p-3 border rounded bg-yellow-50">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium">Email Notifications</span>
                        <span className="text-sm font-bold text-yellow-600">76% Opened</span>
                      </div>
                      <div className="text-xs text-muted-foreground">58 sent today, 44 opened, 12 clicked</div>
                    </div>
                    <div className="p-3 border rounded bg-purple-50">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium">SMS Messages</span>
                        <span className="text-sm font-bold text-purple-600">95% Delivered</span>
                      </div>
                      <div className="text-xs text-muted-foreground">28 sent today, 26 delivered</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-6 pt-4 border-t">
                <Button data-testid="button-configure-sequences">Configure Sequences</Button>
                <Button variant="outline" data-testid="button-test-communication">Test Communication</Button>
                <Button variant="outline" data-testid="button-view-templates">Manage Templates</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Financial Reports & Analytics</h3>
            <div className="flex space-x-2">
              <Button variant="outline" data-testid="button-schedule-report">
                <Calendar className="mr-2 h-4 w-4" />
                Schedule Reports
              </Button>
              <Button data-testid="button-export-all-reports">
                <Download className="mr-2 h-4 w-4" />
                Export All
              </Button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Daily Collection Report
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Today's Collection</span>
                    <span className="font-medium">₹45,600</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Transactions</span>
                    <span className="font-medium">28</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Amount</span>
                    <span className="font-medium">₹1,629</span>
                  </div>
                </div>
                <Button size="sm" className="w-full" data-testid="button-generate-daily-report">
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Monthly Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Month Collection</span>
                    <span className="font-medium">₹2,85,400</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Collection Rate</span>
                    <span className="font-medium">78%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>vs Last Month</span>
                    <span className="font-medium text-green-600">+12%</span>
                  </div>
                </div>
                <Button size="sm" className="w-full" data-testid="button-generate-monthly-report">
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Overdue Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Total Overdue</span>
                    <span className="font-medium text-red-600">₹4,250</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Overdue Students</span>
                    <span className="font-medium">6</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Recovery Rate</span>
                    <span className="font-medium">85%</span>
                  </div>
                </div>
                <Button size="sm" className="w-full" data-testid="button-generate-overdue-report">
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Class-wise Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Best Performing</span>
                    <span className="font-medium">Class 2A</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Collection Rate</span>
                    <span className="font-medium text-green-600">95%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg. Payment Day</span>
                    <span className="font-medium">3rd</span>
                  </div>
                </div>
                <Button size="sm" className="w-full" data-testid="button-generate-class-report">
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Method Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Online Payments</span>
                    <span className="font-medium">78%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cash Payments</span>
                    <span className="font-medium">18%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bank Transfer</span>
                    <span className="font-medium">4%</span>
                  </div>
                </div>
                <Button size="sm" className="w-full" data-testid="button-generate-payment-method-report">
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Compliance Reports
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Tax Report</span>
                    <span className="font-medium">Ready</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Audit Trail</span>
                    <span className="font-medium">Updated</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Regulatory</span>
                    <span className="font-medium">Compliant</span>
                  </div>
                </div>
                <Button size="sm" className="w-full" data-testid="button-generate-compliance-report">
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        description={confirmConfig.description}
      />
      </div>
    </div>
  )
}