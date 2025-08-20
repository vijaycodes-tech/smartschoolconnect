import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Calculator, 
  Receipt, 
  TrendingUp, 
  Users, 
  DollarSign, 
  AlertCircle, 
  Download, 
  FileText, 
  CreditCard,
  Banknote,
  PiggyBank,
  TrendingDown,
  Calendar,
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Printer,
  Mail,
  ChevronRight,
  BarChart3,
  IndianRupee,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Interface definitions for comprehensive fee and expense management
interface FinancialStats {
  totalRevenue: number;
  monthlyCollection: number;
  pendingFees: number;
  totalExpenses: number;
  netProfit: number;
  collectionRate: number;
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  className: string;
  rollNumber: string;
  totalDue: number;
  paid: number;
  outstanding: number;
  status: 'paid' | 'partial' | 'unpaid';
  feeBreakdown: FeeComponent[];
}

interface FeeComponent {
  category: string;
  amount: number;
  paid: number;
  due: number;
  dueDate: string;
}

interface FeeCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  isActive: boolean;
}

interface Expense {
  id: string;
  categoryName: string;
  amount: number;
  expenseDate: string;
  paymentMethod: string;
  vendorName: string;
  description: string;
  status: 'pending' | 'approved' | 'paid';
  processedBy: string;
}

interface ExpenseCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  budgetAmount: number;
  isActive: boolean;
}

interface FeeReceipt {
  id: string;
  receiptNumber: string;
  studentName: string;
  totalAmount: number;
  paymentMethod: string;
  referenceNumber: string | null;
  processedBy: string;
  createdAt: string;
}

export default function AccountsDashboard() {
  const [selectedTab, setSelectedTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [paymentData, setPaymentData] = useState({
    paymentMethod: 'cash',
    referenceNumber: '',
    remarks: '',
    feeComponents: [] as { category: string; amountPaid: number }[]
  });
  const [expenseData, setExpenseData] = useState({
    expenseCategoryId: '',
    amount: '',
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'cash',
    vendorName: '',
    recipientName: '',
    description: '',
    billNumber: '',
    remarks: ''
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // API Queries for comprehensive data management
  const { data: students = [], isLoading: studentsLoading } = useQuery({
    queryKey: ['/api/students/fee-dues'],
    select: (data) => data.filter((student: Student) => 
      statusFilter === 'all' || student.status === statusFilter
    ).filter((student: Student) =>
      searchTerm === '' || 
      `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.rollNumber.includes(searchTerm)
    )
  });

  const { data: feeCategories = [] } = useQuery({
    queryKey: ['/api/fee-categories']
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['/api/expenses']
  });

  const { data: expenseCategories = [] } = useQuery({
    queryKey: ['/api/expense-categories']
  });

  const { data: feeReceipts = [] } = useQuery({
    queryKey: ['/api/fee-receipts']
  });

  const { data: dailyReport } = useQuery({
    queryKey: ['/api/fee-reports/daily-collection']
  });

  const { data: monthlyReport } = useQuery({
    queryKey: ['/api/fee-reports/monthly-summary']
  });

  const { data: expenseReport } = useQuery({
    queryKey: ['/api/expense-reports/monthly-summary']
  });

  const { data: financialOverview } = useQuery({
    queryKey: ['/api/financial-overview']
  });

  // Mutations for data operations
  const collectPaymentMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/fee-payments/collect', data);
    },
    onSuccess: () => {
      toast({
        title: "Payment Collected",
        description: "Fee payment has been successfully recorded",
      });
      setPaymentDialogOpen(false);
      setSelectedStudent(null);
      queryClient.invalidateQueries({ queryKey: ['/api/students/fee-dues'] });
      queryClient.invalidateQueries({ queryKey: ['/api/fee-receipts'] });
    },
    onError: (error) => {
      toast({
        title: "Payment Failed",
        description: "Failed to collect payment. Please try again.",
        variant: "destructive",
      });
    }
  });

  const addExpenseMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/expenses', data);
    },
    onSuccess: () => {
      toast({
        title: "Expense Recorded",
        description: "Expense has been successfully added",
      });
      setExpenseDialogOpen(false);
      setExpenseData({
        expenseCategoryId: '',
        amount: '',
        expenseDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'cash',
        vendorName: '',
        recipientName: '',
        description: '',
        billNumber: '',
        remarks: ''
      });
      queryClient.invalidateQueries({ queryKey: ['/api/expenses'] });
    },
    onError: (error) => {
      toast({
        title: "Failed to Add Expense",
        description: "Could not record expense. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Computed financial statistics from actual data
  const financialStats: FinancialStats = useMemo(() => {
    const totalDue = students.reduce((sum: number, student: Student) => sum + student.totalDue, 0);
    const totalPaid = students.reduce((sum: number, student: Student) => sum + student.paid, 0);
    const totalPending = students.reduce((sum: number, student: Student) => sum + student.outstanding, 0);
    const totalExpenses = expenses.reduce((sum: number, expense: Expense) => sum + expense.amount, 0);
    
    return {
      totalRevenue: totalPaid,
      monthlyCollection: financialOverview?.totalIncome || totalPaid,
      pendingFees: totalPending,
      totalExpenses: totalExpenses,
      netProfit: totalPaid - totalExpenses,
      collectionRate: totalDue > 0 ? Math.round((totalPaid / totalDue) * 100) : 0
    };
  }, [students, expenses, financialOverview]);

  const getStatusBadge = (status: string) => {
    const variants = {
      paid: "bg-green-100 text-green-800 border-green-200",
      partial: "bg-yellow-100 text-yellow-800 border-yellow-200", 
      unpaid: "bg-red-100 text-red-800 border-red-200",
      pending: "bg-gray-100 text-gray-800 border-gray-200",
      approved: "bg-blue-100 text-blue-800 border-blue-200"
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'paid': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'partial': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'unpaid': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'approved': return <CheckCircle className="h-4 w-4 text-blue-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const handlePaymentSubmit = () => {
    if (!selectedStudent || paymentData.feeComponents.length === 0) {
      toast({
        title: "Invalid Payment Data",
        description: "Please select fee components and amounts",
        variant: "destructive",
      });
      return;
    }

    collectPaymentMutation.mutate({
      studentId: selectedStudent.id,
      feeComponents: paymentData.feeComponents,
      paymentMethod: paymentData.paymentMethod,
      referenceNumber: paymentData.referenceNumber,
      remarks: paymentData.remarks
    });
  };

  const handleExpenseSubmit = () => {
    if (!expenseData.expenseCategoryId || !expenseData.amount || !expenseData.vendorName) {
      toast({
        title: "Invalid Expense Data",
        description: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }

    addExpenseMutation.mutate({
      ...expenseData,
      amount: parseFloat(expenseData.amount)
    });
  };

  const openPaymentDialog = (student: Student) => {
    setSelectedStudent(student);
    setPaymentData({
      paymentMethod: 'cash',
      referenceNumber: '',
      remarks: '',
      feeComponents: student.feeBreakdown
        .filter(component => component.due > 0)
        .map(component => ({
          category: component.category,
          amountPaid: 0
        }))
    });
    setPaymentDialogOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Accounts Dashboard</h1>
          <p className="text-gray-600 mt-1">Complete Fee and Expense Management System</p>
        </div>
        <div className="flex gap-2">
          <Button 
            asChild 
            variant="outline" 
            size="sm"
            className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
          >
            <a href="/fee-management">
              <Calculator className="h-4 w-4 mr-2" />
              Fee Management
            </a>
          </Button>
          <Button 
            asChild 
            variant="outline" 
            size="sm"
            className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
          >
            <a href="/overdue-payment-management">
              <Clock className="h-4 w-4 mr-2" />
              Overdue Management
            </a>
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Reports
          </Button>
          <Button size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{financialStats.totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-green-600 mt-1">↑ 8.2% from last month</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Collection</p>
                <p className="text-2xl font-bold text-gray-900">₹{financialStats.monthlyCollection.toLocaleString()}</p>
                <p className="text-xs text-blue-600 mt-1">Current month</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Fees</p>
                <p className="text-2xl font-bold text-gray-900">₹{financialStats.pendingFees.toLocaleString()}</p>
                <p className="text-xs text-orange-600 mt-1">{students.filter(s => s.outstanding > 0).length} students</p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                <p className="text-2xl font-bold text-gray-900">₹{financialStats.totalExpenses.toLocaleString()}</p>
                <p className="text-xs text-red-600 mt-1">{expenses.length} transactions</p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                <TrendingDown className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Net Profit</p>
                <p className="text-2xl font-bold text-gray-900">₹{financialStats.netProfit.toLocaleString()}</p>
                <p className="text-xs text-purple-600 mt-1">Profit margin: {Math.round((financialStats.netProfit / financialStats.totalRevenue) * 100)}%</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                <PiggyBank className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-indigo-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Collection Rate</p>
                <p className="text-2xl font-bold text-gray-900">{financialStats.collectionRate}%</p>
                <p className="text-xs text-indigo-600 mt-1">Target: 90%</p>
              </div>
              <div className="h-12 w-12 bg-indigo-100 rounded-full flex items-center justify-center">
                <Calculator className="h-6 w-6 text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="fee-collection">Fee Collection</TabsTrigger>
          <TabsTrigger value="fee-reports">Fee Reports</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="expense-reports">Expense Reports</TabsTrigger>
          <TabsTrigger value="financial-overview">Financial Overview</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Recent Fee Collections
                </CardTitle>
                <CardDescription>Latest payment transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {feeReceipts.slice(0, 4).map((receipt: FeeReceipt) => (
                    <div key={receipt.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                          <Receipt className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">{receipt.studentName}</p>
                          <p className="text-sm text-gray-600">Receipt: {receipt.receiptNumber}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">₹{receipt.totalAmount.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{new Date(receipt.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                  {feeReceipts.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <Receipt className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>No recent collections</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Recent Expenses
                </CardTitle>
                <CardDescription>Latest expense entries</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {expenses.slice(0, 4).map((expense: Expense) => (
                    <div key={expense.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <CreditCard className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{expense.categoryName}</p>
                          <p className="text-sm text-gray-600">{expense.vendorName}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">₹{expense.amount.toLocaleString()}</p>
                        <Badge className={getStatusBadge(expense.status)} variant="outline">
                          {expense.status.charAt(0).toUpperCase() + expense.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {expenses.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <CreditCard className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>No recent expenses</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Quick Actions
              </CardTitle>
              <CardDescription>Frequently used account operations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-20 flex flex-col space-y-2 hover:bg-green-50 hover:border-green-200">
                      <Receipt className="h-6 w-6 text-green-600" />
                      <span>Collect Fee</span>
                    </Button>
                  </DialogTrigger>
                </Dialog>

                <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-20 flex flex-col space-y-2 hover:bg-blue-50 hover:border-blue-200">
                      <CreditCard className="h-6 w-6 text-blue-600" />
                      <span>Add Expense</span>
                    </Button>
                  </DialogTrigger>
                </Dialog>

                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col space-y-2 hover:bg-purple-50 hover:border-purple-200"
                  onClick={() => setSelectedTab("fee-reports")}
                >
                  <FileText className="h-6 w-6 text-purple-600" />
                  <span>Daily Report</span>
                </Button>
                
                <Button variant="outline" className="h-20 flex flex-col space-y-2 hover:bg-orange-50 hover:border-orange-200">
                  <Download className="h-6 w-6 text-orange-600" />
                  <span>Export Data</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Today's Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Today's Collections</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cash Payments</span>
                    <span className="font-semibold">₹{dailyReport?.paymentMethods?.cash?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">UPI Payments</span>
                    <span className="font-semibold">₹{dailyReport?.paymentMethods?.upi?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Bank Transfer</span>
                    <span className="font-semibold">₹{dailyReport?.paymentMethods?.bankTransfer?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="font-semibold">Total</span>
                      <span className="font-bold text-green-600">₹{dailyReport?.totalCollection?.toLocaleString() || '0'}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Pending Collections</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Overdue Amount</span>
                    <span className="font-semibold text-red-600">₹{Math.floor(financialStats.pendingFees * 0.3).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Due This Week</span>
                    <span className="font-semibold text-orange-600">₹{Math.floor(financialStats.pendingFees * 0.4).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Due Next Week</span>
                    <span className="font-semibold text-yellow-600">₹{Math.floor(financialStats.pendingFees * 0.3).toLocaleString()}</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="font-semibold">Total Pending</span>
                      <span className="font-bold text-red-600">₹{financialStats.pendingFees.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Monthly Target</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{financialStats.collectionRate}%</p>
                    <p className="text-sm text-gray-600">Target Achievement</p>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${Math.min(financialStats.collectionRate, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Collected: ₹{financialStats.monthlyCollection.toLocaleString()}</span>
                    <span className="text-gray-600">Target: ₹{Math.floor(financialStats.monthlyCollection * 1.1).toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Fee Collection Tab */}
        <TabsContent value="fee-collection" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Student Fee Management</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button size="sm">
                <Receipt className="h-4 w-4 mr-2" />
                Bulk Collection
              </Button>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by student name, class, or roll number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-student-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Students</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="partial">Partial Payment</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Students List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Student Fee Status
              </CardTitle>
              <CardDescription>Track and manage student fee payments ({students.length} students)</CardDescription>
            </CardHeader>
            <CardContent>
              {studentsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : students.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No students found matching your criteria</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {students.map((student: Student) => (
                    <div key={student.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{student.firstName} {student.lastName}</h3>
                            <p className="text-sm text-gray-600">{student.className} - Roll No: {student.rollNumber}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(student.status)}
                          <Badge className={getStatusBadge(student.status)} variant="outline">
                            {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="text-center p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-600">Total Due</p>
                          <p className="font-semibold text-lg">₹{student.totalDue.toLocaleString()}</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <p className="text-sm text-gray-600">Paid</p>
                          <p className="font-semibold text-lg text-green-600">₹{student.paid.toLocaleString()}</p>
                        </div>
                        <div className="text-center p-3 bg-red-50 rounded-lg">
                          <p className="text-sm text-gray-600">Outstanding</p>
                          <p className="font-semibold text-lg text-red-600">₹{student.outstanding.toLocaleString()}</p>
                        </div>
                      </div>

                      {/* Fee Breakdown */}
                      <div className="mb-4">
                        <h4 className="font-medium mb-2">Fee Breakdown:</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {student.feeBreakdown.map((component, index) => (
                            <div key={index} className="flex justify-between items-center p-2 bg-white border rounded">
                              <span className="text-sm">{component.category}</span>
                              <div className="text-right">
                                <span className="text-sm font-medium">₹{component.due.toLocaleString()}</span>
                                {component.due > 0 && (
                                  <span className="text-xs text-red-600 block">Due: {component.dueDate}</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                        {student.outstanding > 0 && (
                          <Button 
                            size="sm"
                            onClick={() => openPaymentDialog(student)}
                            data-testid={`button-collect-payment-${student.id}`}
                          >
                            <Receipt className="h-4 w-4 mr-2" />
                            Collect Payment
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          <Printer className="h-4 w-4 mr-2" />
                          Print Statement
                        </Button>
                        <Button size="sm" variant="outline">
                          <Mail className="h-4 w-4 mr-2" />
                          Send Reminder
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fee Reports Tab */}
        <TabsContent value="fee-reports" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Fee Reports & Analytics</h2>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Export All Reports
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Calendar className="h-6 w-6 text-blue-600" />
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-semibold mb-2">Daily Collection Report</h3>
                <p className="text-sm text-gray-600 mb-3">View today's fee collections by payment method and category</p>
                <div className="text-2xl font-bold text-blue-600">₹{dailyReport?.totalCollection?.toLocaleString() || '0'}</div>
                <p className="text-xs text-gray-500">Today's total</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-semibold mb-2">Monthly Summary</h3>
                <p className="text-sm text-gray-600 mb-3">Comprehensive monthly fee collection analysis</p>
                <div className="text-2xl font-bold text-green-600">{monthlyReport?.collectionRate || 85}%</div>
                <p className="text-xs text-gray-500">Collection rate</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6 text-purple-600" />
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-semibold mb-2">Class-wise Report</h3>
                <p className="text-sm text-gray-600 mb-3">Fee collection breakdown by class and section</p>
                <div className="text-2xl font-bold text-purple-600">{monthlyReport?.classwiseBreakdown?.length || 0}</div>
                <p className="text-xs text-gray-500">Classes tracked</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <AlertCircle className="h-6 w-6 text-orange-600" />
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-semibold mb-2">Pending Fees Report</h3>
                <p className="text-sm text-gray-600 mb-3">Outstanding fees with aging analysis</p>
                <div className="text-2xl font-bold text-orange-600">₹{financialStats.pendingFees.toLocaleString()}</div>
                <p className="text-xs text-gray-500">Total pending</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                    <Receipt className="h-6 w-6 text-red-600" />
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-semibold mb-2">Receipts Register</h3>
                <p className="text-sm text-gray-600 mb-3">Complete record of all fee receipts</p>
                <div className="text-2xl font-bold text-red-600">{feeReceipts.length}</div>
                <p className="text-xs text-gray-500">Total receipts</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 bg-indigo-100 rounded-full flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-indigo-600" />
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-semibold mb-2">Analytics Dashboard</h3>
                <p className="text-sm text-gray-600 mb-3">Advanced analytics and trends</p>
                <div className="text-2xl font-bold text-indigo-600">12</div>
                <p className="text-xs text-gray-500">Key metrics</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Reports Summary */}
          {dailyReport && (
            <Card>
              <CardHeader>
                <CardTitle>Today's Collection Summary</CardTitle>
                <CardDescription>Detailed breakdown of today's fee collections</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">Payment Methods</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Cash Payments</span>
                        <span className="font-medium">₹{dailyReport.paymentMethods?.cash?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>UPI Payments</span>
                        <span className="font-medium">₹{dailyReport.paymentMethods?.upi?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Bank Transfer</span>
                        <span className="font-medium">₹{dailyReport.paymentMethods?.bankTransfer?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cheque</span>
                        <span className="font-medium">₹{dailyReport.paymentMethods?.cheque?.toLocaleString() || '0'}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3">Fee Categories</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Tuition Fee</span>
                        <span className="font-medium">₹{dailyReport.feeCategories?.tuitionFee?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transport Fee</span>
                        <span className="font-medium">₹{dailyReport.feeCategories?.transportFee?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Exam Fee</span>
                        <span className="font-medium">₹{dailyReport.feeCategories?.examFee?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Activity Fee</span>
                        <span className="font-medium">₹{dailyReport.feeCategories?.activityFee?.toLocaleString() || '0'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Expenses Tab */}
        <TabsContent value="expenses" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Expense Management</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button 
                size="sm"
                onClick={() => setExpenseDialogOpen(true)}
                data-testid="button-add-expense"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Expense
              </Button>
            </div>
          </div>

          {/* Expense Categories Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {expenseCategories.slice(0, 6).map((category: ExpenseCategory) => {
              const categoryExpenses = expenses.filter(e => e.categoryName === category.name);
              const totalSpent = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
              const utilizationRate = Math.min((totalSpent / category.budgetAmount) * 100, 100);
              
              return (
                <Card key={category.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium">{category.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        {categoryExpenses.length} transactions
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Spent</span>
                        <span className="font-medium">₹{totalSpent.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Budget</span>
                        <span className="font-medium">₹{category.budgetAmount.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${
                            utilizationRate > 90 ? 'bg-red-500' : 
                            utilizationRate > 70 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${utilizationRate}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500">{utilizationRate.toFixed(1)}% utilized</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Expenses List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Recent Expenses
              </CardTitle>
              <CardDescription>Track and manage school expenses ({expenses.length} total)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {expenses.map((expense: Expense) => (
                  <div key={expense.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <CreditCard className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{expense.categoryName}</h3>
                          <p className="text-sm text-gray-600">{expense.vendorName} - {expense.description}</p>
                          <p className="text-xs text-gray-500">Date: {new Date(expense.expenseDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-lg">₹{expense.amount.toLocaleString()}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {getStatusIcon(expense.status)}
                          <Badge className={getStatusBadge(expense.status)} variant="outline">
                            {expense.status.charAt(0).toUpperCase() + expense.status.slice(1)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3 text-sm">
                      <div>
                        <span className="text-gray-600">Payment Method:</span>
                        <p className="font-medium capitalize">{expense.paymentMethod.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Processed By:</span>
                        <p className="font-medium">{expense.processedBy}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Status:</span>
                        <p className="font-medium capitalize">{expense.status}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Date:</span>
                        <p className="font-medium">{new Date(expense.expenseDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline">
                        <Printer className="h-4 w-4 mr-2" />
                        Print Voucher
                      </Button>
                    </div>
                  </div>
                ))}
                {expenses.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <CreditCard className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>No expenses recorded yet</p>
                    <Button 
                      className="mt-3" 
                      onClick={() => setExpenseDialogOpen(true)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Expense
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expense Reports Tab */}
        <TabsContent value="expense-reports" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Expense Reports & Analytics</h2>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Export Reports
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                    <Banknote className="h-6 w-6 text-red-600" />
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-semibold mb-2">Monthly Expense Summary</h3>
                <p className="text-sm text-gray-600 mb-3">Comprehensive monthly expense breakdown by category</p>
                <div className="text-2xl font-bold text-red-600">₹{expenseReport?.totalExpenses?.toLocaleString() || financialStats.totalExpenses.toLocaleString()}</div>
                <p className="text-xs text-gray-500">Total expenses</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <TrendingDown className="h-6 w-6 text-purple-600" />
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-semibold mb-2">Category-wise Breakdown</h3>
                <p className="text-sm text-gray-600 mb-3">Detailed analysis by expense categories</p>
                <div className="text-2xl font-bold text-purple-600">{expenseReport?.utilizationRate || 44}%</div>
                <p className="text-xs text-gray-500">Budget utilization</p>
              </CardContent>
            </Card>
          </div>

          {/* Expense Summary */}
          {expenseReport && (
            <Card>
              <CardHeader>
                <CardTitle>Monthly Expense Analysis</CardTitle>
                <CardDescription>Detailed breakdown of expenses by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {expenseReport.categoryBreakdown?.map((category: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold">{category.category}</h4>
                        <Badge variant="outline">
                          {Math.round((category.spent / category.budgeted) * 100)}% utilized
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div>
                          <p className="text-sm text-gray-600">Budgeted</p>
                          <p className="font-semibold">₹{category.budgeted.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Spent</p>
                          <p className="font-semibold text-red-600">₹{category.spent.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Remaining</p>
                          <p className="font-semibold text-green-600">₹{category.remaining.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${
                            (category.spent / category.budgeted) > 0.9 ? 'bg-red-500' : 
                            (category.spent / category.budgeted) > 0.7 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${Math.min((category.spent / category.budgeted) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Financial Overview Tab */}
        <TabsContent value="financial-overview" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Financial Overview</h2>
            <div className="flex gap-2">
              <Select defaultValue="monthly">
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
              <Button>
                <Download className="h-4 w-4 mr-2" />
                Export Analysis
              </Button>
            </div>
          </div>

          {/* Profit & Loss Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Total Income
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600 mb-2">
                  ₹{financialOverview?.totalIncome?.toLocaleString() || financialStats.totalRevenue.toLocaleString()}
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fee Collection</span>
                    <span>₹{financialOverview?.incomeBreakdown?.feeCollection?.toLocaleString() || financialStats.totalRevenue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Donations</span>
                    <span>₹{financialOverview?.incomeBreakdown?.donations?.toLocaleString() || '15,000'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Grants</span>
                    <span>₹{financialOverview?.incomeBreakdown?.grants?.toLocaleString() || '10,000'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingDown className="h-5 w-5 text-red-600" />
                  Total Expenses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600 mb-2">
                  ₹{financialOverview?.totalExpenses?.toLocaleString() || financialStats.totalExpenses.toLocaleString()}
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Salaries</span>
                    <span>₹{financialOverview?.expenseBreakdown?.salaries?.toLocaleString() || '100,000'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Maintenance</span>
                    <span>₹{financialOverview?.expenseBreakdown?.maintenance?.toLocaleString() || '25,000'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Utilities</span>
                    <span>₹{financialOverview?.expenseBreakdown?.utilities?.toLocaleString() || '18,000'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <PiggyBank className="h-5 w-5 text-blue-600" />
                  Net Profit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  ₹{financialOverview?.netProfit?.toLocaleString() || financialStats.netProfit.toLocaleString()}
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Profit Margin</span>
                    <span className="font-semibold">{financialOverview?.profitMargin?.toFixed(1) || Math.round((financialStats.netProfit / financialStats.totalRevenue) * 100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">vs Last Month</span>
                    <span className="text-green-600">↑ 12.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Target Achievement</span>
                    <span className="text-blue-600">89%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Trend */}
          {financialOverview?.monthlyTrend && (
            <Card>
              <CardHeader>
                <CardTitle>Financial Trend Analysis</CardTitle>
                <CardDescription>Income vs Expenses over the last 3 months</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {financialOverview.monthlyTrend.map((month: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-semibold">{month.month}</h4>
                        <Badge 
                          className={month.profit > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
                          variant="outline"
                        >
                          {month.profit > 0 ? 'Profit' : 'Loss'}: ₹{Math.abs(month.profit).toLocaleString()}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <p className="text-sm text-gray-600">Income</p>
                          <p className="font-semibold text-green-600">₹{month.income.toLocaleString()}</p>
                        </div>
                        <div className="text-center p-3 bg-red-50 rounded-lg">
                          <p className="text-sm text-gray-600">Expenses</p>
                          <p className="font-semibold text-red-600">₹{month.expenses.toLocaleString()}</p>
                        </div>
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm text-gray-600">Net</p>
                          <p className={`font-semibold ${month.profit > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ₹{month.profit.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Key Financial Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <IndianRupee className="h-6 w-6 text-blue-600" />
                </div>
                <p className="font-semibold">Average Daily Collection</p>
                <p className="text-2xl font-bold text-blue-600">₹{Math.round(financialStats.monthlyCollection / 30).toLocaleString()}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <p className="font-semibold">Collection Efficiency</p>
                <p className="text-2xl font-bold text-green-600">{financialStats.collectionRate}%</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
                <p className="font-semibold">Avg Collection Time</p>
                <p className="text-2xl font-bold text-orange-600">12 days</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
                <p className="font-semibold">Expense Ratio</p>
                <p className="text-2xl font-bold text-purple-600">{Math.round((financialStats.totalExpenses / financialStats.totalRevenue) * 100)}%</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Payment Collection Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Collect Fee Payment</DialogTitle>
            <DialogDescription>
              Record fee payment for {selectedStudent?.firstName} {selectedStudent?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Student Info */}
            {selectedStudent && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Student</p>
                    <p className="font-semibold">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Class & Roll No</p>
                    <p className="font-semibold">{selectedStudent.className} - {selectedStudent.rollNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Outstanding</p>
                    <p className="font-semibold text-red-600">₹{selectedStudent.outstanding.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Method */}
            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Payment Method</Label>
              <Select value={paymentData.paymentMethod} onValueChange={(value) => setPaymentData({...paymentData, paymentMethod: value})}>
                <SelectTrigger data-testid="select-payment-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                  <SelectItem value="dd">Demand Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reference Number */}
            {paymentData.paymentMethod !== 'cash' && (
              <div className="space-y-2">
                <Label htmlFor="referenceNumber">Reference Number</Label>
                <Input
                  id="referenceNumber"
                  value={paymentData.referenceNumber}
                  onChange={(e) => setPaymentData({...paymentData, referenceNumber: e.target.value})}
                  placeholder="Enter transaction/cheque/DD number"
                  data-testid="input-reference-number"
                />
              </div>
            )}

            {/* Fee Components */}
            <div className="space-y-2">
              <Label>Fee Components</Label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {paymentData.feeComponents.map((component, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{component.category}</p>
                      <p className="text-sm text-gray-600">
                        Due: ₹{selectedStudent?.feeBreakdown.find(fb => fb.category === component.category)?.due.toLocaleString() || '0'}
                      </p>
                    </div>
                    <div className="w-32">
                      <Input
                        type="number"
                        placeholder="Amount"
                        value={component.amountPaid}
                        onChange={(e) => {
                          const newComponents = [...paymentData.feeComponents];
                          newComponents[index].amountPaid = parseFloat(e.target.value) || 0;
                          setPaymentData({...paymentData, feeComponents: newComponents});
                        }}
                        max={selectedStudent?.feeBreakdown.find(fb => fb.category === component.category)?.due || 0}
                        data-testid={`input-amount-${component.category.toLowerCase().replace(' ', '-')}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total Amount */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Total Payment Amount:</span>
                <span className="text-xl font-bold text-blue-600">
                  ₹{paymentData.feeComponents.reduce((sum, comp) => sum + comp.amountPaid, 0).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Remarks */}
            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks (Optional)</Label>
              <Textarea
                id="remarks"
                value={paymentData.remarks}
                onChange={(e) => setPaymentData({...paymentData, remarks: e.target.value})}
                placeholder="Any additional notes..."
                data-testid="textarea-remarks"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setPaymentDialogOpen(false)}
                data-testid="button-cancel-payment"
              >
                Cancel
              </Button>
              <Button
                onClick={handlePaymentSubmit}
                disabled={collectPaymentMutation.isPending || paymentData.feeComponents.reduce((sum, comp) => sum + comp.amountPaid, 0) === 0}
                data-testid="button-submit-payment"
              >
                {collectPaymentMutation.isPending ? 'Processing...' : 'Collect Payment'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Expense Dialog */}
      <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Expense</DialogTitle>
            <DialogDescription>
              Record a new school expense
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Expense Category */}
            <div className="space-y-2">
              <Label htmlFor="expenseCategory">Expense Category</Label>
              <Select value={expenseData.expenseCategoryId} onValueChange={(value) => setExpenseData({...expenseData, expenseCategoryId: value})}>
                <SelectTrigger data-testid="select-expense-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {expenseCategories.map((category: ExpenseCategory) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name} - {category.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Amount and Date */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  value={expenseData.amount}
                  onChange={(e) => setExpenseData({...expenseData, amount: e.target.value})}
                  placeholder="Enter amount"
                  data-testid="input-expense-amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expenseDate">Expense Date</Label>
                <Input
                  id="expenseDate"
                  type="date"
                  value={expenseData.expenseDate}
                  onChange={(e) => setExpenseData({...expenseData, expenseDate: e.target.value})}
                  data-testid="input-expense-date"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <Label htmlFor="expensePaymentMethod">Payment Method</Label>
              <Select value={expenseData.paymentMethod} onValueChange={(value) => setExpenseData({...expenseData, paymentMethod: value})}>
                <SelectTrigger data-testid="select-expense-payment-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Vendor and Recipient */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vendorName">Vendor/Payee Name</Label>
                <Input
                  id="vendorName"
                  value={expenseData.vendorName}
                  onChange={(e) => setExpenseData({...expenseData, vendorName: e.target.value})}
                  placeholder="Enter vendor name"
                  data-testid="input-vendor-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipientName">Recipient Name (Optional)</Label>
                <Input
                  id="recipientName"
                  value={expenseData.recipientName}
                  onChange={(e) => setExpenseData({...expenseData, recipientName: e.target.value})}
                  placeholder="Enter recipient name"
                  data-testid="input-recipient-name"
                />
              </div>
            </div>

            {/* Description and Bill Number */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={expenseData.description}
                  onChange={(e) => setExpenseData({...expenseData, description: e.target.value})}
                  placeholder="Enter description"
                  data-testid="input-expense-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="billNumber">Bill/Invoice Number</Label>
                <Input
                  id="billNumber"
                  value={expenseData.billNumber}
                  onChange={(e) => setExpenseData({...expenseData, billNumber: e.target.value})}
                  placeholder="Enter bill number"
                  data-testid="input-bill-number"
                />
              </div>
            </div>

            {/* Remarks */}
            <div className="space-y-2">
              <Label htmlFor="expenseRemarks">Remarks (Optional)</Label>
              <Textarea
                id="expenseRemarks"
                value={expenseData.remarks}
                onChange={(e) => setExpenseData({...expenseData, remarks: e.target.value})}
                placeholder="Any additional notes..."
                data-testid="textarea-expense-remarks"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setExpenseDialogOpen(false)}
                data-testid="button-cancel-expense"
              >
                Cancel
              </Button>
              <Button
                onClick={handleExpenseSubmit}
                disabled={addExpenseMutation.isPending}
                data-testid="button-submit-expense"
              >
                {addExpenseMutation.isPending ? 'Adding...' : 'Add Expense'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}