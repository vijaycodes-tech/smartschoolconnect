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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Switch } from "@/components/ui/switch";
import EnhancedPaymentCollection from "@/components/EnhancedPaymentCollection";
import PaymentStructureSelector from "@/components/PaymentStructureSelector";
import ClassWiseFeeConfiguration from "@/components/ClassWiseFeeConfiguration";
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
  Smartphone,
  ChevronDown,
  ChevronUp,
  Percent,
  Minus,
  RotateCcw,
  AlertTriangle
} from "lucide-react";
import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts';
import { sampleFeeSchema, samplePayers, FeeSchemaConfig, Payer, FeeInvoice, FeeHead } from "@shared/feeSchema";
import { FeeCalculator, formatCurrency, formatDate, calculatePaymentAllocation, evaluateCalculatorExpression } from "@/lib/feeCalculator";
import { ExpenseDashboard } from "@/components/ExpenseDashboard";

// Additional interfaces for expenses and payments
interface Expense {
  id: string;
  date: string;
  category: string;
  vendor: string;
  amount: number;
  paymentMethod: string;
  status: string;
  description: string;
  billNumber?: string;
  department?: string;
  recurring?: boolean;
}

interface PaymentRecord {
  id: string;
  payerId: string;
  payerName: string;
  amount: number;
  paymentMethod: string;
  date: string;
  receiptNumber: string;
  status: string;
}

interface PayerWithInvoice extends Payer {
  invoice: FeeInvoice;
  status: 'paid' | 'partial' | 'unpaid' | 'overdue';
  lastPayment?: string;
}

// Form schemas
const feeCollectionSchema = z.object({
  payerId: z.string(),
  paymentMethod: z.string(),
  referenceNumber: z.string().optional(),
  remarks: z.string().optional(),
  totalAmount: z.number(),
  allocations: z.array(z.object({
    headId: z.string(),
    amount: z.number()
  })),
  applyLateFee: z.boolean().default(false),
  waiverAmount: z.number().default(0),
  waiverReason: z.string().optional()
});



export default function FinancialDashboard() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("overview");
  const [selectedPayer, setSelectedPayer] = useState<PayerWithInvoice | null>(null);
  const [feeCollectionDialogOpen, setFeeCollectionDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [bulkReminderLoading, setBulkReminderLoading] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [allocationOrder, setAllocationOrder] = useState<'priority' | 'oldest'>('priority');
  const [isEnhancedPaymentOpen, setIsEnhancedPaymentOpen] = useState(false);
  const [selectedStudentForEnhancedPayment, setSelectedStudentForEnhancedPayment] = useState<any>(null);
  const [isPaymentStructureSelectorOpen, setIsPaymentStructureSelectorOpen] = useState(false);
  const [currentPaymentStructure, setCurrentPaymentStructure] = useState<any>(null);
  const [classConfigurationOpen, setClassConfigurationOpen] = useState(false);
  const [selectedPaymentStructureType, setSelectedPaymentStructureType] = useState<"COMPONENT_BASED" | "QUARTERLY" | "PARTIAL_MAX">("COMPONENT_BASED");
  

  
  // Fee schema state
  const [feeSchema] = useState<FeeSchemaConfig>(sampleFeeSchema);

  // Forms
  const feeForm = useForm({
    resolver: zodResolver(feeCollectionSchema),
    defaultValues: {
      payerId: "",
      paymentMethod: "cash",
      referenceNumber: "",
      remarks: "",
      totalAmount: 0,
      allocations: [],
      applyLateFee: false,
      waiverAmount: 0,
      waiverReason: ""
    }
  });



  // Generate payers with invoices using fee calculator
  const payersWithInvoices: PayerWithInvoice[] = useMemo(() => {
    return samplePayers.map(payer => {
      const calculator = new FeeCalculator(feeSchema, payer);
      
      // Simulate some existing payments for demo
      const existingPayments: { [headId: string]: number } = {};
      if (payer.id === "2") { // Priya Singh - fully paid
        existingPayments["TUITION"] = 10000; // Scholarship applied
        existingPayments["TRANSPORT"] = 4000;
        existingPayments["HOSTEL"] = 8000;
        existingPayments["MESS"] = 3000;
        existingPayments["LIB"] = 1000;
      } else if (payer.id === "1") { // Rahul Kumar - partial
        existingPayments["TUITION"] = 20000;
        existingPayments["TRANSPORT"] = 3000;
        existingPayments["LIB"] = 500;
      } else if (payer.id === "3") { // Amit Sharma - minimal payment
        existingPayments["TUITION"] = 5000;
      } else if (payer.id === "4") { // Sneha Patel - partial with sports
        existingPayments["TUITION"] = 20000;
        existingPayments["TRANSPORT"] = 2000;
        existingPayments["SPORTS"] = 300; // Discounted sports fee
      }
      // Arjun Reddy (#5) has no payments

      const invoice = calculator.generateInvoice(
        "2025-08-01",
        "2025-08-31",
        existingPayments
      );

      let status: 'paid' | 'partial' | 'unpaid' | 'overdue' = 'unpaid';
      if (invoice.outstandingTotal === 0) {
        status = 'paid';
      } else if (invoice.paidTotal > 0) {
        status = 'partial';
      } else if (new Date() > new Date(invoice.dueDate)) {
        status = 'overdue';
      }

      return {
        ...payer,
        invoice,
        status,
        lastPayment: Object.keys(existingPayments).length > 0 ? "2025-08-15" : undefined
      };
    });
  }, [feeSchema]);



  const recentPayments: PaymentRecord[] = [
    { id: "1", payerId: "1", payerName: "Rahul Kumar", amount: 5000, paymentMethod: "UPI", date: "2025-08-20", receiptNumber: "REC001", status: "completed" },
    { id: "2", payerId: "4", payerName: "Sneha Patel", amount: 7500, paymentMethod: "Cash", date: "2025-08-20", receiptNumber: "REC002", status: "completed" },
    { id: "3", payerId: "2", payerName: "Priya Singh", amount: 3000, paymentMethod: "Bank Transfer", date: "2025-08-19", receiptNumber: "REC003", status: "completed" }
  ];

  // Sample class-wise overdue data
  const sampleClasses = [
    {
      className: "10A",
      pendingStudents: [
        { name: "Arjun Patel", rollNumber: "10A001", amount: 15000 },
        { name: "Priya Sharma", rollNumber: "10A015", amount: 18000 },
        { name: "Rahul Kumar", rollNumber: "10A023", amount: 12000 }
      ],
      overdueStudents: [
        { name: "Sneha Gupta", rollNumber: "10A008", amount: 20000, daysOverdue: 5 },
        { name: "Vikram Singh", rollNumber: "10A019", amount: 16000, daysOverdue: 10 }
      ],
      criticalStudents: [
        { name: "Anita Reddy", rollNumber: "10A012", amount: 25000, daysOverdue: 18 }
      ]
    },
    {
      className: "9B",
      pendingStudents: [
        { name: "Kiran Joshi", rollNumber: "9B007", amount: 14000 },
        { name: "Meera Iyer", rollNumber: "9B014", amount: 17000 }
      ],
      overdueStudents: [
        { name: "Rohan Desai", rollNumber: "9B003", amount: 19000, daysOverdue: 8 }
      ],
      criticalStudents: [
        { name: "Deepak Mehta", rollNumber: "9B021", amount: 22000, daysOverdue: 22 }
      ]
    },
    {
      className: "8C",
      pendingStudents: [
        { name: "Kavya Nair", rollNumber: "8C011", amount: 13000 }
      ],
      overdueStudents: [
        { name: "Suresh Rao", rollNumber: "8C005", amount: 15000, daysOverdue: 12 }
      ],
      criticalStudents: []
    }
  ];

  // Financial summary calculations
  const financialSummary = useMemo(() => {
    const totalRevenue = payersWithInvoices.reduce((sum, payer) => sum + payer.invoice.paidTotal, 0);
    const totalOutstanding = payersWithInvoices.reduce((sum, payer) => sum + payer.invoice.outstandingTotal, 0);
    const totalExpenses = 252500; // Sample total expenses
    const totalDue = payersWithInvoices.reduce((sum, payer) => sum + payer.invoice.grandTotal, 0);
    const collectionRate = totalDue > 0 ? Math.round((totalRevenue / totalDue) * 100) : 0;

    return {
      totalRevenue,
      totalOutstanding,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
      collectionRate,
      studentsWithDues: payersWithInvoices.filter(p => p.invoice.outstandingTotal > 0).length,
      totalStudents: payersWithInvoices.length
    };
  }, [payersWithInvoices]);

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



  const getStatusBadge = (status: string) => {
    const variants = {
      paid: "bg-green-100 text-green-800 border-green-200",
      partial: "bg-yellow-100 text-yellow-800 border-yellow-200",
      unpaid: "bg-red-100 text-red-800 border-red-200",
      overdue: "bg-red-200 text-red-900 border-red-300"
    };
    return variants[status as keyof typeof variants] || variants.unpaid;
  };

  const handlePayerSelect = (payer: PayerWithInvoice) => {
    setSelectedPayer(payer);
    feeForm.setValue('payerId', payer.id);
    feeForm.setValue('totalAmount', 0);
    feeForm.setValue('allocations', []);
    setFeeCollectionDialogOpen(true);
  };

  const handleAutoAllocate = () => {
    if (!selectedPayer) return;
    
    const totalAmount = feeForm.getValues('totalAmount');
    if (totalAmount <= 0) return;

    const outstandingLines = selectedPayer.invoice.lines
      .filter(line => line.outstanding > 0)
      .map(line => ({
        headId: line.headId,
        outstanding: line.outstanding,
        priority: feeSchema.feeHeads.find(h => h.id === line.headId)?.priority || 999
      }));

    const allocations = calculatePaymentAllocation(totalAmount, outstandingLines, allocationOrder);
    feeForm.setValue('allocations', allocations as any);
  };

  const handleFeeCollection = (data: any) => {
    const totalCollected = data.totalAmount;
    
    toast({
      title: "Payment Collected Successfully",
      description: `Collected ${formatCurrency(totalCollected)} from ${selectedPayer?.name}`,
    });

    setFeeCollectionDialogOpen(false);
    setSelectedPayer(null);
    feeForm.reset();
  };

  const handleExpenseAdd = (data: any) => {
    toast({
      title: "Expense Added",
      description: `Added expense of ${formatCurrency(data.amount)} for ${data.category}`,
    });
    setExpenseDialogOpen(false);
  };

  // Handler functions for class configuration
  const handlePaymentStructureSelect = (structure: any) => {
    setSelectedPaymentStructureType(structure.type);
    setClassConfigurationOpen(true);
    setIsPaymentStructureSelectorOpen(false);
  };

  const handleClassConfigurationSave = (configurations: any[]) => {
    setCurrentPaymentStructure({
      type: selectedPaymentStructureType,
      academicYear: "2025-26",
      configurations
    });
    setClassConfigurationOpen(false);
    
    toast({
      title: "Payment Structure Configured",
      description: `Successfully configured ${selectedPaymentStructureType.replace('_', ' ').toLowerCase()} payment structure with class-wise amounts.`,
    });
  };

  const handleClassConfigurationCancel = () => {
    setClassConfigurationOpen(false);
    setIsPaymentStructureSelectorOpen(true);
  };

  const handleEnhancedFeeCollection = (payer: PayerWithInvoice) => {
    // Convert payer to student format for enhanced payment collection
    const student = {
      id: payer.id,
      firstName: payer.name.split(' ')[0],
      lastName: payer.name.split(' ').slice(1).join(' '),
      class: payer.class || '10A',
      section: payer.section || 'A',
      hostel: payer.hostel || false,
      transport: payer.transport || false,
      scholarshipTier: payer.scholarshipTier,
      tags: payer.tags || []
    };
    
    setSelectedStudentForEnhancedPayment(student);
    setIsEnhancedPaymentOpen(true);
  };



  // Filter payers
  const filteredPayers = payersWithInvoices.filter(payer => {
    const matchesSearch = searchQuery === "" || 
      payer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payer.class?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payer.contact?.phone?.includes(searchQuery);
    
    const matchesStatus = statusFilter === "all" || payer.status === statusFilter;
    
    const matchesCategory = categoryFilter === "all" || 
      payer.invoice.lines.some(line => line.category === categoryFilter);
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Financial Management Dashboard</h1>
          <p className="text-gray-600 mt-1">Complete fee collection, expense tracking, and financial overview</p>
          {currentPaymentStructure && (
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <CheckCircle className="h-3 w-3 mr-1" />
                Payment Structure: {currentPaymentStructure.name}
              </Badge>
              <span className="text-sm text-gray-500">Academic Year 2025-26</span>
            </div>
          )}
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

          <Button size="sm" variant="outline" onClick={() => setIsPaymentStructureSelectorOpen(true)}>
            <Calendar className="h-4 w-4 mr-2" />
            Configure Payment Structure
          </Button>
        </div>
      </div>

      {/* Payment Structure Alert */}
      {!currentPaymentStructure && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>Payment Structure Not Configured:</strong> Please configure your school's payment structure for Academic Year 2025-26 to optimize fee collection. 
            <Button 
              variant="link" 
              className="p-0 h-auto text-orange-700 underline ml-1"
              onClick={() => setIsPaymentStructureSelectorOpen(true)}
            >
              Configure Now
            </Button>
          </AlertDescription>
        </Alert>
      )}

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
                <p className="text-xs text-red-600 mt-1">8 transactions</p>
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
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="fee-collection">Fee Collection</TabsTrigger>
          <TabsTrigger value="overdue">Overdue Management</TabsTrigger>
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
                          <p className="font-medium">{payment.payerName}</p>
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
                  {[
                    { id: "1", category: "Utilities", vendor: "State Electricity Board", amount: 12500, date: "2025-08-22" },
                    { id: "2", category: "Maintenance", vendor: "ABC Air Conditioning", amount: 8500, date: "2025-08-21" },
                    { id: "3", category: "Supplies", vendor: "Educational Supplies Co.", amount: 6800, date: "2025-08-21" }
                  ].map((expense) => (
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
                <SelectItem value="all">All Payers</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {feeSchema.categories?.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Students Grid */}
          <div className="grid gap-4">
            {filteredPayers.map((payer) => (
              <Card key={payer.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <User className="h-5 w-5 text-blue-600" />
                        <div>
                          <h4 className="font-medium text-lg">{payer.name}</h4>
                          <p className="text-sm text-gray-500">
                            {payer.class} {payer.section} • {payer.type} • {payer.contact?.phone}
                          </p>
                        </div>
                        <Badge className={getStatusBadge(payer.status)}>
                          {payer.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Total Due</p>
                          <p className="font-medium">{formatCurrency(payer.invoice.grandTotal)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Paid</p>
                          <p className="font-medium text-green-600">{formatCurrency(payer.invoice.paidTotal)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Outstanding</p>
                          <p className="font-medium text-red-600">{formatCurrency(payer.invoice.outstandingTotal)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Last Payment</p>
                          <p className="font-medium">{payer.lastPayment || "Never"}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h5 className="text-sm font-medium">Fee Breakdown:</h5>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                          {payer.invoice.lines.map((line, index) => (
                            <div key={index} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                              <span>{line.headName}</span>
                              <span className={line.outstanding > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                                {line.outstanding > 0 ? formatCurrency(line.outstanding) : '✓'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-6">
                      <Button 
                        size="sm" 
                        disabled={payer.invoice.outstandingTotal === 0}
                        onClick={() => handleEnhancedFeeCollection(payer)}
                        data-testid={`collect-fee-${payer.id}`}
                      >
                        <CreditCard className="h-4 w-4 mr-2" />
                        Collect Fee
                      </Button>

                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Overdue Management Tab */}
        <TabsContent value="overdue" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Overdue Payment Management</h3>
              <p className="text-sm text-gray-600">Manage and follow up on overdue payments</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Mail className="h-4 w-4 mr-2" />
                Send Bulk Reminders
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Overdue List
              </Button>
            </div>
          </div>

          {/* Overdue Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-l-4 border-l-red-500">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Overdue Amount</p>
                    <p className="text-2xl font-bold text-red-600">
                      {formatCurrency(payersWithInvoices.filter(p => p.status === 'overdue').reduce((sum, p) => sum + p.invoice.outstandingTotal, 0))}
                    </p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-l-4 border-l-orange-500">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Overdue Students</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {payersWithInvoices.filter(p => p.status === 'overdue').length}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Overdue</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {formatCurrency(payersWithInvoices.filter(p => p.status === 'overdue').reduce((sum, p) => sum + p.invoice.outstandingTotal, 0) / Math.max(payersWithInvoices.filter(p => p.status === 'overdue').length, 1))}
                    </p>
                  </div>
                  <Calculator className="h-8 w-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Overdue Students List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Overdue Payments
              </CardTitle>
              <CardDescription>Students with payments past due date</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {payersWithInvoices.filter(payer => payer.status === 'overdue').map(payer => (
                  <Card key={payer.id} className="border-l-4 border-l-red-500">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-red-100 rounded-lg">
                              <User className="h-4 w-4 text-red-600" />
                            </div>
                            <div>
                              <h4 className="font-medium">{payer.payer.name}</h4>
                              <p className="text-sm text-gray-500">
                                Class: {payer.payer.class} • Roll: {payer.payer.rollNumber}
                              </p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Total Due</p>
                              <p className="font-medium text-red-600">{formatCurrency(payer.invoice.outstandingTotal)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Due Date</p>
                              <p className="font-medium">{formatDate(payer.invoice.dueDate)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Days Overdue</p>
                              <p className="font-medium text-red-600">
                                {Math.floor((new Date().getTime() - new Date(payer.invoice.dueDate).getTime()) / (1000 * 60 * 60 * 24))} days
                              </p>
                            </div>
                          </div>

                          {/* Outstanding Fee Breakdown */}
                          <div className="mb-3">
                            <p className="text-xs text-gray-500 mb-2">Outstanding Components:</p>
                            <div className="flex flex-wrap gap-2">
                              {payer.invoice.lines.filter(line => line.outstanding > 0).map(line => (
                                <Badge key={line.headId} variant="outline" className="text-xs">
                                  {line.headName}: {formatCurrency(line.outstanding)}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 ml-4">
                          <Button size="sm" onClick={() => handleEnhancedFeeCollection(payer)}>
                            <CreditCard className="h-4 w-4 mr-2" />
                            Collect Payment
                          </Button>
                          <Button size="sm" variant="outline">
                            <Phone className="h-4 w-4 mr-2" />
                            Call Parent
                          </Button>
                          <Button size="sm" variant="outline">
                            <Mail className="h-4 w-4 mr-2" />
                            Send Reminder
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {/* Class-wise Overdue Management System */}
                <div className="space-y-6">
                  {/* Quick Action Buttons */}
                  <div className="flex gap-4 mb-6">
                    <Button 
                      className="bg-green-600 hover:bg-green-700"
                      data-testid="bulk-pending-reminders"
                      onClick={() => {
                        setBulkReminderLoading('pending');
                        setTimeout(() => {
                          setBulkReminderLoading(null);
                          toast({
                            title: "Bulk Reminders Sent",
                            description: "Gentle reminders sent to all pending students across all classes",
                          });
                        }, 2000);
                      }}
                    >
                      {bulkReminderLoading === 'pending' ? (
                        <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                      ) : (
                        <MessageSquare className="h-4 w-4 mr-2" />
                      )}
                      Send All Pending Reminders
                    </Button>
                    
                    <Button 
                      className="bg-orange-600 hover:bg-orange-700"
                      data-testid="bulk-overdue-reminders"
                      onClick={() => {
                        setBulkReminderLoading('overdue');
                        setTimeout(() => {
                          setBulkReminderLoading(null);
                          toast({
                            title: "Bulk Overdue Reminders Sent",
                            description: "Firm reminders sent to all overdue students across all classes",
                          });
                        }, 2000);
                      }}
                    >
                      {bulkReminderLoading === 'overdue' ? (
                        <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                      ) : (
                        <Smartphone className="h-4 w-4 mr-2" />
                      )}
                      Send All Overdue Reminders
                    </Button>
                    
                    <Button 
                      className="bg-red-600 hover:bg-red-700"
                      data-testid="bulk-critical-reminders"
                      onClick={() => {
                        setBulkReminderLoading('critical');
                        setTimeout(() => {
                          setBulkReminderLoading(null);
                          toast({
                            title: "Critical Reminders Scheduled",
                            description: "IVR calls scheduled for all 15+ days overdue students",
                          });
                        }, 2000);
                      }}
                    >
                      {bulkReminderLoading === 'critical' ? (
                        <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                      ) : (
                        <Phone className="h-4 w-4 mr-2" />
                      )}
                      Schedule All Critical IVR Calls
                    </Button>
                  </div>

                  {/* Class-wise Overdue Lists */}
                  {sampleClasses.map((classInfo) => {
                    const classPendingStudents = classInfo.pendingStudents || [];
                    const classOverdueStudents = classInfo.overdueStudents || [];
                    const classCriticalStudents = classInfo.criticalStudents || [];
                    
                    const totalStudents = classPendingStudents.length + classOverdueStudents.length + classCriticalStudents.length;
                    
                    if (totalStudents === 0) return null;
                    
                    return (
                      <Card key={classInfo.className} className="border-2">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                              <GraduationCap className="h-5 w-5" />
                              Class {classInfo.className}
                            </CardTitle>
                            <Badge variant="outline" className="text-sm">
                              {totalStudents} students with pending/overdue payments
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <Tabs defaultValue="pending" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                              <TabsTrigger value="pending" className="flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                Pending ({classPendingStudents.length})
                              </TabsTrigger>
                              <TabsTrigger value="overdue" className="flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" />
                                Overdue ({classOverdueStudents.length})
                              </TabsTrigger>
                              <TabsTrigger value="critical" className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4" />
                                15+ Days ({classCriticalStudents.length})
                              </TabsTrigger>
                            </TabsList>
                            
                            {/* Pending Students */}
                            <TabsContent value="pending" className="space-y-4">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="font-medium">Pending Payments</h4>
                                <Button 
                                  size="sm" 
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => {
                                    toast({
                                      title: "Class Reminders Sent",
                                      description: `Gentle reminders sent to ${classPendingStudents.length} students in Class ${classInfo.className}`,
                                    });
                                  }}
                                  data-testid={`send-class-pending-${classInfo.className}`}
                                >
                                  <MessageSquare className="h-4 w-4 mr-2" />
                                  Send Class Reminders
                                </Button>
                              </div>
                              {classPendingStudents.map((student, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg border">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                      <User className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                      <p className="font-medium">{student.name}</p>
                                      <p className="text-sm text-muted-foreground">Roll: {student.rollNumber} • Due: ₹{student.amount.toLocaleString()}</p>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline">
                                      <MessageSquare className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="outline">
                                      <CreditCard className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </TabsContent>
                            
                            {/* Overdue Students */}
                            <TabsContent value="overdue" className="space-y-4">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="font-medium">Overdue Payments (1-15 Days)</h4>
                                <Button 
                                  size="sm" 
                                  className="bg-orange-600 hover:bg-orange-700"
                                  onClick={() => {
                                    toast({
                                      title: "Firm Reminders Sent",
                                      description: `Multi-channel reminders sent to ${classOverdueStudents.length} students in Class ${classInfo.className}`,
                                    });
                                  }}
                                  data-testid={`send-class-overdue-${classInfo.className}`}
                                >
                                  <Smartphone className="h-4 w-4 mr-2" />
                                  Send Firm Reminders
                                </Button>
                              </div>
                              {classOverdueStudents.map((student, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                                      <AlertCircle className="h-5 w-5 text-orange-600" />
                                    </div>
                                    <div>
                                      <p className="font-medium">{student.name}</p>
                                      <p className="text-sm text-muted-foreground">
                                        Roll: {student.rollNumber} • Due: ₹{student.amount.toLocaleString()} • {student.daysOverdue} days overdue
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline">
                                      <MessageSquare className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="outline">
                                      <Phone className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="outline">
                                      <CreditCard className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </TabsContent>
                            
                            {/* Critical Students (15+ Days) */}
                            <TabsContent value="critical" className="space-y-4">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="font-medium">Critical Overdue (15+ Days)</h4>
                                <Button 
                                  size="sm" 
                                  className="bg-red-600 hover:bg-red-700"
                                  onClick={() => {
                                    toast({
                                      title: "IVR Calls Scheduled",
                                      description: `Automated calls scheduled for ${classCriticalStudents.length} students in Class ${classInfo.className}`,
                                    });
                                  }}
                                  data-testid={`send-class-critical-${classInfo.className}`}
                                >
                                  <Phone className="h-4 w-4 mr-2" />
                                  Schedule IVR Calls
                                </Button>
                              </div>
                              {classCriticalStudents.map((student, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950 rounded-lg border">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                      <AlertTriangle className="h-5 w-5 text-red-600" />
                                    </div>
                                    <div>
                                      <p className="font-medium">{student.name}</p>
                                      <p className="text-sm text-muted-foreground">
                                        Roll: {student.rollNumber} • Due: ₹{student.amount.toLocaleString()} • {student.daysOverdue} days overdue
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline">
                                      <Phone className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="outline">
                                      <Mail className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="outline">
                                      <CreditCard className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </TabsContent>
                          </Tabs>
                        </CardContent>
                      </Card>
                    );
                  })}
                  
                  {sampleClasses.every(classInfo => 
                    (!classInfo.pendingStudents || classInfo.pendingStudents.length === 0) &&
                    (!classInfo.overdueStudents || classInfo.overdueStudents.length === 0) &&
                    (!classInfo.criticalStudents || classInfo.criticalStudents.length === 0)
                  ) && (
                    <div className="text-center py-8">
                      <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">All Payments Up to Date!</h3>
                      <p className="text-gray-600">No pending or overdue payments across all classes.</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schema-Driven Expenses Tab */}
        <TabsContent value="expenses" className="space-y-6">
          <ExpenseDashboard />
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
                        <h4 className="font-medium">{payment.payerName}</h4>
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
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Collect Fee Payment</DialogTitle>
            <DialogDescription>
              {selectedPayer && `Collecting payment for ${selectedPayer.name} (${selectedPayer.class || selectedPayer.type})`}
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

              {/* Total Amount Input */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={feeForm.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Amount</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Enter total amount" 
                          {...field} 
                          onChange={e => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="space-y-2">
                  <Label>Auto Allocation</Label>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={handleAutoAllocate}>
                      <Calculator className="h-4 w-4 mr-2" />
                      Auto Allocate
                    </Button>
                    <Select value={allocationOrder} onValueChange={(value: 'priority' | 'oldest') => setAllocationOrder(value)}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="priority">Priority</SelectItem>
                        <SelectItem value="oldest">Oldest Due</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Fee Components */}
              {selectedPayer && (
                <div className="space-y-3">
                  <Label>Fee Breakdown - Outstanding Amounts</Label>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {selectedPayer.invoice.lines
                      .filter(line => line.outstanding > 0)
                      .map((line, index) => {
                        const allocation = feeForm.watch('allocations')?.find(a => a.headId === line.headId);
                        return (
                          <div key={line.headId} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center p-3 border rounded-lg">
                            <div>
                              <p className="font-medium text-sm">{line.headName}</p>
                              <p className="text-xs text-gray-500">{line.category}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Outstanding: {formatCurrency(line.outstanding)}</p>
                              {line.lateFeeAmount > 0 && <p className="text-xs text-red-500">Late Fee: {formatCurrency(line.lateFeeAmount)}</p>}
                            </div>
                            <div>
                              <Input
                                type="number"
                                placeholder="Amount"
                                max={line.outstanding}
                                value={allocation?.amount || 0}
                                className="text-sm"
                                onChange={(e) => {
                                  const allocations = feeForm.getValues('allocations') || [];
                                  const existingIndex = allocations.findIndex(a => a.headId === line.headId);
                                  const amount = Number(e.target.value);
                                  
                                  if (existingIndex >= 0) {
                                    (allocations as any)[existingIndex].amount = amount;
                                  } else {
                                    (allocations as any).push({ headId: line.headId, amount });
                                  }
                                  
                                  feeForm.setValue('allocations', allocations as any);
                                  
                                  // Update total amount
                                  const total = (allocations as any).reduce((sum: number, a: any) => sum + a.amount, 0);
                                  feeForm.setValue('totalAmount', total);
                                }}
                              />
                            </div>
                            <div className="text-xs text-gray-500">
                              Max: {formatCurrency(line.outstanding)}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Late Fee and Waiver Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={feeForm.control}
                  name="applyLateFee"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm">Apply Late Fee</FormLabel>
                        <p className="text-xs text-gray-500">Add late fee if overdue</p>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={feeForm.control}
                  name="waiverAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">Waiver Amount</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Discount amount" 
                          className="text-sm"
                          {...field} 
                          onChange={e => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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

              {/* Payment Summary */}
              {selectedPayer && feeForm.watch('totalAmount') > 0 && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2 text-sm">Payment Summary</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>{formatCurrency(feeForm.watch('totalAmount'))}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Waiver:</span>
                      <span className="text-red-600">-{formatCurrency(feeForm.watch('waiverAmount') || 0)}</span>
                    </div>
                    <hr className="my-1" />
                    <div className="flex justify-between font-medium">
                      <span>Total to Collect:</span>
                      <span className="text-blue-600">{formatCurrency((feeForm.watch('totalAmount') || 0) - (feeForm.watch('waiverAmount') || 0))}</span>
                    </div>
                  </div>
                </div>
              )}

              <DialogFooter className="sticky bottom-0 bg-white pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setFeeCollectionDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={feeForm.watch('totalAmount') <= 0}>
                  <CreditCard className="h-4 w-4 mr-2" />
                  Collect Payment
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Enhanced Payment Collection Dialog */}
      <EnhancedPaymentCollection
        student={selectedStudentForEnhancedPayment}
        isOpen={isEnhancedPaymentOpen}
        currentPaymentStructure={currentPaymentStructure}
        onClose={() => {
          setIsEnhancedPaymentOpen(false);
          setSelectedStudentForEnhancedPayment(null);
        }}
        onPaymentSubmit={(paymentData: any) => {
          console.log('Enhanced Payment Data:', paymentData);
          toast({
            title: "Payment Collected Successfully",
            description: `Payment of ${formatCurrency(paymentData.totalAmount)} collected for ${selectedStudentForEnhancedPayment?.firstName} ${selectedStudentForEnhancedPayment?.lastName}`,
          });
          setIsEnhancedPaymentOpen(false);
          setSelectedStudentForEnhancedPayment(null);
        }}
      />

      {/* Payment Structure Selector Dialog */}
      <PaymentStructureSelector
        schoolName="Delhi Public School"
        academicYear="2025-26"
        totalStudents={financialSummary.totalStudents}
        onStructureSelect={handlePaymentStructureSelect}
        onClose={() => setIsPaymentStructureSelectorOpen(false)}
        isOpen={isPaymentStructureSelectorOpen}
      />

      {/* Class-wise Fee Configuration Dialog */}
      {classConfigurationOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="p-6">
              <ClassWiseFeeConfiguration
                paymentStructureType={selectedPaymentStructureType}
                academicYear="2025-26"
                onSave={handleClassConfigurationSave}
                onCancel={handleClassConfigurationCancel}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}