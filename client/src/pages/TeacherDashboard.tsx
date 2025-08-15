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
import { Users, CalendarCheck, FileText, Mail, CheckCircle, Clock, Plus, Send, BarChart, Phone } from "lucide-react";

export default function TeacherDashboard() {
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

  if (!isAuthenticated || user?.role !== "teacher") {
    return null;
  }

  const todayClasses = [
    { class: "Class 10-A Mathematics", time: "9:00 AM - 10:00 AM", status: "completed" },
    { class: "Class 9-B Mathematics", time: "10:15 AM - 11:15 AM", status: "in-progress" },
    { class: "Class 8-C Mathematics", time: "2:00 PM - 3:00 PM", status: "upcoming" },
  ];

  const absentStudents = [
    { name: "Arjun Kumar", id: "STU001", initials: "AK" },
    { name: "Priya Sharma", id: "STU025", initials: "PS" },
  ];

  const parentMessages = [
    {
      parent: "Mrs. Sharma (Priya's Mother)",
      message: "My daughter will be absent tomorrow due to a doctor's appointment. Please share today's notes.",
      time: "2 hours ago",
      type: "WhatsApp",
      status: "unread"
    },
    {
      parent: "Mr. Kumar (Arjun's Father)",
      message: "Thank you for the extra math practice problems. Arjun is improving a lot!",
      time: "1 day ago",
      type: "In-App",
      status: "read"
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-50 text-green-600 border-green-200";
      case "in-progress":
        return "bg-blue-50 text-blue-600 border-blue-200";
      case "upcoming":
        return "bg-gray-50 text-gray-600 border-gray-200";
      default:
        return "bg-gray-50 text-gray-600 border-gray-200";
    }
  };

  const quickActions = [
    { icon: CheckCircle, label: "Mark Attendance", color: "bg-primary hover:bg-blue-700" },
    { icon: Plus, label: "Create Assignment", color: "bg-secondary hover:bg-green-700" },
    { icon: Send, label: "Send Message", color: "bg-accent hover:bg-amber-600" },
    { icon: BarChart, label: "View Reports", color: "bg-purple-600 hover:bg-purple-700" },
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
                Teacher Dashboard
              </h2>
              <p className="text-gray-600 mt-1">Manage your classes and track student progress.</p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Students</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-total-students">
                        {stats?.totalStudents || 156}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Present Today</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-present-today">
                        {stats?.presentToday || 142}
                      </p>
                      <p className="text-xs text-green-600">91% attendance</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <CalendarCheck className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Assignments</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-active-assignments">
                        {stats?.activeAssignments || 12}
                      </p>
                      <p className="text-xs text-gray-500">Active</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Messages</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-unread-messages">
                        {stats?.unreadMessages || 8}
                      </p>
                      <p className="text-xs text-gray-500">Unread</p>
                    </div>
                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                      <Mail className="h-6 w-6 text-amber-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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

            {/* Today's Classes & Student Search */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Today's Classes */}
              <Card>
                <CardHeader>
                  <CardTitle>Today's Classes</CardTitle>
                  <p className="text-sm text-gray-600">Tuesday, December 12, 2023</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4" data-testid="classes-list">
                    {todayClasses.map((classItem, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-4 rounded-lg border ${getStatusColor(classItem.status)}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${
                            classItem.status === 'completed' ? 'bg-green-500' :
                            classItem.status === 'in-progress' ? 'bg-blue-500' : 'bg-gray-400'
                          }`} />
                          <div>
                            <p className="font-medium text-gray-900">{classItem.class}</p>
                            <p className="text-sm text-gray-600">{classItem.time}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="capitalize">
                          {classItem.status.replace('-', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Student Search & Quick Access */}
              <Card>
                <CardHeader>
                  <CardTitle>Student Search</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <input
                      type="text"
                      placeholder="Search by Student ID or Name"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      data-testid="input-student-search"
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-700">Today's Absent Students</h4>
                    {absentStudents.map((student, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-red-600">{student.initials}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{student.name}</p>
                            <p className="text-xs text-gray-600">ID: {student.id}</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-blue-600 hover:text-blue-800"
                          data-testid={`button-contact-parent-${student.id}`}
                        >
                          <Phone className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Messages & Communication */}
            <div className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Parent Communications</CardTitle>
                  <p className="text-sm text-gray-600">Recent messages from parents</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4" data-testid="messages-list">
                    {parentMessages.map((message, index) => (
                      <div key={index} className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Mail className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{message.parent}</h4>
                            <span className="text-xs text-gray-500">{message.time}</span>
                          </div>
                          <p className="text-sm text-gray-600">{message.message}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            {message.status === 'unread' ? (
                              <Button size="sm" variant="outline" className="text-xs">
                                Reply
                              </Button>
                            ) : (
                              <Badge variant="outline" className="text-xs">
                                Acknowledged
                              </Badge>
                            )}
                            <span className="text-xs text-gray-500">{message.type}</span>
                          </div>
                        </div>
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
