import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import {
  GraduationCap,
  Home,
  Car,
  BookOpen,
  FlaskConical,
  FileText,
  DollarSign,
  CreditCard,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Download,
  Calendar,
  Building
} from 'lucide-react';

// Stripe configuration - only initialize if keys are available
const STRIPE_ENABLED = !!import.meta.env.VITE_STRIPE_PUBLIC_KEY;
const stripePromise = STRIPE_ENABLED ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY) : null;

// Fee area configuration with icons and descriptions
const feeAreas = [
  {
    id: 'tuition',
    name: 'Tuition Fee',
    icon: GraduationCap,
    description: 'Academic instruction and curriculum fees',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-950'
  },
  {
    id: 'hostel',
    name: 'Hostel Fee',
    icon: Home,
    description: 'Accommodation and boarding charges',
    color: 'text-green-600',
    bgColor: 'bg-green-50 dark:bg-green-950'
  },
  {
    id: 'mess',
    name: 'Mess Fee',
    icon: FileText,
    description: 'Dining and meal plan charges',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50 dark:bg-orange-950'
  },
  {
    id: 'transport',
    name: 'Transport Fee',
    icon: Car,
    description: 'Bus transportation charges',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 dark:bg-purple-950'
  },
  {
    id: 'library',
    name: 'Library Fee',
    icon: BookOpen,
    description: 'Library access and book charges',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50 dark:bg-indigo-950'
  },
  {
    id: 'lab',
    name: 'Laboratory Fee',
    icon: FlaskConical,
    description: 'Science and computer lab charges',
    color: 'text-teal-600',
    bgColor: 'bg-teal-50 dark:bg-teal-950'
  },
  {
    id: 'exam',
    name: 'Examination Fee',
    icon: FileText,
    description: 'Examination and assessment charges',
    color: 'text-red-600',
    bgColor: 'bg-red-50 dark:bg-red-950'
  },
  {
    id: 'miscellaneous',
    name: 'Miscellaneous Fee',
    icon: DollarSign,
    description: 'Other institutional charges',
    color: 'text-gray-600',
    bgColor: 'bg-gray-50 dark:bg-gray-950'
  }
];

const PaymentForm = ({ selectedFees, totalAmount, onSuccess }: { 
  selectedFees: any[], 
  totalAmount: number, 
  onSuccess: () => void 
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + '/student-fee-portal',
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Payment Successful",
          description: "Your fee payment has been processed successfully!",
        });
        onSuccess();
      }
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred during payment.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Payment Summary</h3>
        <div className="space-y-2">
          {selectedFees.map((fee, index) => (
            <div key={index} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-sm">{fee.categoryName}</span>
              <span className="font-medium">₹{fee.amount.toLocaleString()}</span>
            </div>
          ))}
        </div>
        <Separator />
        <div className="flex justify-between items-center text-lg font-bold">
          <span>Total Amount</span>
          <span>₹{totalAmount.toLocaleString()}</span>
        </div>
      </div>

      <PaymentElement />
      
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing} 
        className="w-full"
        data-testid="submit-payment"
      >
        {isProcessing ? (
          <>
            <Clock className="h-4 w-4 mr-2 animate-spin" />
            Processing Payment...
          </>
        ) : (
          <>
            <CreditCard className="h-4 w-4 mr-2" />
            Pay ₹{totalAmount.toLocaleString()}
          </>
        )}
      </Button>
    </form>
  );
};

export default function StudentFeePortal() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFees, setSelectedFees] = useState<any[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [clientSecret, setClientSecret] = useState("");

  // Fetch student fee details
  const { data: studentFees, isLoading } = useQuery({
    queryKey: ['/api/student-fees/my-fees'],
    enabled: isAuthenticated,
  });

  // Payment intent creation mutation
  const createPaymentIntent = useMutation({
    mutationFn: async (selectedFees: any[]) => {
      const totalAmount = selectedFees.reduce((sum, fee) => sum + fee.amount, 0);
      return apiRequest('POST', '/api/create-payment-intent', {
        amount: totalAmount,
        feeDetails: selectedFees
      });
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
      setShowPayment(true);
    },
    onError: (error) => {
      toast({
        title: "Payment Setup Failed",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-800">Partial</Badge>;
      case 'overdue':
        return <Badge className="bg-red-100 text-red-800">Overdue</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Pending</Badge>;
    }
  };

  const handleFeeSelection = (feeComponent: any) => {
    if (feeComponent.status === 'paid') {
      toast({
        title: "Fee Already Paid",
        description: "This fee component has already been paid.",
        variant: "destructive",
      });
      return;
    }

    const isSelected = selectedFees.some(fee => fee.id === feeComponent.id);
    
    if (isSelected) {
      setSelectedFees(prev => prev.filter(fee => fee.id !== feeComponent.id));
    } else {
      setSelectedFees(prev => [...prev, {
        id: feeComponent.id,
        categoryName: feeComponent.categoryName,
        amount: feeComponent.outstandingAmount
      }]);
    }
  };

  const initiatePayment = () => {
    if (selectedFees.length === 0) {
      toast({
        title: "No Fees Selected",
        description: "Please select at least one fee to pay.",
        variant: "destructive",
      });
      return;
    }

    if (!STRIPE_ENABLED) {
      toast({
        title: "Payment System Not Available",
        description: "Online payments are currently being set up. Please contact the office for payment assistance.",
        variant: "destructive",
      });
      return;
    }
    
    createPaymentIntent.mutate(selectedFees);
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    setSelectedFees([]);
    setClientSecret("");
    queryClient.invalidateQueries({ queryKey: ['/api/student-fees/my-fees'] });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground mb-4">
              Please log in to access your fee information.
            </p>
            <Button asChild>
              <a href="/api/login">Login</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your fee information...</p>
        </div>
      </div>
    );
  }

  const totalOutstanding = studentFees?.feeComponents?.reduce((sum: number, fee: any) => 
    sum + (fee.status !== 'paid' ? fee.outstandingAmount : 0), 0
  ) || 0;

  const selectedTotal = selectedFees.reduce((sum, fee) => sum + fee.amount, 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild data-testid="back-button">
                <a href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </a>
              </Button>
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-3">
                  <GraduationCap className="h-8 w-8 text-blue-600" />
                  Fee Payment Portal
                </h1>
                <p className="text-muted-foreground">
                  View and pay your academic fees online
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Welcome back,</p>
              <p className="font-semibold">{user?.firstName} {user?.lastName}</p>
            </div>
          </div>
        </div>

        {/* Student Information Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Student Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Student Name</p>
                <p className="font-medium">{studentFees?.studentName || `${user?.firstName} ${user?.lastName}`}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Roll Number</p>
                <p className="font-medium">{studentFees?.rollNumber || 'ST001'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Class</p>
                <p className="font-medium">{studentFees?.className || 'Class 10-A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Academic Year</p>
                <p className="font-medium">{studentFees?.academicYear || '2024-25'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Outstanding Summary */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Fee Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Total Outstanding</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(totalOutstanding)}</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Selected for Payment</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(selectedTotal)}</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Payment Due Date</p>
                <p className="text-lg font-medium">{studentFees?.nextDueDate || '31 Dec 2024'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fee Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-6">
          {feeAreas.map((area) => {
            const Icon = area.icon;
            const feeComponent = studentFees?.feeComponents?.find((fee: any) => 
              fee.categoryName.toLowerCase().includes(area.id) || 
              (area.id === 'miscellaneous' && !feeAreas.slice(0, -1).some(a => 
                fee.categoryName.toLowerCase().includes(a.id)
              ))
            );
            
            const isSelected = selectedFees.some(fee => fee.id === feeComponent?.id);
            const isPaid = feeComponent?.status === 'paid';
            const amount = feeComponent?.outstandingAmount || 0;

            return (
              <Card 
                key={area.id} 
                className={`cursor-pointer transition-all hover:shadow-md ${
                  isSelected ? 'ring-2 ring-blue-500' : ''
                } ${isPaid ? 'opacity-60' : ''} ${area.bgColor}`}
                onClick={() => feeComponent && handleFeeSelection(feeComponent)}
                data-testid={`fee-area-${area.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Icon className={`h-6 w-6 ${area.color}`} />
                    {feeComponent && getStatusBadge(feeComponent.status)}
                  </div>
                  <CardTitle className="text-lg">{area.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{area.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {feeComponent ? (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Total</span>
                          <span className="font-medium">{formatCurrency(feeComponent.totalAmount)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Paid</span>
                          <span className="font-medium text-green-600">{formatCurrency(feeComponent.paidAmount)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Outstanding</span>
                          <span className="font-bold text-red-600">{formatCurrency(amount)}</span>
                        </div>
                        {feeComponent.dueDate && (
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Due Date</span>
                            <span className="text-sm">{new Date(feeComponent.dueDate).toLocaleDateString()}</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center text-muted-foreground">
                        <p className="text-sm">Not applicable</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Payment Action */}
        {selectedFees.length > 0 && !showPayment && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Payment Selection</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedFees.length} fee{selectedFees.length > 1 ? 's' : ''} selected
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                    <p className="text-2xl font-bold">{formatCurrency(selectedTotal)}</p>
                  </div>
                  <Button 
                    onClick={initiatePayment}
                    disabled={createPaymentIntent.isPending}
                    data-testid="initiate-payment"
                    variant={STRIPE_ENABLED ? "default" : "outline"}
                  >
                    {createPaymentIntent.isPending ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 animate-spin" />
                        Setting up...
                      </>
                    ) : STRIPE_ENABLED ? (
                      <>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Proceed to Payment
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 mr-2" />
                        Payment System Setup Required
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment Form */}
        {showPayment && clientSecret && STRIPE_ENABLED && stripePromise && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Complete Payment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <PaymentForm 
                  selectedFees={selectedFees}
                  totalAmount={selectedTotal}
                  onSuccess={handlePaymentSuccess}
                />
              </Elements>
            </CardContent>
          </Card>
        )}

        {/* Payment Information When Stripe Not Available */}
        {!STRIPE_ENABLED && selectedFees.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                Payment Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert>
                <AlertDescription>
                  <div className="space-y-4">
                    <p>Online payment system is currently being set up. For now, you can pay your fees through these methods:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">School Office Payment</h4>
                        <p className="text-sm text-muted-foreground">Visit the accounts office during working hours (9 AM - 4 PM)</p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">Bank Transfer</h4>
                        <p className="text-sm text-muted-foreground">Transfer to school account and email receipt to accounts@school.com</p>
                      </div>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                      <p className="text-sm"><strong>Selected Amount:</strong> {formatCurrency(selectedTotal)}</p>
                      <p className="text-sm mt-1">Please mention your roll number when making the payment.</p>
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}

        {/* Recent Payments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              Recent Payments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {studentFees?.recentPayments?.length > 0 ? (
              <div className="space-y-3">
                {studentFees.recentPayments.map((payment: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium">{payment.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(payment.date).toLocaleDateString()} • Receipt: {payment.receiptNumber}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-green-600">{formatCurrency(payment.amount)}</p>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-1" />
                        Receipt
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No recent payments found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}