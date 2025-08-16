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
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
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
  Target,
  Mail,
  MessageSquare,
  Calculator,
  ArrowLeft
} from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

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
  const [selectedExamType, setSelectedExamType] = useState<string>("all")
  const [selectedClass, setSelectedClass] = useState<string>("all")
  const [selectedGrade, setSelectedGrade] = useState<string>("all")
  const [studentSearch, setStudentSearch] = useState<string>("")
  const [marksData, setMarksData] = useState<StudentMark[]>([])
  const [studentCompleteMarks, setStudentCompleteMarks] = useState<any[]>([])

  // Grade distribution data
  const gradeDistribution = [
    { grade: 'A', count: 12 },
    { grade: 'B', count: 18 },
    { grade: 'C', count: 15 },
    { grade: 'D', count: 8 },
    { grade: 'F', count: 3 }
  ]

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

  // PDF generation function
  const downloadProgressReport = async (studentName: string, rollNo: string) => {
    try {
      const pdf = new jsPDF()
      
      // Add school header
      pdf.setFontSize(18)
      pdf.text('SmartSchool Connect', 105, 20, { align: 'center' })
      pdf.setFontSize(14)
      pdf.text('Progress Report', 105, 30, { align: 'center' })
      
      // Add student details
      pdf.setFontSize(12)
      pdf.text(`Student Name: ${studentName}`, 20, 50)
      pdf.text(`Roll Number: ${rollNo}`, 20, 60)
      pdf.text(`Class: 5th Grade A`, 20, 70)
      pdf.text(`Academic Year: 2024-25`, 20, 80)
      pdf.text(`Exam Type: Unit Test 1`, 20, 90)
      
      // Add subject-wise marks table
      const tableData = [
        ['Subject', 'Max Marks', 'Obtained', 'Grade', 'Teacher'],
        ['Mathematics', '50', '45', 'A', 'Ms. Johnson'],
        ['Science', '50', '42', 'A', 'Mr. Smith'],
        ['English', '50', '38', 'B+', 'Ms. Brown'],
        ['Social Studies', '50', '41', 'A', 'Mr. Davis'],
        ['Hindi', '50', '39', 'B+', 'Ms. Patel']
      ]
      
      let yPosition = 110
      tableData.forEach((row, index) => {
        row.forEach((cell, cellIndex) => {
          pdf.text(cell, 20 + (cellIndex * 30), yPosition)
        })
        yPosition += 10
      })
      
      // Add summary
      pdf.text('Total Marks: 205/250 (82%)', 20, yPosition + 20)
      pdf.text('Overall Grade: A', 20, yPosition + 30)
      pdf.text('Class Rank: 5 out of 25', 20, yPosition + 40)
      
      // Add digital signatures
      pdf.text('Class Teacher Signature: [Digital]', 20, yPosition + 70)
      pdf.text('Principal Signature: [Digital]', 20, yPosition + 80)
      pdf.text(`Generated on: ${format(new Date(), 'MMM dd, yyyy')}`, 20, yPosition + 90)
      
      // Download the PDF
      pdf.save(`${studentName}_${rollNo}_Progress_Report.pdf`)
      
      toast({
        title: "Success",
        description: "Progress report downloaded successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate PDF",
        variant: "destructive",
      })
    }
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
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => window.history.back()}
                className="flex items-center gap-2 hover:bg-gray-50"
                data-testid="button-back-to-dashboard"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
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
            {/* Filter and Search Controls */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  Student Report Management Center
                </CardTitle>
                <CardDescription>
                  Comprehensive student performance analysis and report generation system
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="exam-type-filter">Exam Type</Label>
                    <Select value={selectedExamType} onValueChange={setSelectedExamType}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Exam Types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        {examTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="class-filter">Class</Label>
                    <Select value={selectedClass} onValueChange={setSelectedClass}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Classes" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Classes</SelectItem>
                        <SelectItem value="10-A">Class 10-A</SelectItem>
                        <SelectItem value="10-B">Class 10-B</SelectItem>
                        <SelectItem value="9-A">Class 9-A</SelectItem>
                        <SelectItem value="9-B">Class 9-B</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="grade-filter">Performance Grade</Label>
                    <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Grades" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Grades</SelectItem>
                        <SelectItem value="A+">Grade A+</SelectItem>
                        <SelectItem value="A">Grade A</SelectItem>
                        <SelectItem value="B+">Grade B+</SelectItem>
                        <SelectItem value="B">Grade B</SelectItem>
                        <SelectItem value="C">Grade C</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button className="w-full" onClick={() => {}}>
                      <Search className="h-4 w-4 mr-2" />
                      Apply Filters
                    </Button>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label htmlFor="student-search">Search Student</Label>
                    <Input
                      id="student-search"
                      placeholder="Search by name, roll number, or ID..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <Button variant="outline">
                      <Filter className="h-4 w-4 mr-2" />
                      Advanced Filter
                    </Button>
                    <Button variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Export Reports
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats Overview */}
            <div className="stats-grid">
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">156</div>
                  <p className="text-xs text-muted-foreground">Across all classes</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Reports Generated</CardTitle>
                  <FileText className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">89</div>
                  <p className="text-xs text-muted-foreground">This exam cycle</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Performance</CardTitle>
                  <TrendingUp className="h-4 w-4 text-yellow-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">84.2%</div>
                  <p className="text-xs text-muted-foreground">Class average</p>
                </CardContent>
              </Card>
              
              <Card className="card-hover shadow-professional">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Top Performers</CardTitle>
                  <Award className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">23</div>
                  <p className="text-xs text-muted-foreground">Grade A+ students</p>
                </CardContent>
              </Card>
            </div>

            {/* Student Reports Grid */}
            {selectedExamType && (
              <Card className="shadow-professional">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Student Performance Reports - {selectedExamType === "all" ? "All Exam Types" : examTypes.find(t => t.id === selectedExamType)?.name || 'All Types'}</span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Class Analytics
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-2" />
                        Bulk Download
                      </Button>
                    </div>
                  </CardTitle>
                  <CardDescription>Detailed performance analysis for each student</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Student Performance Cards */}
                    {[
                      { 
                        id: "STD001", 
                        name: "John Doe", 
                        rollNo: "2024001", 
                        class: "10-A", 
                        totalMarks: 425, 
                        maxMarks: 500, 
                        percentage: 85.0, 
                        grade: "A", 
                        rank: 5,
                        subjects: {
                          "Mathematics": { obtained: 85, max: 100, grade: "A" },
                          "Science": { obtained: 92, max: 100, grade: "A+" },
                          "English": { obtained: 78, max: 100, grade: "B+" },
                          "Social Studies": { obtained: 88, max: 100, grade: "A" },
                          "Hindi": { obtained: 82, max: 100, grade: "A" }
                        }
                      },
                      { 
                        id: "STD002", 
                        name: "Sarah Johnson", 
                        rollNo: "2024002", 
                        class: "10-A", 
                        totalMarks: 445, 
                        maxMarks: 500, 
                        percentage: 89.0, 
                        grade: "A+", 
                        rank: 3,
                        subjects: {
                          "Mathematics": { obtained: 95, max: 100, grade: "A+" },
                          "Science": { obtained: 89, max: 100, grade: "A" },
                          "English": { obtained: 88, max: 100, grade: "A" },
                          "Social Studies": { obtained: 91, max: 100, grade: "A+" },
                          "Hindi": { obtained: 82, max: 100, grade: "A" }
                        }
                      },
                      { 
                        id: "STD003", 
                        name: "Michael Chen", 
                        rollNo: "2024003", 
                        class: "10-A", 
                        totalMarks: 398, 
                        maxMarks: 500, 
                        percentage: 79.6, 
                        grade: "B+", 
                        rank: 8,
                        subjects: {
                          "Mathematics": { obtained: 82, max: 100, grade: "A" },
                          "Science": { obtained: 85, max: 100, grade: "A" },
                          "English": { obtained: 75, max: 100, grade: "B+" },
                          "Social Studies": { obtained: 78, max: 100, grade: "B+" },
                          "Hindi": { obtained: 78, max: 100, grade: "B+" }
                        }
                      }
                    ].map((student) => (
                      <div key={student.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-4">
                            <div className="bg-blue-100 p-3 rounded-full">
                              <Users className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-lg">{student.name}</h4>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <span>Roll: {student.rollNo}</span>
                                <span>Class: {student.class}</span>
                                <span>Rank: #{student.rank}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="text-2xl font-bold text-blue-600">{student.percentage}%</div>
                              <Badge 
                                variant={student.grade === 'A+' ? 'default' : student.grade === 'A' ? 'default' : 'secondary'}
                                className={student.grade === 'A+' ? 'bg-green-100 text-green-800' : student.grade === 'A' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}
                              >
                                Grade {student.grade}
                              </Badge>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  setSelectedStudent({ name: student.name, rollNo: student.rollNo })
                                  setStudentReportDialog(true)
                                }}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View Report
                              </Button>
                              <Button 
                                size="sm" 
                                onClick={() => downloadProgressReport(student.name, student.rollNo)}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Download PDF
                              </Button>
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h5 className="font-medium text-sm mb-3 text-gray-700">Subject-wise Performance</h5>
                            <div className="space-y-2">
                              {Object.entries(student.subjects).map(([subject, marks]) => (
                                <div key={subject} className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600">{subject}:</span>
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium">{marks.obtained}/{marks.max}</span>
                                    <Badge 
                                      variant="outline" 
                                      className={
                                        marks.grade === 'A+' ? 'border-green-200 text-green-700' :
                                        marks.grade === 'A' ? 'border-blue-200 text-blue-700' :
                                        'border-yellow-200 text-yellow-700'
                                      }
                                    >
                                      {marks.grade}
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <h5 className="font-medium text-sm mb-3 text-gray-700">Performance Metrics</h5>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Total Marks:</span>
                                <span className="font-medium">{student.totalMarks}/{student.maxMarks}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Percentage:</span>
                                <span className="font-medium text-green-600">{student.percentage}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Class Rank:</span>
                                <span className="font-medium text-blue-600">#{student.rank}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Status:</span>
                                <Badge variant="default" className="bg-green-100 text-green-800">
                                  Complete
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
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

            {/* Stats Summary for Marks Entry */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <Card className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Total Marks Entry
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">125</div>
                  <p className="text-xs text-muted-foreground">Total students across all subjects</p>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-orange-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Pending Marks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">35</div>
                  <p className="text-xs text-muted-foreground">Marks yet to be entered</p>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-green-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Complete
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">90</div>
                  <p className="text-xs text-muted-foreground">Marks successfully entered</p>
                </CardContent>
              </Card>
            </div>

            {/* Marks Entry Form */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Enter Marks - Unit Test 1 - Mathematics</CardTitle>
                <CardDescription>5th Grade A | Max Marks: 50 | Date: Sep 15, 2024</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    25 students | 20 marks entered | 5 pending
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
                    <Button size="sm">
                      <Save className="h-4 w-4 mr-2" />
                      Save All Changes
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
                        <TableHead className="w-32">Attendance</TableHead>
                        <TableHead className="w-32">Marks (/50)</TableHead>
                        <TableHead className="w-24">Grade</TableHead>
                        <TableHead>Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { id: 1, rollNo: 'STD001', name: 'John Doe', marks: 45, grade: 'A', status: 'present', remarks: 'Excellent work' },
                        { id: 2, rollNo: 'STD002', name: 'Jane Smith', marks: 42, grade: 'A', status: 'present', remarks: 'Good performance' },
                        { id: 3, rollNo: 'STD003', name: 'Mike Johnson', marks: 38, grade: 'B+', status: 'present', remarks: 'Needs improvement' },
                        { id: 4, rollNo: 'STD004', name: 'Sarah Wilson', marks: 0, grade: '', status: 'absent', remarks: 'Medical leave' },
                        { id: 5, rollNo: 'STD005', name: 'Alex Brown', marks: 47, grade: 'A', status: 'present', remarks: 'Outstanding' },
                        { id: 6, rollNo: 'STD006', name: 'Emma Davis', marks: 35, grade: 'B', status: 'present', remarks: 'Average work' },
                        { id: 7, rollNo: 'STD007', name: 'Ryan Miller', marks: 0, grade: '', status: 'absent', remarks: 'Family emergency' },
                        { id: 8, rollNo: 'STD008', name: 'Olivia Garcia', marks: 49, grade: 'A+', status: 'present', remarks: 'Perfect score' },
                        { id: 9, rollNo: 'STD009', name: 'Daniel Rodriguez', marks: 33, grade: 'B', status: 'present', remarks: 'Can do better' },
                        { id: 10, rollNo: 'STD010', name: 'Sophia Martinez', marks: 44, grade: 'A', status: 'present', remarks: 'Very good' },
                      ].map((student, index) => (
                        <TableRow key={student.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell className="font-medium">{student.rollNo}</TableCell>
                          <TableCell>{student.name}</TableCell>
                          <TableCell>
                            <Select defaultValue={student.status}>
                              <SelectTrigger className="w-24">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="present">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    Present
                                  </div>
                                </SelectItem>
                                <SelectItem value="absent">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                    Absent
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              max="50"
                              defaultValue={student.status === 'present' ? student.marks : ''}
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
                      <SelectValue placeholder="Academic Year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2024-25">2024-25</SelectItem>
                      <SelectItem value="2023-24">2023-24</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button className="w-full">
                    <FileText className="h-4 w-4 mr-2" />
                    Generate Reports
                  </Button>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">Digital Signatures Included</h4>
                      <p className="text-sm text-gray-600">Reports will include Class Teacher and Principal digital signatures</p>
                    </div>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">Auto-Generated</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Generated Reports List */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Generated Progress Reports</CardTitle>
                <CardDescription>Download and manage student progress reports</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Roll No</TableHead>
                      <TableHead>Exam Type</TableHead>
                      <TableHead>Total Marks</TableHead>
                      <TableHead>Percentage</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { id: 1, name: 'John Doe', rollNo: 'STD001', examType: 'Unit Test 1', total: '425/500', percentage: '85%', grade: 'A', status: 'sent_to_parent' },
                      { id: 2, name: 'Jane Smith', rollNo: 'STD002', examType: 'Unit Test 1', total: '445/500', percentage: '89%', grade: 'A+', status: 'acknowledged' },
                      { id: 3, name: 'Mike Johnson', rollNo: 'STD003', examType: 'Unit Test 1', total: '380/500', percentage: '76%', grade: 'B+', status: 'generated' },
                      { id: 4, name: 'Sarah Wilson', rollNo: 'STD004', examType: 'Unit Test 1', total: '410/500', percentage: '82%', grade: 'A', status: 'sent_to_parent' },
                      { id: 5, name: 'Alex Brown', rollNo: 'STD005', examType: 'Unit Test 1', total: '465/500', percentage: '93%', grade: 'A+', status: 'acknowledged' },
                    ].map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.rollNo}</TableCell>
                        <TableCell>{student.examType}</TableCell>
                        <TableCell>{student.total}</TableCell>
                        <TableCell>{student.percentage}</TableCell>
                        <TableCell>
                          <Badge variant={student.grade.includes('+') ? 'default' : 'secondary'}>
                            {student.grade}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            student.status === 'acknowledged' ? 'default' : 
                            student.status === 'sent_to_parent' ? 'secondary' : 'outline'
                          }>
                            {student.status === 'acknowledged' ? '✓ Acknowledged' : 
                             student.status === 'sent_to_parent' ? '📤 Sent' : '📄 Generated'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => downloadProgressReport(student.name, student.rollNo)}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              PDF
                            </Button>
                            <Button size="sm" variant="outline">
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

            {/* Bulk Actions */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Bulk Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4">
                  <Button variant="outline" className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Download All PDFs
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Send className="h-4 w-4 mr-2" />
                    Send All Reports
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Mail className="h-4 w-4 mr-2" />
                    Email to Parents
                  </Button>
                  <Button variant="outline" className="w-full">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    WhatsApp Notify
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Student Reports Tab */}
        <TabsContent value="student-reports" className="tab-content">
          <div className="grid gap-6">
            {/* Class Selection */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Student Reports Dashboard</CardTitle>
                <CardDescription>View consolidated student performance across all subjects</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Exam Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unit1">Unit Test 1</SelectItem>
                      <SelectItem value="unit2">Unit Test 2</SelectItem>
                      <SelectItem value="midterm">Mid Term Exam</SelectItem>
                      <SelectItem value="final">Final Exam</SelectItem>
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
                  <Button>
                    <FileText className="h-4 w-4 mr-2" />
                    Load Reports
                  </Button>
                </div>
                
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-sm text-gray-600">
                    Digital signatures will be automatically added by Class Teacher and Principal
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Grade Distribution Chart */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Grade Distribution</CardTitle>
                <CardDescription>Current grade distribution across all classes</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={gradeDistribution} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="grade" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#666' }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#666' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e2e8f0', 
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Bar 
                      dataKey="count" 
                      fill="#82ca9d" 
                      radius={[4, 4, 0, 0]}
                      stroke="#6bb88a"
                      strokeWidth={1}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Student Reports List */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Student Performance Reports</CardTitle>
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
                      <TableHead>Student Name</TableHead>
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
                  <TableHead>Student Name</TableHead>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {marksData.map((mark, index) => (
                  <TableRow key={mark.studentId}>
                    <TableCell className="font-medium">{mark.studentName}</TableCell>
                    <TableCell>{mark.studentRollNo}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={mark.marksObtained}
                        onChange={(e) => {
                          const newMarks = [...marksData]
                          newMarks[index].marksObtained = Number(e.target.value)
                          setMarksData(newMarks)
                        }}
                        className="w-20"
                        max={selectedExam?.maxMarks}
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
              {marksMutation.isPending ? "Saving..." : "Save Marks"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reports Generation Dialog */}
      <Dialog open={reportsDialog} onOpenChange={setReportsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Generate Progress Reports</DialogTitle>
            <DialogDescription>
              Generate comprehensive progress reports for selected students
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="examType">Exam Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select exam type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unit1">Unit Test 1</SelectItem>
                    <SelectItem value="unit2">Unit Test 2</SelectItem>
                    <SelectItem value="midterm">Mid Term</SelectItem>
                    <SelectItem value="final">Final Exam</SelectItem>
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
                    <SelectItem value="3">6th Grade A</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="template">Report Template</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard Template</SelectItem>
                  <SelectItem value="detailed">Detailed Analysis</SelectItem>
                  <SelectItem value="summary">Summary Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                ✓ Digital signatures will be automatically included<br/>
                ✓ Reports will be sent to parent portal<br/>
                ✓ PDF copies will be generated for download
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportsDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              generateReportMutation.mutate({ 
                studentId: "1", 
                examTypeId: "1", 
                classId: "1" 
              })
              setReportsDialog(false)
            }}>
              Generate Reports
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Student Report Details Dialog */}
      <Dialog open={studentReportDialog} onOpenChange={setStudentReportDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Complete Student Report</DialogTitle>
            <DialogDescription>
              Detailed subject-wise performance breakdown
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Student Name</p>
                <p className="font-medium">John Doe</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Roll Number</p>
                <p className="font-medium">STD001</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Class</p>
                <p className="font-medium">5th Grade A</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Exam Type</p>
                <p className="font-medium">Unit Test 1</p>
              </div>
            </div>
            
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Max Marks</TableHead>
                  <TableHead>Obtained</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  { subject: 'Mathematics', teacher: 'Ms. Johnson', max: 50, obtained: 45, grade: 'A', status: 'Completed' },
                  { subject: 'Science', teacher: 'Mr. Smith', max: 50, obtained: 42, grade: 'A', status: 'Completed' },
                  { subject: 'English', teacher: 'Ms. Brown', max: 50, obtained: 38, grade: 'B+', status: 'Completed' },
                  { subject: 'Social Studies', teacher: 'Mr. Davis', max: 50, obtained: 41, grade: 'A', status: 'Completed' },
                  { subject: 'Hindi', teacher: 'Ms. Patel', max: 50, obtained: 39, grade: 'B+', status: 'Completed' },
                ].map((subject, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{subject.subject}</TableCell>
                    <TableCell>{subject.teacher}</TableCell>
                    <TableCell>{subject.max}</TableCell>
                    <TableCell>{subject.obtained}</TableCell>
                    <TableCell>
                      <Badge variant={subject.grade.includes('+') ? 'default' : 'secondary'}>
                        {subject.grade}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">{subject.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            <div className="grid grid-cols-3 gap-4 p-4 bg-blue-50 rounded-lg">
              <div className="text-center">
                <p className="text-lg font-bold">205/250</p>
                <p className="text-sm text-gray-600">Total Marks</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold">82%</p>
                <p className="text-sm text-gray-600">Percentage</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold">A</p>
                <p className="text-sm text-gray-600">Overall Grade</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStudentReportDialog(false)}>
              Close
            </Button>
            <Button onClick={() => downloadProgressReport('John Doe', 'STD001')}>
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
