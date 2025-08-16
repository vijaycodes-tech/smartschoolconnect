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
import { Users, BookOpen, ClipboardCheck, Calendar, MessageSquare, TrendingUp, Clock, CheckCircle, LogOut, User, XCircle, Search, Filter, Upload, Send, GraduationCap, ShieldCheck, Star, ThumbsUp, Plus, FileText, Bell, Zap, BarChart3, Award, Settings } from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { teacherAPI, assignmentAPI, attendanceAPI, studentAPI } from "@/lib/api"
import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { useLocation, Link } from "wouter"
import { ConfirmationDialog } from "@/components/ConfirmationDialog"
import { useUndoToast } from "@/components/UndoToast"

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
  const { showUndoToast } = useUndoToast()
  const queryClient = useQueryClient()
  const [selectedTab, setSelectedTab] = useState("classes")
  const [searchQuery, setSearchQuery] = useState("")
  const [location, setLocation] = useLocation()
  const [searchResults, setSearchResults] = useState(null)
  const [createAssignmentDialog, setCreateAssignmentDialog] = useState(false)
  const [markAttendanceDialog, setMarkAttendanceDialog] = useState(false)
  const [communicationDialog, setCommunicationDialog] = useState(false)
  const [createExamDialog, setCreateExamDialog] = useState(false)
  const [progressReportDialog, setProgressReportDialog] = useState(false)
  const [parentMeetingDialog, setParentMeetingDialog] = useState(false)
  const [resourceLibraryDialog, setResourceLibraryDialog] = useState(false)
  const [attendanceMode, setAttendanceMode] = useState<'daily' | 'per-class'>('per-class')
  const [selectedClass, setSelectedClass] = useState<string>('')
  const [selectedPeriod, setSelectedPeriod] = useState<string>('')
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [selectedClassDashboard, setSelectedClassDashboard] = useState<string>('')
  const [activeClassTab, setActiveClassTab] = useState<string>('')
  

  
  // Confirmation dialog states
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
  
  // Undo action state
  const [lastAction, setLastAction] = useState<{
    type: string
    data: any
    undoAction: () => void
  } | null>(null)
  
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

  // Helper functions for confirmations and undo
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
    setLastAction({ type: actionType, data, undoAction })
    showUndoToast({
      message: successMessage,
      onUndo: undoAction
    })
  }

  // Create assignment mutation
  const createAssignmentMutation = useMutation({
    mutationFn: (assignmentData: any) => assignmentAPI.createAssignment(assignmentData),
    onSuccess: (newAssignment, assignmentData) => {
      const undoAction = () => {
        // In real implementation, you'd call delete API
        queryClient.setQueryData(['/api/assignments/teacher', teacherProfile?.id], (old: any) => 
          old ? old.filter((a: any) => a.id !== newAssignment.id) : []
        )
        toast({
          title: "Undone",
          description: "Assignment creation was undone",
        })
      }
      
      saveWithUndo(
        'CREATE_ASSIGNMENT',
        assignmentData,
        undoAction,
        `Assignment "${assignmentData.title}" created successfully`
      )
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
    <div className="min-h-screen dashboard-layout">
      <div className="space-y-6 p-6">
      {/* Header with Status and Search */}
      <div className="space-y-4 animate-fade-in">
        <div className="flex justify-between items-center bg-gradient-to-r from-white to-blue-50 rounded-xl p-6 shadow-professional border border-blue-100">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Teacher Dashboard - {teacherProfile?.firstName} {teacherProfile?.lastName}
                </h1>
              </div>
              <div className="flex items-center gap-3 mt-3">
                <StatusIcon className={`h-4 w-4 ${statusColor} transition-all duration-300`} />
                <Badge variant={isPresentToday ? "default" : "destructive"} className="text-xs px-3 py-1 shadow-sm">
                  {isPresentToday ? "Active" : "Inactive"}
                </Badge>
                <span className="text-sm text-gray-500">•</span>
                <span className="text-sm text-gray-600 font-medium">Professional Teacher Portal</span>
              </div>
            </div>
          </div>
        <div className="flex items-center space-x-3">
          <Button className="btn-professional shadow-sm">
            <Clock className="h-4 w-4 mr-2" />
            Schedule
          </Button>
          <Button variant="outline" className="shadow-sm">
            <MessageSquare className="h-4 w-4 mr-2" />
            Messages
          </Button>
          <Button 
            variant="destructive" 
            size="sm"
            className="shadow-sm"
            onClick={() => window.location.href = '/api/logout'}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
          </div>
        </div>
        
        {/* Universal Search Panel */}
        <Card className="card-hover shadow-professional animate-slide-in">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-lg">
            <CardTitle className="flex items-center gap-2 text-gray-800">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Search className="h-5 w-5 text-blue-600" />
              </div>
              Student & Teacher Search
            </CardTitle>
            <CardDescription className="text-gray-600">Search by Student ID, Student Name, Teacher ID, or Teacher Name</CardDescription>
          </CardHeader>
          <CardContent className="bg-white">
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

      {/* Single Class Teacher Overview */}
      <Card className="mb-6 card-hover animate-fade-in">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
          <div>
            <CardTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-blue-600" />
              Welcome back, {teacherProfile?.firstName} {teacherProfile?.lastName}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-2 flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4 text-blue-500" />
                <span className="font-semibold">{teacherClasses?.[0]?.studentsCount || 0}</span> Students
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-4 w-4 text-green-500" />
                {teacherClasses?.[0]?.name || 'No Class Assigned'}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-amber-500" />
                {attendanceMode === 'daily' ? 'Daily Mode' : 'Period Mode'}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1 text-sm font-medium">
              Class Teacher
            </Badge>
            <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Single Class Dashboard - Always Active */}
      {teacherClasses && teacherClasses.length > 0 && (
        <div className="space-y-6">


          {/* Class Stats Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="card-hover animate-scale-in border-l-4 border-l-blue-500">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Students</CardTitle>
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {teacherClasses && teacherClasses[0]?.studentsCount || 28}
                </div>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <BookOpen className="h-3 w-3" />
                  {teacherClasses && teacherClasses[0]?.name || '10th Standard'}
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover animate-scale-in border-l-4 border-l-green-500" style={{animationDelay: '0.1s'}}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {attendanceMode === 'daily' ? "Today's Attendance" : "Current Period Attendance"}
                </CardTitle>
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-3xl font-bold text-green-600">25</span>
                  <span className="text-gray-400 text-lg">/</span>
                  <span className="text-3xl font-bold text-red-500">3</span>
                </div>
                <p className="text-xs text-gray-500">
                  Present/Absent
                </p>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                  <div className="bg-green-500 h-1.5 rounded-full transition-all duration-500" style={{width: '89%'}}></div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-hover animate-scale-in border-l-4 border-l-purple-500" style={{animationDelay: '0.2s'}}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Class Assignments</CardTitle>
                <div className="p-2 bg-purple-100 rounded-lg">
                  <ClipboardCheck className="h-4 w-4 text-purple-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">5</div>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  2 due this week
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover animate-scale-in border-l-4 border-l-amber-500" style={{animationDelay: '0.3s'}}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Class Average</CardTitle>
                <div className="p-2 bg-amber-100 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-amber-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">89%</div>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  +3% from last month
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* No Class Assigned State */}
      {(!teacherClasses || teacherClasses.length === 0) && (
        <Card className="p-8 text-center">
          <GraduationCap className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Class Assigned</h3>
          <p className="text-muted-foreground mb-4">
            You are not currently assigned as a class teacher. Please contact the administrator to get assigned to a class.
          </p>
        </Card>
      )}

      {/* Quick Actions Section - Enhanced */}
      <Card className="animate-slide-in card-hover">
        <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-t-lg">
          <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Zap className="h-5 w-5 text-blue-600" />
            Quick Actions
          </CardTitle>
          <CardDescription className="text-gray-600">Essential daily teaching tools and classroom management features</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            <Button 
              className="w-full" 
              data-testid="button-create-assignment"
              onClick={() => showConfirmation(
                "Create New Assignment",
                "Create and distribute a new assignment to your students.",
                () => {
                  setCreateAssignmentDialog(true)
                  toast({ title: "Assignment Creator", description: "Opening assignment creation form..." })
                }
              )}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Assignment
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full" 
              data-testid="button-mark-attendance"
              onClick={() => showConfirmation(
                "Mark Attendance",
                "Record student attendance for today's classes.",
                () => {
                  setMarkAttendanceDialog(true)
                  toast({ title: "Attendance", description: "Opening attendance marking system..." })
                }
              )}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark Attendance
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full" 
              data-testid="button-grade-assignments"
              onClick={() => showConfirmation(
                "Grade Assignments",
                "Review and grade submitted student assignments.",
                () => {
                  setSelectedTab("assignments")
                  toast({ title: "Grading", description: "Loading assignments for grading..." })
                }
              )}
            >
              <ClipboardCheck className="h-4 w-4 mr-2" />
              Grade Assignments
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full" 
              data-testid="button-lesson-plan"
              onClick={() => showConfirmation(
                "Create Lesson Plan",
                "Develop and organize lesson plans for your classes.",
                () => {
                  setSelectedTab("lesson-plans")
                  toast({ title: "Lesson Planning", description: "Opening lesson plan creator..." })
                }
              )}
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Lesson Plans
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full" 
              data-testid="button-parent-communication"
              onClick={() => showConfirmation(
                "Parent Communication",
                "Send messages and updates to parents.",
                () => {
                  setSelectedTab("parent-messages")
                  setCommunicationDialog(true)
                  toast({ title: "Parent Communication", description: "Opening messaging system..." })
                }
              )}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Parent Messages
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full" 
              data-testid="button-class-analytics"
              onClick={() => showConfirmation(
                "Class Analytics",
                "View detailed performance analytics for your classes.",
                () => {
                  setSelectedTab("analytics")
                  toast({ title: "Analytics", description: "Loading class performance data..." })
                }
              )}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Class Analytics
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full" 
              data-testid="button-homework-assign"
              onClick={() => showConfirmation(
                "Assign Homework",
                "Create and assign homework tasks to students.",
                () => {
                  setSelectedTab("homework")
                  toast({ title: "Homework", description: "Opening homework assignment system..." })
                }
              )}
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Assign Homework
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full" 
              data-testid="button-parent-meetings"
              onClick={() => showConfirmation(
                "Schedule Parent Meetings",
                "Organize parent-teacher conference meetings.",
                () => {
                  setSelectedTab("parent-messages")
                  setParentMeetingDialog(true)
                  toast({ title: "Parent Meetings", description: "Opening meeting scheduler..." })
                }
              )}
            >
              <Users className="h-4 w-4 mr-2" />
              Parent Meetings
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full" 
              data-testid="button-resource-library"
              onClick={() => showConfirmation(
                "Teaching Resources",
                "Access teaching materials and resource library.",
                () => {
                  setSelectedTab("lesson-plans")
                  setResourceLibraryDialog(true)
                  toast({ title: "Resource Library", description: "Opening teaching resources..." })
                  showUndoToast({ message: "Resource access", onUndo: () => toast({ title: "Undone", description: "Resource access was closed." }) })
                }
              )}
            >
              <Upload className="h-4 w-4 mr-2" />
              Resources
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full" 
              data-testid="button-classroom-management"
              onClick={() => showConfirmation(
                "Classroom Management",
                "Access classroom management tools and seating arrangements.",
                () => {
                  toast({ title: "Classroom Management", description: "Loading classroom tools..." })
                  showUndoToast({ message: "Classroom management access", onUndo: () => toast({ title: "Undone", description: "Classroom tools were closed." }) })
                }
              )}
            >
              <ShieldCheck className="h-4 w-4 mr-2" />
              Classroom Tools
            </Button>
            
            <Link href="/exam-management">
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700 text-white" 
                data-testid="button-exam-management"
              >
                <FileText className="h-4 w-4 mr-2" />
                Exam Management
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Main Dashboard Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6 animate-fade-in">
        <div className="bg-white rounded-xl border shadow-sm p-2">
          <TabsList className="grid w-full grid-cols-9 bg-gray-50 rounded-lg p-1">
            <TabsTrigger 
              value="classes"
              className="btn-professional tab-indicator data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md transition-all duration-300 font-medium text-sm"
            >
              <GraduationCap className="h-4 w-4 mr-1" />
              My Classes
            </TabsTrigger>
            <TabsTrigger 
              value="assignments"
              className="btn-professional tab-indicator data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md transition-all duration-300 font-medium text-sm"
            >
              <FileText className="h-4 w-4 mr-1" />
              Assignments
            </TabsTrigger>
            <TabsTrigger 
              value="attendance"
              className="btn-professional tab-indicator data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md transition-all duration-300 font-medium text-sm"
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Attendance
            </TabsTrigger>
            <TabsTrigger 
              value="homework"
              className="btn-professional tab-indicator data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md transition-all duration-300 font-medium text-sm"
            >
              <BookOpen className="h-4 w-4 mr-1" />
              Homework
            </TabsTrigger>
            <TabsTrigger 
              value="analytics"
              className="btn-professional tab-indicator data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md transition-all duration-300 font-medium text-sm"
            >
              <BarChart3 className="h-4 w-4 mr-1" />
              Analytics
            </TabsTrigger>
            <TabsTrigger 
              value="lesson-plans"
              className="btn-professional tab-indicator data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md transition-all duration-300 font-medium text-sm"
            >
              <Calendar className="h-4 w-4 mr-1" />
              Lesson Plans
            </TabsTrigger>
            <TabsTrigger 
              value="parent-messages"
              className="btn-professional tab-indicator data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md transition-all duration-300 font-medium text-sm"
            >
              <MessageSquare className="h-4 w-4 mr-1" />
              Parent Messages
            </TabsTrigger>
            <TabsTrigger 
              value="profile"
              className="btn-professional tab-indicator data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md transition-all duration-300 font-medium text-sm"
            >
              <User className="h-4 w-4 mr-1" />
              Profile
            </TabsTrigger>
            <TabsTrigger 
              value="dashboard-access"
              className="btn-professional tab-indicator data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md transition-all duration-300 font-medium text-sm"
            >
              <Settings className="h-4 w-4 mr-1" />
              Dashboard Access
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Classes Tab */}
        <TabsContent value="classes" className="space-y-4">
          {/* Professional Development & Goals */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  Professional Development
                </CardTitle>
                <CardDescription>Your teaching growth journey</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Classroom Management Course</span>
                  <Badge className="bg-green-100 text-green-800">Completed</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Digital Teaching Methods</span>
                  <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Assessment Strategies</span>
                  <Badge variant="outline">Upcoming</Badge>
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">
                    <strong>Next Goal:</strong> Complete 2 more courses to earn Master Teacher certification
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Teaching Impact
                </CardTitle>
                <CardDescription>Your influence on student success</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">92%</div>
                  <p className="text-sm text-muted-foreground">Student Pass Rate</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">+15%</div>
                  <p className="text-sm text-muted-foreground">Improvement This Year</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">28</div>
                  <p className="text-sm text-muted-foreground">Students Mentored</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-orange-500" />
                  This Week's Goals
                </CardTitle>
                <CardDescription>Track your weekly objectives</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Grade all math assignments</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Conduct parent meetings</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-gray-400" />
                  <span className="text-sm">Plan science experiments</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-gray-400" />
                  <span className="text-sm">Update lesson plans</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Teacher Profile & Recognition Section */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Teacher R&R Badges */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  Teacher Recognition & Rewards
                </CardTitle>
                <CardDescription>Your achievements and badges earned</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <div className="flex items-center justify-between p-2 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">⭐</span>
                      <span className="font-medium text-yellow-800">Star Teacher</span>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">Earned</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📚</span>
                      <span className="font-medium text-blue-800">Excellence in Teaching</span>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">Earned</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🎯</span>
                      <span className="font-medium text-green-800">100% Attendance Week</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Earned</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">💡</span>
                      <span className="font-medium text-purple-800">Innovation Leader</span>
                    </div>
                    <Badge variant="outline" className="text-purple-600">In Progress</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Teacher Feedback Ratings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ThumbsUp className="h-5 w-5 text-green-500" />
                  Feedback & Ratings
                </CardTitle>
                <CardDescription>Parent and student feedback on your teaching</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-green-600 mb-2">4.8/5.0</div>
                  <div className="flex justify-center gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">Based on 24 reviews this month</p>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Teaching Quality</span>
                    <span className="text-sm font-medium">4.9/5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Communication</span>
                    <span className="text-sm font-medium">4.8/5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Helpfulness</span>
                    <span className="text-sm font-medium">4.7/5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Class Management</span>
                    <span className="text-sm font-medium">4.9/5</span>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700">
                    <strong>Recent Feedback:</strong> "Excellent teacher! My child loves mathematics now." - Parent
                  </p>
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
                /* Daily Attendance - Single Class Only */
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Class</Label>
                    <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="font-medium">{teacherClasses && teacherClasses[0]?.name || '10th Standard'}</div>
                      <div className="text-sm text-muted-foreground">
                        {teacherClasses && teacherClasses[0]?.studentsCount || 25} students
                      </div>
                    </div>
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
                /* Per-Class Attendance - Single Class with Period Selection */
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="space-y-2">
                    <Label>Class</Label>
                    <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="font-medium">{teacherClasses && teacherClasses[0]?.name || '10th Standard'}</div>
                      <div className="text-sm text-muted-foreground">
                        {teacherClasses && teacherClasses[0]?.studentsCount || 25} students
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Period Name</Label>
                    <Input 
                      placeholder="e.g., Mathematics, Physics"
                      className="border border-gray-300"
                    />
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
                      const attendanceType = attendanceMode === 'daily' ? 'Daily' : 'Period-specific'
                      const className = teacherClasses?.find((c: any) => c.id.toString() === selectedClass)?.name || 'Selected Class'
                      
                      showConfirmation(
                        `Save ${attendanceType} Attendance`,
                        `Are you sure you want to save attendance for ${className}? Parents will be notified of any absences.`,
                        () => {
                          const undoAction = () => {
                            toast({
                              title: "Undone",
                              description: `${attendanceType} attendance changes reverted`,
                            })
                          }
                          saveWithUndo(
                            'SAVE_ATTENDANCE',
                            { class: className, date: selectedDate, mode: attendanceMode },
                            undoAction,
                            `${attendanceType} attendance saved for ${className}`
                          )
                        }
                      )
                    }}
                    data-testid="save-attendance"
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
                  <Button 
                    disabled={!isPresentToday}
                    onClick={() => {
                      const homeworkText = (document.getElementById('homework-message') as HTMLTextAreaElement)?.value
                      if (!homeworkText?.trim()) {
                        toast({
                          title: "Error",
                          description: "Please enter homework message before sending",
                          variant: "destructive"
                        })
                        return
                      }
                      
                      showConfirmation(
                        "Send Homework",
                        `Send homework to all students via app and WhatsApp? This will reach ${teacherClasses?.[0]?.studentsCount || 'all'} students.`,
                        () => {
                          const undoAction = () => {
                            toast({
                              title: "Undone",
                              description: "Homework message sending cancelled (if possible)",
                            })
                          }
                          saveWithUndo(
                            'SEND_HOMEWORK',
                            { message: homeworkText, recipients: teacherClasses?.[0]?.studentsCount || 0 },
                            undoAction,
                            "Homework sent to students via app and WhatsApp"
                          )
                        }
                      )
                    }}
                    data-testid="send-homework"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Send to App & WhatsApp
                  </Button>
                  <Button 
                    variant="outline" 
                    disabled={!isPresentToday}
                    onClick={() => {
                      const homeworkText = (document.getElementById('homework-message') as HTMLTextAreaElement)?.value
                      if (!homeworkText?.trim()) {
                        toast({
                          title: "Error",
                          description: "Please enter homework message before saving",
                          variant: "destructive"
                        })
                        return
                      }
                      
                      showConfirmation(
                        "Save Draft",
                        "Save homework message as draft? You can send it later.",
                        () => {
                          const undoAction = () => {
                            toast({
                              title: "Undone",
                              description: "Draft deleted",
                            })
                          }
                          saveWithUndo(
                            'SAVE_HOMEWORK_DRAFT',
                            { message: homeworkText },
                            undoAction,
                            "Homework saved as draft"
                          )
                        }
                      )
                    }}
                    data-testid="save-homework-draft"
                  >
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

        {/* Lesson Plans Tab */}
        <TabsContent value="lesson-plans" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Create New Lesson Plan */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  Create Lesson Plan
                </CardTitle>
                <CardDescription>Plan and organize your teaching materials</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mathematics">Mathematics</SelectItem>
                      <SelectItem value="science">Science</SelectItem>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="social-studies">Social Studies</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Topic</Label>
                  <Input placeholder="e.g., Quadratic Equations" />
                </div>

                <div className="space-y-2">
                  <Label>Duration</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="45">45 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="90">1.5 hours</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Learning Objectives</Label>
                  <Textarea placeholder="What students will learn by the end of this lesson..." />
                </div>

                <Button 
                  className="w-full"
                  onClick={() => {
                    showConfirmation(
                      "Create Lesson Plan",
                      "Create this lesson plan and save it to your teaching materials?",
                      () => {
                        const undoAction = () => {
                          toast({
                            title: "Undone",
                            description: "Lesson plan deleted",
                          })
                        }
                        saveWithUndo(
                          'CREATE_LESSON_PLAN',
                          { subject: 'Selected Subject', topic: 'New Topic' },
                          undoAction,
                          "Lesson plan created and saved to materials"
                        )
                      }
                    )
                  }}
                  data-testid="create-lesson-plan"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Create Lesson Plan
                </Button>
              </CardContent>
            </Card>

            {/* Recent Lesson Plans */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Lesson Plans</CardTitle>
                <CardDescription>Your recently created and upcoming lessons</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium">Quadratic Equations</h4>
                      <p className="text-sm text-muted-foreground">Mathematics • 45 minutes</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Ready</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Solve quadratic equations using factoring and the quadratic formula
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">Edit</Button>
                    <Button size="sm" variant="outline">Use Today</Button>
                  </div>
                </div>

                <div className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium">Photosynthesis Process</h4>
                      <p className="text-sm text-muted-foreground">Science • 60 minutes</p>
                    </div>
                    <Badge variant="outline">Draft</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Understanding how plants make food from sunlight
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">Continue</Button>
                  </div>
                </div>

                <div className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium">Essay Writing Skills</h4>
                      <p className="text-sm text-muted-foreground">English • 90 minutes</p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">Used</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Structure and organization of persuasive essays
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">Reuse</Button>
                    <Button size="sm" variant="outline">Archive</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Lesson Plan Templates */}
          <Card>
            <CardHeader>
              <CardTitle>Lesson Plan Templates</CardTitle>
              <CardDescription>Quick start templates for different subjects and activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <div className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer">
                  <div className="text-center">
                    <BookOpen className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                    <h4 className="font-medium">Math Problem Solving</h4>
                    <p className="text-xs text-muted-foreground mt-1">Step-by-step approach</p>
                  </div>
                </div>
                <div className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer">
                  <div className="text-center">
                    <BookOpen className="h-8 w-8 mx-auto text-green-500 mb-2" />
                    <h4 className="font-medium">Science Experiment</h4>
                    <p className="text-xs text-muted-foreground mt-1">Hands-on learning</p>
                  </div>
                </div>
                <div className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer">
                  <div className="text-center">
                    <BookOpen className="h-8 w-8 mx-auto text-purple-500 mb-2" />
                    <h4 className="font-medium">Reading Comprehension</h4>
                    <p className="text-xs text-muted-foreground mt-1">Text analysis skills</p>
                  </div>
                </div>
                <div className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer">
                  <div className="text-center">
                    <BookOpen className="h-8 w-8 mx-auto text-orange-500 mb-2" />
                    <h4 className="font-medium">Group Discussion</h4>
                    <p className="text-xs text-muted-foreground mt-1">Interactive learning</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Class Performance Overview */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Class Performance Analytics</CardTitle>
                <CardDescription>Academic performance trends and insights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">89%</div>
                    <p className="text-sm text-muted-foreground">Average Grade</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">92%</div>
                    <p className="text-sm text-muted-foreground">Attendance Rate</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">85%</div>
                    <p className="text-sm text-muted-foreground">Assignment Completion</p>
                  </div>
                </div>
                
                {/* Progress Chart */}
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-3">Monthly Performance Trend</h4>
                  <div className="flex items-end space-x-2 h-24">
                    <div className="bg-blue-200 w-8 h-16 rounded-t"></div>
                    <div className="bg-blue-300 w-8 h-20 rounded-t"></div>
                    <div className="bg-blue-400 w-8 h-18 rounded-t"></div>
                    <div className="bg-blue-500 w-8 h-22 rounded-t"></div>
                    <div className="bg-blue-600 w-8 h-24 rounded-t"></div>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>Jan</span>
                    <span>Feb</span>
                    <span>Mar</span>
                    <span>Apr</span>
                    <span>May</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Performers */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
                <CardDescription>Students excelling this month</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Badge className="bg-yellow-100 text-yellow-800">🥇</Badge>
                  <div>
                    <div className="text-sm font-medium">Arjun Sharma</div>
                    <div className="text-xs text-muted-foreground">97% Average</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className="bg-gray-100 text-gray-800">🥈</Badge>
                  <div>
                    <div className="text-sm font-medium">Priya Patel</div>
                    <div className="text-xs text-muted-foreground">94% Average</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className="bg-amber-100 text-amber-800">🥉</Badge>
                  <div>
                    <div className="text-sm font-medium">Rajesh Kumar</div>
                    <div className="text-xs text-muted-foreground">91% Average</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Attendance Analytics */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Attendance Analytics</CardTitle>
                <CardDescription>Daily and weekly attendance patterns</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2">Weekly Attendance</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Monday</span>
                        <span className="text-sm font-medium">28/28</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Tuesday</span>
                        <span className="text-sm font-medium">26/28</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Wednesday</span>
                        <span className="text-sm font-medium">27/28</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Thursday</span>
                        <span className="text-sm font-medium">25/28</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Friday</span>
                        <span className="text-sm font-medium">28/28</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Students Needing Attention</h4>
                    <div className="space-y-2">
                      <div className="text-sm">
                        <span className="font-medium text-red-600">Neha Gupta</span> - 3 absences this week
                      </div>
                      <div className="text-sm">
                        <span className="font-medium text-orange-600">Vikram Singh</span> - 2 absences this week
                      </div>
                      <div className="text-sm">
                        <span className="font-medium text-green-600">All Others</span> - Good attendance
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Assignment Analytics */}
            <Card>
              <CardHeader>
                <CardTitle>Assignment Insights</CardTitle>
                <CardDescription>Completion and performance data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm">
                    <span>Math Quiz 1</span>
                    <span>24/28</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: '86%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span>Science Project</span>
                    <span>22/28</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '79%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span>English Essay</span>
                    <span>26/28</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '93%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Teacher Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Professional Development */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  Professional Development
                </CardTitle>
                <CardDescription>Your teaching growth journey</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Classroom Management Course</span>
                    <Badge className="bg-green-100 text-green-800">Completed</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Digital Teaching Methods</span>
                    <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Assessment Strategies</span>
                    <Badge variant="outline">Upcoming</Badge>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">
                    <strong>Next Goal:</strong> Complete 2 more courses to earn Master Teacher certification
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Teaching Impact */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Teaching Impact
                </CardTitle>
                <CardDescription>Your influence on student success</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">92%</div>
                  <div className="text-sm text-gray-600">Student Pass Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">+15%</div>
                  <div className="text-sm text-gray-600">Improvement This Year</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-purple-600">28</div>
                  <div className="text-sm text-gray-600">Students Mentored</div>
                </div>
              </CardContent>
            </Card>

            {/* This Week's Goals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-orange-500" />
                  This Week's Goals
                </CardTitle>
                <CardDescription>Track your weekly teaching objectives</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Grade all math assignments</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Conduct parent meetings</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Plan science experiments</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Update lesson plans</span>
                </div>
              </CardContent>
            </Card>

            {/* Teacher Recognition & Rewards */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-500" />
                  Teacher Recognition & Rewards
                </CardTitle>
                <CardDescription>Your achievements and badges earned</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">Star Teacher</span>
                  </div>
                  <Badge className="bg-yellow-100 text-yellow-800">Earned</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Excellence in Teaching</span>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">Earned</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">100% Attendance Week</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Earned</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <ThumbsUp className="h-4 w-4 text-purple-500" />
                    <span className="text-sm">Innovation Leader</span>
                  </div>
                  <Badge className="bg-purple-100 text-purple-800">In Progress</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Feedback & Ratings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ThumbsUp className="h-5 w-5 text-green-500" />
                Feedback & Ratings
              </CardTitle>
              <CardDescription>Parent and student feedback on your teaching</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-600">4.8/5.0</div>
                  <div className="text-sm text-gray-600 mt-1">Based on 24 reviews this month</div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Teaching Quality</span>
                    <span className="text-sm font-medium">4.9/5</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Communication</span>
                    <span className="text-sm font-medium">4.8/5</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Helpfulness</span>
                    <span className="text-sm font-medium">4.7/5</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Class Management</span>
                    <span className="text-sm font-medium">4.9/5</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-700">
                  <strong>Recent Feedback:</strong> "Excellent teacher! My child loves mathematics now." - Parent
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
                const assignmentData = {
                  title: (document.getElementById('assignment-title') as HTMLInputElement)?.value || 'New Assignment',
                  subject: 'Mathematics', // Would get from form
                  dueDate: new Date().toISOString(),
                  teacherId: teacherProfile?.id
                }
                
                showConfirmation(
                  "Create Assignment",
                  `Are you sure you want to create "${assignmentData.title}" and send notifications to students?`,
                  () => {
                    createAssignmentMutation.mutate(assignmentData)
                    setCreateAssignmentDialog(false)
                  }
                )
              }}
              data-testid="create-assignment-submit"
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
                <Button 
                  variant="outline"
                  onClick={() => {
                    showConfirmation(
                      "Mark All Present",
                      "This will mark all students as present for today. Are you sure?",
                      () => {
                        const undoAction = () => {
                          toast({
                            title: "Undone",
                            description: "All students marked as absent again",
                          })
                        }
                        saveWithUndo(
                          'MARK_ALL_PRESENT',
                          { date: new Date().toISOString() },
                          undoAction,
                          "All students marked as present for today"
                        )
                        setMarkAttendanceDialog(false)
                      }
                    )
                  }}
                  data-testid="mark-all-present"
                >
                  Mark All Present
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    showConfirmation(
                      "Use Previous Day Pattern",
                      "This will copy yesterday's attendance pattern. Are you sure?",
                      () => {
                        const undoAction = () => {
                          toast({
                            title: "Undone",
                            description: "Previous day pattern reverted",
                          })
                        }
                        saveWithUndo(
                          'COPY_PREVIOUS_PATTERN',
                          { date: new Date().toISOString() },
                          undoAction,
                          "Previous day attendance pattern applied"
                        )
                        setMarkAttendanceDialog(false)
                      }
                    )
                  }}
                  data-testid="copy-previous-pattern"
                >
                  Previous Day Pattern
                </Button>
                <Button onClick={() => {
                  setMarkAttendanceDialog(false)
                  setSelectedTab("attendance")
                }}>
                  Go to Attendance Tab
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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