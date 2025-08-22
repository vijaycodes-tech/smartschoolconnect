import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { BookOpen, Users, ClipboardCheck, TrendingUp, Calendar, Bell, Star, Award } from 'lucide-react';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';

interface TeacherDashboardData {
  teacher: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    subjects: string[];
    classesAssigned: string[];
    experienceYears: number;
  };
  totalClasses: number;
  totalSubjects: number;
  totalStudents: number;
  upcomingAssignments: number;
  pendingGrading: number;
  attendanceRate: number;
  averageGrade: number;
  recentActivities: Array<{
    type: string;
    description: string;
    timestamp: string;
  }>;
}

interface TeacherClass {
  id: number;
  name: string;
  subject: string;
  totalStudents: number;
  section: string;
}

interface Assignment {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  status: string;
  submissions?: number;
  totalStudents?: number;
}

export default function TeacherDashboard() {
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

  const { data: teacher, isLoading: teacherLoading } = useQuery({
    queryKey: ['/api/teachers/user', user?.id],
    enabled: !!user?.id,
    retry: (failureCount, error) => {
      if (isUnauthorizedError(error as Error)) return false;
      return failureCount < 3;
    },
  });

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery<TeacherDashboardData>({
    queryKey: ['/api/teachers', (teacher as any)?.id, 'dashboard'],
    enabled: !!(teacher as any)?.id,
    retry: (failureCount, error) => {
      if (isUnauthorizedError(error as Error)) return false;
      return failureCount < 3;
    },
  });

  const { data: classes } = useQuery<TeacherClass[]>({
    queryKey: ['/api/teachers', (teacher as any)?.id, 'classes'],
    enabled: !!(teacher as any)?.id,
  });

  const { data: assignments } = useQuery<Assignment[]>({
    queryKey: ['/api/assignments/teacher', (teacher as any)?.id],
    enabled: !!(teacher as any)?.id,
  });

  if (authLoading || teacherLoading || dashboardLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!teacher || !dashboardData) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="error-message">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Teacher Profile Not Found</h2>
          <p className="text-muted-foreground">Unable to load teacher dashboard data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6" data-testid="teacher-dashboard">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold" data-testid="teacher-name">
              Welcome, {dashboardData.teacher.firstName} {dashboardData.teacher.lastName}
            </h1>
            <p className="text-muted-foreground" data-testid="teacher-email">
              {dashboardData.teacher.email}
            </p>
            <div className="flex gap-2 mt-2">
              {dashboardData.teacher.subjects?.map((subject, index) => (
                <Badge key={index} variant="secondary" data-testid={`subject-badge-${index}`}>
                  {subject}
                </Badge>
              ))}
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Experience</p>
            <p className="text-2xl font-bold" data-testid="experience-years">
              {dashboardData.teacher.experienceYears} years
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card data-testid="stats-students">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.totalStudents}</div>
              <p className="text-xs text-muted-foreground">
                Across {dashboardData.totalClasses} classes
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stats-assignments">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Grading</CardTitle>
              <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.pendingGrading}</div>
              <p className="text-xs text-muted-foreground">
                {dashboardData.upcomingAssignments} upcoming
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stats-attendance">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.attendanceRate}%</div>
              <Progress value={dashboardData.attendanceRate} className="mt-2" />
            </CardContent>
          </Card>

          <Card data-testid="stats-grades">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.averageGrade}</div>
              <p className="text-xs text-muted-foreground">Class performance</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="classes" data-testid="tab-classes">My Classes</TabsTrigger>
            <TabsTrigger value="assignments" data-testid="tab-assignments">Assignments</TabsTrigger>
            <TabsTrigger value="performance" data-testid="tab-performance">Performance</TabsTrigger>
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
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card data-testid="quick-actions">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common tasks and shortcuts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start" variant="outline" data-testid="btn-create-assignment">
                    <BookOpen className="mr-2 h-4 w-4" />
                    Create New Assignment
                  </Button>
                  <Button className="w-full justify-start" variant="outline" data-testid="btn-mark-attendance">
                    <Calendar className="mr-2 h-4 w-4" />
                    Mark Attendance
                  </Button>
                  <Button className="w-full justify-start" variant="outline" data-testid="btn-grade-submissions">
                    <Award className="mr-2 h-4 w-4" />
                    Grade Submissions
                  </Button>
                  <Button className="w-full justify-start" variant="outline" data-testid="btn-send-announcement">
                    <Bell className="mr-2 h-4 w-4" />
                    Send Announcement
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="classes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {classes?.map((classItem) => (
                <Card key={classItem.id} data-testid={`class-card-${classItem.id}`}>
                  <CardHeader>
                    <CardTitle className="text-lg">{classItem.name}</CardTitle>
                    <CardDescription>{classItem.subject} - Section {classItem.section}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Students:</span>
                        <span className="font-medium">{classItem.totalStudents}</span>
                      </div>
                      <Button className="w-full mt-4" size="sm" data-testid={`btn-view-class-${classItem.id}`}>
                        View Class Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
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
                        <CardDescription>{assignment.description}</CardDescription>
                      </div>
                      <Badge 
                        variant={assignment.status === 'pending' ? 'secondary' : 'default'}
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
                        {assignment.submissions && assignment.totalStudents && (
                          <p className="text-sm text-muted-foreground">
                            Submissions: {assignment.submissions}/{assignment.totalStudents}
                          </p>
                        )}
                      </div>
                      <Button size="sm" data-testid={`btn-view-assignment-${assignment.id}`}>
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="performance">
            <Card data-testid="performance-overview">
              <CardHeader>
                <CardTitle>Teaching Performance Overview</CardTitle>
                <CardDescription>Your performance metrics and analytics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">4.6/5.0</div>
                      <p className="text-sm text-muted-foreground">Overall Rating</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">{dashboardData.averageGrade}</div>
                      <p className="text-sm text-muted-foreground">Class Average</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">{dashboardData.attendanceRate}%</div>
                      <p className="text-sm text-muted-foreground">Attendance Rate</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}