import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { CreditCard, Download, Calendar, Receipt, AlertCircle, CheckCircle, Clock } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { feeAPI } from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"

export default function ParentFeeView() {
  const { user } = useAuth()
  
  // Mock student ID - in production, this would come from the logged-in student/parent
  const studentId = 1;

  const { data: studentFees, isLoading } = useQuery({
    queryKey: ['/api/fees/student', studentId],
    queryFn: () => feeAPI.getStudentFees(studentId)
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  const feeStructure = studentFees?.feeStructure
  const currentStatus = studentFees?.currentStatus
  const paymentHistory = studentFees?.paymentHistory
  const student = studentFees?.student

  const paymentProgress = currentStatus ? (currentStatus.paidAmount / currentStatus.totalAmount) * 100 : 0

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fee Payment Portal</h1>
          <p className="text-muted-foreground">
            {student?.name} - {student?.class} - Roll No: {student?.rollNumber}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download Receipt
          </Button>
          <Button>
            <CreditCard className="h-4 w-4 mr-2" />
            Make Payment
          </Button>
        </div>
      </div>

      {/* Fee Status Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Annual Fee</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{currentStatus?.totalAmount?.toLocaleString() || '0'}</div>
            <p className="text-xs text-muted-foreground">Academic Year 2024-25</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Amount Paid</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{currentStatus?.paidAmount?.toLocaleString() || '0'}</div>
            <p className="text-xs text-muted-foreground">{Math.round(paymentProgress)}% completed</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Amount</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">₹{currentStatus?.remainingAmount?.toLocaleString() || '0'}</div>
            <p className="text-xs text-muted-foreground">Remaining balance</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Due Date</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentStatus?.dueDate || 'N/A'}</div>
            <div className="flex items-center pt-1">
              <Badge variant={
                currentStatus?.status === 'paid' ? 'default' :
                currentStatus?.status === 'partial' ? 'secondary' :
                currentStatus?.status === 'overdue' ? 'destructive' : 'outline'
              }>
                <Clock className="h-3 w-3 mr-1" />
                {currentStatus?.status?.toUpperCase() || 'PENDING'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Progress</CardTitle>
          <CardDescription>Track your fee payment completion</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm">
                <span>Payment Progress</span>
                <span>{Math.round(paymentProgress)}%</span>
              </div>
              <Progress value={paymentProgress} className="mt-2" />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center">
                <div className="text-lg font-semibold text-green-600">₹{currentStatus?.paidAmount?.toLocaleString() || '0'}</div>
                <div className="text-sm text-muted-foreground">Paid</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-orange-600">₹{currentStatus?.remainingAmount?.toLocaleString() || '0'}</div>
                <div className="text-sm text-muted-foreground">Pending</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">₹{currentStatus?.totalAmount?.toLocaleString() || '0'}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Fee Structure Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Fee Structure</CardTitle>
            <CardDescription>Detailed breakdown of annual fees</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>Tuition Fee</span>
                <span className="font-medium">₹{feeStructure?.tuitionFee?.toLocaleString() || '0'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Laboratory Fee</span>
                <span className="font-medium">₹{feeStructure?.labFee?.toLocaleString() || '0'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Library Fee</span>
                <span className="font-medium">₹{feeStructure?.libraryFee?.toLocaleString() || '0'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Examination Fee</span>
                <span className="font-medium">₹{feeStructure?.examFee?.toLocaleString() || '0'}</span>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between items-center font-semibold text-lg">
                  <span>Total Annual Fee</span>
                  <span>₹{feeStructure?.totalAnnualFee?.toLocaleString() || '0'}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Convenient payment and support options</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" size="lg">
              <CreditCard className="h-4 w-4 mr-2" />
              Pay Outstanding Amount (₹{currentStatus?.remainingAmount?.toLocaleString() || '0'})
            </Button>
            
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Download Receipt
              </Button>
              <Button variant="outline" className="w-full">
                <Calendar className="h-4 w-4 mr-2" />
                Payment History
              </Button>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Payment Options Available</h4>
              <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
                <li>• Online Payment (Credit/Debit Card, UPI)</li>
                <li>• Bank Transfer (NEFT/RTGS)</li>
                <li>• Cash Payment at School Office</li>
                <li>• Cheque/Demand Draft</li>
              </ul>
            </div>

            <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
              <h4 className="font-medium text-orange-900 dark:text-orange-100 mb-2">Important Note</h4>
              <p className="text-sm text-orange-700 dark:text-orange-200">
                Late payment charges may apply after the due date. Please contact the school office for any payment-related queries.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>Complete record of your fee payments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Receipt</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentHistory?.map((payment: any) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.paidDate}</TableCell>
                    <TableCell className="font-medium">₹{payment.amount?.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {payment.paymentMethod?.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {payment.transactionId || '-'}
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Receipt className="h-3 w-3 mr-1" />
                        {payment.receiptNumber}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        SUCCESS
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Support Contact */}
      <Card>
        <CardHeader>
          <CardTitle>Need Help?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center">
              <h4 className="font-medium">School Office</h4>
              <p className="text-sm text-muted-foreground">For payment queries</p>
              <p className="text-sm font-medium">+91-11-2345-6789</p>
            </div>
            <div className="text-center">
              <h4 className="font-medium">Finance Department</h4>
              <p className="text-sm text-muted-foreground">For fee-related issues</p>
              <p className="text-sm font-medium">finance@school.edu</p>
            </div>
            <div className="text-center">
              <h4 className="font-medium">Technical Support</h4>
              <p className="text-sm text-muted-foreground">For portal issues</p>
              <p className="text-sm font-medium">tech@school.edu</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}