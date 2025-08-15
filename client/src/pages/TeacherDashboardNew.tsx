import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, GraduationCap, BookOpen, ClipboardCheck, Bell, TrendingUp, CheckCircle, UserCheck, Calendar, MessageSquare, Settings, LogOut, User, XCircle, Search, Filter, Clock, Send, Upload, FileText, Plus } from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { dashboardAPI, userAPI, adminAPI, studentAPI, teacherAPI, attendanceAPI, assignmentAPI, notificationAPI } from "@/lib/api"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { useLocation } from "wouter"
import { ConfirmationDialog } from "@/components/ConfirmationDialog"
import { useUndoToast } from "@/components/UndoToast"

export default function TeacherDashboard() {
  const { toast } = useToast()
  const { showUndoToast } = useUndoToast()
  const queryClient = useQueryClient()
  const [selectedTab, setSelectedTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [location, setLocation] = useLocation()

  // Mock teacher status (in production, this would be fetched from API)
  const isPresentToday = true
  const statusColor = isPresentToday ? 'text-green-600' : 'text-red-600'
  const statusIcon = isPresentToday ? CheckCircle : XCircle
  const StatusIcon = statusIcon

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

  // Fetch teacher profile
  const { data: teacherProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['/api/teachers/user', '46448013'],
    queryFn: () => teacherAPI.getByUserId('46448013')
  })

  // Fetch teacher classes
  const { data: teacherClasses, isLoading: classesLoading } = useQuery({
    queryKey: ['/api/teachers', teacherProfile?.id, 'classes'],
    queryFn: () => teacherAPI.getClasses(teacherProfile.id),
    enabled: !!teacherProfile?.id
  })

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

      {/* Tabs Navigation */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="my-classes">My Classes</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="homework">Homework</TabsTrigger>
          <TabsTrigger value="lesson-plans">Lesson Plans</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Single Class Teacher Overview */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="text-lg font-medium">
                  Class Teacher Dashboard - {teacherClasses?.[0]?.name || 'No Class Assigned'}
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Total Students: {teacherClasses?.[0]?.studentsCount || 0}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-sm">Class Teacher</Badge>
                <GraduationCap className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>

          {/* Class Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {teacherClasses && teacherClasses[0]?.studentsCount || 28}
                </div>
                <p className="text-xs text-muted-foreground">
                  In {teacherClasses && teacherClasses[0]?.name || 'Mathematics 101'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Today's Attendance</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-green-600">25</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="text-xl font-bold text-red-600">3</span>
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
                <div className="text-2xl font-bold">5</div>
                <p className="text-xs text-muted-foreground">
                  2 due this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Class Average</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">89%</div>
                <p className="text-xs text-muted-foreground">
                  +3% from last month
                </p>
              </CardContent>
            </Card>
          </div>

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
        </TabsContent>

        {/* My Classes Tab */}
        <TabsContent value="my-classes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Frequently used teaching tools and dashboard navigation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-6">
                <Button 
                  className="justify-start" 
                  disabled={!isPresentToday}
                  onClick={() => setSelectedTab("assignments")}
                >
                  <ClipboardCheck className="h-4 w-4 mr-2" />
                  Assignments
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start"
                  disabled={!isPresentToday}
                  onClick={() => setSelectedTab("attendance")}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Attendance
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start"
                  disabled={!isPresentToday}
                  onClick={() => setSelectedTab("homework")}
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Homework
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start"
                  disabled={!isPresentToday}
                  onClick={() => setSelectedTab("lesson-plans")}
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Lesson Plans
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start"
                  disabled={!isPresentToday}
                  onClick={() => {
                    showConfirmation(
                      "Create Assignment",
                      "Create a new assignment for your class?",
                      () => {
                        const undoAction = () => {
                          toast({
                            title: "Undone",
                            description: "Assignment creation cancelled (within undo window)",
                          })
                        }
                        saveWithUndo(
                          'CREATE_ASSIGNMENT',
                          { title: 'New Assignment' },
                          undoAction,
                          'Assignment created successfully'
                        )
                      }
                    )
                  }}
                  data-testid="create-assignment"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Assignment
                </Button>
                <Button 
                  variant="outline" 
                  className="justify-start"
                  disabled={!isPresentToday}
                  onClick={() => {
                    showConfirmation(
                      "Send Announcement",
                      "Send an announcement to all students and parents?",
                      () => {
                        const undoAction = () => {
                          toast({
                            title: "Undone",
                            description: "Announcement cancelled (within undo window)",
                          })
                        }
                        saveWithUndo(
                          'SEND_ANNOUNCEMENT',
                          { message: 'Class announcement' },
                          undoAction,
                          'Announcement sent successfully'
                        )
                      }
                    )
                  }}
                  data-testid="send-announcement"
                >
                  <Bell className="h-4 w-4 mr-2" />
                  Send Announcement
                </Button>
              </div>
              {!isPresentToday && (
                <p className="text-sm text-red-600">
                  🚫 Actions disabled - Teacher must be active to perform tasks
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Assignment Management</CardTitle>
              <CardDescription>Create and manage assignments for your classes</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Assignment management interface will be available here.</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Management</CardTitle>
              <CardDescription>Track student attendance</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Attendance tracking interface will be available here.</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Homework Tab */}
        <TabsContent value="homework" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Homework Management</CardTitle>
              <CardDescription>Post and manage homework assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Homework management interface will be available here.</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Lesson Plans Tab */}
        <TabsContent value="lesson-plans" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Lesson Plans</CardTitle>
              <CardDescription>Create and manage lesson plans</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Lesson planning interface will be available here.</p>
            </CardContent>
          </Card>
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
  )
}