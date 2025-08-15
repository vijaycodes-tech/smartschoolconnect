import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { Users, BookOpen, ClipboardCheck, Calendar, MessageSquare, TrendingUp, Clock, CheckCircle, LogOut, User, XCircle, Search, Filter, Upload, Send, GraduationCap, ShieldCheck } from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { teacherAPI, assignmentAPI, attendanceAPI, studentAPI } from "@/lib/api"
import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { useLocation } from "wouter"

interface Assignment {
  id: number;
  title: string;
  dueDate: string;
  status: 'pending' | 'graded' | 'overdue';
  submissions: number;
  totalStudents: number;
}

interface ClassData {
  id: number;
  name: string;
  students: number;
  attendance: number;
  averageGrade: number;
}

export default function TeacherDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [selectedTab, setSelectedTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [location, setLocation] = useLocation()
  const [searchResults, setSearchResults] = useState(null)
  const [createAssignmentDialog, setCreateAssignmentDialog] = useState(false)
  const [markAttendanceDialog, setMarkAttendanceDialog] = useState(false)
  const [communicationDialog, setCommunicationDialog] = useState(false)
  
  // Mock teacher status (in production, this would be fetched from API)
  const isPresentToday = true // Teacher can manually toggle or auto-detect
  const statusColor = isPresentToday ? 'text-green-600' : 'text-red-600'
  const statusIcon = isPresentToday ? CheckCircle : XCircle
  const StatusIcon = statusIcon

  // Fetch teacher data
  const { data: teacherProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['/api/teachers/user', user?.id],
    queryFn: () => teacherAPI.getTeacherByUserId(user!.id),
    enabled: !!user?.id
  })

  const { data: teacherClasses, isLoading: classesLoading } = useQuery({
    queryKey: ['/api/teachers', teacherProfile?.id, 'classes'],
    queryFn: () => teacherAPI.getTeacherClasses(teacherProfile?.id),
    enabled: !!teacherProfile?.id
  })

  const { data: assignments, isLoading: assignmentsLoading } = useQuery({
    queryKey: ['/api/assignments/teacher', teacherProfile?.id],
    queryFn: () => assignmentAPI.getAssignmentsByTeacher(teacherProfile?.id),
    enabled: !!teacherProfile?.id
  })

  const { data: upcomingAssignments } = useQuery({
    queryKey: ['/api/assignments/teacher', teacherProfile?.id, 'upcoming'],
    queryFn: () => assignmentAPI.getUpcomingAssignments(teacherProfile?.id),
    enabled: !!teacherProfile?.id
  })

  // Create assignment mutation
  const createAssignmentMutation = useMutation({
    mutationFn: (assignmentData: any) => assignmentAPI.createAssignment(assignmentData),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Assignment created successfully",
      })
      queryClient.invalidateQueries({ queryKey: ['/api/assignments'] })
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create assignment",
        variant: "destructive",
      })
    }
  })

  // Mock data for charts
  const weeklyAttendance = [
    { day: 'Mon', attendance: 85 },
    { day: 'Tue', attendance: 90 },
    { day: 'Wed', attendance: 78 },
    { day: 'Thu', attendance: 92 },
    { day: 'Fri', attendance: 88 }
  ]

  const gradeDistribution = [
    { grade: 'A', count: 12 },
    { grade: 'B', count: 18 },
    { grade: 'C', count: 15 },
    { grade: 'D', count: 8 },
    { grade: 'F', count: 3 }
  ]

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header with Status and Search */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <User className="h-6 w-6 text-muted-foreground" />
                <h1 className="text-3xl font-bold tracking-tight">
                  Teacher Dashboard - {teacherProfile?.firstName} {teacherProfile?.lastName}
                </h1>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <StatusIcon className={`h-4 w-4 ${statusColor}`} />
                <Badge variant={isPresentToday ? "default" : "destructive"} className="text-xs">
                  {isPresentToday ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          </div>
        <div className="flex items-center space-x-2">
          <Button>
            <Clock className="h-4 w-4 mr-2" />
            Schedule
          </Button>
          <Button variant="outline">
            <MessageSquare className="h-4 w-4 mr-2" />
            Messages
          </Button>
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
        
        {/* Universal Search Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Student & Teacher Search
            </CardTitle>
            <CardDescription>Search by Student ID, Student Name, Teacher ID, or Teacher Name</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="Enter Student ID, Name, Teacher ID, or Teacher Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={() => {
                  // Mock search functionality
                  toast({
                    title: "Search Results",
                    description: `Searching for: ${searchQuery}`
                  })
                }}
              >
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teacherClasses?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Active classes this semester
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {teacherClasses?.reduce((total: number, cls: any) => total + cls.studentsCount, 0) || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all classes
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
              {upcomingAssignments?.length || 0} due this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
            <p className="text-xs text-muted-foreground">
              +5% from last week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="classes">My Classes</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="grades">Grades</TabsTrigger>
          <TabsTrigger value="dashboard-access">Dashboard Access</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Weekly Attendance Chart */}
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Weekly Attendance Overview</CardTitle>
                <CardDescription>
                  Student attendance across your classes this week
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={weeklyAttendance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="attendance" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Upcoming Assignments */}
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Upcoming Assignments</CardTitle>
                <CardDescription>
                  Assignments due soon
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-8">
                  {assignmentsLoading ? (
                    <div className="text-center text-sm text-muted-foreground">
                      Loading assignments...
                    </div>
                  ) : upcomingAssignments && upcomingAssignments.length > 0 ? (
                    upcomingAssignments.slice(0, 5).map((assignment: Assignment) => (
                      <div key={assignment.id} className="flex items-center">
                        <div className="space-y-1">
                          <p className="text-sm font-medium leading-none">
                            {assignment.title}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Due: {format(new Date(assignment.dueDate), 'MMM dd, yyyy')}
                          </p>
                        </div>
                        <div className="ml-auto">
                          <Badge 
                            variant={assignment.status === 'pending' ? 'secondary' : 
                                   assignment.status === 'overdue' ? 'destructive' : 'default'}
                          >
                            {assignment.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-sm text-muted-foreground">
                      No upcoming assignments
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Grade Distribution Chart */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Grade Distribution</CardTitle>
                <CardDescription>Current grade distribution across all classes</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={gradeDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="grade" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Frequently used teaching tools</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2">
                  <Button className="w-full justify-start">
                    <ClipboardCheck className="h-4 w-4 mr-2" />
                    Create New Assignment
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Calendar className="h-4 w-4 mr-2" />
                    Mark Attendance
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Grade Submissions
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Send Announcement
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Classes Tab */}
        <TabsContent value="classes" className="space-y-4">
          <div className="grid gap-4">
            {classesLoading ? (
              <Card>
                <CardContent className="flex items-center justify-center p-6">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </CardContent>
              </Card>
            ) : teacherClasses && teacherClasses.length > 0 ? (
              teacherClasses.map((classItem: any) => (
                <Card key={classItem.id}>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle>{classItem.name}</CardTitle>
                        <CardDescription>
                          {classItem.subject} • {classItem.studentsCount} students
                        </CardDescription>
                      </div>
                      <Badge variant="outline">
                        {classItem.schedule}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex space-x-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-600">{classItem.attendanceRate}%</p>
                        <p className="text-xs text-muted-foreground">Attendance</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">{classItem.averageGrade || 'B+'}</p>
                        <p className="text-xs text-muted-foreground">Avg Grade</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-purple-600">{classItem.assignments || 5}</p>
                        <p className="text-xs text-muted-foreground">Assignments</p>
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-4">
                      <Button size="sm">View Details</Button>
                      <Button size="sm" variant="outline">Take Attendance</Button>
                      <Button size="sm" variant="outline">Grade Book</Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center p-6">
                  <p className="text-muted-foreground">No classes assigned</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Assignments</h2>
            <Button 
              onClick={() => {
                // Mock assignment creation
                const newAssignment = {
                  title: "Sample Assignment",
                  description: "This is a sample assignment",
                  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                  totalMarks: 100,
                  classId: teacherClasses?.[0]?.id,
                  teacherId: teacherProfile?.id
                }
                createAssignmentMutation.mutate(newAssignment)
              }}
              disabled={createAssignmentMutation.isPending}
            >
              <ClipboardCheck className="h-4 w-4 mr-2" />
              Create Assignment
            </Button>
          </div>
          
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
                          Due: {format(new Date(assignment.dueDate), 'MMM dd, yyyy')}
                        </CardDescription>
                      </div>
                      <Badge 
                        variant={assignment.status === 'pending' ? 'secondary' : 
                               assignment.status === 'overdue' ? 'destructive' : 'default'}
                      >
                        {assignment.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {assignment.submissions}/{assignment.totalStudents} submissions
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">View Submissions</Button>
                        <Button size="sm">Grade</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center p-6">
                  <p className="text-muted-foreground">No assignments created yet</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Management</CardTitle>
              <CardDescription>Track and manage student attendance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center text-muted-foreground">
                Attendance management interface will be available here.
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Grades Tab */}
        <TabsContent value="grades" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Grade Management</CardTitle>
              <CardDescription>Manage student grades and assessments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center text-muted-foreground">
                Grade management interface will be available here.
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dashboard-access" className="space-y-4">
          <div className="grid gap-3 md:grid-cols-1 lg:grid-cols-2">
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2"
              onClick={() => setLocation('/student-dashboard')}
            >
              <GraduationCap className="h-8 w-8" />
              <div className="text-center">
                <div className="font-medium">Student</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Read & Edit Access
                </div>
              </div>
            </Button>

            <Button
              variant="default"
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Users className="h-8 w-8" />
              <div className="text-center">
                <div className="font-medium">Teacher</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Primary Role
                </div>
              </div>
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}