import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, ResponsiveContainer
} from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, AlertTriangle, Clock, Plus,
  Search, Filter, Download, Eye, Edit, Trash2, FileText, Calculator
} from 'lucide-react';
import { 
  sampleCategories, sampleVendors, sampleCostCenters, sampleBudgets,
  type Expense, type Category, type Vendor, type CostCenter, type Budget
} from '@shared/expenseSchema';
import { ExpenseCalculator } from '@/lib/expenseCalculator';
import { AutoApprovalSettings } from './AutoApprovalSettings';
import { QuickFuelForm } from './QuickFuelForm';
import { DailyWeeklyTracker } from './DailyWeeklyTracker';
import BudgetTracker from './BudgetTracker';
import SimpleExpenseForm from './SimpleExpenseForm';
// import { ExpenseForm } from './ExpenseForm';

interface ExpenseDashboardProps {
  className?: string;
}

export function ExpenseDashboard({ className }: ExpenseDashboardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('current-month');
  const [selectedCostCenter, setSelectedCostCenter] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);

  // Helper functions
  const getRandomColor = () => {
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  // Sample expense data
  const sampleExpenses: Expense[] = [
    {
      id: 'EXP-001',
      type: 'Bill',
      categoryId: 'UTIL',
      vendorId: 'VEND-APSPDCL',
      costCenterId: 'CAMPUS-HYD',
      date: '2025-08-22',
      referenceNumber: 'ELE-2025-08-001',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly electricity bill for July 2025',
      lineItems: [{
        id: '1',
        description: 'Electricity charges',
        quantity: 1,
        unitPrice: 65000,
        taxRate: 18,
        total: 76700
      }],
      subtotal: 65000,
      taxAmount: 11700,
      tdsAmount: 0,
      total: 76700,
      status: 'Approved',
      attachments: [],
      createdBy: 'admin',
      createdAt: '2025-08-22T10:00:00Z',
      updatedAt: '2025-08-22T10:00:00Z'
    },
    {
      id: 'EXP-002',
      type: 'Reimbursement',
      categoryId: 'TRAVEL',
      vendorId: 'VEND-BOOKS',
      costCenterId: 'DEPT-SCI',
      date: '2025-08-21',
      referenceNumber: 'TRV-2025-08-002',
      notes: 'Conference travel expenses',
      lineItems: [{
        id: '1',
        description: 'Flight tickets',
        quantity: 2,
        unitPrice: 8500,
        taxRate: 5,
        total: 17850
      }],
      subtotal: 17000,
      taxAmount: 850,
      tdsAmount: 0,
      total: 17850,
      status: 'Submitted',
      attachments: ['ticket1.pdf', 'ticket2.pdf'],
      createdBy: 'teacher1',
      createdAt: '2025-08-21T14:30:00Z',
      updatedAt: '2025-08-21T14:30:00Z'
    },
    {
      id: 'EXP-003',
      type: 'Bill',
      categoryId: 'FOOD',
      vendorId: 'VEND-CATERING',
      costCenterId: 'CAMPUS-HYD',
      date: '2025-08-20',
      referenceNumber: 'CAT-2025-08-003',
      paymentMethod: 'Cash',
      notes: 'Annual day event catering',
      lineItems: [{
        id: '1',
        description: 'Catering services',
        quantity: 350,
        unitPrice: 80,
        taxRate: 5,
        total: 29400
      }],
      subtotal: 28000,
      taxAmount: 1400,
      tdsAmount: 0,
      total: 29400,
      status: 'Paid',
      attachments: ['invoice.pdf'],
      createdBy: 'admin',
      createdAt: '2025-08-20T09:00:00Z',
      updatedAt: '2025-08-20T16:00:00Z'
    },
    {
      id: 'EXP-FUEL-001',
      type: 'Bill',
      categoryId: 'FUEL',
      vendorId: 'VEND-HP',
      costCenterId: 'BUS-01',
      date: '2025-08-22',
      referenceNumber: 'FUEL-2025-001',
      paymentMethod: 'Card',
      notes: 'Auto-approved fuel expense for Bus 01',
      lineItems: [{
        id: '1',
        description: 'Petrol',
        quantity: 35,
        unitPrice: 102.5,
        taxRate: 5,
        total: 3773.75
      }],
      subtotal: 3587.5,
      taxAmount: 179.375,
      tdsAmount: 0,
      total: 3773.75,
      status: 'Approved',
      attachments: ['fuel-receipt-001.jpg'],
      createdBy: 'U-001',
      createdAt: '2025-08-22T08:30:00Z',
      updatedAt: '2025-08-22T08:30:00Z',
      autoApprovalRuleId: 'AA-1',
      isAutoApproved: true,
      meta: {
        odometer: 15420,
        previousOdometer: 15280,
        liters: 35,
        pricePerLiter: 102.5,
        distance: 140,
        kmPerLiter: 4.0,
        costPerKm: 26.96
      }
    }
  ];

  // Helper function for budget calculations
  const calculateBudgetUtilization = () => {
    return sampleBudgets.map(budget => {
      const categoryExpenses = sampleExpenses.filter(exp => 
        exp.categoryId === budget.categoryId && exp.costCenterId === budget.costCenterId
      );
      const spent = categoryExpenses.reduce((sum, exp) => sum + exp.total, 0);
      const utilization = (spent / budget.amount) * 100;
      
      return {
        ...budget,
        spent,
        utilization,
        remaining: budget.amount - spent
      };
    });
  };

  // Dashboard calculations
  const dashboardStats = useMemo(() => {
    const currentMonth = sampleExpenses.filter(exp => 
      new Date(exp.date).getMonth() === new Date().getMonth()
    );
    
    const monthToDateSpend = currentMonth.reduce((sum, exp) => sum + exp.total, 0);
    const pendingApprovals = sampleExpenses.filter(exp => exp.status === 'Submitted').length;
    
    const categorySpend = sampleCategories.map(cat => {
      const categoryExpenses = sampleExpenses.filter(exp => exp.categoryId === cat.id);
      const amount = categoryExpenses.reduce((sum, exp) => sum + exp.total, 0);
      return { name: cat.name, amount, color: getRandomColor() };
    }).filter(item => item.amount > 0);

    const vendorSpend = sampleVendors.map(vendor => {
      const vendorExpenses = sampleExpenses.filter(exp => exp.vendorId === vendor.id);
      const amount = vendorExpenses.reduce((sum, exp) => sum + exp.total, 0);
      return { name: vendor.name, amount };
    }).filter(item => item.amount > 0).sort((a, b) => b.amount - a.amount).slice(0, 5);

    const trendData = [
      { month: 'Apr', amount: 145000 },
      { month: 'May', amount: 167000 },
      { month: 'Jun', amount: 156000 },
      { month: 'Jul', amount: 189000 },
      { month: 'Aug', amount: monthToDateSpend }
    ];

    return {
      monthToDateSpend,
      pendingApprovals,
      categorySpend,
      vendorSpend,
      trendData,
      budgetUtilization: calculateBudgetUtilization()
    };
  }, [sampleExpenses]);

  const filteredExpenses = useMemo(() => {
    return sampleExpenses.filter(expense => {
      const matchesSearch = searchQuery === '' ||
        expense.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sampleVendors.find(v => v.id === expense.vendorId)?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sampleCategories.find(c => c.id === expense.categoryId)?.name.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || expense.status.toLowerCase() === statusFilter.toLowerCase();
      const matchesCategory = selectedCategory === 'all' || expense.categoryId === selectedCategory;
      const matchesCostCenter = selectedCostCenter === 'all' || expense.costCenterId === selectedCostCenter;
      
      return matchesSearch && matchesStatus && matchesCategory && matchesCostCenter;
    });
  }, [sampleExpenses, searchQuery, statusFilter, selectedCategory, selectedCostCenter]);

  const getStatusBadge = (status: string) => {
    const variants = {
      'Draft': 'bg-gray-100 text-gray-800',
      'Submitted': 'bg-blue-100 text-blue-800',
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Approved': 'bg-green-100 text-green-800',
      'Rejected': 'bg-red-100 text-red-800',
      'Paid': 'bg-green-200 text-green-900',
      'Settled': 'bg-gray-200 text-gray-900'
    };
    return variants[status as keyof typeof variants] || variants.Draft;
  };

  const handleQuickFuelSubmit = (expense: Partial<Expense>) => {
    // In a real app, this would call the API
    console.log('Quick fuel expense submitted:', expense);
    // You could add this to the sampleExpenses array or refresh the data
  };

  const handleExpenseSubmit = (expenseData: any) => {
    // In a real app, this would call the API
    console.log('Expense submitted:', expenseData);
    // You could add this to the sampleExpenses array or refresh the data
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="tracking">Daily/Weekly</TabsTrigger>
          <TabsTrigger value="budget">Budget</TabsTrigger>
          <TabsTrigger value="approvals">Approvals</TabsTrigger>
          <TabsTrigger value="auto-approvals">Auto Approvals</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4 items-center">
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current-month">Current Month</SelectItem>
                    <SelectItem value="last-month">Last Month</SelectItem>
                    <SelectItem value="quarter">This Quarter</SelectItem>
                    <SelectItem value="year">This Year</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedCostCenter} onValueChange={setSelectedCostCenter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Cost Center" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cost Centers</SelectItem>
                    {sampleCostCenters.map(cc => (
                      <SelectItem key={cc.id} value={cc.id}>{cc.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {sampleCategories.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Month-to-Date</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {ExpenseCalculator.formatCurrency(dashboardStats.monthToDateSpend)}
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Budget Utilization</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {((dashboardStats.monthToDateSpend / 1500000) * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-gray-400">of allocated budget</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Pending Approvals</p>
                    <p className="text-2xl font-bold text-yellow-600">{dashboardStats.pendingApprovals}</p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Policy Violations</p>
                    <p className="text-2xl font-bold text-red-600">2</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Category Spend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={dashboardStats.categorySpend}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                      label={({ name, amount }) => `${name}: ${ExpenseCalculator.formatCurrency(amount)}`}
                    >
                      {dashboardStats.categorySpend.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => ExpenseCalculator.formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Spend Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dashboardStats.trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => ExpenseCalculator.formatCurrency(Number(value))} />
                    <Line type="monotone" dataKey="amount" stroke="#8884d8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Budget Utilization */}
          <Card>
            <CardHeader>
              <CardTitle>Budget Utilization</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardStats.budgetUtilization.map((budget) => {
                  const category = sampleCategories.find(c => c.id === budget.categoryId);
                  const costCenter = sampleCostCenters.find(cc => cc.id === budget.costCenterId);
                  
                  return (
                    <div key={budget.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{category?.name} - {costCenter?.name}</h4>
                          <Badge className={
                            budget.utilization >= 100 ? 'bg-red-100 text-red-800' :
                            budget.utilization >= 80 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }>
                            {budget.utilization.toFixed(1)}%
                          </Badge>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              budget.utilization >= 100 ? 'bg-red-500' :
                              budget.utilization >= 80 ? 'bg-yellow-500' :
                              'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(budget.utilization, 100)}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-sm text-gray-500">
                          {ExpenseCalculator.formatCurrency(budget.spent)} / {ExpenseCalculator.formatCurrency(budget.amount)}
                        </p>
                        <p className="text-xs text-gray-400">
                          Remaining: {ExpenseCalculator.formatCurrency(budget.remaining)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expenses Tab */}
        <TabsContent value="expenses" className="space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex flex-wrap gap-3 items-center">
                  <div className="relative">
                    <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Search expenses..."
                      className="pl-10 w-64"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {sampleCategories.map(cat => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => setExpenseFormOpen(true)}
                    data-testid="button-create-expense"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Expense
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Expense List */}
          <div className="space-y-4">
            {filteredExpenses.map((expense) => {
              const category = sampleCategories.find(c => c.id === expense.categoryId);
              const vendor = sampleVendors.find(v => v.id === expense.vendorId);
              const costCenter = sampleCostCenters.find(cc => cc.id === expense.costCenterId);
              
              return (
                <Card key={expense.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="p-3 bg-blue-100 rounded-lg">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-semibold">{expense.id}</h4>
                            <Badge variant="outline">{expense.type}</Badge>
                            <Badge className={getStatusBadge(expense.status)}>
                              {expense.status}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                            <span><strong>Category:</strong> {category?.name}</span>
                            <span><strong>Vendor:</strong> {vendor?.name}</span>
                            <span><strong>Cost Center:</strong> {costCenter?.name}</span>
                            <span><strong>Date:</strong> {new Date(expense.date).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm text-gray-500 mt-2">{expense.notes}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600 mb-1">
                          {ExpenseCalculator.formatCurrency(expense.total)}
                        </p>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Daily/Weekly Tracking Tab */}
        <TabsContent value="tracking" className="space-y-6">
          <DailyWeeklyTracker expenses={sampleExpenses} />
        </TabsContent>

        {/* Budget Tracking Tab */}
        <TabsContent value="budget" className="space-y-6">
          <BudgetTracker expenses={sampleExpenses} />
        </TabsContent>

        {/* Auto Approvals Tab */}
        <TabsContent value="auto-approvals" className="space-y-6">
          <AutoApprovalSettings />
        </TabsContent>

        {/* Enhanced Approvals Tab */}
        <TabsContent value="approvals" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Approval Inbox</CardTitle>
                <CardDescription>
                  Review and approve pending expense submissions
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <QuickFuelForm onSubmit={handleQuickFuelSubmit} />
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {filteredExpenses
                .filter(expense => !expense.isAutoApproved && ['Submitted', 'Pending'].includes(expense.status))
                .length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground mb-2">No Pending Approvals</h3>
                  <p className="text-sm text-muted-foreground">
                    All submitted expenses are either auto-approved or already processed.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredExpenses
                    .filter(expense => !expense.isAutoApproved && ['Submitted', 'Pending'].includes(expense.status))
                    .map((expense) => (
                      <Card key={expense.id} className="border-l-4 border-l-yellow-400">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary">{expense.type}</Badge>
                                <span className="font-medium">{expense.referenceNumber}</span>
                                <Badge className={getStatusBadge(expense.status)}>
                                  {expense.status}
                                </Badge>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {sampleVendors.find(v => v.id === expense.vendorId)?.name} • 
                                {sampleCategories.find(c => c.id === expense.categoryId)?.name} • 
                                {expense.date}
                              </div>
                              <div className="text-lg font-bold">
                                {ExpenseCalculator.formatCurrency(expense.total)}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline">
                                <Eye className="h-4 w-4 mr-2" />
                                Review
                              </Button>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                Approve
                              </Button>
                              <Button size="sm" variant="destructive">
                                Reject
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Reports & Analytics</h3>
              <p className="text-gray-600">Enhanced reporting features coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Expense Form Dialog */}
      <SimpleExpenseForm
        open={expenseFormOpen}
        onOpenChange={setExpenseFormOpen}
        onSubmit={handleExpenseSubmit}
      />
    </div>
  );
}