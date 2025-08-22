import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { BookOpen, Calendar, TrendingUp, User, Clock, Star, Award, CheckCircle } from 'lucide-react';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';

interface StudentDashboardData {
  student: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    className: string;
    section: string;
    rollNumber: string;
  };
  totalAssignments: number;
  pendingAssignments: number;
  completedAssignments: number;
  attendancePercentage: number;
  averageGrade: number;
  totalSubjects: number;
  recentActivities: Array<{
    type: string;
    description: string;
    timestamp: string;
    status?: string;
    score?: number;
  }>;
}

interface Assignment {
  id: number;
  title: string;
  subject: string;
  dueDate: string;
  status: 'pending' | 'submitted' | 'graded';
  maxMarks: number;
  obtainedMarks?: number;
}

interface AttendanceData {
  overallPercentage: number;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  monthlyAttendance: Array<{
    month: string;
    percentage: number;
    present: number;
    absent: number;
  }>;
}

interface Grade {
  subject: string;
  grade: string;
  percentage: number;
  totalMarks: number;
  obtainedMarks: number;
}

export default function StudentDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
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
  }, [user, authLoading, toast]);

  const { data: student, isLoading: studentLoading } = useQuery({
    queryKey: ['/api/students/user', user?.id],
    enabled: !!user?.id,
    retry: (failureCount, error) => {
      if (isUnauthorizedError(error as Error)) return false;
      return failureCount < 3;
    },
  });

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery<StudentDashboardData>({
    queryKey: ['/api/students', (student as any)?.id, 'dashboard'],
    enabled: !!(student as any)?.id,
    retry: (failureCount, error) => {
      if (isUnauthorizedError(error as Error)) return false;
      return failureCount < 3;
    },
  });

  const { data: assignments } = useQuery<Assignment[]>({
    queryKey: ['/api/students', (student as any)?.id, 'assignments'],
    enabled: !!(student as any)?.id,
  });

  const { data: attendance } = useQuery<AttendanceData>({
    queryKey: ['/api/students', (student as any)?.id, 'attendance'],
    enabled: !!(student as any)?.id,
  });

  const { data: grades } = useQuery<Grade[]>({
    queryKey: ['/api/students', (student as any)?.id, 'grades'],
    enabled: !!(student as any)?.id,
  });

  if (authLoading || studentLoading || dashboardLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!student || !dashboardData) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="error-message">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Student Profile Not Found</h2>
          <p className="text-muted-foreground">Unable to load student dashboard data.</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'destructive';
      case 'submitted': return 'secondary';
      case 'graded': return 'default';
      default: return 'secondary';
    }
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-blue-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-background p-6" data-testid="student-dashboard">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold" data-testid="student-name">
              Welcome, {dashboardData.student.firstName} {dashboardData.student.lastName}
            </h1>
            <p className="text-muted-foreground" data-testid="student-class">
              Class {dashboardData.student.className} - Section {dashboardData.student.section}
            </p>
            <p className="text-sm text-muted-foreground" data-testid="student-roll">
              Roll Number: {dashboardData.student.rollNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Overall Grade</p>
            <p className={`text-2xl font-bold ${getGradeColor(dashboardData.averageGrade)}`} data-testid="overall-grade">
              {dashboardData.averageGrade}%
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card data-testid="stats-assignments">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assignments</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.totalAssignments}</div>
              <p className="text-xs text-muted-foreground">
                {dashboardData.pendingAssignments} pending
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stats-attendance">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attendance</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.attendancePercentage}%</div>
              <Progress value={dashboardData.attendancePercentage} className="mt-2" />
            </CardContent>
          </Card>

          <Card data-testid="stats-subjects">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Subjects</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.totalSubjects}</div>
              <p className="text-xs text-muted-foreground">Currently enrolled</p>
            </CardContent>
          </Card>

          <Card data-testid="stats-completed">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.completedAssignments}</div>
              <p className="text-xs text-muted-foreground">Assignments done</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="assignments" data-testid="tab-assignments">Assignments</TabsTrigger>
            <TabsTrigger value="grades" data-testid="tab-grades">Grades</TabsTrigger>
            <TabsTrigger value="attendance" data-testid="tab-attendance">Attendance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activities */}
              <Card data-testid="recent-activities">
                <CardHeader>
                  <CardTitle>Recent Activities</CardTitle>
                  <CardDescription>Your latest actions and updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {dashboardData.recentActivities?.map((activity, index) => (
                      <div key={index} className="flex items-start space-x-3" data-testid={`activity-${index}`}>
                        <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium">{activity.description}</p>
                          <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                          {activity.score && (
                            <Badge variant="secondary" className="text-xs">
                              Score: {activity.score}
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Upcoming Deadlines */}
              <Card data-testid="upcoming-deadlines">
                <CardHeader>
                  <CardTitle>Upcoming Deadlines</CardTitle>
                  <CardDescription>Assignments due soon</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {assignments?.filter(a => a.status === 'pending')
                      .slice(0, 3)
                      .map((assignment) => (
                        <div key={assignment.id} className="flex justify-between items-center" data-testid={`deadline-${assignment.id}`}>
                          <div>
                            <p className="text-sm font-medium">{assignment.title}</p>
                            <p className="text-xs text-muted-foreground">{assignment.subject}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-medium">
                              {new Date(assignment.dueDate).toLocaleDateString()}
                            </p>
                            <Clock className="h-3 w-3 text-muted-foreground ml-auto" />
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="assignments" className="space-y-4">
            <div className="space-y-4">
              {assignments?.map((assignment) => (
                <Card key={assignment.id} data-testid={`assignment-card-${assignment.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{assignment.title}</CardTitle>
                        <CardDescription>{assignment.subject}</CardDescription>
                      </div>
                      <Badge 
                        variant={getStatusColor(assignment.status)}
                        data-testid={`assignment-status-${assignment.id}`}
                      >
                        {assignment.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Due: {new Date(assignment.dueDate).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Max Marks: {assignment.maxMarks}
                        </p>
                        {assignment.obtainedMarks !== undefined && (
                          <p className={`text-sm font-medium ${getGradeColor((assignment.obtainedMarks / assignment.maxMarks) * 100)}`}>
                            Obtained: {assignment.obtainedMarks}/{assignment.maxMarks}
                          </p>
                        )}
                      </div>
                      <Button size="sm" data-testid={`btn-view-assignment-${assignment.id}`}>
                        {assignment.status === 'pending' ? 'Submit' : 'View'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="grades" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {grades?.map((grade, index) => (
                <Card key={index} data-testid={`grade-card-${index}`}>
                  <CardHeader>
                    <CardTitle className="text-lg">{grade.subject}</CardTitle>
                    <CardDescription>Grade: {grade.grade}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Percentage:</span>
                        <span className={`font-medium ${getGradeColor(grade.percentage)}`}>
                          {grade.percentage}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Marks:</span>
                        <span className="font-medium">
                          {grade.obtainedMarks}/{grade.totalMarks}
                        </span>
                      </div>
                      <Progress value={grade.percentage} className="mt-2" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="attendance-overview">
                <CardHeader>
                  <CardTitle>Attendance Overview</CardTitle>
                  <CardDescription>Your attendance statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  {attendance && (
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className={`text-3xl font-bold ${getGradeColor(attendance.overallPercentage)}`}>
                          {attendance.overallPercentage}%
                        </div>
                        <p className="text-sm text-muted-foreground">Overall Attendance</p>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-lg font-semibold text-green-600">{attendance.presentDays}</div>
                          <p className="text-xs text-muted-foreground">Present</p>
                        </div>
                        <div>
                          <div className="text-lg font-semibold text-red-600">{attendance.absentDays}</div>
                          <p className="text-xs text-muted-foreground">Absent</p>
                        </div>
                        <div>
                          <div className="text-lg font-semibold">{attendance.totalDays}</div>
                          <p className="text-xs text-muted-foreground">Total Days</p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="monthly-attendance">
                <CardHeader>
                  <CardTitle>Monthly Attendance</CardTitle>
                  <CardDescription>Month-wise breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {attendance?.monthlyAttendance?.map((month, index) => (
                      <div key={index} className="space-y-2" data-testid={`month-${index}`}>
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">{month.month}</span>
                          <span className={`text-sm font-medium ${getGradeColor(month.percentage)}`}>
                            {month.percentage}%
                          </span>
                        </div>
                        <Progress value={month.percentage} />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Present: {month.present}</span>
                          <span>Absent: {month.absent}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}