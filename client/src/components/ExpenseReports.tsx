import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Calendar,
  Download,
  FileText,
  Filter,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart as PieChartIcon,
  BarChart3,
  ArrowUpDown
} from 'lucide-react';
import { 
  sampleCategories,
  sampleCostCenters,
  sampleVendors,
  type Expense 
} from '@shared/expenseSchema';
import { ExpenseCalculator } from '@/lib/expenseCalculator';

interface ExpenseReportsProps {
  expenses: Expense[];
  className?: string;
}

interface ReportData {
  period: string;
  totalAmount: number;
  expenseCount: number;
  avgExpense: number;
  topCategory: string;
  categoryBreakdown: Array<{
    name: string;
    amount: number;
    count: number;
    percentage: number;
  }>;
  trendData: Array<{
    name: string;
    amount: number;
    count: number;
  }>;
}

type ReportPeriod = 'daily' | 'weekly' | 'semi-monthly' | 'monthly' | 'quarterly' | 'yearly';

export function ExpenseReports({ expenses, className }: ExpenseReportsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<ReportPeriod>('monthly');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCostCenter, setSelectedCostCenter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Academic year settings - can be configured by institution
  const getAcademicYearStart = (year: number) => {
    // Most institutions start academic year in June or July
    // Using June 1st as default, can be customized
    return new Date(year, 5, 1); // June 1st
  };

  const getCurrentAcademicYear = () => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const academicStart = getAcademicYearStart(currentYear);
    
    // If current date is before academic year start, we're in previous academic year
    return today >= academicStart ? currentYear : currentYear - 1;
  };

  // Generate date ranges based on selected period
  const generateDateRanges = (period: ReportPeriod, year: number) => {
    const ranges: Array<{ start: Date; end: Date; label: string }> = [];
    const today = new Date();
    
    switch (period) {
      case 'daily':
        // Current day only
        const todayDate = new Date();
        ranges.push({
          start: new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate()),
          end: new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate(), 23, 59, 59),
          label: `Today - ${todayDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}`
        });
        break;
        
      case 'weekly':
        // Current week (Monday to Saturday)
        const currentDate = new Date();
        const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
        
        // Calculate Monday of current week
        const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // If Sunday, go back 6 days
        const monday = new Date(currentDate);
        monday.setDate(currentDate.getDate() + mondayOffset);
        monday.setHours(0, 0, 0, 0);
        
        // Calculate Saturday of current week
        const saturday = new Date(monday);
        saturday.setDate(monday.getDate() + 5); // Monday + 5 days = Saturday
        saturday.setHours(23, 59, 59, 999);
        
        ranges.push({
          start: monday,
          end: saturday,
          label: `Current Week - ${monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} to ${saturday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
        });
        break;
        
      case 'semi-monthly':
        // Current semi-monthly period (1-15 or 16-end)
        const currentMonth = new Date();
        const currentDayOfMonth = currentMonth.getDate();
        
        if (currentDayOfMonth <= 15) {
          // First half of month (1-15)
          ranges.push({
            start: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1),
            end: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 15, 23, 59, 59),
            label: `${currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} - Days 1-15`
          });
        } else {
          // Second half of month (16-end)
          const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
          ranges.push({
            start: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 16),
            end: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), lastDay, 23, 59, 59),
            label: `${currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} - Days 16-${lastDay}`
          });
        }
        break;
        
      case 'monthly':
        // Current month (1st to last day)
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);
        
        ranges.push({
          start: monthStart,
          end: monthEnd,
          label: `${today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
        });
        break;
        
      case 'quarterly':
        // Academic quarters (3-month periods from academic year start)
        const academicYear = getCurrentAcademicYear();
        const academicStart = getAcademicYearStart(academicYear);
        
        // Define 4 quarters from academic year start
        for (let quarter = 0; quarter < 4; quarter++) {
          const quarterStart = new Date(academicStart);
          quarterStart.setMonth(academicStart.getMonth() + (quarter * 3));
          
          const quarterEnd = new Date(quarterStart);
          quarterEnd.setMonth(quarterStart.getMonth() + 3);
          quarterEnd.setDate(0); // Last day of previous month
          quarterEnd.setHours(23, 59, 59, 999);
          
          ranges.push({
            start: quarterStart,
            end: quarterEnd,
            label: `Academic Q${quarter + 1} ${academicYear} - ${quarterStart.toLocaleDateString('en-US', { month: 'short' })} to ${quarterEnd.toLocaleDateString('en-US', { month: 'short' })}`
          });
        }
        break;
        
      case 'yearly':
        // Current academic year (full year from academic start)
        const currentAcademicYear = getCurrentAcademicYear();
        const yearStart = getAcademicYearStart(currentAcademicYear);
        const yearEnd = new Date(getAcademicYearStart(currentAcademicYear + 1));
        yearEnd.setDate(yearEnd.getDate() - 1); // Day before next academic year
        yearEnd.setHours(23, 59, 59, 999);
        
        ranges.push({
          start: yearStart,
          end: yearEnd,
          label: `Academic Year ${currentAcademicYear}-${currentAcademicYear + 1}`
        });
        break;
    }
    
    return ranges;
  };

  // Filter expenses based on criteria
  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      if (selectedCategory !== 'all' && expense.categoryId !== selectedCategory) return false;
      if (selectedCostCenter !== 'all' && expense.costCenterId !== selectedCostCenter) return false;
      return ['Approved', 'Paid', 'Settled'].includes(expense.status);
    });
  }, [expenses, selectedCategory, selectedCostCenter]);

  // Generate report data
  const reportData = useMemo(() => {
    const ranges = generateDateRanges(selectedPeriod, selectedYear);
    
    return ranges.map(range => {
      const periodExpenses = filteredExpenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= range.start && expenseDate <= range.end;
      });

      const totalAmount = periodExpenses.reduce((sum, exp) => sum + exp.total, 0);
      const expenseCount = periodExpenses.length;
      const avgExpense = expenseCount > 0 ? totalAmount / expenseCount : 0;

      // Category breakdown
      const categoryStats = new Map<string, { amount: number; count: number }>();
      
      periodExpenses.forEach(expense => {
        const category = sampleCategories.find(c => c.id === expense.categoryId)?.name || 'Unknown';
        const current = categoryStats.get(category) || { amount: 0, count: 0 };
        categoryStats.set(category, {
          amount: current.amount + expense.total,
          count: current.count + 1
        });
      });

      const categoryBreakdown = Array.from(categoryStats.entries()).map(([name, stats]) => ({
        name,
        amount: stats.amount,
        count: stats.count,
        percentage: totalAmount > 0 ? (stats.amount / totalAmount) * 100 : 0
      })).sort((a, b) => b.amount - a.amount);

      const topCategory = categoryBreakdown[0]?.name || 'None';

      return {
        period: range.label,
        totalAmount,
        expenseCount,
        avgExpense,
        topCategory,
        categoryBreakdown,
        trendData: categoryBreakdown.slice(0, 5) // Top 5 for charts
      };
    });
  }, [selectedPeriod, selectedYear, filteredExpenses]);

  // Sort report data
  const sortedReportData = useMemo(() => {
    const sorted = [...reportData].sort((a, b) => {
      let compareValue = 0;
      
      switch (sortBy) {
        case 'amount':
          compareValue = a.totalAmount - b.totalAmount;
          break;
        case 'category':
          compareValue = a.topCategory.localeCompare(b.topCategory);
          break;
        default: // date
          compareValue = a.period.localeCompare(b.period);
      }
      
      return sortOrder === 'asc' ? compareValue : -compareValue;
    });
    
    return sorted;
  }, [reportData, sortBy, sortOrder]);

  // Summary calculations
  const totalExpenses = reportData.reduce((sum, period) => sum + period.totalAmount, 0);
  const totalCount = reportData.reduce((sum, period) => sum + period.expenseCount, 0);
  const averagePerPeriod = reportData.length > 0 ? totalExpenses / reportData.length : 0;

  // Chart data
  const chartData = reportData.map(period => ({
    name: period.period,
    amount: period.totalAmount,
    count: period.expenseCount
  }));

  // Category aggregation for pie chart
  const allCategoryStats = new Map<string, number>();
  reportData.forEach(period => {
    period.categoryBreakdown.forEach(cat => {
      allCategoryStats.set(cat.name, (allCategoryStats.get(cat.name) || 0) + cat.amount);
    });
  });

  const pieChartData = Array.from(allCategoryStats.entries())
    .map(([name, amount]) => ({ name, value: amount }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8); // Top 8 categories

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7300'];

  const exportToCSV = () => {
    const headers = [
      'Period',
      'Total Amount (₹)',
      'Expense Count',
      'Average Expense (₹)',
      'Top Category',
      'Percentage of Total (%)',
      'Date Range'
    ];
    
    const csvData = [
      headers,
      ...sortedReportData.map(row => {
        const percentageOfTotal = totalExpenses > 0 ? ((row.totalAmount / totalExpenses) * 100).toFixed(1) : '0.0';
        return [
          `"${row.period}"`,
          row.totalAmount.toFixed(2),
          row.expenseCount.toString(),
          row.avgExpense.toFixed(2),
          `"${row.topCategory}"`,
          percentageOfTotal,
          `"${getDateRangeForPeriod(row.period)}"`
        ];
      })
    ];

    // Add summary row
    csvData.push([
      '"TOTAL"',
      totalExpenses.toFixed(2),
      totalCount.toString(),
      averagePerPeriod.toFixed(2),
      '"-"',
      '100.0',
      `"${selectedPeriod} Report"`
    ]);

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const fileName = `expense-report-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.csv`;
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getDateRangeForPeriod = (periodLabel: string) => {
    const ranges = generateDateRanges(selectedPeriod, selectedYear);
    const range = ranges.find(r => r.label === periodLabel);
    if (range) {
      return `${range.start.toLocaleDateString()} to ${range.end.toLocaleDateString()}`;
    }
    return periodLabel;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Expense Reports
          </CardTitle>
          <CardDescription>
            Current period expense analysis with academic calendar alignment and detailed breakdowns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">Report Period</label>
              <Select value={selectedPeriod} onValueChange={(value: ReportPeriod) => setSelectedPeriod(value)}>
                <SelectTrigger className="w-48" data-testid="select-report-period">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily (Today)</SelectItem>
                  <SelectItem value="weekly">Weekly (Current Week: Mon-Sat)</SelectItem>
                  <SelectItem value="semi-monthly">Semi-Monthly (Current Period: 1-15 or 16-End)</SelectItem>
                  <SelectItem value="monthly">Monthly (Current Month)</SelectItem>
                  <SelectItem value="quarterly">Quarterly (Academic Quarters)</SelectItem>
                  <SelectItem value="yearly">Yearly (Academic Year)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Year</label>
              <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                <SelectTrigger className="w-32" data-testid="select-year">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2025, 2024, 2023, 2022, 2021].map(year => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48" data-testid="select-category-filter">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {sampleCategories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Cost Center</label>
              <Select value={selectedCostCenter} onValueChange={setSelectedCostCenter}>
                <SelectTrigger className="w-48" data-testid="select-cost-center-filter">
                  <SelectValue placeholder="All Cost Centers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cost Centers</SelectItem>
                  {sampleCostCenters.map(cc => (
                    <SelectItem key={cc.id} value={cc.id}>{cc.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={exportToCSV}
                data-testid="button-export-csv"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-expenses">
              {ExpenseCalculator.formatCurrency(totalExpenses)}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalCount} transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average per {selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)}</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-average-per-period">
              {ExpenseCalculator.formatCurrency(averagePerPeriod)}
            </div>
            <p className="text-xs text-muted-foreground">
              across {reportData.length} periods
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Highest Period</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-highest-period">
              {ExpenseCalculator.formatCurrency(Math.max(...reportData.map(p => p.totalAmount)))}
            </div>
            <p className="text-xs text-muted-foreground">
              {reportData.find(p => p.totalAmount === Math.max(...reportData.map(r => r.totalAmount)))?.period}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lowest Period</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600" data-testid="text-lowest-period">
              {ExpenseCalculator.formatCurrency(Math.min(...reportData.map(p => p.totalAmount)))}
            </div>
            <p className="text-xs text-muted-foreground">
              {reportData.find(p => p.totalAmount === Math.min(...reportData.map(r => r.totalAmount)))?.period}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Data */}
      <Tabs defaultValue="table" className="space-y-6">
        <TabsList>
          <TabsTrigger value="table">Data Table</TabsTrigger>
          <TabsTrigger value="trends">Trend Analysis</TabsTrigger>
          <TabsTrigger value="categories">Category Breakdown</TabsTrigger>
        </TabsList>

        {/* Data Table */}
        <TabsContent value="table">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Expense Report Data</CardTitle>
                <CardDescription>
                  Detailed breakdown by {selectedPeriod} periods
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="amount">Amount</SelectItem>
                    <SelectItem value="category">Category</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                >
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead className="text-right">Total Amount</TableHead>
                    <TableHead className="text-right">Count</TableHead>
                    <TableHead className="text-right">Average</TableHead>
                    <TableHead>Top Category</TableHead>
                    <TableHead className="text-right">% of Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedReportData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{row.period}</TableCell>
                      <TableCell className="text-right font-mono">
                        {ExpenseCalculator.formatCurrency(row.totalAmount)}
                      </TableCell>
                      <TableCell className="text-right">{row.expenseCount}</TableCell>
                      <TableCell className="text-right font-mono">
                        {ExpenseCalculator.formatCurrency(row.avgExpense)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{row.topCategory}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {totalExpenses > 0 ? ((row.totalAmount / totalExpenses) * 100).toFixed(1) : '0.0'}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trend Analysis */}
        <TabsContent value="trends">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Amount Trends</CardTitle>
                <CardDescription>Expense amounts over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value: any) => [ExpenseCalculator.formatCurrency(value), 'Amount']} />
                    <Line type="monotone" dataKey="amount" stroke="#8884d8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Transaction Volume</CardTitle>
                <CardDescription>Number of expenses per period</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Category Breakdown */}
        <TabsContent value="categories">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Category Distribution</CardTitle>
                <CardDescription>Spending breakdown by category</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => [ExpenseCalculator.formatCurrency(value), 'Amount']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Categories</CardTitle>
                <CardDescription>Highest spending categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pieChartData.slice(0, 5).map((category, index) => {
                    const percentage = totalExpenses > 0 ? (category.value / totalExpenses) * 100 : 0;
                    return (
                      <div key={category.name} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{category.name}</span>
                          <span>{ExpenseCalculator.formatCurrency(category.value)}</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                        <div className="text-xs text-muted-foreground text-right">
                          {percentage.toFixed(1)}% of total
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default ExpenseReports;