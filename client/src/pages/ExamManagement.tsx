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
  Calendar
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
  const [selectedTab, setSelectedTab] = useState("exams")
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [marksDialog, setMarksDialog] = useState(false)
  const [reportsDialog, setReportsDialog] = useState(false)
  const [marksData, setMarksData] = useState<StudentMark[]>([])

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
    queryKey: ['/api/exams/teacher', teacherProfile?.id],
    enabled: !!teacherProfile?.id,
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
    const statusMap = {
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
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="exams" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Exams
          </TabsTrigger>
          <TabsTrigger value="marks" className="flex items-center gap-2">
            <Edit className="h-4 w-4" />
            Marks Entry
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

        {/* Exams Tab */}
        <TabsContent value="exams" className="tab-content">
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

        {/* Progress Reports Tab */}
        <TabsContent value="reports" className="tab-content">
          <div className="grid gap-6">
            {/* Generate Reports Section */}
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Progress Reports</CardTitle>
                <CardDescription>Generate and manage student progress reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex gap-2">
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
                    <Button>
                      <Search className="h-4 w-4 mr-2" />
                      Filter
                    </Button>
                  </div>
                  <Button 
                    onClick={() => setReportsDialog(true)}
                    className="btn-professional"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Generate Reports
                  </Button>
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
                        <TableCell>{report.percentage}%</TableCell>
                        <TableCell>
                          <Badge variant="default">{report.overallGrade}</Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(report.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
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
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="tab-content">
          <div className="grid gap-6">
            <Card className="shadow-professional">
              <CardHeader>
                <CardTitle>Exam Performance Analytics</CardTitle>
                <CardDescription>Insights and trends from exam results</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-gray-500">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4" />
                  <p>Analytics dashboard coming soon...</p>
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
    </div>
  )
}