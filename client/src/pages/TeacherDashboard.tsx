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
  const [attendanceMode, setAttendanceMode] = useState<'daily' | 'per-class'>('per-class')
  const [selectedClass, setSelectedClass] = useState<string>('')
  const [selectedPeriod, setSelectedPeriod] = useState<string>('')
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [selectedClassDashboard, setSelectedClassDashboard] = useState<string>('')
  const [activeClassTab, setActiveClassTab] = useState<string>('')
  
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

      {/* Class Teacher Overview */}
      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-lg font-medium">
              You are a Class Teacher for: {teacherClasses?.map((cls: any) => cls.name.split(' ')[0]).join(' and ') || 'No Classes'}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Total Classes: {teacherClasses?.length || 0} • Switch between classes using tabs below
            </p>
          </div>
          <GraduationCap className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
      </Card>

      {/* Class Selection Tabs */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 border-b">
          {teacherClasses && teacherClasses.length > 0 ? (
            teacherClasses.map((cls: any, index: number) => (
              <Button
                key={cls.id}
                variant={activeClassTab === cls.id.toString() ? "default" : "outline"}
                className="rounded-b-none border-b-0"
                onClick={() => {
                  setActiveClassTab(cls.id.toString())
                  setSelectedClassDashboard('')
                }}
              >
                <GraduationCap className="h-4 w-4 mr-2" />
                {cls.name}
                <Badge variant="secondary" className="ml-2 text-xs">
                  {cls.studentsCount || 28}
                </Badge>
              </Button>
            ))
          ) : (
            <div className="p-4 text-center text-muted-foreground">
              No classes assigned as class teacher
            </div>
          )}
        </div>
      </div>

      {/* Active Class Dashboard */}
      {activeClassTab && (
        <div className="space-y-6">
          {/* Active Class Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">
                {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name} - Class Teacher Dashboard
              </h2>
              <p className="text-muted-foreground">
                Managing {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.studentsCount || 28} Students
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-sm">Class Teacher</Badge>
              <Badge variant="outline" className="text-sm">
                {attendanceMode === 'daily' ? 'Daily Attendance' : 'Period-wise Attendance'}
              </Badge>
            </div>
          </div>

          {/* Attendance Mode Selection for Active Class */}
          <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Attendance Mode Settings</h3>
              <Badge variant="outline">
                {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name}
              </Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Button 
                variant={attendanceMode === 'daily' ? "default" : "outline"} 
                className="text-left justify-start h-auto p-4"
                onClick={() => setAttendanceMode('daily')}
              >
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 mt-1" />
                  <div>
                    <div className="font-medium">Daily Attendance</div>
                    <div className="text-xs opacity-80">Mark attendance once per day for the entire class</div>
                  </div>
                </div>
              </Button>
              <Button 
                variant={attendanceMode === 'per-class' ? "default" : "outline"}
                className="text-left justify-start h-auto p-4"
                onClick={() => setAttendanceMode('per-class')}
              >
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 mt-1" />
                  <div>
                    <div className="font-medium">Period-wise Attendance</div>
                    <div className="text-xs opacity-80">Mark attendance for each period separately (6 periods/day)</div>
                  </div>
                </div>
              </Button>
            </div>
          </Card>

          {/* Class-Specific Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.studentsCount || 28}
                </div>
                <p className="text-xs text-muted-foreground">
                  In {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {attendanceMode === 'daily' ? "Today's Attendance" : "Current Period"}
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-green-600">
                    {activeClassTab === teacherClasses?.[0]?.id.toString() ? '25' : '40'}
                  </span>
                  <span className="text-muted-foreground">/</span>
                  <span className="text-xl font-bold text-red-600">
                    {activeClassTab === teacherClasses?.[0]?.id.toString() ? '3' : '0'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Present/Absent
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Class Assignments</CardTitle>
                <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {activeClassTab === teacherClasses?.[0]?.id.toString() ? '5' : '3'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {activeClassTab === teacherClasses?.[0]?.id.toString() ? '2' : '1'} due this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Class Average</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {activeClassTab === teacherClasses?.[0]?.id.toString() ? '89%' : '92%'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {activeClassTab === teacherClasses?.[0]?.id.toString() ? '+3%' : '+5%'} from last month
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions for Active Class */}
          <Card className="p-4">
            <h3 className="font-semibold mb-4">Quick Actions for {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name}</h3>
            <div className="grid gap-3 md:grid-cols-3">
              <Button 
                onClick={() => setMarkAttendanceDialog(true)}
                className="h-auto p-4 text-left justify-start"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 mt-1" />
                  <div>
                    <div className="font-medium">Mark Attendance</div>
                    <div className="text-xs opacity-80">
                      {attendanceMode === 'daily' ? 'Daily attendance for class' : 'Period-wise attendance'}
                    </div>
                  </div>
                </div>
              </Button>
              <Button 
                variant="outline"
                onClick={() => setCreateAssignmentDialog(true)}
                className="h-auto p-4 text-left justify-start"
              >
                <div className="flex items-start gap-3">
                  <ClipboardCheck className="h-5 w-5 mt-1" />
                  <div>
                    <div className="font-medium">Create Assignment</div>
                    <div className="text-xs opacity-80">
                      Specific to {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name}
                    </div>
                  </div>
                </div>
              </Button>
              <Button 
                variant="outline"
                onClick={() => setCommunicationDialog(true)}
                className="h-auto p-4 text-left justify-start"
              >
                <div className="flex items-start gap-3">
                  <MessageSquare className="h-5 w-5 mt-1" />
                  <div>
                    <div className="font-medium">Message Parents</div>
                    <div className="text-xs opacity-80">
                      Send updates to class parents
                    </div>
                  </div>
                </div>
              </Button>
            </div>
          </Card>

          {/* Class-Specific Tabs */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="assignments">Assignments</TabsTrigger>
              <TabsTrigger value="attendance">Attendance</TabsTrigger>
              <TabsTrigger value="students">Students</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Class Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Average Grade:</span>
                        <Badge variant="default">89%</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Attendance Rate:</span>
                        <Badge variant="default">92%</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Assignment Completion:</span>
                        <Badge variant="default">85%</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <p>• Math Quiz submitted by 25 students</p>
                      <p>• Attendance marked for today</p>
                      <p>• Parent meeting scheduled for tomorrow</p>
                      <p>• 3 assignments graded this week</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="assignments">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name} Assignments
                  </CardTitle>
                  <CardDescription>Create and manage assignments specific to this class</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button onClick={() => setCreateAssignmentDialog(true)} size="lg">
                      Create New Assignment for {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name}
                    </Button>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Assignment</TableHead>
                          <TableHead>Due Date</TableHead>
                          <TableHead>Submissions</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {activeClassTab === teacherClasses?.[0]?.id.toString() ? (
                          <>
                            <TableRow>
                              <TableCell>Math Quiz 1</TableCell>
                              <TableCell>Jan 20, 2025</TableCell>
                              <TableCell>25/28</TableCell>
                              <TableCell><Badge variant="default">Active</Badge></TableCell>
                              <TableCell><Button variant="outline" size="sm">Review</Button></TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Algebra Homework</TableCell>
                              <TableCell>Jan 22, 2025</TableCell>
                              <TableCell>28/28</TableCell>
                              <TableCell><Badge variant="outline">Completed</Badge></TableCell>
                              <TableCell><Button variant="outline" size="sm">Grades</Button></TableCell>
                            </TableRow>
                          </>
                        ) : (
                          <>
                            <TableRow>
                              <TableCell>Science Project</TableCell>
                              <TableCell>Jan 25, 2025</TableCell>
                              <TableCell>18/18</TableCell>
                              <TableCell><Badge variant="default">Active</Badge></TableCell>
                              <TableCell><Button variant="outline" size="sm">Review</Button></TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Lab Report</TableCell>
                              <TableCell>Jan 18, 2025</TableCell>
                              <TableCell>18/18</TableCell>
                              <TableCell><Badge variant="outline">Completed</Badge></TableCell>
                              <TableCell><Button variant="outline" size="sm">Grades</Button></TableCell>
                            </TableRow>
                          </>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="attendance">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name} Attendance Management
                  </CardTitle>
                  <CardDescription>
                    {attendanceMode === 'daily' ? 
                      'Daily attendance tracking - Mark once per day for entire class' : 
                      'Period-wise attendance - Track attendance for each period separately'
                    }
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Current Class Info */}
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Active Class</h4>
                        <p className="text-sm text-muted-foreground">
                          {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name}
                          {attendanceMode === 'per-class' && selectedPeriod && ` - ${selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1).replace('-', ' ')}`}
                        </p>
                      </div>
                      <Badge variant="outline">
                        {teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.studentsCount || 28} Students
                      </Badge>
                    </div>
                  </div>

                  {/* Period Selection for Per-Class Mode */}
                  {attendanceMode === 'per-class' && (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <h4 className="font-medium mb-2">Select Period</h4>
                      <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose period" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="period-1">Period 1 (9:00 AM - 9:45 AM)</SelectItem>
                          <SelectItem value="period-2">Period 2 (9:45 AM - 10:30 AM)</SelectItem>
                          <SelectItem value="period-3">Period 3 (10:45 AM - 11:30 AM)</SelectItem>
                          <SelectItem value="period-4">Period 4 (11:30 AM - 12:15 PM)</SelectItem>
                          <SelectItem value="period-5">Period 5 (1:00 PM - 1:45 PM)</SelectItem>
                          <SelectItem value="period-6">Period 6 (1:45 PM - 2:30 PM)</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-yellow-600 mt-1">
                        Select the specific period for attendance marking
                      </p>
                    </div>
                  )}

                  {/* Date Selection */}
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="font-medium mb-2">Select Date</h4>
                    <input 
                      type="date" 
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="border border-gray-300 rounded px-3 py-2"
                    />
                    <p className="text-xs text-green-600 mt-1">
                      Choose the date for attendance marking
                    </p>
                  </div>

                  {/* Attendance Action Button */}
                  <Button 
                    onClick={() => setMarkAttendanceDialog(true)}
                    disabled={attendanceMode === 'per-class' && !selectedPeriod}
                    className="w-full"
                    size="lg"
                  >
                    {attendanceMode === 'daily' ? 
                      `Mark Daily Attendance for ${teacherClasses?.find((c: any) => c.id.toString() === activeClassTab)?.name}` :
                      `Mark ${selectedPeriod ? selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1).replace('-', ' ') : 'Period'} Attendance`
                    }
                  </Button>

                  {/* Attendance History Preview */}
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium mb-2">Recent Attendance</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Today ({format(new Date(), 'MMM dd, yyyy')}):</span>
                        <Badge variant="default">
                          {activeClassTab === teacherClasses?.[0]?.id.toString() ? '25/28 Present' : '40/40 Present'}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Yesterday:</span>
                        <Badge variant="outline">
                          {activeClassTab === teacherClasses?.[0]?.id.toString() ? '27/28 Present' : '38/40 Present'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="students">
              <Card>
                <CardHeader>
                  <CardTitle>Class Students</CardTitle>
                  <CardDescription>Manage students in this class</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student Name</TableHead>
                        <TableHead>Roll No.</TableHead>
                        <TableHead>Attendance %</TableHead>
                        <TableHead>Average Grade</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>Arjun Sharma</TableCell>
                        <TableCell>01</TableCell>
                        <TableCell>95%</TableCell>
                        <TableCell>92%</TableCell>
                        <TableCell><Button variant="outline" size="sm">View</Button></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Priya Patel</TableCell>
                        <TableCell>02</TableCell>
                        <TableCell>88%</TableCell>
                        <TableCell>85%</TableCell>
                        <TableCell><Button variant="outline" size="sm">View</Button></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reports">
              <Card>
                <CardHeader>
                  <CardTitle>Class Reports</CardTitle>
                  <CardDescription>Generate and view reports for this class</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <Button variant="outline">Attendance Report</Button>
                    <Button variant="outline">Grade Report</Button>
                    <Button variant="outline">Performance Report</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Default state when no class tab is selected */}
      {!activeClassTab && (
        <Card className="p-8 text-center">
          <GraduationCap className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">Select a Class to Get Started</h3>
          <p className="text-muted-foreground mb-4">
            Choose one of your classes from the tabs above to access attendance, assignments, and class management features.
          </p>
          <div className="grid gap-2 md:grid-cols-2 max-w-md mx-auto">
            {teacherClasses?.map((cls: any) => (
              <Button
                key={cls.id}
                variant="outline"
                onClick={() => setActiveClassTab(cls.id.toString())}
              >
                <GraduationCap className="h-4 w-4 mr-2" />
                {cls.name}
              </Button>
            ))}
          </div>
        </Card>
      )}

      {/* Main Dashboard Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="classes">My Classes</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="homework">Homework</TabsTrigger>
          <TabsTrigger value="parent-messages">Parent Messages</TabsTrigger>
          <TabsTrigger value="dashboard-access">Dashboard Access</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Quick Actions (Moved to left) */}
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Frequently used teaching tools</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                  <Button 
                    className="justify-start" 
                    disabled={!isPresentToday}
                    onClick={() => setCreateAssignmentDialog(true)}
                  >
                    <ClipboardCheck className="h-4 w-4 mr-2" />
                    Create Assignment
                  </Button>
                  <Button 
                    variant="outline" 
                    className="justify-start"
                    disabled={!isPresentToday}
                    onClick={() => setMarkAttendanceDialog(true)}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Mark Attendance
                  </Button>
                  <Button 
                    variant="outline" 
                    className="justify-start"
                    disabled={!isPresentToday}
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Grade Submissions
                  </Button>
                  <Button 
                    variant="outline" 
                    className="justify-start"
                    disabled={!isPresentToday}
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Send Announcement
                  </Button>
                  <Button 
                    variant="outline" 
                    className="justify-start"
                    disabled={!isPresentToday}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Materials
                  </Button>
                  <Button 
                    variant="outline" 
                    className="justify-start"
                    disabled={!isPresentToday}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Post Homework
                  </Button>
                </div>
                {!isPresentToday && (
                  <p className="text-sm text-red-600">
                    🚫 Actions disabled - Teacher must be active to perform tasks
                  </p>
                )}
                
                {/* Class Teacher Status */}
                {teacherClasses && teacherClasses.length > 1 && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-sm mb-2">Class Teacher Status</h4>
                    <p className="text-xs text-blue-700">
                      You are the class teacher for {teacherClasses.length} classes. 
                      Use attendance and homework features to manage all your classes efficiently.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Weekly Attendance Overview (Moved to right) */}
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Weekly Attendance Overview</CardTitle>
                <CardDescription>
                  Student attendance across your classes this week
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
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
                <CardTitle>Upcoming Assignments</CardTitle>
                <CardDescription>Assignments due soon across all classes</CardDescription>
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
              <CardTitle>Advanced Attendance Management</CardTitle>
              <CardDescription>Comprehensive attendance tracking for multi-class teachers - handles both daily and per-class attendance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Multi-Class Attendance Mode Selection */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium mb-2">Attendance Mode Selection</h4>
                <div className="grid gap-2 md:grid-cols-2">
                  <Button 
                    variant={attendanceMode === 'daily' ? "default" : "outline"} 
                    className="text-left justify-start"
                    onClick={() => setAttendanceMode('daily')}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Daily Attendance (Once per day)
                  </Button>
                  <Button 
                    variant={attendanceMode === 'per-class' ? "default" : "outline"}
                    className="text-left justify-start"
                    onClick={() => setAttendanceMode('per-class')}
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Per-Class Attendance (Every class period)
                  </Button>
                </div>
                <p className="text-xs text-blue-600 mt-2">
                  Selected: {attendanceMode === 'daily' ? 'Daily Attendance - One attendance record per day across all classes' : 'Per-Class Attendance - Students tracked for each class period separately'}
                </p>
              </div>

              {attendanceMode === 'daily' ? (
                /* Daily Attendance - Class Selection and Date Only */
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Select Class</Label>
                    <Select value={selectedClass} onValueChange={setSelectedClass}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose class" />
                      </SelectTrigger>
                      <SelectContent>
                        {teacherClasses?.map((cls: any) => (
                          <SelectItem key={cls.id} value={cls.id.toString()}>
                            {cls.name} ({cls.studentsCount} students)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input 
                      type="date" 
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                /* Per-Class Attendance - Class, Period, and Date Selection */
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>Select Class</Label>
                    <Select value={selectedClass} onValueChange={setSelectedClass}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose class" />
                      </SelectTrigger>
                      <SelectContent>
                        {teacherClasses?.map((cls: any) => (
                          <SelectItem key={cls.id} value={cls.id.toString()}>
                            {cls.name} - {cls.subject} ({cls.studentsCount} students)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Time Period</Label>
                    <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                      <SelectTrigger>
                        <SelectValue placeholder="Period" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="period-1">Period 1 (9:00-9:45 AM)</SelectItem>
                        <SelectItem value="period-2">Period 2 (9:45-10:30 AM)</SelectItem>
                        <SelectItem value="period-3">Period 3 (10:45-11:30 AM)</SelectItem>
                        <SelectItem value="period-4">Period 4 (11:30 AM-12:15 PM)</SelectItem>
                        <SelectItem value="period-5">Period 5 (1:00-1:45 PM)</SelectItem>
                        <SelectItem value="period-6">Period 6 (1:45-2:30 PM)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input 
                      type="date" 
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Class Status Dashboard */}
              {attendanceMode === 'daily' ? (
                /* Daily Mode - Show class attendance status without periods */
                <div className="grid gap-4 md:grid-cols-3">
                  {teacherClasses?.map((cls: any) => (
                    <Card key={cls.id} className="p-3 border-blue-200 bg-blue-50">
                      <div className="text-center">
                        <h5 className="font-medium text-sm">{cls.name}</h5>
                        <p className="text-xs text-muted-foreground mb-2">Daily Attendance</p>
                        <div className="flex justify-center items-center gap-2">
                          <Badge variant="secondary">Pending</Badge>
                          <Button 
                            size="sm"
                            onClick={() => setSelectedClass(cls.id.toString())}
                          >
                            Mark Now
                          </Button>
                        </div>
                      </div>
                    </Card>
                  )) || []}
                </div>
              ) : (
                /* Per-Class Mode - Show period-based tracking */
                <div className="grid gap-4 md:grid-cols-3">
                  <Card className="p-3">
                    <div className="text-center">
                      <h5 className="font-medium text-sm">Class 8A - Math</h5>
                      <p className="text-xs text-muted-foreground mb-2">Period 1 Today</p>
                      <div className="flex justify-center items-center gap-2">
                        <Badge variant="default">25/28 Present</Badge>
                        <Badge variant="outline">Completed</Badge>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-3 border-blue-200 bg-blue-50">
                    <div className="text-center">
                      <h5 className="font-medium text-sm">Class 7B - Math</h5>
                      <p className="text-xs text-muted-foreground mb-2">Period 4 Current</p>
                      <div className="flex justify-center items-center gap-2">
                        <Badge variant="secondary">Pending</Badge>
                        <Button size="sm">Mark Now</Button>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-3">
                    <div className="text-center">
                      <h5 className="font-medium text-sm">Class 8A - Science</h5>
                      <p className="text-xs text-muted-foreground mb-2">Period 6 Later</p>
                      <div className="flex justify-center items-center gap-2">
                        <Badge variant="outline">Not Started</Badge>
                      </div>
                    </div>
                  </Card>
                </div>
              )}

              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-medium">
                    {selectedClass ? 
                      (attendanceMode === 'daily' ? 
                        `${teacherClasses?.find((c: any) => c.id.toString() === selectedClass)?.name} - Daily Attendance` :
                        `${teacherClasses?.find((c: any) => c.id.toString() === selectedClass)?.name} - ${teacherClasses?.find((c: any) => c.id.toString() === selectedClass)?.subject}${selectedPeriod ? ` - ${selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1).replace('-', ' ')} Attendance` : ''}`) : 
                      'Select a class'}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(selectedDate), 'MMM dd, yyyy')} • 
                    {attendanceMode === 'daily' ? 
                      ' One attendance record for entire day - no subject specificity needed' :
                      ' All students pre-marked present - uncheck absentees for this specific period'}
                  </p>
                </div>
                <div className="flex gap-2">
                  {attendanceMode === 'per-class' && (
                    <Button variant="outline" size="sm">Copy from Previous Period</Button>
                  )}
                  <Button variant="outline" size="sm">Mark All Present</Button>
                  <Button 
                    disabled={!selectedClass || (attendanceMode === 'per-class' && !selectedPeriod)}
                    onClick={() => {
                      toast({
                        title: "Attendance Saved",
                        description: `${attendanceMode === 'daily' ? 'Daily' : 'Period-specific'} attendance saved successfully. Parents will be notified of absences.`,
                      })
                    }}
                  >
                    Save Attendance
                  </Button>
                </div>
              </div>

              {/* Enhanced Attendance List with Multi-Class Context */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">Present</TableHead>
                      <TableHead>Student ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Roll No.</TableHead>
                      {attendanceMode === 'per-class' && <TableHead>Previous Periods</TableHead>}
                      {attendanceMode === 'daily' && <TableHead>Daily Status</TableHead>}
                      <TableHead>Status</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <input type="checkbox" defaultChecked className="w-4 h-4" />
                      </TableCell>
                      <TableCell>STU001</TableCell>
                      <TableCell>Arjun Sharma</TableCell>
                      <TableCell>01</TableCell>
                      {attendanceMode === 'per-class' && (
                        <TableCell>
                          <div className="flex gap-1">
                            <Badge variant="default" className="text-xs">P1✓</Badge>
                            <Badge variant="default" className="text-xs">P2✓</Badge>
                            <Badge variant="default" className="text-xs">P3✓</Badge>
                          </div>
                        </TableCell>
                      )}
                      {attendanceMode === 'daily' && (
                        <TableCell>
                          <Badge variant="default" className="text-xs">Present All Day</Badge>
                        </TableCell>
                      )}
                      <TableCell><Badge variant="default">Present</Badge></TableCell>
                      <TableCell>
                        <Input placeholder="Add note..." className="h-8 text-xs" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <input type="checkbox" defaultChecked className="w-4 h-4" />
                      </TableCell>
                      <TableCell>STU002</TableCell>
                      <TableCell>Priya Patel</TableCell>
                      <TableCell>02</TableCell>
                      {attendanceMode === 'per-class' && (
                        <TableCell>
                          <div className="flex gap-1">
                            <Badge variant="default" className="text-xs">P1✓</Badge>
                            <Badge variant="destructive" className="text-xs">P2✗</Badge>
                            <Badge variant="default" className="text-xs">P3✓</Badge>
                          </div>
                        </TableCell>
                      )}
                      {attendanceMode === 'daily' && (
                        <TableCell>
                          <Badge variant="default" className="text-xs">Present All Day</Badge>
                        </TableCell>
                      )}
                      <TableCell><Badge variant="default">Present</Badge></TableCell>
                      <TableCell>
                        <Input placeholder="Add note..." className="h-8 text-xs" />
                      </TableCell>
                    </TableRow>
                    <TableRow className="bg-red-50">
                      <TableCell>
                        <input type="checkbox" className="w-4 h-4" />
                      </TableCell>
                      <TableCell>STU003</TableCell>
                      <TableCell>Rajesh Kumar</TableCell>
                      <TableCell>03</TableCell>
                      {attendanceMode === 'per-class' && (
                        <TableCell>
                          <div className="flex gap-1">
                            <Badge variant="default" className="text-xs">P1✓</Badge>
                            <Badge variant="default" className="text-xs">P2✓</Badge>
                            <Badge variant="destructive" className="text-xs">P3✗</Badge>
                          </div>
                        </TableCell>
                      )}
                      {attendanceMode === 'daily' && (
                        <TableCell>
                          <Badge variant="destructive" className="text-xs">Absent Today</Badge>
                        </TableCell>
                      )}
                      <TableCell><Badge variant="destructive">Absent</Badge></TableCell>
                      <TableCell>
                        <Input placeholder="Reason for absence..." className="h-8 text-xs" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <input type="checkbox" defaultChecked className="w-4 h-4" />
                      </TableCell>
                      <TableCell>STU004</TableCell>
                      <TableCell>Anita Singh</TableCell>
                      <TableCell>04</TableCell>
                      {attendanceMode === 'per-class' && (
                        <TableCell>
                          <div className="flex gap-1">
                            <Badge variant="default" className="text-xs">P1✓</Badge>
                            <Badge variant="default" className="text-xs">P2✓</Badge>
                            <Badge variant="default" className="text-xs">P3✓</Badge>
                          </div>
                        </TableCell>
                      )}
                      {attendanceMode === 'daily' && (
                        <TableCell>
                          <Badge variant="default" className="text-xs">Present All Day</Badge>
                        </TableCell>
                      )}
                      <TableCell><Badge variant="default">Present</Badge></TableCell>
                      <TableCell>
                        <Input placeholder="Add note..." className="h-8 text-xs" />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              {/* Advanced Analytics & Actions */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <h5 className="font-medium text-sm">Attendance Summary</h5>
                  <div className="text-sm text-muted-foreground space-y-1">
                    {attendanceMode === 'per-class' ? (
                      <>
                        <p>Current Period: 3 Present, 1 Absent (75% attendance)</p>
                        <p>Student with Pattern Issues: Rajesh Kumar (absent P3 & P4)</p>
                        <p>Cross-Class Comparison: This class performing 5% below average</p>
                      </>
                    ) : (
                      <>
                        <p>Daily Attendance: 3 Present, 1 Absent (75% attendance)</p>
                        <p>Absent Students: Will be marked absent for all classes today</p>
                        <p>Daily Summary: Single attendance record applies to all subjects</p>
                      </>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <h5 className="font-medium text-sm">Quick Actions</h5>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline">
                      <MessageSquare className="h-3 w-3 mr-1" />
                      Notify Parents
                    </Button>
                    <Button size="sm" variant="outline">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      View Patterns
                    </Button>
                    <Button size="sm" variant="outline">
                      <Users className="h-3 w-3 mr-1" />
                      Compare Classes
                    </Button>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-green-50 rounded text-sm">
                <p className="text-green-700">
                  ✅ <strong>Flexible Attendance System:</strong> 
                  {attendanceMode === 'per-class' ? 
                    'Each class period tracked separately. Students\' attendance history visible across all periods. Pattern detection identifies students with consistent absence issues. Cross-class analytics help compare performance between different classes you teach.' :
                    'Daily attendance mode - one record per day applies to all classes. Efficient for schools that don\'t track per-period attendance. Absent students marked for entire day across all subjects.'
                  }
                </p>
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

        {/* Homework Tab */}
        <TabsContent value="homework" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Homework Management</CardTitle>
              <CardDescription>Post homework messages with images and send to students via app & WhatsApp</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Class Selection for Multi-Class Teachers */}
              {teacherClasses && teacherClasses.length > 1 && (
                <div className="space-y-2">
                  <Label htmlFor="homework-class">Select Class</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose class to send homework" />
                    </SelectTrigger>
                    <SelectContent>
                      {teacherClasses.map((cls: any) => (
                        <SelectItem key={cls.id} value={cls.id.toString()}>
                          {cls.name} ({cls.studentsCount} students)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Homework Content */}
              <div className="space-y-4 border rounded-lg p-4">
                <h4 className="font-medium">Post New Homework</h4>
                <div className="space-y-2">
                  <Label htmlFor="homework-message">Homework Message</Label>
                  <Textarea 
                    id="homework-message"
                    placeholder="Type your homework instructions here..."
                    className="min-h-[100px]"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="homework-image">Attach Image (Optional)</Label>
                  <Input type="file" id="homework-image" accept="image/*" />
                </div>

                <div className="flex gap-2">
                  <Button disabled={!isPresentToday}>
                    <Send className="h-4 w-4 mr-2" />
                    Send to App & WhatsApp
                  </Button>
                  <Button variant="outline" disabled={!isPresentToday}>
                    <Upload className="h-4 w-4 mr-2" />
                    Save as Draft
                  </Button>
                </div>
              </div>

              {/* Student Contact Information */}
              <div className="space-y-4">
                <h4 className="font-medium">Student Contact Details (Selected Class)</h4>
                <div className="border rounded-lg max-h-64 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>WhatsApp Number</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>STU001</TableCell>
                        <TableCell>Arjun Sharma</TableCell>
                        <TableCell>+91 9876543210</TableCell>
                        <TableCell><Badge variant="outline">Active</Badge></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>STU002</TableCell>
                        <TableCell>Priya Patel</TableCell>
                        <TableCell>+91 9876543211</TableCell>
                        <TableCell><Badge variant="outline">Active</Badge></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>STU003</TableCell>
                        <TableCell>Rajesh Kumar</TableCell>
                        <TableCell>+91 9876543212</TableCell>
                        <TableCell><Badge variant="outline">Active</Badge></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>STU004</TableCell>
                        <TableCell>Anita Singh</TableCell>
                        <TableCell>+91 9876543213</TableCell>
                        <TableCell><Badge variant="outline">Active</Badge></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
                <p className="text-sm text-muted-foreground">
                  💡 Homework messages will be sent to all active students in the selected class via both app notifications and WhatsApp.
                </p>
              </div>

              {/* Recent Homework History */}
              <div className="space-y-2">
                <h4 className="font-medium">Recent Homework Sent</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <span className="text-sm font-medium">Math Problems - Chapter 5</span>
                      <p className="text-xs text-muted-foreground">Sent to Class 8A • 2 hours ago</p>
                    </div>
                    <Badge>Delivered to 18 students</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <span className="text-sm font-medium">Science Project Guidelines</span>
                      <p className="text-xs text-muted-foreground">Sent to Class 7B • Yesterday</p>
                    </div>
                    <Badge variant="outline">Delivered to 20 students</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Parent Messages Tab */}
        <TabsContent value="parent-messages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Parent Messages</CardTitle>
              <CardDescription>Messages from parents received via WhatsApp and app with student details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center">
                  <div className="text-2xl font-bold">12</div>
                  <p className="text-sm text-muted-foreground">Unread Messages</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">45</div>
                  <p className="text-sm text-muted-foreground">Total This Week</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">8</div>
                  <p className="text-sm text-muted-foreground">Requiring Response</p>
                </div>
              </div>

              {/* Messages List */}
              <div className="space-y-2">
                <h4 className="font-medium">Recent Parent Messages</h4>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  <div className="border rounded-lg p-3 bg-yellow-50">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-sm font-medium">Parent - Mrs. Sharma</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary">STU001</Badge>
                          <span className="text-xs text-muted-foreground">Arjun Sharma - Class 8A</span>
                        </div>
                      </div>
                      <Badge>WhatsApp</Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">
                      "Sir, Arjun was unwell yesterday and couldn't attend school. Could you please share the math homework given in class?"
                    </p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>2 hours ago</span>
                      <Button size="sm" variant="outline">
                        <MessageSquare className="h-3 w-3 mr-1" />
                        Reply
                      </Button>
                    </div>
                  </div>

                  <div className="border rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-sm font-medium">Parent - Mr. Patel</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary">STU002</Badge>
                          <span className="text-xs text-muted-foreground">Priya Patel - Class 8A</span>
                        </div>
                      </div>
                      <Badge variant="outline">App Message</Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">
                      "Thank you for the detailed feedback on Priya's science project. We will work on the suggestions you provided."
                    </p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>5 hours ago</span>
                      <span className="text-green-600">✓ Read</span>
                    </div>
                  </div>

                  <div className="border rounded-lg p-3 bg-red-50">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-sm font-medium">Parent - Mrs. Kumar</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary">STU003</Badge>
                          <span className="text-xs text-muted-foreground">Rajesh Kumar - Class 7B</span>
                        </div>
                      </div>
                      <Badge>WhatsApp</Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">
                      "Madam, Rajesh is having difficulty with the new math concepts. Can we schedule a meeting to discuss his progress?"
                    </p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>1 day ago</span>
                      <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white">
                        <MessageSquare className="h-3 w-3 mr-1" />
                        Urgent Reply
                      </Button>
                    </div>
                  </div>

                  <div className="border rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-sm font-medium">Parent - Mrs. Singh</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary">STU004</Badge>
                          <span className="text-xs text-muted-foreground">Anita Singh - Class 8A</span>
                        </div>
                      </div>
                      <Badge variant="outline">App Message</Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">
                      "Anita mentioned there's a science project due next week. Could you please confirm the submission date and requirements?"
                    </p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>Yesterday</span>
                      <Button size="sm" variant="outline">
                        <MessageSquare className="h-3 w-3 mr-1" />
                        Reply
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded text-sm">
                <p className="text-blue-700">
                  📱 Messages from parents are automatically linked to student IDs for easy tracking. WhatsApp messages are synchronized with the app for unified communication management.
                </p>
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

      {/* Create Assignment Dialog */}
      <Dialog open={createAssignmentDialog} onOpenChange={setCreateAssignmentDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Assignment</DialogTitle>
            <DialogDescription>
              Create and distribute assignments to your students
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Class Selection for Multi-Class Teachers */}
            {teacherClasses && teacherClasses.length > 1 && (
              <div className="space-y-2">
                <Label>Select Class</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose class for assignment" />
                  </SelectTrigger>
                  <SelectContent>
                    {teacherClasses.map((cls: any) => (
                      <SelectItem key={cls.id} value={cls.id.toString()}>
                        {cls.name} ({cls.studentsCount} students)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="assignment-title">Assignment Title</Label>
                <Input 
                  id="assignment-title"
                  placeholder="e.g., Math Quiz Chapter 5"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assignment-subject">Subject</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mathematics">Mathematics</SelectItem>
                    <SelectItem value="science">Science</SelectItem>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="social-studies">Social Studies</SelectItem>
                    <SelectItem value="hindi">Hindi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="due-date">Due Date</Label>
                <Input 
                  id="due-date"
                  type="datetime-local"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="total-marks">Total Marks</Label>
                <Input 
                  id="total-marks"
                  type="number"
                  placeholder="100"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="assignment-description">Assignment Description</Label>
              <Textarea 
                id="assignment-description"
                placeholder="Describe the assignment requirements, instructions, and any specific guidelines..."
                className="min-h-[100px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assignment-files">Attach Files (Optional)</Label>
              <Input 
                id="assignment-files"
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.png,.jpeg"
              />
              <p className="text-xs text-muted-foreground">
                Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB each)
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <input type="checkbox" id="notify-students" defaultChecked />
              <Label htmlFor="notify-students">
                Send notification to students via app and WhatsApp
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateAssignmentDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                toast({
                  title: "Assignment Created",
                  description: "Assignment has been created and notifications sent to students.",
                })
                setCreateAssignmentDialog(false)
              }}
            >
              <ClipboardCheck className="h-4 w-4 mr-2" />
              Create Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mark Attendance Dialog */}
      <Dialog open={markAttendanceDialog} onOpenChange={setMarkAttendanceDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quick Attendance</DialogTitle>
            <DialogDescription>
              Mark attendance for your class (detailed attendance available in Attendance tab)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {teacherClasses && teacherClasses.length > 1 && (
              <div className="space-y-2">
                <Label>Select Class</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose class" />
                  </SelectTrigger>
                  <SelectContent>
                    {teacherClasses.map((cls: any) => (
                      <SelectItem key={cls.id} value={cls.id.toString()}>
                        {cls.name} ({cls.studentsCount} students)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                Use the Attendance tab for detailed marking. This is for quick updates.
              </p>
              <div className="grid gap-2 md:grid-cols-3">
                <Button variant="outline">Mark All Present</Button>
                <Button variant="outline">Previous Day Pattern</Button>
                <Button>Go to Attendance Tab</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}