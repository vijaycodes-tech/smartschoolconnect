import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { 
  CreditCard, 
  AlertTriangle, 
  MessageSquare, 
  Phone, 
  Mail, 
  Calendar, 
  DollarSign, 
  Users, 
  Send, 
  Eye,
  Download,
  Filter
} from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { feeAPI } from "@/lib/api"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/useAuth"

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function FeeManagement() {
  const { toast } = useToast()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [selectedTab, setSelectedTab] = useState("overview")
  const [reminderDialog, setReminderDialog] = useState(false)
  const [selectedStudents, setSelectedStudents] = useState<number[]>([])

  const userRole = user?.role
  const isSuperAdmin = userRole === 'super_admin'

  // Fetch fee data based on user role
  const { data: allFees, isLoading: feesLoading } = useQuery({
    queryKey: [isSuperAdmin ? '/api/super-admin/fees' : '/api/admin/fees'],
    queryFn: () => feeAPI.getAllFees(userRole)
  })

  const { data: overdueFees } = useQuery({
    queryKey: [isSuperAdmin ? '/api/super-admin/fees/overdue' : '/api/admin/fees/overdue'],
    queryFn: () => feeAPI.getOverdueFees(userRole)
  })

  const { data: feeAnalytics } = useQuery({
    queryKey: [isSuperAdmin ? '/api/super-admin/fees/analytics' : '/api/admin/fees/analytics'],
    queryFn: () => feeAPI.getFeeAnalytics(userRole)
  })

  // Mutation for sending reminders
  const sendReminderMutation = useMutation({
    mutationFn: ({ studentId, reminderData }: { studentId: number, reminderData: any }) =>
      feeAPI.sendFeeReminder(studentId, reminderData),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Fee reminder sent successfully",
      })
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fees'] })
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to send reminder",
        variant: "destructive",
      })
    }
  })

  const sendBulkReminderMutation = useMutation({
    mutationFn: (filters: any) => feeAPI.sendBulkReminders(filters),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Bulk reminders sent successfully",
      })
      setSelectedStudents([])
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fees'] })
    }
  })

  const scheduleIvrMutation = useMutation({
    mutationFn: ({ studentId, callData }: { studentId: number, callData: any }) =>
      feeAPI.scheduleIvrCall(studentId, callData),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "IVR call scheduled successfully",
      })
    }
  })

  const handleSendReminder = (studentId: number, channels: string[]) => {
    sendReminderMutation.mutate({
      studentId,
      reminderData: {
        channels,
        reminderType: "due_date",
        message: "Fee payment reminder"
      }
    })
  }

  const handleBulkReminder = () => {
    if (selectedStudents.length === 0) {
      toast({
        title: "Error",
        description: "Please select students to send reminders",
        variant: "destructive",
      })
      return
    }

    sendBulkReminderMutation.mutate({
      studentIds: selectedStudents,
      channels: ["whatsapp", "sms"],
      message: "Bulk fee payment reminder"
    })
  }

  const handleScheduleIvr = (studentId: number, phoneNumber: string, amount: number) => {
    scheduleIvrMutation.mutate({
      studentId,
      callData: {
        phoneNumber,
        amount,
        dueDate: "2025-02-15"
      }
    })
  }

  if (feesLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isSuperAdmin ? 'Multi-Jurisdiction Fee Management' : 'School Fee Management'}
          </h1>
          <p className="text-muted-foreground">
            {isSuperAdmin 
              ? `${feeAnalytics?.jurisdiction || 'Multi-level'} fee tracking and analytics with sensitive financial data`
              : 'School-level fee tracking and automated reminder system'
            }
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button>
            <Send className="h-4 w-4 mr-2" />
            Send Bulk Reminders
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Collected {isSuperAdmin && `(${feeAnalytics?.jurisdiction})`}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{feeAnalytics?.totalFeesCollected?.toLocaleString() || '25,00,000'}</div>
            <p className="text-xs text-muted-foreground">
              {isSuperAdmin ? `Across ${feeAnalytics?.totalSchools || 1} schools` : '+12% from last month'}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{feeAnalytics?.pendingAmount?.toLocaleString() || '4,50,000'}</div>
            <p className="text-xs text-muted-foreground">{overdueFees?.length || 0} students</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₹{feeAnalytics?.overdueAmount?.toLocaleString() || '1,25,000'}</div>
            <p className="text-xs text-muted-foreground">Immediate attention required</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round((feeAnalytics?.collectionRate || 0.85) * 100)}%</div>
            <p className="text-xs text-muted-foreground">This academic year</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="students">Student Fees</TabsTrigger>
          <TabsTrigger value="overdue">Overdue Payments</TabsTrigger>
          <TabsTrigger value="reminders">Automated Reminders</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Fee Collection Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={feeAnalytics?.monthlyTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="collected" fill="#0088FE" />
                    <Bar dataKey="pending" fill="#FF8042" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reminder Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      <span>WhatsApp Sent</span>
                    </div>
                    <Badge>{feeAnalytics?.reminderStats?.whatsappSent || 150}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      <span>SMS Sent</span>
                    </div>
                    <Badge>{feeAnalytics?.reminderStats?.smsSent || 200}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 mr-2" />
                      <span>Emails Sent</span>
                    </div>
                    <Badge>{feeAnalytics?.reminderStats?.emailsSent || 180}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 mr-2" />
                      <span>IVR Calls Made</span>
                    </div>
                    <Badge>{feeAnalytics?.reminderStats?.ivrCallsMade || 25}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Student Fees</CardTitle>
              <CardDescription>Manage fee structures and payment tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox />
                      </TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Total Amount</TableHead>
                      <TableHead>Paid</TableHead>
                      <TableHead>Remaining</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allFees?.map((fee: any) => (
                      <TableRow key={fee.id}>
                        <TableCell>
                          <Checkbox 
                            checked={selectedStudents.includes(fee.studentId)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedStudents([...selectedStudents, fee.studentId])
                              } else {
                                setSelectedStudents(selectedStudents.filter(id => id !== fee.studentId))
                              }
                            }}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{fee.studentName}</TableCell>
                        <TableCell>{fee.class}</TableCell>
                        <TableCell>₹{fee.totalAmount?.toLocaleString()}</TableCell>
                        <TableCell>₹{fee.paidAmount?.toLocaleString()}</TableCell>
                        <TableCell>₹{fee.remainingAmount?.toLocaleString()}</TableCell>
                        <TableCell>{fee.dueDate}</TableCell>
                        <TableCell>
                          <Badge variant={
                            fee.status === 'paid' ? 'default' :
                            fee.status === 'partial' ? 'secondary' :
                            fee.status === 'overdue' ? 'destructive' : 'outline'
                          }>
                            {fee.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="space-x-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm">
                                <Send className="h-3 w-3" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Send Fee Reminder</DialogTitle>
                                <DialogDescription>
                                  Send automated reminder to {fee.studentName}'s parents
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                  <Label>Reminder Channels</Label>
                                  <div className="flex space-x-4">
                                    <div className="flex items-center space-x-2">
                                      <Checkbox id="whatsapp" />
                                      <Label htmlFor="whatsapp">WhatsApp</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <Checkbox id="sms" />
                                      <Label htmlFor="sms">SMS</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <Checkbox id="email" />
                                      <Label htmlFor="email">Email</Label>
                                    </div>
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <Label>Custom Message (Optional)</Label>
                                  <Textarea placeholder="Add custom message..." />
                                </div>
                                <div className="flex justify-between">
                                  <Button 
                                    variant="outline"
                                    onClick={() => handleScheduleIvr(fee.studentId, fee.parentPhone, fee.remainingAmount)}
                                  >
                                    <Phone className="h-4 w-4 mr-2" />
                                    Schedule IVR Call
                                  </Button>
                                  <Button onClick={() => handleSendReminder(fee.studentId, ['whatsapp', 'sms'])}>
                                    Send Reminder
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overdue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-red-600">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Overdue Payments
              </CardTitle>
              <CardDescription>Students with overdue fee payments requiring immediate attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Amount Due</TableHead>
                      <TableHead>Days Past Due</TableHead>
                      <TableHead>Last Reminder</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {overdueFees?.map((fee: any) => (
                      <TableRow key={fee.id}>
                        <TableCell className="font-medium">{fee.studentName}</TableCell>
                        <TableCell>{fee.class}</TableCell>
                        <TableCell className="text-red-600 font-medium">₹{fee.remainingAmount?.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant="destructive">{fee.daysPastDue} days</Badge>
                        </TableCell>
                        <TableCell>{fee.lastReminderSent || 'Never'}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{fee.parentPhone}</div>
                            <div className="text-muted-foreground">{fee.parentEmail}</div>
                          </div>
                        </TableCell>
                        <TableCell className="space-x-2">
                          <Button 
                            size="sm" 
                            onClick={() => handleSendReminder(fee.studentId, ['whatsapp', 'sms', 'email'])}
                          >
                            <Send className="h-3 w-3 mr-1" />
                            Send Notice
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleScheduleIvr(fee.studentId, fee.parentPhone, fee.remainingAmount)}
                          >
                            <Phone className="h-3 w-3 mr-1" />
                            IVR Call
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reminders" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Automated Reminder Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Due Date Reminder</Label>
                  <Select defaultValue="3">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 day before</SelectItem>
                      <SelectItem value="3">3 days before</SelectItem>
                      <SelectItem value="7">7 days before</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Overdue Follow-up</Label>
                  <Select defaultValue="auto">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual only</SelectItem>
                      <SelectItem value="auto">Auto-send daily</SelectItem>
                      <SelectItem value="weekly">Weekly reminders</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Default Reminder Channels</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="auto-whatsapp" defaultChecked />
                      <Label htmlFor="auto-whatsapp">WhatsApp</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="auto-sms" defaultChecked />
                      <Label htmlFor="auto-sms">SMS</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="auto-email" />
                      <Label htmlFor="auto-email">Email</Label>
                    </div>
                  </div>
                </div>
                <Button className="w-full">Save Settings</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>IVR Call Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>IVR Platform</Label>
                  <Select defaultValue="exotel">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="exotel">Exotel</SelectItem>
                      <SelectItem value="aws">AWS Connect</SelectItem>
                      <SelectItem value="twilio">Twilio</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Call Timing</Label>
                  <Select defaultValue="morning">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">Morning (9 AM - 12 PM)</SelectItem>
                      <SelectItem value="afternoon">Afternoon (2 PM - 5 PM)</SelectItem>
                      <SelectItem value="evening">Evening (6 PM - 8 PM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Call Script Template</Label>
                  <Textarea 
                    placeholder="Customize IVR call script..." 
                    defaultValue="Hello, this is SmartSchool Connect. Your ward's fee payment of ₹[AMOUNT] is due on [DUE_DATE]. Please make the payment to avoid late fees."
                  />
                </div>
                <Button className="w-full">Update IVR Settings</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {isSuperAdmin && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-red-800 dark:text-red-200 mb-2">
                🔒 Super Admin Sensitive Data Access
              </h3>
              <p className="text-sm text-red-700 dark:text-red-300">
                This dashboard contains sensitive financial data including government subsidies, tax liabilities, 
                and multi-jurisdiction analytics. This data is not accessible to regular admins.
              </p>
            </div>
          )}
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>
                  Monthly Collection Analysis {isSuperAdmin && `(${feeAnalytics?.jurisdiction})`}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={feeAnalytics?.monthlyTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="collected" fill="#0088FE" name="Collected" />
                    <Bar dataKey="pending" fill="#FF8042" name="Pending" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Online', value: 65 },
                        { name: 'Cash', value: 25 },
                        { name: 'Cheque', value: 10 }
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Collection Efficiency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round((feeAnalytics?.collectionRate || 0.85) * 100)}%</div>
                <p className="text-sm text-muted-foreground">
                  {isSuperAdmin ? `${feeAnalytics?.jurisdiction} collection rate` : 'Average collection rate'}
                </p>
                <div className="mt-4">
                  <div className="text-sm">Average collection time</div>
                  <div className="text-lg font-semibold">{feeAnalytics?.averageCollectionTime || 12} days</div>
                </div>
                {isSuperAdmin && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    Students: {feeAnalytics?.totalStudents?.toLocaleString()}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reminder Effectiveness</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round((feeAnalytics?.reminderStats?.responseRate || 0.75) * 100)}%</div>
                <p className="text-sm text-muted-foreground">Response rate to reminders</p>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>WhatsApp</span>
                    <span>85%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>SMS</span>
                    <span>70%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>IVR Calls</span>
                    <span>60%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  {isSuperAdmin ? 'Sensitive Financial Data' : 'Cost Analysis'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isSuperAdmin ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Government Subsidy</span>
                      <span className="text-green-600">₹{feeAnalytics?.governmentSubsidy?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Tax Liability</span>
                      <span className="text-red-600">₹{feeAnalytics?.taxLiability?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Total Schools</span>
                      <span>{feeAnalytics?.totalSchools}</span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-medium">
                        <span>Net Revenue</span>
                        <span>₹{((feeAnalytics?.totalFeesCollected || 0) + (feeAnalytics?.governmentSubsidy || 0) - (feeAnalytics?.taxLiability || 0)).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="text-xs text-red-500 mt-2">
                      🔒 Super Admin Only - Not visible to regular admins
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>WhatsApp costs</span>
                      <span>₹450</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>SMS costs</span>
                      <span>₹320</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>IVR call costs</span>
                      <span>₹125</span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-medium">
                        <span>Total monthly cost</span>
                        <span>₹895</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}