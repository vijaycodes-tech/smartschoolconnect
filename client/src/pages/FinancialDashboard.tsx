import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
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
  Clock,
  User,
  GraduationCap,
  MessageSquare,
  Phone,
  Send,
  Play,
  Settings,
  MessageCircle,
  PhoneCall,
  Smartphone
} from "lucide-react";
import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts';

// Comprehensive data interfaces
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
  lastPayment?: string;
  parentContact: string;
}

interface FeeComponent {
  category: string;
  amount: number;
  paid: number;
  due: number;
  dueDate: string;
}

interface Expense {
  id: string;
  date: string;
  category: string;
  vendor: string;
  amount: number;
  paymentMethod: string;
  status: string;
  description: string;
}

interface PaymentRecord {
  id: string;
  studentId: string;
  studentName: string;
  amount: number;
  paymentMethod: string;
  date: string;
  receiptNumber: string;
  status: string;
}

// Form schemas
const feeCollectionSchema = z.object({
  studentId: z.string(),
  paymentMethod: z.string(),
  referenceNumber: z.string().optional(),
  remarks: z.string().optional(),
  feeComponents: z.array(z.object({
    category: z.string(),
    amountDue: z.number(),
    amountPaid: z.number()
  }))
});

const expenseSchema = z.object({
  category: z.string(),
  amount: z.number(),
  vendor: z.string(),
  description: z.string(),
  paymentMethod: z.string()
});

export default function FinancialDashboard() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("overview");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [feeCollectionDialogOpen, setFeeCollectionDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Forms
  const feeForm = useForm({
    resolver: zodResolver(feeCollectionSchema),
    defaultValues: {
      studentId: "",
      paymentMethod: "cash",
      referenceNumber: "",
      remarks: "",
      feeComponents: []
    }
  });

  const expenseForm = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: "",
      amount: 0,
      vendor: "",
      description: "",
      paymentMethod: "cash"
    }
  });

  // Mock comprehensive data
  const studentsData: Student[] = [
    {
      id: "1", firstName: "Rahul", lastName: "Kumar", className: "Class 10A", rollNumber: "101",
      totalDue: 28000, paid: 20000, outstanding: 8000, status: "partial", parentContact: "+91-9876543210",
      lastPayment: "2025-08-15",
      feeBreakdown: [
        { category: "Tuition Fee", amount: 12000, paid: 12000, due: 0, dueDate: "2025-08-05" },
        { category: "Transport Fee", amount: 4000, paid: 3000, due: 1000, dueDate: "2025-08-05" },
        { category: "Hostel Fee", amount: 6000, paid: 3000, due: 3000, dueDate: "2025-08-01" },
        { category: "Mess Fee", amount: 3000, paid: 1000, due: 2000, dueDate: "2025-08-01" },
        { category: "Library Fee", amount: 1000, paid: 500, due: 500, dueDate: "2025-08-10" },
        { category: "Lab Fee", amount: 1500, paid: 500, due: 1000, dueDate: "2025-08-10" },
        { category: "Exam Fee", amount: 500, paid: 0, due: 500, dueDate: "2025-08-15" }
      ]
    },
    {
      id: "2", firstName: "Priya", lastName: "Singh", className: "Class 10A", rollNumber: "102",
      totalDue: 25000, paid: 25000, outstanding: 0, status: "paid", parentContact: "+91-9876543211",
      lastPayment: "2025-08-10",
      feeBreakdown: [
        { category: "Tuition Fee", amount: 12000, paid: 12000, due: 0, dueDate: "2025-08-05" },
        { category: "Transport Fee", amount: 4000, paid: 4000, due: 0, dueDate: "2025-08-05" },
        { category: "Hostel Fee", amount: 6000, paid: 6000, due: 0, dueDate: "2025-08-01" },
        { category: "Mess Fee", amount: 3000, paid: 3000, due: 0, dueDate: "2025-08-01" }
      ]
    },
    {
      id: "3", firstName: "Amit", lastName: "Sharma", className: "Class 10B", rollNumber: "103",
      totalDue: 22000, paid: 5000, outstanding: 17000, status: "unpaid", parentContact: "+91-9876543212",
      lastPayment: "2025-07-20",
      feeBreakdown: [
        { category: "Tuition Fee", amount: 12000, paid: 5000, due: 7000, dueDate: "2025-08-05" },
        { category: "Transport Fee", amount: 4000, paid: 0, due: 4000, dueDate: "2025-08-05" },
        { category: "Library Fee", amount: 1000, paid: 0, due: 1000, dueDate: "2025-08-10" },
        { category: "Lab Fee", amount: 1500, paid: 0, due: 1500, dueDate: "2025-08-10" },
        { category: "Exam Fee", amount: 500, paid: 0, due: 500, dueDate: "2025-08-15" },
        { category: "Miscellaneous", amount: 3000, paid: 0, due: 3000, dueDate: "2025-08-20" }
      ]
    },
    {
      id: "4", firstName: "Sneha", lastName: "Patel", className: "Class 11A", rollNumber: "201",
      totalDue: 30000, paid: 15000, outstanding: 15000, status: "partial", parentContact: "+91-9876543213",
      lastPayment: "2025-08-12",
      feeBreakdown: [
        { category: "Tuition Fee", amount: 15000, paid: 10000, due: 5000, dueDate: "2025-08-05" },
        { category: "Transport Fee", amount: 5000, paid: 2500, due: 2500, dueDate: "2025-08-05" },
        { category: "Hostel Fee", amount: 7000, paid: 2500, due: 4500, dueDate: "2025-08-01" },
        { category: "Mess Fee", amount: 3000, paid: 0, due: 3000, dueDate: "2025-08-01" }
      ]
    },
    {
      id: "5", firstName: "Arjun", lastName: "Reddy", className: "Class 12A", rollNumber: "301",
      totalDue: 35000, paid: 0, outstanding: 35000, status: "unpaid", parentContact: "+91-9876543214",
      lastPayment: "Never",
      feeBreakdown: [
        { category: "Tuition Fee", amount: 18000, paid: 0, due: 18000, dueDate: "2025-08-05" },
        { category: "Transport Fee", amount: 6000, paid: 0, due: 6000, dueDate: "2025-08-05" },
        { category: "Hostel Fee", amount: 8000, paid: 0, due: 8000, dueDate: "2025-08-01" },
        { category: "Mess Fee", amount: 3000, paid: 0, due: 3000, dueDate: "2025-08-01" }
      ]
    }
  ];

  const expensesData: Expense[] = [
    { id: "1", date: "2025-08-20", category: "Utilities", vendor: "State Electricity Board", amount: 25000, paymentMethod: "Bank Transfer", status: "paid", description: "Monthly electricity bill" },
    { id: "2", date: "2025-08-19", category: "Maintenance", vendor: "ABC Construction", amount: 15000, paymentMethod: "Cheque", status: "paid", description: "Classroom maintenance" },
    { id: "3", date: "2025-08-18", category: "Supplies", vendor: "Office Mart", amount: 8500, paymentMethod: "Cash", status: "paid", description: "Stationery and supplies" },
    { id: "4", date: "2025-08-17", category: "Transport", vendor: "City Transport", amount: 12000, paymentMethod: "UPI", status: "paid", description: "Student transport fuel" },
    { id: "5", date: "2025-08-16", category: "Food", vendor: "Fresh Foods Ltd", amount: 30000, paymentMethod: "Bank Transfer", status: "paid", description: "Mess supplies" }
  ];

  const recentPayments: PaymentRecord[] = [
    { id: "1", studentId: "1", studentName: "Rahul Kumar", amount: 5000, paymentMethod: "UPI", date: "2025-08-20", receiptNumber: "REC001", status: "completed" },
    { id: "2", studentId: "4", studentName: "Sneha Patel", amount: 7500, paymentMethod: "Cash", date: "2025-08-20", receiptNumber: "REC002", status: "completed" },
    { id: "3", studentId: "2", studentName: "Priya Singh", amount: 3000, paymentMethod: "Bank Transfer", date: "2025-08-19", receiptNumber: "REC003", status: "completed" }
  ];

  // Financial summary calculations
  const financialSummary = useMemo(() => {
    const totalRevenue = studentsData.reduce((sum, student) => sum + student.paid, 0);
    const totalOutstanding = studentsData.reduce((sum, student) => sum + student.outstanding, 0);
    const totalExpenses = expensesData.reduce((sum, expense) => sum + expense.amount, 0);
    const totalDue = studentsData.reduce((sum, student) => sum + student.totalDue, 0);
    const collectionRate = totalDue > 0 ? Math.round((totalRevenue / totalDue) * 100) : 0;

    return {
      totalRevenue,
      totalOutstanding,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
      collectionRate,
      studentsWithDues: studentsData.filter(s => s.outstanding > 0).length,
      totalStudents: studentsData.length
    };
  }, [studentsData, expensesData]);

  // Charts data
  const monthlyCollectionData = [
    { month: "Jan", collection: 450000, target: 500000 },
    { month: "Feb", collection: 520000, target: 500000 },
    { month: "Mar", collection: 480000, target: 500000 },
    { month: "Apr", collection: 610000, target: 500000 },
    { month: "May", collection: 550000, target: 500000 },
    { month: "Jun", collection: 670000, target: 500000 },
    { month: "Jul", collection: 580000, target: 500000 },
    { month: "Aug", collection: 620000, target: 500000 }
  ];

  const paymentMethodData = [
    { name: "UPI", value: 40, amount: 248000, color: "#8884d8" },
    { name: "Cash", value: 30, amount: 186000, color: "#82ca9d" },
    { name: "Bank Transfer", value: 20, amount: 124000, color: "#ffc658" },
    { name: "Cheque", value: 10, amount: 62000, color: "#ff7300" }
  ];

  const expenseCategoryData = [
    { category: "Utilities", amount: 45000, color: "#8884d8" },
    { category: "Salaries", amount: 180000, color: "#82ca9d" },
    { category: "Maintenance", amount: 25000, color: "#ffc658" },
    { category: "Supplies", amount: 15000, color: "#ff7300" },
    { category: "Transport", amount: 20000, color: "#8dd1e1" },
    { category: "Food", amount: 35000, color: "#d084d0" }
  ];

  // Helper functions
  const formatCurrency = (amount: number) => `₹${amount.toLocaleString()}`;

  const getStatusBadge = (status: string) => {
    const variants = {
      paid: "bg-green-100 text-green-800 border-green-200",
      partial: "bg-yellow-100 text-yellow-800 border-yellow-200",
      unpaid: "bg-red-100 text-red-800 border-red-200"
    };
    return variants[status as keyof typeof variants] || variants.unpaid;
  };

  const handleStudentSelect = (student: Student) => {
    setSelectedStudent(student);
    feeForm.setValue('studentId', student.id);
    feeForm.setValue('feeComponents', student.feeBreakdown.map(fb => ({
      category: fb.category,
      amountDue: fb.due,
      amountPaid: 0,
    })));
    setFeeCollectionDialogOpen(true);
  };

  const handleFeeCollection = (data: any) => {
    const totalPaid = data.feeComponents.reduce((sum: number, comp: any) => sum + comp.amountPaid, 0);
    
    toast({
      title: "Payment Collected Successfully",
      description: `Collected ${formatCurrency(totalPaid)} from ${selectedStudent?.firstName} ${selectedStudent?.lastName}`,
    });

    setFeeCollectionDialogOpen(false);
    setSelectedStudent(null);
    feeForm.reset();
  };

  const handleExpenseAdd = (data: any) => {
    toast({
      title: "Expense Added",
      description: `Added expense of ${formatCurrency(data.amount)} for ${data.category}`,
    });
    setExpenseDialogOpen(false);
    expenseForm.reset();
  };

  // Filter students
  const filteredStudents = studentsData.filter(student => {
    const matchesSearch = searchQuery === "" || 
      student.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNumber.includes(searchQuery) ||
      student.className.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || student.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Financial Management Dashboard</h1>
          <p className="text-gray-600 mt-1">Complete fee collection, expense tracking, and financial overview</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button size="sm">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.totalRevenue)}</p>
                <p className="text-xs text-green-600 mt-1">Collection: {financialSummary.collectionRate}%</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Outstanding Fees</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.totalOutstanding)}</p>
                <p className="text-xs text-orange-600 mt-1">{financialSummary.studentsWithDues} students</p>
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
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.totalExpenses)}</p>
                <p className="text-xs text-red-600 mt-1">{expensesData.length} transactions</p>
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
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.netProfit)}</p>
                <p className="text-xs text-purple-600 mt-1">This month</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                <PiggyBank className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="fee-collection">Fee Collection</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="payments">Payment History</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Collection Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Fee Collection</CardTitle>
                <CardDescription>Collection vs Target</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyCollectionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Bar dataKey="collection" fill="#8884d8" />
                    <Bar dataKey="target" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Payment Methods Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Methods</CardTitle>
                <CardDescription>Distribution by amount</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={paymentMethodData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}%`}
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

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Payments</CardTitle>
                <CardDescription>Latest fee collections</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentPayments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <CreditCard className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">{payment.studentName}</p>
                          <p className="text-sm text-gray-500">{payment.date} • {payment.paymentMethod}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">{formatCurrency(payment.amount)}</p>
                        <p className="text-xs text-gray-500">{payment.receiptNumber}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Expenses</CardTitle>
                <CardDescription>Latest expenditures</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {expensesData.slice(0, 3).map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 rounded-lg">
                          <Receipt className="h-4 w-4 text-red-600" />
                        </div>
                        <div>
                          <p className="font-medium">{expense.category}</p>
                          <p className="text-sm text-gray-500">{expense.vendor}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-red-600">{formatCurrency(expense.amount)}</p>
                        <p className="text-xs text-gray-500">{expense.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Fee Collection Tab */}
        <TabsContent value="fee-collection" className="space-y-6">
          {/* Search and Filter */}
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by name, roll number, or class..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Students</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Students Grid */}
          <div className="grid gap-4">
            {filteredStudents.map((student) => (
              <Card key={student.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <User className="h-5 w-5 text-blue-600" />
                        <div>
                          <h4 className="font-medium text-lg">{student.firstName} {student.lastName}</h4>
                          <p className="text-sm text-gray-500">
                            {student.className} • Roll: {student.rollNumber} • {student.parentContact}
                          </p>
                        </div>
                        <Badge className={getStatusBadge(student.status)}>
                          {student.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Total Due</p>
                          <p className="font-medium">{formatCurrency(student.totalDue)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Paid</p>
                          <p className="font-medium text-green-600">{formatCurrency(student.paid)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Outstanding</p>
                          <p className="font-medium text-red-600">{formatCurrency(student.outstanding)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Last Payment</p>
                          <p className="font-medium">{student.lastPayment}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h5 className="text-sm font-medium">Fee Breakdown:</h5>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                          {student.feeBreakdown.map((fee, index) => (
                            <div key={index} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                              <span>{fee.category}</span>
                              <span className={fee.due > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                                {fee.due > 0 ? formatCurrency(fee.due) : '✓'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-6">
                      <Button 
                        size="sm" 
                        disabled={student.outstanding === 0}
                        onClick={() => handleStudentSelect(student)}
                        data-testid={`collect-fee-${student.id}`}
                      >
                        <CreditCard className="h-4 w-4 mr-2" />
                        Collect Fee
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-2" />
                        History
                      </Button>
                      <Button variant="outline" size="sm">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Remind
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Expenses Tab */}
        <TabsContent value="expenses" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Expense Management</h3>
            <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Expense
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Expense</DialogTitle>
                  <DialogDescription>Record a new expense transaction</DialogDescription>
                </DialogHeader>
                <Form {...expenseForm}>
                  <form onSubmit={expenseForm.handleSubmit(handleExpenseAdd)} className="space-y-4">
                    <FormField
                      control={expenseForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="utilities">Utilities</SelectItem>
                              <SelectItem value="maintenance">Maintenance</SelectItem>
                              <SelectItem value="supplies">Supplies</SelectItem>
                              <SelectItem value="transport">Transport</SelectItem>
                              <SelectItem value="food">Food</SelectItem>
                              <SelectItem value="salaries">Salaries</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={expenseForm.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Enter amount" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={expenseForm.control}
                      name="vendor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vendor/Payee</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter vendor name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={expenseForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Enter description" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={expenseForm.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Method</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select payment method" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="cash">Cash</SelectItem>
                              <SelectItem value="upi">UPI</SelectItem>
                              <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                              <SelectItem value="cheque">Cheque</SelectItem>
                              <SelectItem value="card">Card</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setExpenseDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Add Expense</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {expensesData.map((expense) => (
              <Card key={expense.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-red-100 rounded-lg">
                        <Receipt className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">{expense.category}</h4>
                        <p className="text-sm text-gray-500">{expense.vendor}</p>
                        <p className="text-xs text-gray-400">{expense.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-red-600">{formatCurrency(expense.amount)}</p>
                      <p className="text-sm text-gray-500">{expense.paymentMethod}</p>
                      <p className="text-xs text-gray-400">{expense.date}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Payment History Tab */}
        <TabsContent value="payments" className="space-y-6">
          <div className="grid gap-4">
            {recentPayments.map((payment) => (
              <Card key={payment.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-green-100 rounded-lg">
                        <CreditCard className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">{payment.studentName}</h4>
                        <p className="text-sm text-gray-500">Receipt: {payment.receiptNumber}</p>
                        <p className="text-xs text-gray-400">{payment.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">{formatCurrency(payment.amount)}</p>
                      <p className="text-sm text-gray-500">{payment.paymentMethod}</p>
                      <Badge className="bg-green-100 text-green-800">{payment.status}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Expense Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Expense by Category</CardTitle>
                <CardDescription>Monthly breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={expenseCategoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, amount }) => `${category}: ${formatCurrency(amount)}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {expenseCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Collection Trends */}
            <Card>
              <CardHeader>
                <CardTitle>Collection Trends</CardTitle>
                <CardDescription>Last 8 months performance</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyCollectionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Line type="monotone" dataKey="collection" stroke="#8884d8" strokeWidth={2} />
                    <Line type="monotone" dataKey="target" stroke="#82ca9d" strokeWidth={2} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Fee Collection Dialog */}
      <Dialog open={feeCollectionDialogOpen} onOpenChange={setFeeCollectionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Collect Fee Payment</DialogTitle>
            <DialogDescription>
              {selectedStudent && `Collecting payment for ${selectedStudent.firstName} ${selectedStudent.lastName} (${selectedStudent.className})`}
            </DialogDescription>
          </DialogHeader>

          <Form {...feeForm}>
            <form onSubmit={feeForm.handleSubmit(handleFeeCollection)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={feeForm.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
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
                  control={feeForm.control}
                  name="referenceNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Transaction ID, Cheque No, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Fee Components */}
              <div className="space-y-3">
                <Label>Fee Components</Label>
                {feeForm.watch('feeComponents')?.map((component, index) => (
                  <div key={index} className="grid grid-cols-3 gap-3 items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{component.category}</p>
                      <p className="text-sm text-gray-500">Due: {formatCurrency(component.amountDue)}</p>
                    </div>
                    <div>
                      <Input
                        type="number"
                        placeholder="Amount to collect"
                        max={component.amountDue}
                        onChange={(e) => {
                          const components = feeForm.getValues('feeComponents');
                          components[index].amountPaid = Number(e.target.value);
                          feeForm.setValue('feeComponents', components);
                        }}
                      />
                    </div>
                    <div className="text-sm text-gray-500">
                      Max: {formatCurrency(component.amountDue)}
                    </div>
                  </div>
                ))}
              </div>

              <FormField
                control={feeForm.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remarks (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Add any notes..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setFeeCollectionDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Collect Payment
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}