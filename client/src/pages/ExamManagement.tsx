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
import { 
  FileText, 
  Edit, 
  Save, 
  Download, 
  Send, 
  CheckCircle, 
  Clock, 
  Users, 
  BookOpen, 
  Award, 
  TrendingUp,
  Plus,
  Search,
  Filter,
  Calendar,
  Upload,
  Eye,
  BarChart3,
  XCircle,
  AlertTriangle,
  Target
} from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

interface ExamType {
  id: string;
  name: string;
  code: string;
  weightage: number;
  academicYear: string;
}

interface Exam {
  id: string;
  examTypeId: string;
  examTypeName: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  className: string;
  examDate: string;
  maxMarks: number;
  duration: number;
  status: 'scheduled' | 'conducted' | 'marks_entered';
}

interface StudentMark {
  id: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  marksObtained: number;
  maxMarks: number;
  grade: string;
  remarks: string;
}

interface ProgressReport {
  id: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  examTypeId: string;
  examTypeName: string;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  overallGrade: string;
  status: 'draft' | 'finalized' | 'sent_to_parent' | 'acknowledged';
  generatedAt: string;
}

export default function ExamManagement() {
  const { user } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [selectedTab, setSelectedTab] = useState("workflow")
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [marksDialog, setMarksDialog] = useState(false)
  const [reportsDialog, setReportsDialog] = useState(false)
  const [studentReportDialog, setStudentReportDialog] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<any>(null)
  const [selectedExamType, setSelectedExamType] = useState<string>("")
  const [marksData, setMarksData] = useState<StudentMark[]>([])
  const [studentCompleteMarks, setStudentCompleteMarks] = useState<any[]>([])

  // Fetch teacher profile
  const { data: teacherProfile } = useQuery({
    queryKey: ['/api/teachers/user', user?.id],
    enabled: !!user?.id,
  })

  // Fetch exam types
  const { data: examTypes = [] } = useQuery<ExamType[]>({
    queryKey: ['/api/exam-types'],
  })

  // Fetch teacher's exams
  const { data: exams = [] } = useQuery<Exam[]>({
    queryKey: ['/api/exams/teacher', (teacherProfile as any)?.id],
    enabled: !!(teacherProfile as any)?.id,
  })

  // Fetch progress reports
  const { data: progressReports = [] } = useQuery<ProgressReport[]>({
    queryKey: ['/api/progress-reports/class', '1'], // Mock class ID
  })

  // Marks entry mutation
  const marksMutation = useMutation({
    mutationFn: async (data: { examId: string; studentMarks: any[] }) => {
      const response = await fetch(`/api/exams/${data.examId}/marks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentMarks: data.studentMarks }),
      })
      if (!response.ok) throw new Error('Failed to save marks')
      return response.json()
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Marks saved successfully",
      })
      setMarksDialog(false)
      queryClient.invalidateQueries({ queryKey: ['/api/exams'] })
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save marks",
        variant: "destructive",
      })
    }
  })

  // Progress report generation mutation
  const generateReportMutation = useMutation({
    mutationFn: async (data: { studentId: string; examTypeId: string; classId: string }) => {
      const response = await fetch('/api/progress-reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error('Failed to generate report')
      return response.json()
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Progress report generated successfully",
      })
      queryClient.invalidateQueries({ queryKey: ['/api/progress-reports'] })
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate report",
        variant: "destructive",
      })
    }
  })

  const handleMarksEntry = async (examId: string) => {
    try {
      const response = await fetch(`/api/exams/${examId}/marks`)
      const marks = await response.json()
      setMarksData(marks)
      setSelectedExam(exams.find(e => e.id === examId) || null)
      setMarksDialog(true)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load student marks",
        variant: "destructive",
      })
    }
  }

  const saveMarks = () => {
    if (!selectedExam) return
    
    const studentMarks = marksData.map(mark => ({
      studentId: mark.studentId,
      marksObtained: mark.marksObtained,
      grade: mark.grade,
      remarks: mark.remarks
    }))

    marksMutation.mutate({
      examId: selectedExam.id,
      studentMarks
    })
  }

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { variant: "secondary" | "default", label: string }> = {
      scheduled: { variant: "secondary" as const, label: "Scheduled" },
      conducted: { variant: "default" as const, label: "Conducted" },
      marks_entered: { variant: "default" as const, label: "Marks Entered" },
      draft: { variant: "secondary" as const, label: "Draft" },
      finalized: { variant: "default" as const, label: "Finalized" },
      sent_to_parent: { variant: "default" as const, label: "Sent to Parent" },
      acknowledged: { variant: "default" as const, label: "Acknowledged" }
    }
    const config = statusMap[status] || { variant: "secondary" as const, label: status }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  return (
    <div className="min-h-screen dashboard-layout p-6 space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <div className="bg-gradient-to-r from-white to-blue-50 rounded-xl p-6 shadow-professional border border-blue-100">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Exam Management & Progress Reports
                </h1>
              </div>
              <p className="text-gray-600 mt-2">Digital exam marks entry and progress report generation system</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button className="btn-professional shadow-sm">
                <Plus className="h-4 w-4 mr-2" />
                Schedule Exam
              </Button>
              <Button variant="outline" className="shadow-sm">
                <Download className="h-4 w-4 mr-2" />
                Export Reports
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="animate-slide-in">
        <TabsList className="grid w-full grid-cols-5 mb-6">
          <TabsTrigger value="workflow" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Workflow
          </TabsTrigger>
          <TabsTrigger value="marks" className="flex items-center gap-2">
            <Edit className="h-4 w-4" />
            Marks Entry
          </TabsTrigger>
          <TabsTrigger value="student-reports" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Student Reports
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Progress Reports
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Workflow Tab - Explaining the Complete Process */}
        <TabsContent value="workflow" className="tab-content">
          <div className="grid gap-6">
            {/* Overview Card */}
            <Card className="shadow-professional border-l-4 border-l-blue-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  Digital Exam Marks & Progress Reports Workflow
                </CardTitle>
                <CardDescription>
                  Understanding how marks flow from individual subject teachers to complete student progress reports
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Step-by-Step Workflow */}
                <div className="grid gap-4">
                  <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full text-sm font-bold">1</div>
                    <div>
                      <h4 className="font-semibold text-blue-900">Subject Teacher Marks Entry</h4>
                      <p className="text-sm text-blue-800 mt-1">
                        Each subject teacher enters marks for their subject in the "Marks Entry" tab. 
                        For example: Math teacher enters Math marks, Science teacher enters Science marks.
                      </p>
                      <div className="mt-2 text-xs bg-blue-100 p-2 rounded">
                        <strong>Data Flow:</strong> Student + Subject + Exam Type → Individual Subject Marks
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center justify-center w-8 h-8 bg-green-600 text-white rounded-full text-sm font-bold">2</div>
                    <div>
                      <h4 className="font-semibold text-green-900">System Aggregation</h4>
                      <p className="text-sm text-green-800 mt-1">
                        The system automatically collects marks from ALL subject teachers for the same exam type and student.
                        It calculates total marks, percentage, and overall grade.
                      </p>
                      <div className="mt-2 text-xs bg-green-100 p-2 rounded">
                        <strong>Data Flow:</strong> All Subject Marks → Complete Student Performance for that Exam
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 bg-purple-50 rounded-lg">
                    <div className="flex items-center justify-center w-8 h-8 bg-purple-600 text-white rounded-full text-sm font-bold">3</div>
                    <div>
                      <h4 className="font-semibold text-purple-900">Progress Report Generation</h4>
                      <p className="text-sm text-purple-800 mt-1">
                        Class teachers generate comprehensive progress reports that include all subjects for each student.
                        PDF reports are automatically generated with digital signatures.
                      </p>
                      <div className="mt-2 text-xs bg-purple-100 p-2 rounded">
                        <strong>Data Flow:</strong> Complete Student Marks → PDF Progress Report with Signatures
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 bg-orange-50 rounded-lg">
                    <div className="flex items-center justify-center w-8 h-8 bg-orange-600 text-white rounded-full text-sm font-bold">4</div>
                    <div>
                      <h4 className="font-semibold text-orange-900">Parent Acknowledgment</h4>
                      <p className="text-sm text-orange-800 mt-1">
                        Parents receive progress reports and can digitally acknowledge them with signature capture.
                        The system tracks acknowledgment status and maintains audit trail.
                      </p>
                      <div className="mt-2 text-xs bg-orange-100 p-2 rounded">
                        <strong>Data Flow:</strong> PDF Report → Parent Portal → Digital Acknowledgment
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Data Schema Explanation */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-indigo-600" />
                  How Student Gets All Subject Marks
                </CardTitle>
                <CardDescription>Database schema and data aggregation explained</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900">Subject-wise Marks Storage</h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="font-medium text-sm">Student Marks Table</div>
                        <div className="text-xs text-gray-600 mt-1">
                          • Student ID + Exam ID + Subject ID = Individual Mark Entry<br/>
                          • Each subject teacher creates one record per student per exam
                        </div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <div className="font-medium text-sm">Example for John Doe - Unit Test 1</div>
                        <div className="text-xs text-blue-700 mt-1">
                          • Math Teacher: John → Math → Unit Test 1 → 85/100<br/>
                          • Science Teacher: John → Science → Unit Test 1 → 92/100<br/>
                          • English Teacher: John → English → Unit Test 1 → 78/100
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900">Complete Report Generation</h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-green-50 rounded-lg">
                        <div className="font-medium text-sm">Progress Report Aggregation</div>
                        <div className="text-xs text-green-700 mt-1">
                          • System queries ALL subjects for student + exam type<br/>
                          • Calculates total: 255/300 = 85% (Grade A)
                        </div>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <div className="font-medium text-sm">Complete Student View</div>
                        <div className="text-xs text-purple-700 mt-1">
                          • Student Report shows: All subjects + Total + Grade<br/>
                          • Parents see complete academic performance
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Quick Navigation</CardTitle>
                <CardDescription>Jump directly to different workflow steps</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setSelectedTab("marks")}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Enter Marks
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setSelectedTab("student-reports")}
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Student Reports
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setSelectedTab("reports")}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Progress Reports
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setSelectedTab("analytics")}
                  >
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Analytics
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Student Complete Reports Tab */}
        <TabsContent value="student-reports" className="tab-content">
          <div className="grid gap-6">
            {/* Student Report Selection */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  Student Complete Report Viewer
                </CardTitle>
                <CardDescription>
                  View how all subject marks combine for each student per exam type
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="exam-type">Select Exam Type</Label>
                    <Select value={selectedExamType} onValueChange={setSelectedExamType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose an exam type" />
                      </SelectTrigger>
                      <SelectContent>
                        {examTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name} ({type.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button className="w-full">
                      <Search className="h-4 w-4 mr-2" />
                      Load Student Reports
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Example Student Complete Report */}
            {selectedExamType && (
              <Card className="shadow-professional">
                <CardHeader>
                  <CardTitle>Student Marks Summary - {examTypes.find(t => t.id === selectedExamType)?.name}</CardTitle>
                  <CardDescription>Complete marks from all subject teachers</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Sample student data showing complete marks */}
                    <div className="grid gap-4">
                      <div className="p-4 border rounded-lg">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-semibold">John Doe (Roll: 2024001)</h4>
                            <p className="text-sm text-gray-600">Class 10-A</p>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setSelectedStudent({ name: "John Doe", rollNo: "2024001" })
                              setStudentReportDialog(true)
                            }}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View Complete Report
                          </Button>
                        </div>
                        
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <h5 className="font-medium text-sm">Subject-wise Marks</h5>
                            <div className="text-xs space-y-1">
                              <div className="flex justify-between">
                                <span>Mathematics:</span>
                                <span className="font-medium">85/100</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Science:</span>
                                <span className="font-medium">92/100</span>
                              </div>
                              <div className="flex justify-between">
                                <span>English:</span>
                                <span className="font-medium">78/100</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Social Studies:</span>
                                <span className="font-medium">88/100</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Hindi:</span>
                                <span className="font-medium">82/100</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <h5 className="font-medium text-sm">Overall Performance</h5>
                            <div className="text-xs space-y-1">
                              <div className="flex justify-between">
                                <span>Total Marks:</span>
                                <span className="font-medium">425/500</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Percentage:</span>
                                <span className="font-medium text-green-600">85%</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Grade:</span>
                                <span className="font-medium text-blue-600">A</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <h5 className="font-medium text-sm">Status</h5>
                            <div className="text-xs space-y-1">
                              <div className="flex justify-between">
                                <span>All Marks Entered:</span>
                                <span className="text-green-600">✓ Yes</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Report Generated:</span>
                                <span className="text-green-600">✓ Yes</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Parent Acknowledged:</span>
                                <span className="text-orange-600">⏳ Pending</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Additional students... */}
                      <div className="p-4 border rounded-lg">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-semibold">Sarah Smith (Roll: 2024002)</h4>
                            <p className="text-sm text-gray-600">Class 10-A</p>
                          </div>
                          <Button size="sm" variant="outline" disabled>
                            <AlertTriangle className="h-4 w-4 mr-1 text-orange-500" />
                            Marks Pending
                          </Button>
                        </div>
                        
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <h5 className="font-medium text-sm">Subject-wise Marks</h5>
                            <div className="text-xs space-y-1">
                              <div className="flex justify-between">
                                <span>Mathematics:</span>
                                <span className="font-medium">91/100</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Science:</span>
                                <span className="font-medium">88/100</span>
                              </div>
                              <div className="flex justify-between">
                                <span>English:</span>
                                <span className="text-orange-600">Pending</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Social Studies:</span>
                                <span className="font-medium">85/100</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Hindi:</span>
                                <span className="text-orange-600">Pending</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <h5 className="font-medium text-sm">Overall Performance</h5>
                            <div className="text-xs space-y-1">
                              <div className="flex justify-between">
                                <span>Total Marks:</span>
                                <span className="text-orange-600">Incomplete</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Percentage:</span>
                                <span className="text-orange-600">-</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Grade:</span>
                                <span className="text-orange-600">-</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <h5 className="font-medium text-sm">Status</h5>
                            <div className="text-xs space-y-1">
                              <div className="flex justify-between">
                                <span>All Marks Entered:</span>
                                <span className="text-orange-600">⏳ 3/5 Complete</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Report Generated:</span>
                                <span className="text-gray-400">✗ No</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Parent Acknowledged:</span>
                                <span className="text-gray-400">✗ No</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Marks Entry Tab */}
        <TabsContent value="marks" className="tab-content">
          <div className="grid gap-6">
            {/* Quick Stats */}
            <div className="stats-grid">
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Exams</CardTitle>
                  <BookOpen className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{exams.length}</div>
                  <p className="text-xs text-muted-foreground">This academic year</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Marks</CardTitle>
                  <Clock className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {exams.filter(e => e.status === 'conducted').length}
                  </div>
                  <p className="text-xs text-muted-foreground">Marks to be entered</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completed</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {exams.filter(e => e.status === 'marks_entered').length}
                  </div>
                  <p className="text-xs text-muted-foreground">Marks entered</p>
                </CardContent>
              </Card>
            </div>

            {/* Exams List */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Scheduled Exams</CardTitle>
                <CardDescription>Manage your exams and enter marks</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Exam Type</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Max Marks</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {exams.map((exam) => (
                      <TableRow key={exam.id}>
                        <TableCell className="font-medium">{exam.examTypeName}</TableCell>
                        <TableCell>{exam.subjectName}</TableCell>
                        <TableCell>{exam.className}</TableCell>
                        <TableCell>{format(new Date(exam.examDate), 'MMM dd, yyyy')}</TableCell>
                        <TableCell>{exam.maxMarks}</TableCell>
                        <TableCell>{getStatusBadge(exam.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleMarksEntry(exam.id)}
                              disabled={exam.status === 'scheduled'}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Enter Marks
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Marks Entry Tab */}
        <TabsContent value="marks" className="tab-content">
          <div className="grid gap-6">
            {/* Exam Selection */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Select Exam for Marks Entry</CardTitle>
                <CardDescription>Choose an exam to enter or edit student marks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-6">
                  <Select>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Select Exam Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {examTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Select Subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="math">Mathematics</SelectItem>
                      <SelectItem value="science">Science</SelectItem>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="social">Social Studies</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Select Class" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">5th Grade A</SelectItem>
                      <SelectItem value="2">5th Grade B</SelectItem>
                      <SelectItem value="3">6th Grade A</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button>
                    <Search className="h-4 w-4 mr-2" />
                    Load Students
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Marks Entry Form */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Enter Marks - Unit Test 1 - Mathematics</CardTitle>
                <CardDescription>5th Grade A | Max Marks: 50 | Date: Sep 15, 2024</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    25 students | 15 marks entered | 10 pending
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Upload className="h-4 w-4 mr-2" />
                      Import from Excel
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export Template
                    </Button>
                  </div>
                </div>
                
                <div className="border rounded-lg max-h-96 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">#</TableHead>
                        <TableHead>Roll No</TableHead>
                        <TableHead>Student Name</TableHead>
                        <TableHead className="w-32">Marks (/50)</TableHead>
                        <TableHead className="w-24">Grade</TableHead>
                        <TableHead className="w-32">Status</TableHead>
                        <TableHead>Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { id: 1, rollNo: 'STD001', name: 'John Doe', marks: 45, grade: 'A', status: 'present' },
                        { id: 2, rollNo: 'STD002', name: 'Jane Smith', marks: 42, grade: 'A', status: 'present' },
                        { id: 3, rollNo: 'STD003', name: 'Mike Johnson', marks: 38, grade: 'B+', status: 'present' },
                        { id: 4, rollNo: 'STD004', name: 'Sarah Wilson', marks: 0, grade: '', status: 'absent' },
                        { id: 5, rollNo: 'STD005', name: 'Alex Brown', marks: 47, grade: 'A', status: 'present' },
                      ].map((student, index) => (
                        <TableRow key={student.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell className="font-medium">{student.rollNo}</TableCell>
                          <TableCell>{student.name}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              max="50"
                              defaultValue={student.marks || ''}
                              disabled={student.status === 'absent'}
                              className="w-20"
                              placeholder={student.status === 'absent' ? 'Absent' : '0'}
                            />
                          </TableCell>
                          <TableCell>
                            <Select defaultValue={student.grade} disabled={student.status === 'absent'}>
                              <SelectTrigger className="w-20">
                                <SelectValue placeholder="Grade" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="A+">A+</SelectItem>
                                <SelectItem value="A">A</SelectItem>
                                <SelectItem value="B+">B+</SelectItem>
                                <SelectItem value="B">B</SelectItem>
                                <SelectItem value="C+">C+</SelectItem>
                                <SelectItem value="C">C</SelectItem>
                                <SelectItem value="D">D</SelectItem>
                                <SelectItem value="F">F</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Badge variant={student.status === 'present' ? 'default' : 'secondary'}>
                              {student.status === 'present' ? 'Present' : 'Absent'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Input
                              placeholder="Optional remarks"
                              className="w-32"
                              defaultValue={student.status === 'absent' ? 'Absent during exam' : ''}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                
                <div className="flex justify-between items-center mt-6">
                  <div className="text-sm text-gray-600">
                    Last saved: 2 minutes ago
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline">
                      <Save className="h-4 w-4 mr-2" />
                      Save Draft
                    </Button>
                    <Button className="bg-green-600 hover:bg-green-700">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Submit Marks
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Progress Reports Tab */}
        <TabsContent value="reports" className="tab-content">
          <div className="grid gap-6">
            {/* Report Generation Stats */}
            <div className="stats-grid">
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Generated Reports</CardTitle>
                  <FileText className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{progressReports.length}</div>
                  <p className="text-xs text-muted-foreground">This semester</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Sent to Parents</CardTitle>
                  <Send className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {progressReports.filter(r => r.status === 'sent_to_parent').length}
                  </div>
                  <p className="text-xs text-muted-foreground">Pending acknowledgment</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Acknowledged</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {progressReports.filter(r => r.status === 'acknowledged').length}
                  </div>
                  <p className="text-xs text-muted-foreground">By parents</p>
                </CardContent>
              </Card>
            </div>

            {/* Generate Reports Section */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Bulk Progress Report Generation</CardTitle>
                <CardDescription>Generate progress reports for entire class or selected students</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Exam Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {examTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Class" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">5th Grade A</SelectItem>
                      <SelectItem value="2">5th Grade B</SelectItem>
                      <SelectItem value="3">6th Grade A</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Report Template" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard Template</SelectItem>
                      <SelectItem value="detailed">Detailed Analysis</SelectItem>
                      <SelectItem value="summary">Summary Report</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    onClick={() => setReportsDialog(true)}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Generate Reports
                  </Button>
                </div>
                
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-sm text-gray-600">
                    Digital signatures will be automatically added by Class Teacher and Principal
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Progress Reports List */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Generated Progress Reports</CardTitle>
                <CardDescription>View, download, and send progress reports to parents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filter by Status
                    </Button>
                    <Button variant="outline" size="sm">
                      <Search className="h-4 w-4 mr-2" />
                      Search Student
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Bulk Download
                    </Button>
                    <Button variant="outline" size="sm">
                      <Send className="h-4 w-4 mr-2" />
                      Send All
                    </Button>
                  </div>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Roll No</TableHead>
                      <TableHead>Exam Type</TableHead>
                      <TableHead>Marks</TableHead>
                      <TableHead>Percentage</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Generated</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {progressReports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">{report.studentName}</TableCell>
                        <TableCell>{report.studentRollNo}</TableCell>
                        <TableCell>{report.examTypeName}</TableCell>
                        <TableCell>{report.obtainedMarks}/{report.totalMarks}</TableCell>
                        <TableCell>
                          <Badge variant={report.percentage >= 75 ? "default" : "secondary"}>
                            {report.percentage}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="default">{report.overallGrade}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {format(new Date(report.generatedAt), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell>{getStatusBadge(report.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button size="sm" variant="outline">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                            <Button size="sm" variant="outline">
                              <Download className="h-4 w-4 mr-1" />
                              PDF
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              disabled={report.status === 'sent_to_parent' || report.status === 'acknowledged'}
                            >
                              <Send className="h-4 w-4 mr-1" />
                              Send
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="tab-content">
          <div className="grid gap-6">
            {/* Analytics Overview Stats */}
            <div className="stats-grid">
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Class Average</CardTitle>
                  <Target className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">87.5%</div>
                  <p className="text-xs text-muted-foreground">+2.3% from last exam</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pass Rate</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">92%</div>
                  <p className="text-xs text-muted-foreground">23 out of 25 students</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Top Score</CardTitle>
                  <Award className="h-4 w-4 text-yellow-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">98/100</div>
                  <p className="text-xs text-muted-foreground">By Sarah Johnson</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Failed Students</CardTitle>
                  <XCircle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">2</div>
                  <p className="text-xs text-muted-foreground">Need remedial support</p>
                </CardContent>
              </Card>
            </div>

            {/* Performance Analysis */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Grade Distribution Analysis</CardTitle>
                <CardDescription>Performance breakdown by grade levels</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">Grade Distribution</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">A+ (90-100%)</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div className="bg-green-600 h-2 rounded-full w-1/3"></div>
                          </div>
                          <span className="text-sm font-medium">8 students</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">A (80-89%)</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div className="bg-blue-600 h-2 rounded-full w-1/2"></div>
                          </div>
                          <span className="text-sm font-medium">10 students</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">B+ (70-79%)</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div className="bg-yellow-600 h-2 rounded-full w-1/4"></div>
                          </div>
                          <span className="text-sm font-medium">5 students</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">B & Below</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div className="bg-red-600 h-2 rounded-full w-1/12"></div>
                          </div>
                          <span className="text-sm font-medium">2 students</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3">Subject-wise Performance</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm font-medium">Mathematics</span>
                        <Badge variant="default">87.5%</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm font-medium">Science</span>
                        <Badge variant="default">92.1%</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm font-medium">English</span>
                        <Badge variant="default">85.3%</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm font-medium">Social Studies</span>
                        <Badge variant="secondary">78.9%</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Detailed Analytics */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Student Performance Insights</CardTitle>
                <CardDescription>Individual student analysis and recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <h5 className="font-medium">Top Performers</h5>
                        <p className="text-sm text-gray-600">5 students consistently scoring above 90%</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                        <AlertTriangle className="h-5 w-5 text-yellow-600" />
                      </div>
                      <div>
                        <h5 className="font-medium">Students Needing Support</h5>
                        <p className="text-sm text-gray-600">3 students showing declining performance trends</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Action Plan
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <BarChart3 className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h5 className="font-medium">Progress Trends</h5>
                        <p className="text-sm text-gray-600">Overall improvement of 8% since last quarter</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export Report
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Marks Entry Dialog */}
      <Dialog open={marksDialog} onOpenChange={setMarksDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Enter Marks - {selectedExam?.examTypeName}</DialogTitle>
            <DialogDescription>
              {selectedExam?.subjectName} | {selectedExam?.className} | Max Marks: {selectedExam?.maxMarks}
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Marks Obtained</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {marksData.map((mark, index) => (
                  <TableRow key={mark.id}>
                    <TableCell>{mark.studentRollNo}</TableCell>
                    <TableCell>{mark.studentName}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        max={selectedExam?.maxMarks}
                        value={mark.marksObtained}
                        onChange={(e) => {
                          const newMarks = [...marksData]
                          newMarks[index].marksObtained = parseInt(e.target.value) || 0
                          setMarksData(newMarks)
                        }}
                        className="w-20"
                      />
                    </TableCell>
                    <TableCell>
                      <Select
                        value={mark.grade}
                        onValueChange={(value) => {
                          const newMarks = [...marksData]
                          newMarks[index].grade = value
                          setMarksData(newMarks)
                        }}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A+">A+</SelectItem>
                          <SelectItem value="A">A</SelectItem>
                          <SelectItem value="B+">B+</SelectItem>
                          <SelectItem value="B">B</SelectItem>
                          <SelectItem value="C+">C+</SelectItem>
                          <SelectItem value="C">C</SelectItem>
                          <SelectItem value="D">D</SelectItem>
                          <SelectItem value="F">F</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input
                        value={mark.remarks}
                        onChange={(e) => {
                          const newMarks = [...marksData]
                          newMarks[index].remarks = e.target.value
                          setMarksData(newMarks)
                        }}
                        placeholder="Optional remarks"
                        className="w-32"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMarksDialog(false)}>
              Cancel
            </Button>
            <Button onClick={saveMarks} disabled={marksMutation.isPending}>
              <Save className="h-4 w-4 mr-2" />
              {marksMutation.isPending ? 'Saving...' : 'Save Marks'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Generate Reports Dialog */}
      <Dialog open={reportsDialog} onOpenChange={setReportsDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Progress Reports</DialogTitle>
            <DialogDescription>
              Select parameters to generate progress reports for the class
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="examType">Exam Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select exam type" />
                  </SelectTrigger>
                  <SelectContent>
                    {examTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="class">Class</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">5th Grade A</SelectItem>
                    <SelectItem value="2">5th Grade B</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Digital Signatures</Label>
              <div className="text-sm text-gray-600 mt-1">
                Reports will be automatically signed by Class Teacher and Principal
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportsDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                generateReportMutation.mutate({
                  studentId: '1',
                  examTypeId: '3',
                  classId: '1'
                })
                setReportsDialog(false)
              }}
              disabled={generateReportMutation.isPending}
            >
              <FileText className="h-4 w-4 mr-2" />
              {generateReportMutation.isPending ? 'Generating...' : 'Generate Reports'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Student Complete Report Dialog */}
      <Dialog open={studentReportDialog} onOpenChange={setStudentReportDialog}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Complete Student Report - {selectedStudent?.name}</DialogTitle>
            <DialogDescription>
              All subject marks for {selectedExamType && examTypes.find(t => t.id === selectedExamType)?.name} - Roll No: {selectedStudent?.rollNo}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {/* Complete Subject Marks Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Subject-wise Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Teacher</TableHead>
                      <TableHead>Max Marks</TableHead>
                      <TableHead>Marks Obtained</TableHead>
                      <TableHead>Percentage</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Mathematics</TableCell>
                      <TableCell>Mr. Sharma</TableCell>
                      <TableCell>100</TableCell>
                      <TableCell>85</TableCell>
                      <TableCell>85%</TableCell>
                      <TableCell><Badge variant="default">A</Badge></TableCell>
                      <TableCell><Badge className="bg-green-100 text-green-800">Entered</Badge></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Science</TableCell>
                      <TableCell>Ms. Patel</TableCell>
                      <TableCell>100</TableCell>
                      <TableCell>92</TableCell>
                      <TableCell>92%</TableCell>
                      <TableCell><Badge variant="default">A+</Badge></TableCell>
                      <TableCell><Badge className="bg-green-100 text-green-800">Entered</Badge></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">English</TableCell>
                      <TableCell>Mrs. Singh</TableCell>
                      <TableCell>100</TableCell>
                      <TableCell>78</TableCell>
                      <TableCell>78%</TableCell>
                      <TableCell><Badge variant="secondary">B+</Badge></TableCell>
                      <TableCell><Badge className="bg-green-100 text-green-800">Entered</Badge></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Social Studies</TableCell>
                      <TableCell>Mr. Kumar</TableCell>
                      <TableCell>100</TableCell>
                      <TableCell>88</TableCell>
                      <TableCell>88%</TableCell>
                      <TableCell><Badge variant="default">A</Badge></TableCell>
                      <TableCell><Badge className="bg-green-100 text-green-800">Entered</Badge></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Hindi</TableCell>
                      <TableCell>Ms. Gupta</TableCell>
                      <TableCell>100</TableCell>
                      <TableCell>82</TableCell>
                      <TableCell>82%</TableCell>
                      <TableCell><Badge variant="default">A</Badge></TableCell>
                      <TableCell><Badge className="bg-green-100 text-green-800">Entered</Badge></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Overall Summary */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-l-4 border-l-green-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Total Marks</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">425/500</div>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Overall Percentage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">85%</div>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-purple-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Overall Grade</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">A</div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Report Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Progress Report Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">All Marks Entered:</span>
                      <Badge className="bg-green-100 text-green-800">✓ Complete</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Progress Report Generated:</span>
                      <Badge className="bg-green-100 text-green-800">✓ Generated</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Class Teacher Signature:</span>
                      <Badge className="bg-green-100 text-green-800">✓ Signed</Badge>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Principal Signature:</span>
                      <Badge className="bg-green-100 text-green-800">✓ Signed</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Sent to Parent:</span>
                      <Badge className="bg-green-100 text-green-800">✓ Sent</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Parent Acknowledgment:</span>
                      <Badge className="bg-orange-100 text-orange-800">⏳ Pending</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStudentReportDialog(false)}>
              Close
            </Button>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Download PDF Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}