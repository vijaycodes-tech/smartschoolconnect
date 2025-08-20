import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Receipt, 
  CreditCard, 
  FileText,
  Plus,
  Download,
  Filter,
  Search,
  AlertCircle,
  CheckCircle,
  Clock,
  Building,
  Bus,
  GraduationCap,
  BookOpen,
  Utensils,
  User,
  Phone,
  MessageSquare,
  Send,
  Calculator,
  Banknote,
  PiggyBank,
  ChevronRight,
  BarChart3,
  IndianRupee,
  XCircle,
  Edit,
  Printer,
  Mail,
  Eye,
  Play,
  MessageCircle,
  PhoneCall,
  Smartphone,
  AlertTriangle,
  Settings
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

// Schema for fee collection form
const feeCollectionSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  paymentMethod: z.enum(['cash', 'upi', 'bank_transfer', 'cheque', 'online', 'card']),
  referenceNumber: z.string().optional(),
  remarks: z.string().optional(),
  feeComponents: z.array(z.object({
    category: z.string(),
    amountDue: z.number(),
    amountPaid: z.number().min(0, 'Amount must be positive'),
  })).min(1, 'At least one fee component is required'),
});

type FeeCollectionForm = z.infer<typeof feeCollectionSchema>;

export default function FeeManagementDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedManagementLevel, setSelectedManagementLevel] = useState('micro');
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [feeCollectionDialogOpen, setFeeCollectionDialogOpen] = useState(false);

  // Fetch financial overview with management level scaling
  const { data: financialOverview, isLoading: overviewLoading } = useQuery({
    queryKey: ['/api/financial-overview', selectedManagementLevel],
    queryFn: () => apiRequest(`/api/financial-overview?managementLevel=${selectedManagementLevel}`),
  });

  // Fetch payment reminder statistics
  const { data: reminderStats } = useQuery({
    queryKey: ['/api/payment-reminders/stats'],
    queryFn: () => apiRequest('/api/payment-reminders/stats'),
  });

  // Fetch outstanding dues by class/student
  const { data: outstandingDues } = useQuery({
    queryKey: ['/api/outstanding-dues', selectedManagementLevel],
    queryFn: () => apiRequest(`/api/outstanding-dues?managementLevel=${selectedManagementLevel}`),
  });

  // Fetch fee collection tracking data
  const { data: collectionTracking } = useQuery({
    queryKey: ['/api/fee-collection-tracking', selectedManagementLevel],
    queryFn: () => apiRequest(`/api/fee-collection-tracking?managementLevel=${selectedManagementLevel}`),
  });

  // Fetch students with fee dues
  const { data: studentFeeDuesResponse, isLoading: studentsLoading } = useQuery({
    queryKey: ['/api/students/fee-dues'],
    queryFn: () => apiRequest('/api/students/fee-dues'),
  });

  // Fetch daily collection report
  const { data: dailyCollection } = useQuery({
    queryKey: ['/api/fee-reports/daily-collection'],
    queryFn: () => apiRequest('/api/fee-reports/daily-collection'),
  });

  // Fetch monthly summary
  const { data: monthlySummary } = useQuery({
    queryKey: ['/api/fee-reports/monthly-summary'],
    queryFn: () => apiRequest('/api/fee-reports/monthly-summary'),
  });

  // Fetch teacher fees
  const { data: teacherFeesResponse } = useQuery({
    queryKey: ['/api/teacher-fees'],
    queryFn: () => apiRequest('/api/teacher-fees'),
  });

  // Fetch expense data
  const { data: expensesResponse } = useQuery({
    queryKey: ['/api/expenses'],
    queryFn: () => apiRequest('/api/expenses'),
  });

  // Fetch expense summary
  const { data: expenseSummary } = useQuery({
    queryKey: ['/api/expense-reports/monthly-summary'],
    queryFn: () => apiRequest('/api/expense-reports/monthly-summary'),
  });

  // Fetch fee receipts
  const { data: feeReceiptsResponse } = useQuery({
    queryKey: ['/api/fee-receipts'],
    queryFn: () => apiRequest('/api/fee-receipts'),
  });

  // Fee collection form
  const form = useForm<FeeCollectionForm>({
    resolver: zodResolver(feeCollectionSchema),
    defaultValues: {
      studentId: '',
      paymentMethod: 'cash',
      referenceNumber: '',
      remarks: '',
      feeComponents: [],
    },
  });

  // Fee collection mutation
  const collectFeeMutation = useMutation({
    mutationFn: (data: FeeCollectionForm) => apiRequest('/api/fee-payments/collect', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    onSuccess: (response) => {
      toast({
        title: "Payment Collected Successfully",
        description: `Receipt ${(response as any).receipt?.receiptNumber} generated`,
        variant: "default",
      });
      setFeeCollectionDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/students/fee-dues'] });
      queryClient.invalidateQueries({ queryKey: ['/api/financial-overview'] });
    },
    onError: (error: any) => {
      toast({
        title: "Payment Collection Failed",
        description: error.message || "Failed to collect payment",
        variant: "destructive",
      });
    },
  });

  const handleStudentSelect = (student: any) => {
    setSelectedStudent(student);
    form.setValue('studentId', student.id);
    form.setValue('feeComponents', student.feeBreakdown.map((fb: any) => ({
      category: fb.category,
      amountDue: fb.due,
      amountPaid: 0,
    })));
    setFeeCollectionDialogOpen(true);
  };

  // Management level configurations for different institution sizes
  const managementLevels = {
    micro: { 
      name: 'Micro School', 
      studentRange: '100-500', 
      features: 'Basic fee management, SMS reminders',
      campusCount: 1,
      paymentMethods: ['Cash', 'UPI', 'Bank Transfer'],
      reminderChannels: ['SMS', 'Email']
    },
    small: { 
      name: 'Small School', 
      studentRange: '500-1500', 
      features: 'Advanced analytics, WhatsApp integration',
      campusCount: '1-2',
      paymentMethods: ['Cash', 'UPI', 'Bank Transfer', 'Online Portal'],
      reminderChannels: ['SMS', 'Email', 'WhatsApp']
    },
    medium: { 
      name: 'Medium School', 
      studentRange: '1500-3500', 
      features: 'Multi-campus support, IVR reminders',
      campusCount: '2-5',
      paymentMethods: ['Cash', 'UPI', 'Bank Transfer', 'Online Portal', 'Card'],
      reminderChannels: ['SMS', 'Email', 'WhatsApp', 'IVR Calls']
    },
    large: { 
      name: 'Large School', 
      studentRange: '3500-7500', 
      features: 'Enterprise analytics, Automated collections',
      campusCount: '5-15',
      paymentMethods: ['All Payment Methods', 'Custom Gateway'],
      reminderChannels: ['Multi-channel Automation', 'AI-powered']
    },
    corporate: { 
      name: 'Corporate Level', 
      studentRange: '7500+', 
      features: 'Full automation & AI, Regional management',
      campusCount: '15+ across regions',
      paymentMethods: ['Enterprise Payment Solutions', 'Custom Integration'],
      reminderChannels: ['Full Automation Suite', 'AI-driven Campaigns']
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'partial': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'unpaid': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  // Chart colors
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  if (overviewLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6" data-testid="fee-management-dashboard">
      {/* Header with Management Level Selector */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="dashboard-title">
            Fee & Expense Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive financial management for educational institutions
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedManagementLevel} onValueChange={setSelectedManagementLevel}>
            <SelectTrigger className="w-48" data-testid="management-level-selector">
              <SelectValue placeholder="Management Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="micro">Micro (100-300 students)</SelectItem>
              <SelectItem value="small">Small (300-900 students)</SelectItem>
              <SelectItem value="medium">Medium (1K-3K students)</SelectItem>
              <SelectItem value="large">Large (3K-7.5K students)</SelectItem>
              <SelectItem value="corporate">Corporate (7.5K+ students)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="metric-total-collection">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Collection</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency((financialOverview as any)?.totalFeeCollected || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {(financialOverview as any)?.collectionRate || 0}% of target achieved
            </p>
          </CardContent>
        </Card>

        <Card data-testid="metric-outstanding">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency((financialOverview as any)?.totalOutstanding || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {(financialOverview as any)?.studentsWithDues || 0} students with dues
            </p>
          </CardContent>
        </Card>

        <Card data-testid="metric-whatsapp-reminders">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">WhatsApp Reminders</CardTitle>
            <svg className="h-4 w-4 text-green-600" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.531 3.542"/>
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {(reminderStats as any)?.whatsappSent || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Sent this month • {(reminderStats as any)?.whatsappResponseRate || 0}% response rate
            </p>
          </CardContent>
        </Card>

        <Card data-testid="metric-ivr-calls">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">IVR Calls</CardTitle>
            <Phone className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {(reminderStats as any)?.ivrCallsMade || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Made this month • {(reminderStats as any)?.ivrSuccessRate || 0}% answered
            </p>
          </CardContent>
        </Card>

        <Card data-testid="metric-today-collection">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Collection</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency((financialOverview as any)?.todayCollection || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {(financialOverview as any)?.todayTransactions || 0} transactions
            </p>
          </CardContent>
        </Card>

        <Card data-testid="metric-net-income">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency((financialOverview as any)?.netIncome || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              After expenses: {formatCurrency((financialOverview as any)?.totalExpenses || 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-9">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="collection" data-testid="tab-collection">Fee Collection</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reminders" data-testid="tab-reminders">Payment Reminders</TabsTrigger>
          <TabsTrigger value="overdue" data-testid="tab-overdue">Overdue Management</TabsTrigger>
          <TabsTrigger value="students" data-testid="tab-students">Student Fees</TabsTrigger>
          <TabsTrigger value="teachers" data-testid="tab-teachers">Teacher Fees</TabsTrigger>
          <TabsTrigger value="expenses" data-testid="tab-expenses">Expenses</TabsTrigger>
          <TabsTrigger value="reports" data-testid="tab-reports">Reports</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Financial Summary Cards */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Financial Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                    <p className="text-lg font-bold">{formatCurrency((financialOverview as any)?.monthlyRevenue || 0)}</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Collection Rate</p>
                    <p className="text-lg font-bold">{(financialOverview as any)?.collectionRate || 0}%</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Outstanding</p>
                    <p className="text-lg font-bold">{formatCurrency((financialOverview as any)?.totalOutstanding || 0)}</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <PiggyBank className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Net Profit</p>
                    <p className="text-lg font-bold">{formatCurrency((financialOverview as any)?.netProfit || 0)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Receipt className="h-4 w-4 mr-2" />
                  Collect Fee Payment
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Expense
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activities & Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Fee Collections</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Array.isArray(feeReceiptsResponse) ? feeReceiptsResponse.slice(0, 5).map((receipt: any) => (
                    <div key={receipt.id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{receipt.studentName}</p>
                        <p className="text-sm text-muted-foreground">Receipt: {receipt.receiptNumber}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(receipt.totalAmount)}</p>
                        <p className="text-sm text-muted-foreground">{receipt.paymentMethod}</p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center text-muted-foreground">No recent collections</div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Collection Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={(financialOverview as any)?.monthlyTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value: any) => formatCurrency(value)} />
                    <Line type="monotone" dataKey="collection" stroke="#8884d8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Fee Collection Tab */}
        <TabsContent value="collection" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Collection Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Today's Collection Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                {dailyCollection && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Collected</p>
                        <p className="text-2xl font-bold">{formatCurrency((dailyCollection as any).totalCollected || 0)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Transactions</p>
                        <p className="text-2xl font-bold">{(dailyCollection as any).transactionCount || 0}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium">Payment Methods</h4>
                      {(dailyCollection as any).paymentMethods?.map((method: any, index: number) => (
                        <div key={method.method} className="flex justify-between items-center">
                          <span className="text-sm">{method.method}</span>
                          <span className="font-medium">{formatCurrency(method.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Collections */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Recent Collections
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(dailyCollection as any)?.collections && (
                  <div className="space-y-3">
                    {(dailyCollection as any).collections.map((collection: any, index: number) => (
                      <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{collection.studentName}</p>
                          <p className="text-sm text-muted-foreground">{collection.receiptNumber}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatCurrency(collection.amount)}</p>
                          <p className="text-sm text-muted-foreground">{collection.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Collection Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Collection Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={(financialOverview as any)?.monthlyTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                    <Line type="monotone" dataKey="collected" stroke="#8884d8" name="Collected" />
                    <Line type="monotone" dataKey="target" stroke="#82ca9d" name="Target" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Payment Methods Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Methods Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={(financialOverview as any)?.paymentMethods || []}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ method, percentage }) => `${method} (${percentage}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {((financialOverview as any)?.paymentMethods || []).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Fee Categories Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Fee Categories Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={(financialOverview as any)?.feeCategories || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                    <Bar dataKey="collected" fill="#8884d8" name="Collected" />
                    <Bar dataKey="target" fill="#82ca9d" name="Target" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Expense Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Expense Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={(financialOverview as any)?.expenseCategories || []}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, amount }) => `${category}: ${formatCurrency(amount)}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {((financialOverview as any)?.expenseCategories || []).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Payment Reminders Tab */}
        <TabsContent value="reminders" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Payment Reminder Management</h3>
            <div className="flex gap-2">
              <Button>
                <Send className="h-4 w-4 mr-2" />
                Send Bulk Reminders
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Reminder Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Reminder Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-green-600" />
                    <span className="text-sm">WhatsApp</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{(reminderStats as any)?.whatsappSent || 0}</p>
                    <p className="text-xs text-muted-foreground">{(reminderStats as any)?.whatsappResponseRate || 0}% response</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-blue-600" />
                    <span className="text-sm">IVR Calls</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{(reminderStats as any)?.ivrCallsMade || 0}</p>
                    <p className="text-xs text-muted-foreground">{(reminderStats as any)?.ivrSuccessRate || 0}% answered</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <span className="text-sm">Pending</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-orange-600">{(reminderStats as any)?.pendingReminders || 0}</p>
                    <p className="text-xs text-muted-foreground">Students</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Outstanding Dues by Class */}
            <Card>
              <CardHeader>
                <CardTitle>Outstanding by Class</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Array.isArray(outstandingDues) ? outstandingDues.map((classData: any, index: number) => (
                    <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{classData.className}</p>
                        <p className="text-sm text-muted-foreground">{classData.studentCount} students</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-red-600">{formatCurrency(classData.totalOutstanding)}</p>
                        <p className="text-xs text-muted-foreground">{classData.studentsWithDues} with dues</p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center text-muted-foreground">No outstanding dues data available</div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Fee Collection Tracking */}
            <Card>
              <CardHeader>
                <CardTitle>Collection Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Target Achievement</span>
                      <span>{(collectionTracking as any)?.targetPercentage || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(collectionTracking as any)?.targetPercentage || 0}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">This Month</p>
                    <p className="text-lg font-bold">{formatCurrency((collectionTracking as any)?.monthlyCollection || 0)}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Average Daily</p>
                    <p className="text-lg font-bold">{formatCurrency((collectionTracking as any)?.dailyAverage || 0)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reminder Actions by Management Level */}
          <Card>
            <CardHeader>
              <CardTitle>Automated Reminder Configuration</CardTitle>
              <CardDescription>
                Configure reminder settings based on your institution size ({managementLevels[selectedManagementLevel as keyof typeof managementLevels].name})
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {managementLevels[selectedManagementLevel as keyof typeof managementLevels].reminderChannels.map((channel: string, index: number) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      {channel.includes('WhatsApp') && <MessageSquare className="h-4 w-4 text-green-600" />}
                      {channel.includes('IVR') && <Phone className="h-4 w-4 text-blue-600" />}
                      {channel.includes('SMS') && <Send className="h-4 w-4 text-purple-600" />}
                      {channel.includes('Email') && <Clock className="h-4 w-4 text-orange-600" />}
                      <span className="text-sm font-medium">{channel}</span>
                    </div>
                    <Button size="sm" className="w-full">
                      Configure
                    </Button>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Overdue Payment Management Tab */}
        <TabsContent value="overdue" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Overdue Payment Management
              </h3>
              <p className="text-sm text-muted-foreground">
                Automated payment reminders and communication tracking
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                asChild 
                className="bg-red-600 hover:bg-red-700"
                data-testid="navigate-overdue-management"
              >
                <a href="/overdue-payment-management">
                  <Clock className="h-4 w-4 mr-2" />
                  Manage Overdue Payments
                </a>
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Send className="h-4 w-4 mr-2" />
                Send Bulk Reminders
              </Button>
            </div>
          </div>

          {/* Overdue Brackets Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1-7 Days Overdue */}
            <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <CardTitle className="text-lg">1-7 Days Overdue</CardTitle>
                  </div>
                  <Badge className="text-yellow-600 bg-yellow-100 dark:bg-yellow-900">
                    3 students
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-2xl font-bold text-yellow-700">
                    {formatCurrency(2350)}
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full border-yellow-300 text-yellow-700 hover:bg-yellow-100"
                  >
                    Send Gentle Reminders
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 8-15 Days Overdue */}
            <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                    <CardTitle className="text-lg">8-15 Days Overdue</CardTitle>
                  </div>
                  <Badge className="text-orange-600 bg-orange-100 dark:bg-orange-900">
                    2 students
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-2xl font-bold text-orange-700">
                    {formatCurrency(1400)}
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full border-orange-300 text-orange-700 hover:bg-orange-100"
                  >
                    Send Firm Reminders
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 15+ Days Overdue */}
            <Card className="border-red-200 bg-red-50 dark:bg-red-950">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    <CardTitle className="text-lg">15+ Days Overdue</CardTitle>
                  </div>
                  <Badge className="text-red-600 bg-red-100 dark:bg-red-900">
                    1 student
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-2xl font-bold text-red-700">
                    {formatCurrency(500)}
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full border-red-300 text-red-700 hover:bg-red-100"
                  >
                    Schedule IVR Calls
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Communication Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Automated Communication Configuration
              </CardTitle>
              <CardDescription>
                Configure automated follow-up sequences for overdue payments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Communication Sequence</h3>
                  <Button variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Sequence
                  </Button>
                </div>

                {/* Existing Sequences */}
                <div className="space-y-3">
                  {[
                    { day: 1, title: 'Gentle Reminder', description: 'Friendly reminder about upcoming due date', channels: ['WhatsApp', 'Email'] },
                    { day: 5, title: 'Payment Due', description: 'Payment due notification with payment link', channels: ['WhatsApp', 'SMS'] },
                    { day: 10, title: 'Overdue Notice', description: 'Overdue notice with late fee information', channels: ['All Channels'] },
                    { day: 15, title: 'Final Notice', description: 'Final notice before escalation', channels: ['IVR', 'Email'] }
                  ].map((sequence, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                          <Clock className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Day {sequence.day} - {sequence.title}</h4>
                          <p className="text-sm text-muted-foreground">{sequence.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex gap-1">
                          {sequence.channels.map((channel, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {channel}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Play className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Communication Analytics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* WhatsApp Messages */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-green-600" />
                  WhatsApp Messages
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      65 sent today, 44 delivered, 32 read
                    </span>
                    <Badge className="bg-green-100 text-green-800">98% Delivered</Badge>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '98%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* IVR Calls */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PhoneCall className="h-5 w-5 text-blue-600" />
                  IVR Calls
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      12 calls scheduled, 10 connected, 8 completed
                    </span>
                    <Badge className="bg-blue-100 text-blue-800">83% Connected</Badge>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: '83%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Email Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-purple-600" />
                  Email Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      58 sent today, 44 opened, 12 clicked
                    </span>
                    <Badge className="bg-yellow-100 text-yellow-800">76% Opened</Badge>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '76%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* SMS Messages */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5 text-orange-600" />
                  SMS Messages
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      28 sent today, 26 delivered
                    </span>
                    <Badge className="bg-purple-100 text-purple-800">95% Delivered</Badge>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-orange-600 h-2 rounded-full" style={{ width: '95%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Student Fees Tab */}
        <TabsContent value="students" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Student Fee Management</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            {Array.isArray(studentFeeDuesResponse) ? studentFeeDuesResponse.map((student: any) => (
              <Card key={student.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <User className="h-5 w-5 text-blue-600" />
                        <div>
                          <h4 className="font-medium">{student.firstName} {student.lastName}</h4>
                          <p className="text-sm text-muted-foreground">
                            {student.className} • Roll: {student.rollNumber}
                          </p>
                        </div>
                        <Badge className={getStatusColor(student.status)}>
                          {student.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Due</p>
                          <p className="font-medium">{formatCurrency(student.totalDue)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Paid</p>
                          <p className="font-medium text-green-600">{formatCurrency(student.paid)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Outstanding</p>
                          <p className="font-medium text-red-600">{formatCurrency(student.outstanding)}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h5 className="text-sm font-medium">Fee Breakdown:</h5>
                        <div className="grid grid-cols-2 gap-2">
                          {student.feeBreakdown?.map((fee: any, index: number) => (
                            <div key={index} className="flex justify-between text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                              <span>{fee.category}</span>
                              <span className={fee.due > 0 ? 'text-red-600' : 'text-green-600'}>
                                {fee.due > 0 ? formatCurrency(fee.due) : '✓'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                      <Button 
                        size="sm" 
                        disabled={student.outstanding === 0}
                        onClick={() => handleStudentSelect(student)}
                        data-testid={`collect-fee-${student.id}`}
                      >
                        <CreditCard className="h-4 w-4 mr-1" />
                        Collect Fee
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-1" />
                        History
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <div className="text-center text-muted-foreground">No student fee data available</div>
            )}
          </div>
        </TabsContent>

        {/* Teacher Fees Tab */}
        <TabsContent value="teachers" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Teacher Fee Management</h3>
          </div>

          <div className="grid gap-4">
            {Array.isArray(teacherFeesResponse) ? teacherFeesResponse.map((teacher: any) => (
              <Card key={teacher.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <GraduationCap className="h-5 w-5 text-purple-600" />
                        <div>
                          <h4 className="font-medium">{teacher.teacherName}</h4>
                          <p className="text-sm text-muted-foreground">
                            {teacher.department} • ID: {teacher.teacherId}
                          </p>
                        </div>
                        <Badge className={getStatusColor(teacher.status)}>
                          {teacher.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-4 gap-4 mb-3">
                        <div>
                          <p className="text-sm text-muted-foreground">Hostel Fee</p>
                          <p className="font-medium">{formatCurrency(teacher.feeStructure.hostelFee)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Mess Fee</p>
                          <p className="font-medium">{formatCurrency(teacher.feeStructure.messFee)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Training Fee</p>
                          <p className="font-medium">{formatCurrency(teacher.feeStructure.trainingFee)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Outstanding</p>
                          <p className="font-medium text-red-600">{formatCurrency(teacher.outstanding)}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h5 className="text-sm font-medium">Recent Payments:</h5>
                        <div className="space-y-1">
                          {teacher.payments?.map((payment: any, index: number) => (
                            <div key={index} className="flex justify-between text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                              <span>{payment.month}</span>
                              <span className="text-green-600">{formatCurrency(payment.paid)}</span>
                              <span className="text-xs text-muted-foreground">{payment.paymentDate}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                      <Button size="sm" disabled={teacher.outstanding === 0}>
                        <CreditCard className="h-4 w-4 mr-1" />
                        Collect Fee
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-1" />
                        History
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <div className="text-center text-muted-foreground">No teacher fees data available</div>
            )}
          </div>
        </TabsContent>

        {/* Expenses Tab */}
        <TabsContent value="expenses" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Expense Management</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Expense
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Expense</DialogTitle>
                    <DialogDescription>
                      Record a new expense transaction
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="expense-category">Category</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="utilities">Utilities</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                          <SelectItem value="supplies">Supplies</SelectItem>
                          <SelectItem value="transport">Transport</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="expense-amount">Amount</Label>
                      <Input id="expense-amount" type="number" placeholder="Enter amount" />
                    </div>
                    <div>
                      <Label htmlFor="vendor-name">Vendor Name</Label>
                      <Input id="vendor-name" placeholder="Enter vendor name" />
                    </div>
                    <div>
                      <Label htmlFor="payment-method">Payment Method</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payment method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                          <SelectItem value="cheque">Cheque</SelectItem>
                          <SelectItem value="upi">UPI</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="expense-description">Description</Label>
                      <Textarea id="expense-description" placeholder="Enter description" />
                    </div>
                    <Button className="w-full">
                      <Receipt className="h-4 w-4 mr-2" />
                      Add Expense
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Monthly Expense Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Summary</CardTitle>
              </CardHeader>
              <CardContent>
                {expenseSummary && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Expenses</p>
                      <p className="text-2xl font-bold">{formatCurrency((expenseSummary as any).totalExpenses || 0)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Budget Utilization</p>
                      <p className="text-lg font-medium">{(expenseSummary as any).utilizationRate || 0}%</p>
                    </div>
                    <div className="space-y-2">
                      <h5 className="text-sm font-medium">Top Categories:</h5>
                      {(expenseSummary as any).categoryWiseExpenses?.slice(0, 3).map((category: any, index: number) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{category.category}</span>
                          <span>{formatCurrency(category.spent)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Expenses */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Recent Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Array.isArray(expensesResponse) ? expensesResponse.map((expense: any, index: number) => (
                    <div key={expense.id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h5 className="font-medium">{expense.categoryName}</h5>
                          <Badge variant="outline">{expense.status}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{expense.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {expense.vendorName} • {expense.paymentMethod}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(expense.amount)}</p>
                        <p className="text-sm text-muted-foreground">{expense.expenseDate}</p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center text-muted-foreground">No expenses found</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Financial Reports & Analytics</h3>
            <div className="flex gap-2">
              <Select defaultValue="monthly">
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily Report</SelectItem>
                  <SelectItem value="weekly">Weekly Report</SelectItem>
                  <SelectItem value="monthly">Monthly Report</SelectItem>
                  <SelectItem value="quarterly">Quarterly Report</SelectItem>
                  <SelectItem value="yearly">Yearly Report</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
              <Button variant="outline">
                <Printer className="h-4 w-4 mr-2" />
                Print Report
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fee Collection Reports */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Fee Collection Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Total Collections</p>
                      <p className="text-xl font-bold text-green-600">{formatCurrency((financialOverview as any)?.totalFeeCollected || 0)}</p>
                    </div>
                    <div className="p-4 border rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Outstanding Amount</p>
                      <p className="text-xl font-bold text-red-600">{formatCurrency((financialOverview as any)?.totalOutstanding || 0)}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h5 className="font-medium">Collection by Payment Method</h5>
                    {(financialOverview as any)?.paymentMethodBreakdown?.map((method: any, index: number) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                        <span className="text-sm">{method.method}</span>
                        <div className="text-right">
                          <span className="font-medium">{formatCurrency(method.amount)}</span>
                          <span className="text-xs text-muted-foreground ml-2">({method.percentage}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Expense Reports */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5" />
                  Expense Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Total Expenses</p>
                      <p className="text-xl font-bold text-orange-600">{formatCurrency((expenseSummary as any)?.totalExpenses || 0)}</p>
                    </div>
                    <div className="p-4 border rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Budget Utilization</p>
                      <p className="text-xl font-bold text-blue-600">{(expenseSummary as any)?.utilizationRate || 0}%</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h5 className="font-medium">Expense by Category</h5>
                    {(expenseSummary as any)?.categoryWiseExpenses?.map((category: any, index: number) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                        <span className="text-sm">{category.category}</span>
                        <div className="text-right">
                          <span className="font-medium">{formatCurrency(category.spent)}</span>
                          <span className="text-xs text-muted-foreground ml-2">({category.percentage}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financial Performance */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IndianRupee className="h-5 w-5" />
                  Financial Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={(financialOverview as any)?.performanceData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value: any) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="revenue" fill="#8884d8" name="Revenue" />
                    <Bar dataKey="expenses" fill="#82ca9d" name="Expenses" />
                    <Bar dataKey="profit" fill="#ffc658" name="Profit" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Reports Table */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Transaction Reports</CardTitle>
              <CardDescription>
                View detailed transaction history and generate custom reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-4">
                <Input placeholder="Search transactions..." className="max-w-sm" />
                <Select defaultValue="all">
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Transactions</SelectItem>
                    <SelectItem value="fee-collection">Fee Collections</SelectItem>
                    <SelectItem value="expenses">Expenses</SelectItem>
                    <SelectItem value="refunds">Refunds</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  More Filters
                </Button>
              </div>
              
              <div className="border rounded-lg">
                <div className="grid grid-cols-6 gap-4 p-4 bg-gray-50 dark:bg-gray-800 font-medium text-sm">
                  <span>Date</span>
                  <span>Type</span>
                  <span>Description</span>
                  <span>Payment Method</span>
                  <span>Amount</span>
                  <span>Actions</span>
                </div>
                
                {/* Sample transaction rows */}
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="grid grid-cols-6 gap-4 p-4 border-t items-center">
                    <span className="text-sm">2025-08-{20 - index}</span>
                    <Badge variant="outline">Fee Collection</Badge>
                    <span className="text-sm">Tuition Fee - Student #{100 + index}</span>
                    <span className="text-sm">UPI</span>
                    <span className="font-medium">{formatCurrency(15000 + index * 1000)}</span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Printer className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Fee Collection Dialog */}
      <Dialog open={feeCollectionDialogOpen} onOpenChange={setFeeCollectionDialogOpen}>
        <DialogContent className="max-w-2xl" data-testid="fee-collection-dialog">
          <DialogHeader>
            <DialogTitle>Collect Fee Payment</DialogTitle>
            <DialogDescription>
              {selectedStudent && `Collecting payment for ${selectedStudent.firstName} ${selectedStudent.lastName} (${selectedStudent.className})`}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => collectFeeMutation.mutate(data))} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="payment-method-select">
                            <SelectValue placeholder="Select payment method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="upi">UPI</SelectItem>
                          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          <SelectItem value="cheque">Cheque</SelectItem>
                          <SelectItem value="online">Online</SelectItem>
                          <SelectItem value="card">Card</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="referenceNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Transaction ID, Cheque No, etc." {...field} data-testid="reference-number-input" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Fee Components */}
              <div className="space-y-3">
                <Label>Fee Components</Label>
                {form.watch('feeComponents')?.map((component, index) => (
                  <div key={index} className="grid grid-cols-3 gap-3 items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{component.category}</p>
                      <p className="text-sm text-muted-foreground">Due: {formatCurrency(component.amountDue)}</p>
                    </div>
                    <FormField
                      control={form.control}
                      name={`feeComponents.${index}.amountPaid`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Amount"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              data-testid={`amount-paid-${index}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        Remaining: {formatCurrency(component.amountDue - (component.amountPaid || 0))}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remarks</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Optional remarks..." {...field} data-testid="remarks-textarea" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setFeeCollectionDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={collectFeeMutation.isPending} data-testid="submit-payment-button">
                  {collectFeeMutation.isPending ? 'Processing...' : 'Collect Payment'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}