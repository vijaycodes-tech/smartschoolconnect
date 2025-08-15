import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { DashboardStats } from "@/types/auth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  GraduationCap, 
  Users, 
  DollarSign, 
  CalendarCheck, 
  UserCog, 
  TrendingUp, 
  Megaphone, 
  CreditCard,
  Settings,
  Bot,
  UserPlus,
  AlertTriangle,
  BarChart3,
  Lightbulb,
  MessageSquare
} from "lucide-react";

export default function AdminDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null;
  }

  const quickActions = [
    { icon: UserCog, label: "Manage Users", color: "bg-primary hover:bg-blue-700" },
    { icon: TrendingUp, label: "System Reports", color: "bg-secondary hover:bg-green-700" },
    { icon: Megaphone, label: "Send Announcement", color: "bg-accent hover:bg-amber-600" },
    { icon: CreditCard, label: "Fee Management", color: "bg-purple-600 hover:bg-purple-700" },
    { icon: Settings, label: "System Settings", color: "bg-indigo-600 hover:bg-indigo-700" },
    { icon: Bot, label: "AI Insights", color: "bg-red-600 hover:bg-red-700" },
  ];

  const recentActivity = [
    { icon: UserPlus, text: "New student enrolled", time: "5 minutes ago", color: "bg-blue-100 text-blue-600" },
    { icon: DollarSign, text: "Fee payment received", time: "12 minutes ago", color: "bg-green-100 text-green-600" },
  ];

  const aiInsights = [
    {
      icon: AlertTriangle,
      title: "Fee Delay Alert",
      description: "23 students predicted to delay fee payment",
      color: "bg-red-50 border-red-200",
      textColor: "text-red-900",
      buttonColor: "bg-red-100 text-red-600 hover:bg-red-200"
    },
    {
      icon: BarChart3,
      title: "Attendance Trend",
      description: "Class 9-B showing declining attendance",
      color: "bg-amber-50 border-amber-200",
      textColor: "text-amber-900",
      buttonColor: "bg-amber-100 text-amber-600 hover:bg-amber-200"
    },
    {
      icon: Lightbulb,
      title: "Performance Insight",
      description: "Math scores improved by 15% this quarter",
      color: "bg-blue-50 border-blue-200",
      textColor: "text-blue-900",
      buttonColor: "bg-blue-100 text-blue-600 hover:bg-blue-200"
    },
    {
      icon: MessageSquare,
      title: "Communication",
      description: "98% message delivery rate via WhatsApp",
      color: "bg-green-50 border-green-200",
      textColor: "text-green-900",
      buttonColor: "bg-green-100 text-green-600 hover:bg-green-200"
    },
  ];

  const systemHealth = [
    { service: "WhatsApp API", status: "Active", color: "bg-green-500" },
    { service: "SMS Gateway", status: "Active", color: "bg-green-500" },
    { service: "IVR System", status: "Maintenance", color: "bg-amber-500" },
    { service: "Database", status: "Optimal", color: "bg-green-500" },
  ];

  const platformUsage = [
    { label: "Daily Active Users", value: "1,156" },
    { label: "Messages Sent Today", value: "2,847" },
    { label: "Assignments Created", value: "56" },
    { label: "Parent Feedback", value: "12" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 pt-16">
          <div className="p-6">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900" data-testid="text-dashboard-title">
                Admin Dashboard
              </h2>
              <p className="text-gray-600 mt-1">System overview and management controls.</p>
            </div>

            {/* System Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Students</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-total-students">
                        {stats?.totalStudents || 1248}
                      </p>
                      <p className="text-xs text-green-600">+12 this month</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <GraduationCap className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Teachers</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-total-teachers">
                        {stats?.totalTeachers || 64}
                      </p>
                      <p className="text-xs text-green-600">All active</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Users className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Fee Collection</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-fee-collection">
                        {stats?.feeCollection || 85}%
                      </p>
                      <p className="text-xs text-amber-600">$42,500 pending</p>
                    </div>
                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-amber-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Attendance</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-attendance-rate">
                        {stats?.attendanceRate || 92}%
                      </p>
                      <p className="text-xs text-green-600">Above target</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <CalendarCheck className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Management Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  className={`h-auto p-4 ${action.color} text-white font-medium transition-colors`}
                  data-testid={`button-${action.label.toLowerCase().replace(' ', '-')}`}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <action.icon className="h-6 w-6" />
                    <span>{action.label}</span>
                  </div>
                </Button>
              ))}
            </div>

            {/* Search & Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Universal Search */}
              <Card>
                <CardHeader>
                  <CardTitle>Universal Search</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <input
                        type="text"
                        placeholder="Search students, teachers, or staff..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        data-testid="input-universal-search"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <Button
                        variant="outline"
                        className="p-3 h-auto text-left"
                        data-testid="button-search-students"
                      >
                        <div className="flex flex-col items-start space-y-2">
                          <GraduationCap className="h-5 w-5 text-blue-600" />
                          <div>
                            <p className="text-sm font-medium">Students</p>
                            <p className="text-xs text-gray-600">1,248 total</p>
                          </div>
                        </div>
                      </Button>
                      <Button
                        variant="outline"
                        className="p-3 h-auto text-left"
                        data-testid="button-search-teachers"
                      >
                        <div className="flex flex-col items-start space-y-2">
                          <Users className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="text-sm font-medium">Teachers</p>
                            <p className="text-xs text-gray-600">64 total</p>
                          </div>
                        </div>
                      </Button>
                    </div>

                    <div className="mt-6">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Recent Activity</h4>
                      <div className="space-y-2">
                        {recentActivity.map((activity, index) => (
                          <div key={index} className="flex items-center space-x-3 p-2 bg-gray-50 rounded">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${activity.color}`}>
                              <activity.icon className="h-3 w-3" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm text-gray-900">{activity.text}</p>
                              <p className="text-xs text-gray-600">{activity.time}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* AI Insights Panel */}
              <Card>
                <CardHeader>
                  <CardTitle>AI Insights</CardTitle>
                  <p className="text-sm text-gray-600">Predictive analytics and alerts</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {aiInsights.map((insight, index) => (
                      <div key={index} className={`p-4 rounded-lg border ${insight.color}`}>
                        <div className="flex items-center space-x-3 mb-2">
                          <insight.icon className={`h-5 w-5 ${insight.textColor}`} />
                          <h4 className={`font-medium ${insight.textColor}`}>{insight.title}</h4>
                        </div>
                        <p className={`text-sm mb-3 ${insight.textColor}`}>{insight.description}</p>
                        <Button
                          size="sm"
                          variant="outline"
                          className={`text-sm ${insight.buttonColor}`}
                          data-testid={`button-${insight.title.toLowerCase().replace(' ', '-')}`}
                        >
                          View Details
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* System Health & Platform Usage */}
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* System Health */}
              <Card>
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {systemHealth.map((service, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{service.service}</span>
                        <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 ${service.color} rounded-full`} />
                          <span className={`text-sm ${
                            service.status === 'Active' || service.status === 'Optimal' ? 'text-green-600' : 'text-amber-600'
                          }`}>
                            {service.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Platform Usage Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle>Platform Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {platformUsage.map((usage, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{usage.label}</span>
                        <span className="font-semibold text-gray-900" data-testid={`text-${usage.label.toLowerCase().replace(' ', '-')}`}>
                          {usage.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
