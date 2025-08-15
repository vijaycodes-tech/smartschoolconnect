import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { BookOpen, ClipboardCheck, Calendar, TrendingUp, Clock, CheckCircle, Award, MessageSquare, LogOut, User, XCircle, CreditCard, GraduationCap, Camera, Trophy, Heart, MessageCircle } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { studentAPI, assignmentAPI, attendanceAPI } from "@/lib/api"
import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { format } from "date-fns"
import { ConfirmationDialog } from "@/components/ConfirmationDialog"
import { useUndoToast } from "@/components/UndoToast"
import { useToast } from "@/hooks/use-toast"

interface Assignment {
  id: number;
  title: string;
  dueDate: string;
  status: 'pending' | 'submitted' | 'graded' | 'overdue';
  grade?: number;
  maxGrade: number;
  subject: string;
}

interface AttendanceRecord {
  id: number;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  session: string;
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const { showUndoToast } = useUndoToast()
  const [selectedTab, setSelectedTab] = useState("overview")
  
  // Confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean
    title: string
    description: string
    action: () => void
    isLoading: boolean
    variant?: "default" | "destructive"
  }>({
    open: false,
    title: "",
    description: "",
    action: () => {},
    isLoading: false
  })
  
  // Helper functions
  const showConfirmation = (title: string, description: string, action: () => void, variant?: "default" | "destructive") => {
    setConfirmDialog({
      open: true,
      title,
      description,
      action,
      isLoading: false,
      variant
    })
  }

  const executeAction = async () => {
    setConfirmDialog(prev => ({ ...prev, isLoading: true }))
    try {
      await confirmDialog.action()
      setConfirmDialog(prev => ({ ...prev, open: false, isLoading: false }))
    } catch (error) {
      setConfirmDialog(prev => ({ ...prev, isLoading: false }))
      toast({
        title: "Error",
        description: "Action failed. Please try again.",
        variant: "destructive"
      })
    }
  }

  const saveWithUndo = (actionType: string, data: any, undoAction: () => void, successMessage: string) => {
    showUndoToast({
      message: successMessage,
      onUndo: undoAction
    })
  }

  // Fetch student data
  const { data: studentProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['/api/students/user', user?.id],
    queryFn: () => studentAPI.getStudentByUserId(user!.id),
    enabled: !!user?.id
  })

  const { data: assignments, isLoading: assignmentsLoading } = useQuery({
    queryKey: ['/api/assignments/student', studentProfile?.id],
    queryFn: () => assignmentAPI.getAssignmentsByStudent?.(studentProfile?.id),
    enabled: !!studentProfile?.id
  })

  const { data: attendanceRecords, isLoading: attendanceLoading } = useQuery({
    queryKey: ['/api/attendance/student', studentProfile?.id],
    queryFn: () => attendanceAPI.getAttendanceByStudent(studentProfile?.id),
    enabled: !!studentProfile?.id
  })

  const { data: attendanceStats } = useQuery({
    queryKey: ['/api/attendance/student', studentProfile?.id, 'stats'],
    queryFn: () => {
      const endDate = new Date().toISOString().split('T')[0]
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      return attendanceAPI.getStudentAttendanceStats(studentProfile?.id, startDate, endDate)
    },
    enabled: !!studentProfile?.id
  })

  // Check today's attendance status
  const todaysAttendance = attendanceRecords?.find((record: AttendanceRecord) => {
    const today = new Date().toISOString().split('T')[0]
    return record.date === today
  })
  
  const isPresentToday = todaysAttendance?.status === 'present'
  const statusColor = isPresentToday ? 'text-green-600' : 'text-red-600'
  const statusIcon = isPresentToday ? CheckCircle : XCircle
  const StatusIcon = statusIcon

  // Mock data for charts
  const gradesTrend = [
    { month: 'Sep', average: 85 },
    { month: 'Oct', average: 78 },
    { month: 'Nov', average: 88 },
    { month: 'Dec', average: 92 },
    { month: 'Jan', average: 87 },
    { month: 'Feb', average: 91 }
  ]

  const subjectPerformance = [
    { subject: 'Math', grade: 88 },
    { subject: 'Science', grade: 92 },
    { subject: 'English', grade: 85 },
    { subject: 'History', grade: 78 },
    { subject: 'Art', grade: 95 }
  ]

  const weeklyAttendance = [
    { day: 'Mon', status: 'present' },
    { day: 'Tue', status: 'present' },
    { day: 'Wed', status: 'late' },
    { day: 'Thu', status: 'present' },
    { day: 'Fri', status: 'present' }
  ]

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen dashboard-student">
      <div className="space-y-6 p-6">
      {/* Header with User Status */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold cursor-pointer hover:bg-blue-700 transition-colors">
              {studentProfile?.firstName?.[0] || 'S'}
            </div>
            <Button 
              size="sm" 
              variant="outline" 
              className="absolute -bottom-2 -right-2 p-1 h-6 w-6 rounded-full"
              title="Upload Profile Picture"
            >
              <Camera className="h-3 w-3" />
            </Button>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">
                Student Dashboard - {studentProfile?.firstName} {studentProfile?.lastName}
              </h1>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <StatusIcon className={`h-4 w-4 ${statusColor}`} />
              <Badge variant={isPresentToday ? "default" : "destructive"} className="text-xs">
                {isPresentToday ? "Present" : "Absent"}
              </Badge>
              {/* R&R Badges */}
              <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                <Award className="h-3 w-3 mr-1" />
                Star Student
              </Badge>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                <Trophy className="h-3 w-3 mr-1" />
                Perfect Attendance
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="destructive" 
            size="sm"
            onClick={() => window.location.href = '/api/logout'}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current GPA</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3.7</div>
            <p className="text-xs text-muted-foreground">
              +0.2 from last semester
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceStats?.attendanceRate || 92}%</div>
            <p className="text-xs text-muted-foreground">
              {attendanceStats?.totalPresent || 23}/{attendanceStats?.totalDays || 25} days present
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assignments</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignments?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {assignments?.filter((a: Assignment) => a.status === 'pending').length || 0} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Class Rank</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5th</div>
            <p className="text-xs text-muted-foreground">
              Out of {studentProfile?.classSize || 30} students
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="grades">Grades</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="parent-feedback">Parent Feedback</TabsTrigger>
          <TabsTrigger value="dashboard-access">Dashboard Access</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          {/* Quick Actions Section */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Access your most-used features quickly</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
                <Button 
                  className="w-full" 
                  data-testid="button-submit-assignment"
                  onClick={() => showConfirmation(
                    "Submit Assignment",
                    "Submit your completed assignment for review.",
                    () => {
                      toast({ title: "Assignment Submitted", description: "Your assignment has been submitted successfully." })
                      showUndoToast("Assignment submission")
                    }
                  )}
                >
                  <ClipboardCheck className="h-4 w-4 mr-2" />
                  Submit Assignment
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-check-attendance"
                  onClick={() => setSelectedTab("attendance")}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Check Attendance
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-view-grades"
                  onClick={() => setSelectedTab("grades")}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  View Grades
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-schedule-study"
                  onClick={() => showConfirmation(
                    "Schedule Study Session",
                    "Add a new study session to your planner.",
                    () => {
                      toast({ title: "Study Session", description: "Study session added to your schedule." })
                      showUndoToast("Study session scheduling")
                    }
                  )}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Study
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-message-teacher"
                  onClick={() => setSelectedTab("messages")}
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Message Teacher
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-library-access"
                  onClick={() => showConfirmation(
                    "Access Digital Library",
                    "Access your school's digital library and resources.",
                    () => {
                      toast({ title: "Library Access", description: "Opening digital library resources..." })
                      showUndoToast("Library access")
                    }
                  )}
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Library Access
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-exam-schedule"
                  onClick={() => showConfirmation(
                    "View Exam Schedule",
                    "Check your upcoming exams and test dates.",
                    () => {
                      toast({ title: "Exam Schedule", description: "Displaying upcoming exams..." })
                      showUndoToast("Exam schedule viewing")
                    }
                  )}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Exam Schedule
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-progress-report"
                  onClick={() => showConfirmation(
                    "Generate Progress Report",
                    "Create a detailed academic progress report.",
                    () => {
                      toast({ title: "Progress Report", description: "Generating your progress report..." })
                      showUndoToast("Progress report generation")
                    }
                  )}
                >
                  <Award className="h-4 w-4 mr-2" />
                  Progress Report
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-parent-meeting"
                  onClick={() => showConfirmation(
                    "Schedule Parent Meeting",
                    "Request a meeting with your parents and teachers.",
                    () => {
                      toast({ title: "Meeting Request", description: "Parent-teacher meeting request sent." })
                      showUndoToast("Meeting request")
                    }
                  )}
                >
                  <User className="h-4 w-4 mr-2" />
                  Parent Meeting
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-fee-payment"
                  onClick={() => showConfirmation(
                    "Make Fee Payment",
                    "Pay your school fees online securely.",
                    () => {
                      toast({ title: "Fee Payment", description: "Redirecting to payment portal..." })
                      showUndoToast("Fee payment initiation")
                    }
                  )}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Fee Payment
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-transport-info"
                  onClick={() => showConfirmation(
                    "Transport Information",
                    "Check your bus route and timing information.",
                    () => {
                      toast({ title: "Transport Info", description: "Displaying transport details..." })
                      showUndoToast("Transport information access")
                    }
                  )}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Transport Info
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  data-testid="button-extracurricular"
                  onClick={() => showConfirmation(
                    "Extracurricular Activities",
                    "View and register for extracurricular activities.",
                    () => {
                      toast({ title: "Activities", description: "Loading extracurricular activities..." })
                      showUndoToast("Extracurricular activities access")
                    }
                  )}
                >
                  <GraduationCap className="h-4 w-4 mr-2" />
                  Activities
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Weekly Goals & Study Planner */}
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Weekly Goals & Study Planner</CardTitle>
                <CardDescription>
                  Track your learning objectives and study schedule
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border rounded-lg p-3 bg-blue-50">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="text-sm font-medium">Math Quiz Preparation</h5>
                      <Badge variant="secondary">75% Complete</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Due: Aug 23</p>
                  </div>
                  <div className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="text-sm font-medium">Science Project Research</h5>
                      <Badge variant="outline">Not Started</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Due: Aug 30</p>
                  </div>
                  <Button variant="outline" className="w-full text-xs">
                    <Calendar className="h-3 w-3 mr-2" />
                    Add New Goal
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Achievement Tracker */}
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Achievement Tracker</CardTitle>
                <CardDescription>
                  Your progress towards academic milestones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="text-center p-4 border rounded-lg">
                    <Trophy className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
                    <h6 className="font-medium">Perfect Attendance</h6>
                    <p className="text-xs text-muted-foreground">15 consecutive days</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <Award className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                    <h6 className="font-medium">Honor Roll</h6>
                    <p className="text-xs text-muted-foreground">3.7+ GPA maintained</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <BookOpen className="h-8 w-8 mx-auto text-green-500 mb-2" />
                    <h6 className="font-medium">Study Streak</h6>
                    <p className="text-xs text-muted-foreground">7 days in a row</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <ClipboardCheck className="h-8 w-8 mx-auto text-purple-500 mb-2" />
                    <h6 className="font-medium">All Assignments</h6>
                    <p className="text-xs text-muted-foreground">On time submissions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Academic Performance Trend & Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Academic Performance Trend</CardTitle>
                <CardDescription>Your grade average over the past 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={gradesTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="average" stroke="#8884d8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Subject Performance</CardTitle>
                <CardDescription>Your current grades by subject</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={subjectPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subject" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="grade" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions - Moved to bottom */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Frequently used student tools</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-5">
                <Button 
                  className="justify-start" 
                  disabled={!isPresentToday}
                  variant={isPresentToday ? "default" : "outline"}
                >
                  <ClipboardCheck className="h-4 w-4 mr-2" />
                  {isPresentToday ? "Submit Assignment" : "Unavailable (Absent)"}
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start"
                  disabled={!isPresentToday}
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  {isPresentToday ? "Study Materials" : "Not Applicable"}
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start"
                  onClick={() => window.location.href = '/my-fees'}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  View Fee Status
                </Button>
                <Button variant="outline" className="justify-start">
                  <Award className="h-4 w-4 mr-2" />
                  Grade Report
                </Button>
                <Button variant="outline" className="justify-start">
                  <Trophy className="h-4 w-4 mr-2" />
                  View Achievements
                </Button>
              </div>
              
              {/* Additional Student Tools */}
              <div className="grid gap-2 md:grid-cols-3 mt-4">
                <Button variant="outline" size="sm" className="justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  Study Planner
                </Button>
                <Button variant="outline" size="sm" className="justify-start">
                  <Clock className="h-4 w-4 mr-2" />
                  Progress Tracker
                </Button>
                <Button variant="outline" size="sm" className="justify-start">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Ask Question
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments" className="space-y-4">
          <div className="grid gap-4">
            {assignmentsLoading ? (
              <Card>
                <CardContent className="flex items-center justify-center p-6">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </CardContent>
              </Card>
            ) : assignments && assignments.length > 0 ? (
              assignments.map((assignment: Assignment) => (
                <Card key={assignment.id}>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle>{assignment.title}</CardTitle>
                        <CardDescription>
                          {assignment.subject} • Due: {format(new Date(assignment.dueDate), 'MMM dd, yyyy')}
                        </CardDescription>
                      </div>
                      <Badge 
                        variant={assignment.status === 'pending' ? 'secondary' : 
                               assignment.status === 'submitted' ? 'default' :
                               assignment.status === 'graded' ? 'outline' : 'destructive'}
                      >
                        {assignment.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <div>
                        {assignment.status === 'graded' && (
                          <p className="text-sm font-medium">
                            Grade: {assignment.grade}/{assignment.maxGrade} 
                            ({Math.round((assignment.grade! / assignment.maxGrade) * 100)}%)
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          Max Points: {assignment.maxGrade}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        {assignment.status === 'pending' && (
                          <Button 
                            size="sm"
                            onClick={() => {
                              showConfirmation(
                                "Submit Assignment",
                                `Are you sure you want to submit "${assignment.title}"? This action cannot be undone after the submission deadline.`,
                                () => {
                                  const undoAction = () => {
                                    toast({
                                      title: "Undone",
                                      description: "Assignment submission cancelled (within undo window)",
                                    })
                                  }
                                  saveWithUndo(
                                    'SUBMIT_ASSIGNMENT',
                                    { assignmentId: assignment.id, title: assignment.title },
                                    undoAction,
                                    `Assignment "${assignment.title}" submitted successfully`
                                  )
                                }
                              )
                            }}
                            data-testid={`submit-assignment-${assignment.id}`}
                          >
                            Submit
                          </Button>
                        )}
                        <Button size="sm" variant="outline">View Details</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center p-6">
                  <p className="text-muted-foreground">No assignments available</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Grades Tab */}
        <TabsContent value="grades" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Grade Report</CardTitle>
              <CardDescription>Your academic performance summary</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="font-medium">Overall GPA</span>
                  <Badge className="text-lg">3.7</Badge>
                </div>
                
                {subjectPerformance.map((subject) => (
                  <div key={subject.subject} className="flex justify-between items-center">
                    <span>{subject.subject}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${subject.grade}%` }}
                        ></div>
                      </div>
                      <Badge variant="outline">{subject.grade}%</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Record</CardTitle>
              <CardDescription>Your attendance history and statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{attendanceStats?.totalPresent || 23}</p>
                    <p className="text-xs text-muted-foreground">Present Days</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-600">{attendanceStats?.totalAbsent || 2}</p>
                    <p className="text-xs text-muted-foreground">Absent Days</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-yellow-600">{attendanceStats?.totalLate || 1}</p>
                    <p className="text-xs text-muted-foreground">Late Days</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{attendanceStats?.attendanceRate || 92}%</p>
                    <p className="text-xs text-muted-foreground">Rate</p>
                  </div>
                </div>

                {attendanceLoading ? (
                  <div className="text-center text-sm text-muted-foreground">
                    Loading attendance records...
                  </div>
                ) : (
                  <div className="text-center text-sm text-muted-foreground">
                    Detailed attendance records will be displayed here.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Messages</CardTitle>
              <CardDescription>Teacher messages and school announcements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium">Math Assignment Reminder</h5>
                    <Badge variant="secondary">Teacher</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Don't forget to submit your algebra assignment by tomorrow 5 PM.
                  </p>
                  <p className="text-xs text-muted-foreground">2 hours ago</p>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium">School Event - Science Fair</h5>
                    <Badge variant="outline">Announcement</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Annual Science Fair will be held next Friday. Please prepare your projects.
                  </p>
                  <p className="text-xs text-muted-foreground">1 day ago</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Parent Feedback Tab */}
        <TabsContent value="parent-feedback" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Request Parent Feedback</CardTitle>
                <CardDescription>Ask your parents to share their thoughts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button className="w-full">
                    <Heart className="h-4 w-4 mr-2" />
                    Request Academic Feedback
                  </Button>
                  <Button variant="outline" className="w-full">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Request Behavior Feedback
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Calendar className="h-4 w-4 mr-2" />
                    Request Parent-Teacher Meeting
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Parent Concerns</CardTitle>
                <CardDescription>Issues raised by your parents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <h6 className="text-sm font-medium">Study Schedule</h6>
                      <Badge variant="secondary">Pending</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Parent wants to discuss study schedule improvements
                    </p>
                  </div>
                  <div className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <h6 className="text-sm font-medium">Homework Support</h6>
                      <Badge variant="outline">Resolved</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Discussion about additional homework support completed
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dashboard-access" className="space-y-4">
          <div className="grid gap-3 md:grid-cols-1 lg:grid-cols-1">
            <Button
              variant="default"
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <GraduationCap className="h-8 w-8" />
              <div className="text-center">
                <div className="font-medium">Student</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Primary Role
                </div>
              </div>
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}
        title={confirmDialog.title}
        description={confirmDialog.description}
        onConfirm={executeAction}
        isLoading={confirmDialog.isLoading}
        variant={confirmDialog.variant}
      />
      </div>
    </div>
  )
}