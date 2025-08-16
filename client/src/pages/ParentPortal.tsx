import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { 
  FileText, 
  Download, 
  CheckCircle, 
  Eye, 
  MessageSquare, 
  Star,
  Calendar,
  Award,
  TrendingUp,
  PenTool,
  Clock
} from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState, useRef } from "react"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

interface ProgressReport {
  id: string;
  examTypeName: string;
  academicYear: string;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  overallGrade: string;
  status: 'sent_to_parent' | 'acknowledged';
  generatedAt: string;
  acknowledgmentStatus: 'pending' | 'acknowledged';
}

export default function ParentPortal() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [selectedReport, setSelectedReport] = useState<ProgressReport | null>(null)
  const [acknowledgmentDialog, setAcknowledmentDialog] = useState(false)
  const [signature, setSignature] = useState('')
  const [comments, setComments] = useState('')
  const [parentName, setParentName] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)

  // Mock student ID - in real app, this would come from authentication
  const studentId = '1'

  // Fetch progress reports for student
  const { data: progressReports = [] } = useQuery<ProgressReport[]>({
    queryKey: ['/api/progress-reports/student', studentId],
  })

  // Acknowledgment mutation
  const acknowledgmentMutation = useMutation({
    mutationFn: async (data: { 
      reportId: string; 
      parentName: string; 
      parentSignature: string; 
      comments: string 
    }) => {
      const response = await fetch(`/api/progress-reports/${data.reportId}/acknowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error('Failed to acknowledge report')
      return response.json()
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Progress report acknowledged successfully",
      })
      setAcknowledmentDialog(false)
      setSignature('')
      setComments('')
      setParentName('')
      queryClient.invalidateQueries({ queryKey: ['/api/progress-reports/student'] })
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to acknowledge report",
        variant: "destructive",
      })
    }
  })

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    setIsDrawing(true)
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.beginPath()
      ctx.moveTo(x, y)
    }
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    
    const canvas = canvasRef.current
    if (!canvas) return
    
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.lineTo(x, y)
      ctx.stroke()
    }
  }

  const stopDrawing = () => {
    setIsDrawing(false)
    const canvas = canvasRef.current
    if (canvas) {
      setSignature(canvas.toDataURL())
    }
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }
    setSignature('')
  }

  const handleAcknowledgment = () => {
    if (!selectedReport || !parentName.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    acknowledgmentMutation.mutate({
      reportId: selectedReport.id,
      parentName: parentName.trim(),
      parentSignature: signature,
      comments: comments.trim()
    })
  }

  const getStatusBadge = (status: string) => {
    return status === 'acknowledged' ? (
      <Badge variant="default" className="bg-green-100 text-green-800">
        <CheckCircle className="h-3 w-3 mr-1" />
        Acknowledged
      </Badge>
    ) : (
      <Badge variant="secondary" className="bg-orange-100 text-orange-800">
        <Clock className="h-3 w-3 mr-1" />
        Pending
      </Badge>
    )
  }

  const getGradeBadge = (grade: string) => {
    const gradeColors: Record<string, string> = {
      'A+': 'bg-green-100 text-green-800',
      'A': 'bg-green-100 text-green-800',
      'B+': 'bg-blue-100 text-blue-800',
      'B': 'bg-blue-100 text-blue-800',
      'C+': 'bg-yellow-100 text-yellow-800',
      'C': 'bg-yellow-100 text-yellow-800',
      'D': 'bg-orange-100 text-orange-800',
      'F': 'bg-red-100 text-red-800'
    }
    
    return (
      <Badge className={gradeColors[grade] || 'bg-gray-100 text-gray-800'}>
        <Award className="h-3 w-3 mr-1" />
        {grade}
      </Badge>
    )
  }

  return (
    <div className="min-h-screen dashboard-layout p-6 space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <div className="bg-gradient-to-r from-white to-purple-50 rounded-xl p-6 shadow-professional border border-purple-100">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Parent Portal - Progress Reports
                </h1>
              </div>
              <p className="text-gray-600 mt-2">View and acknowledge your child's academic progress reports</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" className="shadow-sm">
                <Download className="h-4 w-4 mr-2" />
                Download All
              </Button>
              <Button variant="outline" className="shadow-sm">
                <MessageSquare className="h-4 w-4 mr-2" />
                Contact Teacher
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Reports Overview */}
      <div className="grid gap-6">
        {/* Quick Stats */}
        <div className="stats-grid">
          <Card className="card-hover shadow-professional">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
              <FileText className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progressReports.length}</div>
              <p className="text-xs text-muted-foreground">Academic year 2024-25</p>
            </CardContent>
          </Card>
          
          <Card className="card-hover shadow-professional">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {progressReports.filter(r => r.acknowledgmentStatus === 'pending').length}
              </div>
              <p className="text-xs text-muted-foreground">Requires acknowledgment</p>
            </CardContent>
          </Card>
          
          <Card className="card-hover shadow-professional">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">A</div>
              <p className="text-xs text-muted-foreground">Overall performance</p>
            </CardContent>
          </Card>
          
          <Card className="card-hover shadow-professional">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Latest Score</CardTitle>
              <Star className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">85%</div>
              <p className="text-xs text-muted-foreground">Quarterly exam</p>
            </CardContent>
          </Card>
        </div>

        {/* Progress Reports List */}
        <Card className="shadow-professional">
          <CardHeader>
            <CardTitle>Progress Reports</CardTitle>
            <CardDescription>View detailed academic progress and acknowledge receipt</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {progressReports.map((report) => (
                <div key={report.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <div className="flex items-center gap-4">
                        <h3 className="font-semibold text-lg">{report.examTypeName}</h3>
                        {getGradeBadge(report.overallGrade)}
                        {getStatusBadge(report.acknowledgmentStatus)}
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(report.generatedAt), 'MMM dd, yyyy')}
                        </div>
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4" />
                          {report.obtainedMarks}/{report.totalMarks} marks
                        </div>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-4 w-4" />
                          {report.percentage}%
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-500">
                        Academic Year: {report.academicYear}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        View Report
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-1" />
                        Download PDF
                      </Button>
                      {report.acknowledgmentStatus === 'pending' && (
                        <Button 
                          size="sm" 
                          className="bg-purple-600 hover:bg-purple-700"
                          onClick={() => {
                            setSelectedReport(report)
                            setAcknowledmentDialog(true)
                          }}
                        >
                          <PenTool className="h-4 w-4 mr-1" />
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {progressReports.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4" />
                  <p>No progress reports available yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Acknowledgment Dialog */}
      <Dialog open={acknowledgmentDialog} onOpenChange={setAcknowledmentDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Acknowledge Progress Report</DialogTitle>
            <DialogDescription>
              {selectedReport?.examTypeName} - Grade: {selectedReport?.overallGrade} ({selectedReport?.percentage}%)
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-6 py-4">
            {/* Report Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium mb-2">Report Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Marks Obtained:</span>
                  <span className="ml-2 font-medium">{selectedReport?.obtainedMarks}/{selectedReport?.totalMarks}</span>
                </div>
                <div>
                  <span className="text-gray-600">Percentage:</span>
                  <span className="ml-2 font-medium">{selectedReport?.percentage}%</span>
                </div>
                <div>
                  <span className="text-gray-600">Grade:</span>
                  <span className="ml-2 font-medium">{selectedReport?.overallGrade}</span>
                </div>
                <div>
                  <span className="text-gray-600">Date:</span>
                  <span className="ml-2 font-medium">
                    {selectedReport && format(new Date(selectedReport.generatedAt), 'MMM dd, yyyy')}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Parent Information */}
            <div>
              <Label htmlFor="parentName">Parent/Guardian Name *</Label>
              <Input
                id="parentName"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="Enter your full name"
                className="mt-1"
              />
            </div>
            
            {/* Digital Signature */}
            <div>
              <Label>Digital Signature *</Label>
              <div className="mt-2 border rounded-lg p-4">
                <canvas
                  ref={canvasRef}
                  width={400}
                  height={150}
                  className="border border-gray-300 rounded cursor-crosshair w-full"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                />
                <div className="flex justify-between items-center mt-2">
                  <p className="text-sm text-gray-600">Please sign above</p>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={clearSignature}
                  >
                    Clear
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Comments */}
            <div>
              <Label htmlFor="comments">Comments (Optional)</Label>
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Any comments or feedback about your child's progress..."
                className="mt-1"
                rows={3}
              />
            </div>
            
            {/* Acknowledgment Statement */}
            <div className="bg-blue-50 rounded-lg p-4 text-sm">
              <p className="text-blue-800">
                <strong>Acknowledgment:</strong> By signing this document, I acknowledge that I have reviewed 
                my child's progress report and understand the academic performance indicated. I confirm that 
                this digital signature serves as my official acknowledgment of receipt.
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setAcknowledmentDialog(false)
                setSignature('')
                setComments('')
                setParentName('')
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleAcknowledgment}
              disabled={acknowledgmentMutation.isPending || !parentName.trim() || !signature}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              {acknowledgmentMutation.isPending ? 'Submitting...' : 'Submit Acknowledgment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}