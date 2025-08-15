import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { 
  Users, 
  CheckCircle, 
  ClipboardCheck, 
  TrendingUp, 
  MessageSquare, 
  GraduationCap,
  Search,
  Filter,
  Quote,
  Heart,
  Star
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export default function TeacherDashboard() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [markAttendanceDialog, setMarkAttendanceDialog] = useState(false);
  const [createAssignmentDialog, setCreateAssignmentDialog] = useState(false);
  const [communicationDialog, setCommunicationDialog] = useState(false);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Daily motivational quotes for teachers
  const motivationalQuotes = [
    {
      text: "Teaching is the profession that teaches all the other professions.",
      author: "Unknown",
      icon: GraduationCap,
      color: "bg-blue-50 border-blue-200 text-blue-800"
    },
    {
      text: "The art of teaching is the art of assisting discovery.",
      author: "Mark Van Doren",
      icon: Star,
      color: "bg-purple-50 border-purple-200 text-purple-800"
    },
    {
      text: "Education is the most powerful weapon which you can use to change the world.",
      author: "Nelson Mandela",
      icon: Heart,
      color: "bg-green-50 border-green-200 text-green-800"
    },
    {
      text: "A teacher affects eternity; they can never tell where their influence stops.",
      author: "Henry Adams",
      icon: Users,
      color: "bg-orange-50 border-orange-200 text-orange-800"
    },
    {
      text: "The best teachers are those who show you where to look, but don't tell you what to see.",
      author: "Alexandra K. Trenfor",
      icon: Quote,
      color: "bg-pink-50 border-pink-200 text-pink-800"
    },
    {
      text: "In learning you will teach, and in teaching you will learn.",
      author: "Phil Collins",
      icon: TrendingUp,
      color: "bg-indigo-50 border-indigo-200 text-indigo-800"
    }
  ];

  // Get today's quote based on the day
  const getTodaysQuote = () => {
    const today = new Date().getDate();
    return motivationalQuotes[today % motivationalQuotes.length];
  };

  // Auto-rotate quotes every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentQuoteIndex((prev) => (prev + 1) % motivationalQuotes.length);
        setIsAnimating(false);
      }, 300);
    }, 15000);

    return () => clearInterval(interval);
  }, [motivationalQuotes.length]);

  // Fetch teacher data
  const { data: teacher } = useQuery({
    queryKey: ['/api/teachers/user/46448013'],
    retry: false,
  });

  const { data: teacherClasses } = useQuery({
    queryKey: ['/api/teachers/1/classes'],
    retry: false,
  });

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Teacher Dashboard - Alice Johnson
        </h1>
        <div className="flex items-center gap-2">
          <Badge variant="default" className="text-sm">Active Teacher</Badge>
          <CheckCircle className="h-4 w-4 text-green-500" />
        </div>
      </div>

      {/* Search Section */}
      <div className="bg-white">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Student & Teacher Search</CardTitle>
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

      {/* Single Class Dashboard */}
      {teacherClasses && teacherClasses.length > 0 ? (
        <div className="space-y-6">
          {/* Class Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Mathematics 101 - Class Teacher Dashboard</h2>
              <p className="text-muted-foreground">Managing 25 Students</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-sm">Class Teacher</Badge>
            </div>
          </div>

          {/* Class Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">25</div>
                <p className="text-xs text-muted-foreground">In Mathematics 101</p>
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
                <p className="text-xs text-muted-foreground">Present/Absent</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Class Assignments</CardTitle>
                <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">5</div>
                <p className="text-xs text-muted-foreground">2 due this week</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Class Average</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">89%</div>
                <p className="text-xs text-muted-foreground">+3% from last month</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="p-4">
            <h3 className="font-semibold mb-4">Quick Actions for Mathematics 101</h3>
            <div className="grid gap-3 md:grid-cols-3">
              <Button 
                onClick={() => setMarkAttendanceDialog(true)}
                className="h-auto p-4 text-left justify-start"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 mt-1" />
                  <div>
                    <div className="font-medium">Mark Attendance</div>
                    <div className="text-xs opacity-80">Mark daily attendance for class</div>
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
                    <div className="text-xs opacity-80">Specific to Mathematics 101</div>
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
                    <div className="text-xs opacity-80">Send updates to class parents</div>
                  </div>
                </div>
              </Button>
            </div>
          </Card>
        </div>
      ) : (
        <Card className="p-8 text-center">
          <GraduationCap className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Classes Assigned</h3>
          <p className="text-muted-foreground">
            You are not assigned as a class teacher for any classes yet.
          </p>
        </Card>
      )}

      {/* Mark Attendance Dialog */}
      <Dialog open={markAttendanceDialog} onOpenChange={setMarkAttendanceDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Mark Attendance</DialogTitle>
            <DialogDescription>
              Mark daily attendance for Mathematics 101
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Mathematics 101</h4>
                  <p className="text-sm text-muted-foreground">25 Students</p>
                </div>
                <Badge variant="outline">Class Teacher</Badge>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Select Date</label>
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>

            <Button 
              onClick={() => {
                toast({
                  title: "Attendance Marked",
                  description: "Daily attendance has been saved successfully."
                });
                setMarkAttendanceDialog(false);
              }}
              className="w-full"
            >
              Mark Attendance for {format(new Date(selectedDate), 'MMM dd, yyyy')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Assignment Dialog */}
      <Dialog open={createAssignmentDialog} onOpenChange={setCreateAssignmentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Assignment</DialogTitle>
            <DialogDescription>
              Create a new assignment for Mathematics 101
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Assignment Title</label>
              <Input placeholder="Enter assignment title" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Due Date</label>
              <Input type="date" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea 
                className="w-full border border-gray-300 rounded px-3 py-2 h-20"
                placeholder="Assignment description..."
              />
            </div>
            <Button 
              onClick={() => {
                toast({
                  title: "Assignment Created",
                  description: "Assignment has been created and distributed to students."
                });
                setCreateAssignmentDialog(false);
              }}
              className="w-full"
            >
              Create Assignment
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Communication Dialog */}
      <Dialog open={communicationDialog} onOpenChange={setCommunicationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message Parents</DialogTitle>
            <DialogDescription>
              Send updates to parents of Mathematics 101 students
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Message Subject</label>
              <Input placeholder="Enter message subject" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Message Content</label>
              <textarea 
                className="w-full border border-gray-300 rounded px-3 py-2 h-24"
                placeholder="Type your message to parents..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Send Via</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select delivery method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="app">App Notification</SelectItem>
                  <SelectItem value="sms">SMS</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={() => {
                toast({
                  title: "Message Sent",
                  description: "Your message has been sent to all parents."
                });
                setCommunicationDialog(false);
              }}
              className="w-full"
            >
              Send Message
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}