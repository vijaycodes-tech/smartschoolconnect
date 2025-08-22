import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  DollarSign, 
  Calendar,
  PieChart,
  Filter,
  Download
} from 'lucide-react';
import { 
  sampleBudgets, 
  sampleCategories, 
  sampleCostCenters,
  type Budget, 
  type Expense 
} from '@shared/expenseSchema';
import { ExpenseCalculator } from '@/lib/expenseCalculator';

interface BudgetTrackerProps {
  expenses: Expense[];
  className?: string;
}

interface BudgetAnalytics {
  budget: Budget;
  category: string;
  costCenter: string;
  spent: number;
  remaining: number;
  utilizationPercent: number;
  status: 'safe' | 'warning' | 'critical' | 'exceeded';
  daysLeft: number;
  projectedSpend: number;
  monthlyAverage: number;
  trend: 'up' | 'down' | 'stable';
}

export function BudgetTracker({ expenses, className }: BudgetTrackerProps) {
  
  const budgetAnalytics = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    const daysInYear = 365;
    const daysPassed = Math.floor((Date.now() - new Date(currentYear, 0, 1).getTime()) / (1000 * 60 * 60 * 24));
    const daysLeft = daysInYear - daysPassed;

    return sampleBudgets.map((budget): BudgetAnalytics => {
      // Calculate actual spent from expenses
      const relevantExpenses = expenses.filter(exp => 
        exp.categoryId === budget.categoryId && 
        exp.costCenterId === budget.costCenterId &&
        ['Approved', 'Paid', 'Settled'].includes(exp.status) &&
        new Date(exp.date).getFullYear() === currentYear
      );

      const actualSpent = relevantExpenses.reduce((sum, exp) => sum + exp.total, 0);
      const remaining = Math.max(0, budget.amount - actualSpent);
      const utilizationPercent = (actualSpent / budget.amount) * 100;

      // Calculate monthly average
      const monthlyAverage = actualSpent / (currentMonth + 1);
      
      // Project annual spend based on current rate
      const projectedSpend = monthlyAverage * 12;

      // Determine status
      let status: BudgetAnalytics['status'] = 'safe';
      if (utilizationPercent >= 100) status = 'exceeded';
      else if (utilizationPercent >= 80) status = 'critical';
      else if (utilizationPercent >= 65) status = 'warning';

      // Calculate trend (simplified - comparing last 3 months vs previous 3)
      const recentExpenses = relevantExpenses.filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getMonth() >= currentMonth - 2;
      });
      const recentSpend = recentExpenses.reduce((sum, exp) => sum + exp.total, 0);
      const recentAverage = recentSpend / 3;
      
      let trend: BudgetAnalytics['trend'] = 'stable';
      if (recentAverage > monthlyAverage * 1.1) trend = 'up';
      else if (recentAverage < monthlyAverage * 0.9) trend = 'down';

      const category = sampleCategories.find(c => c.id === budget.categoryId)?.name || budget.categoryId;
      const costCenter = sampleCostCenters.find(cc => cc.id === budget.costCenterId)?.name || budget.costCenterId;

      return {
        budget,
        category,
        costCenter,
        spent: actualSpent,
        remaining,
        utilizationPercent,
        status,
        daysLeft,
        projectedSpend,
        monthlyAverage,
        trend
      };
    });
  }, [expenses]);

  const getStatusColor = (status: BudgetAnalytics['status']) => {
    switch (status) {
      case 'safe': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-orange-600 bg-orange-100';
      case 'exceeded': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getProgressColor = (status: BudgetAnalytics['status']) => {
    switch (status) {
      case 'safe': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'critical': return 'bg-orange-500';
      case 'exceeded': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getTrendIcon = (trend: BudgetAnalytics['trend']) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-red-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-green-500" />;
      default: return <Target className="h-4 w-4 text-blue-500" />;
    }
  };

  // Summary calculations
  const totalBudget = budgetAnalytics.reduce((sum, b) => sum + b.budget.amount, 0);
  const totalSpent = budgetAnalytics.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const overallUtilization = (totalSpent / totalBudget) * 100;
  const criticalBudgets = budgetAnalytics.filter(b => b.status === 'critical' || b.status === 'exceeded').length;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Budget Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-budget">
              {ExpenseCalculator.formatCurrency(totalBudget)}
            </div>
            <p className="text-xs text-muted-foreground">
              FY {new Date().getFullYear()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-spent">
              {ExpenseCalculator.formatCurrency(totalSpent)}
            </div>
            <p className="text-xs text-muted-foreground">
              {overallUtilization.toFixed(1)}% of budget
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-total-remaining">
              {ExpenseCalculator.formatCurrency(totalRemaining)}
            </div>
            <p className="text-xs text-muted-foreground">
              {(100 - overallUtilization).toFixed(1)}% available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600" data-testid="text-critical-budgets">
              {criticalBudgets}
            </div>
            <p className="text-xs text-muted-foreground">
              budgets need attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress Cards */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Budget Tracking</CardTitle>
            <CardDescription>
              Monitor spending against allocated budgets by category and cost center
            </CardDescription>
          </div>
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
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {budgetAnalytics.map((analytics) => (
              <Card key={analytics.budget.id} className="border-l-4" style={{borderLeftColor: analytics.status === 'safe' ? '#10b981' : analytics.status === 'warning' ? '#f59e0b' : analytics.status === 'critical' ? '#f97316' : '#ef4444'}}>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-lg">{analytics.category}</h3>
                          <Badge variant="outline">{analytics.costCenter}</Badge>
                          <Badge className={getStatusColor(analytics.status)}>
                            {analytics.status.toUpperCase()}
                          </Badge>
                          {getTrendIcon(analytics.trend)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Budget ID: {analytics.budget.id} • Period: {analytics.budget.period}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          {analytics.utilizationPercent.toFixed(1)}%
                        </div>
                        <div className="text-sm text-muted-foreground">
                          utilized
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Spent: {ExpenseCalculator.formatCurrency(analytics.spent)}</span>
                        <span>Budget: {ExpenseCalculator.formatCurrency(analytics.budget.amount)}</span>
                      </div>
                      <Progress 
                        value={Math.min(analytics.utilizationPercent, 100)} 
                        className="h-3"
                      />
                      {analytics.utilizationPercent > 100 && (
                        <div className="text-sm text-red-600 font-medium">
                          Exceeded by: {ExpenseCalculator.formatCurrency(analytics.spent - analytics.budget.amount)}
                        </div>
                      )}
                    </div>

                    {/* Analytics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t">
                      <div>
                        <div className="text-sm text-muted-foreground">Remaining</div>
                        <div className="font-medium text-green-600">
                          {ExpenseCalculator.formatCurrency(analytics.remaining)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Monthly Avg</div>
                        <div className="font-medium">
                          {ExpenseCalculator.formatCurrency(analytics.monthlyAverage)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Projected Annual</div>
                        <div className={`font-medium ${analytics.projectedSpend > analytics.budget.amount ? 'text-red-600' : 'text-blue-600'}`}>
                          {ExpenseCalculator.formatCurrency(analytics.projectedSpend)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Days Left</div>
                        <div className="font-medium">
                          {analytics.daysLeft} days
                        </div>
                      </div>
                    </div>

                    {/* Alerts */}
                    {(analytics.status === 'critical' || analytics.status === 'exceeded') && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-red-600" />
                          <div>
                            <p className="font-medium text-red-800">
                              {analytics.status === 'exceeded' ? 'Budget Exceeded!' : 'Budget Alert!'}
                            </p>
                            <p className="text-sm text-red-600">
                              {analytics.status === 'exceeded' 
                                ? `This budget has been exceeded by ${ExpenseCalculator.formatCurrency(analytics.spent - analytics.budget.amount)}. Consider adjusting spending or requesting budget increase.`
                                : `This budget is ${analytics.utilizationPercent.toFixed(1)}% utilized. Monitor closely to avoid overspending.`
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {analytics.projectedSpend > analytics.budget.amount && analytics.status !== 'exceeded' && (
                      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="h-5 w-5 text-yellow-600" />
                          <div>
                            <p className="font-medium text-yellow-800">Projection Warning</p>
                            <p className="text-sm text-yellow-600">
                              Based on current spending trends, this budget may exceed by {ExpenseCalculator.formatCurrency(analytics.projectedSpend - analytics.budget.amount)} by year-end.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default BudgetTracker;