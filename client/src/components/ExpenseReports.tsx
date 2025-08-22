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

  // Generate date ranges based on selected period
  const generateDateRanges = (period: ReportPeriod, year: number) => {
    const ranges: Array<{ start: Date; end: Date; label: string }> = [];
    
    switch (period) {
      case 'daily':
        // Last 30 days
        for (let i = 29; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          ranges.push({
            start: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
            end: new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59),
            label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          });
        }
        break;
        
      case 'weekly':
        // Last 12 weeks
        for (let i = 11; i >= 0; i--) {
          const endDate = new Date();
          endDate.setDate(endDate.getDate() - (i * 7));
          const startDate = new Date(endDate);
          startDate.setDate(startDate.getDate() - 6);
          
          ranges.push({
            start: startDate,
            end: endDate,
            label: `Week ${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
          });
        }
        break;
        
      case 'semi-monthly':
        // Last 12 periods (6 months)
        for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
          const currentMonth = new Date(year, new Date().getMonth() - monthOffset, 1);
          
          // First half (1-15)
          ranges.push({
            start: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1),
            end: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 15, 23, 59, 59),
            label: `${currentMonth.toLocaleDateString('en-US', { month: 'short' })} 1-15`
          });
          
          // Second half (16-end)
          const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
          ranges.push({
            start: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 16),
            end: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), lastDay, 23, 59, 59),
            label: `${currentMonth.toLocaleDateString('en-US', { month: 'short' })} 16-${lastDay}`
          });
        }
        break;
        
      case 'monthly':
        // 12 months
        for (let i = 11; i >= 0; i--) {
          const month = new Date(year, new Date().getMonth() - i, 1);
          const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0);
          
          ranges.push({
            start: month,
            end: lastDay,
            label: month.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
          });
        }
        break;
        
      case 'quarterly':
        // 4 quarters
        for (let quarter = 0; quarter < 4; quarter++) {
          const startMonth = quarter * 3;
          const start = new Date(year, startMonth, 1);
          const end = new Date(year, startMonth + 3, 0, 23, 59, 59);
          
          ranges.push({
            start,
            end,
            label: `Q${quarter + 1} ${year}`
          });
        }
        break;
        
      case 'yearly':
        // Last 5 years
        for (let i = 4; i >= 0; i--) {
          const yearValue = year - i;
          ranges.push({
            start: new Date(yearValue, 0, 1),
            end: new Date(yearValue, 11, 31, 23, 59, 59),
            label: yearValue.toString()
          });
        }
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
    const headers = ['Period', 'Total Amount', 'Expense Count', 'Average Expense', 'Top Category'];
    const csvData = [
      headers,
      ...sortedReportData.map(row => [
        row.period,
        row.totalAmount.toString(),
        row.expenseCount.toString(),
        row.avgExpense.toFixed(2),
        row.topCategory
      ])
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expense-report-${selectedPeriod}-${selectedYear}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            Comprehensive expense analysis across multiple time periods with detailed breakdowns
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
                  <SelectItem value="daily">Daily (Last 30 days)</SelectItem>
                  <SelectItem value="weekly">Weekly (Last 12 weeks)</SelectItem>
                  <SelectItem value="semi-monthly">Semi-Monthly (Last 6 months)</SelectItem>
                  <SelectItem value="monthly">Monthly (Last 12 months)</SelectItem>
                  <SelectItem value="quarterly">Quarterly (Current year)</SelectItem>
                  <SelectItem value="yearly">Yearly (Last 5 years)</SelectItem>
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