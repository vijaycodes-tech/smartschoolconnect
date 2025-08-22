import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Calendar, Target, Activity } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { 
  Expense, 
  sampleCategories,
  sampleCostCenters,
  FuelEfficiencyData 
} from '@shared/expenseSchema';

// Helper function for chart colors
const getRandomColor = () => {
  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];
  return colors[Math.floor(Math.random() * colors.length)];
};

interface DailyWeeklyTrackerProps {
  expenses: Expense[];
  className?: string;
}

export function DailyWeeklyTracker({ expenses, className }: DailyWeeklyTrackerProps) {
  const analytics = useMemo(() => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    // Get week start (Monday)
    const weekStart = new Date(today);
    const day = weekStart.getDay();
    const diff = weekStart.getDate() - day + (day === 0 ? -6 : 1);
    weekStart.setDate(diff);
    const weekStartStr = weekStart.toISOString().split('T')[0];
    
    // Get last week start
    const lastWeekStart = new Date(weekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekStartStr = lastWeekStart.toISOString().split('T')[0];
    const lastWeekEndStr = new Date(weekStart.getTime() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Filter approved/paid expenses only
    const approvedExpenses = expenses.filter(exp => 
      ['Approved', 'Paid', 'Settled'].includes(exp.status)
    );

    // Today's expenses
    const todayExpenses = approvedExpenses.filter(exp => exp.date === todayStr);
    const todayTotal = todayExpenses.reduce((sum, exp) => sum + exp.total, 0);

    // This week's expenses
    const thisWeekExpenses = approvedExpenses.filter(exp => exp.date >= weekStartStr);
    const thisWeekTotal = thisWeekExpenses.reduce((sum, exp) => sum + exp.total, 0);

    // Last week's expenses for comparison
    const lastWeekExpenses = approvedExpenses.filter(exp => 
      exp.date >= lastWeekStartStr && exp.date <= lastWeekEndStr
    );
    const lastWeekTotal = lastWeekExpenses.reduce((sum, exp) => sum + exp.total, 0);

    // Week over week change
    const weekOverWeekChange = lastWeekTotal > 0 
      ? ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100 
      : 0;

    // Daily trend for last 14 days
    const dailyTrend = [];
    for (let i = 13; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayExpenses = approvedExpenses.filter(exp => exp.date === dateStr);
      const dayTotal = dayExpenses.reduce((sum, exp) => sum + exp.total, 0);
      
      dailyTrend.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        amount: dayTotal,
      });
    }

    // This week by category
    const categoryBreakdown = sampleCategories.map(category => {
      const categoryExpenses = thisWeekExpenses.filter(exp => exp.categoryId === category.id);
      const amount = categoryExpenses.reduce((sum, exp) => sum + exp.total, 0);
      return {
        name: category.name,
        value: amount,
        count: categoryExpenses.length,
        color: getRandomColor(),
      };
    }).filter(item => item.value > 0).sort((a, b) => b.value - a.value);

    // Fuel efficiency for this week
    const fuelExpenses = thisWeekExpenses.filter(exp => 
      exp.categoryId === 'FUEL' && exp.meta?.odometer && exp.meta?.distance
    );
    
    const fuelEfficiency: FuelEfficiencyData[] = sampleCostCenters
      .filter(cc => cc.id.startsWith('BUS-'))
      .map(bus => {
        const busExpenses = fuelExpenses.filter(exp => exp.costCenterId === bus.id);
        if (busExpenses.length === 0) return null;

        const totalLiters = busExpenses.reduce((sum, exp) => sum + (exp.meta?.liters || 0), 0);
        const totalDistance = busExpenses.reduce((sum, exp) => sum + (exp.meta?.distance || 0), 0);
        const totalCost = busExpenses.reduce((sum, exp) => sum + exp.total, 0);

        return {
          costCenterId: bus.id,
          costCenterName: bus.name,
          totalLiters,
          totalDistance,
          avgKmPerLiter: totalDistance / totalLiters,
          avgCostPerKm: totalCost / totalDistance,
          expenseCount: busExpenses.length,
        };
      })
      .filter(Boolean) as FuelEfficiencyData[];

    return {
      todayTotal,
      todayCount: todayExpenses.length,
      thisWeekTotal,
      thisWeekCount: thisWeekExpenses.length,
      weekOverWeekChange,
      dailyTrend,
      categoryBreakdown,
      fuelEfficiency,
    };
  }, [expenses]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Today & Week Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Spend</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-today-spend">
              ₹{analytics.todayTotal.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {analytics.todayCount} transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week Spend</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-week-spend">
              ₹{analytics.thisWeekTotal.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {analytics.thisWeekCount} transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Week over Week</CardTitle>
            {analytics.weekOverWeekChange >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${analytics.weekOverWeekChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {analytics.weekOverWeekChange >= 0 ? '+' : ''}{analytics.weekOverWeekChange.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              vs last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Average</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{(analytics.thisWeekTotal / 7).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
            <p className="text-xs text-muted-foreground">
              per day this week
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Trend (Last 14 Days)</CardTitle>
            <CardDescription>
              Daily spending pattern over the past two weeks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={analytics.dailyTrend}>
                <XAxis 
                  dataKey="day" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `₹${value}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#8884d8" 
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* This Week by Category */}
        <Card>
          <CardHeader>
            <CardTitle>This Week by Category</CardTitle>
            <CardDescription>
              Expense breakdown by category for current week
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.categoryBreakdown.length > 0 ? (
              <div className="space-y-3">
                {analytics.categoryBreakdown.slice(0, 5).map((category, index) => (
                  <div key={category.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="text-sm font-medium">{category.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold">₹{category.value.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">{category.count} items</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No expenses recorded this week
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Fuel Efficiency Table */}
      {analytics.fuelEfficiency.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Fuel Efficiency (This Week)</CardTitle>
            <CardDescription>
              Fuel consumption and efficiency metrics by bus
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bus</TableHead>
                  <TableHead className="text-right">Liters</TableHead>
                  <TableHead className="text-right">Distance (km)</TableHead>
                  <TableHead className="text-right">Km/L</TableHead>
                  <TableHead className="text-right">Cost/Km</TableHead>
                  <TableHead className="text-right">Trips</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {analytics.fuelEfficiency.map((data) => (
                  <TableRow key={data.costCenterId}>
                    <TableCell className="font-medium">{data.costCenterName}</TableCell>
                    <TableCell className="text-right">{data.totalLiters.toFixed(1)}</TableCell>
                    <TableCell className="text-right">{data.totalDistance.toFixed(0)}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={data.avgKmPerLiter >= 12 ? "default" : "secondary"}>
                        {data.avgKmPerLiter.toFixed(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">₹{data.avgCostPerKm.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{data.expenseCount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}