import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { 
  CreditCard, 
  Calendar, 
  Calculator, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  Plus,
  Minus,
  IndianRupee,
  Clock,
  TrendingUp
} from "lucide-react";
import { formatCurrency } from "@/lib/feeCalculator";
import { PaymentStructure, samplePaymentStructures } from "@shared/flexibleFeeSchema";

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  class: string;
  section: string;
  hostel: boolean;
  transport: boolean;
  scholarshipTier?: string;
  tags?: string[];
}

interface EnhancedPaymentCollectionProps {
  student: Student | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSubmit: (paymentData: any) => void;
  currentPaymentStructure?: PaymentStructure;
}

interface PaymentStructureData {
  type: "COMPONENT_BASED" | "QUARTERLY" | "PARTIAL_MAX";
  name: string;
  feeHeads?: Array<{
    headId: string;
    headName: string;
    category: string;
    outstanding: number;
    maxAmount: number;
    priority: number;
  }>;
  quarterlyData?: {
    currentQuarter: string;
    quarterAmount: number;
    quarterDueDate: string;
    outstandingAmount: number;
    nextQuarters: Array<{
      quarter: string;
      amount: number;
      dueDate: string;
      status: string;
    }>;
    totalAnnualFee: number;
  };
  partialMaxData?: {
    maxAnnualAmount: number;
    minimumRequired: number;
    currentPaid: number;
    remainingAmount: number;
    carryoverFromPrevious: number;
    allowedPaymentRange: {
      min: number;
      max: number;
    };
  };
  additionalFees?: Array<{
    headId: string;
    headName: string;
    amount: number;
    reason: string;
    urgent: boolean;
    outstanding: number;
  }>;
}

export default function EnhancedPaymentCollection({ 
  student, 
  isOpen, 
  onClose, 
  onPaymentSubmit,
  currentPaymentStructure
}: EnhancedPaymentCollectionProps) {
  const [paymentStructure, setPaymentStructure] = useState<PaymentStructureData | null>(null);
  const [selectedTab, setSelectedTab] = useState("primary");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [remarks, setRemarks] = useState("");
  const [totalAmount, setTotalAmount] = useState(0);
  const [paymentAllocations, setPaymentAllocations] = useState<Record<string, number>>({});
  const [showLateFee, setShowLateFee] = useState(false);
  const [waiverAmount, setWaiverAmount] = useState(0);
  const [additionalFeeSelections, setAdditionalFeeSelections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isOpen && student) {
      const structure = determineStudentPaymentStructure(student);
      setPaymentStructure(structure);
      initializePaymentAllocations(structure);
    }
  }, [isOpen, student]);

  if (!student) return null;

  const determineStudentPaymentStructure = (student: Student): PaymentStructureData => {
    // Use the current school-level payment structure if available
    let applicableStructure = currentPaymentStructure;
    
    if (!applicableStructure) {
      // Find the active school-level payment structure
      applicableStructure = samplePaymentStructures.find(structure => structure.active);
    }

    if (!applicableStructure) {
      // Default to component-based if no structure is configured
      return getComponentBasedStructure(student);
    }

    // Apply the school-level structure to this student
    switch (applicableStructure.type) {
      case "QUARTERLY":
        return getQuarterlyStructure(student, applicableStructure);
      case "PARTIAL_MAX":
        return getPartialMaxStructure(student, applicableStructure);
      default:
        return getComponentBasedStructure(student);
    }
  };

  const getComponentBasedStructure = (student: Student): PaymentStructureData => {
    const mockFeeHeads = [
      { headId: "TUITION", headName: "Tuition Fee", category: "Academics", outstanding: 0, maxAmount: 20000, priority: 10 },
      { headId: "TRANSPORT", headName: "Transport Fee", category: "Transport", outstanding: student.transport ? 1000 : 0, maxAmount: 4000, priority: 15 },
      { headId: "HOSTEL", headName: "Hostel Fee", category: "Accommodation", outstanding: student.hostel ? 9440 : 0, maxAmount: 9440, priority: 20 },
      { headId: "MESS", headName: "Mess Fee", category: "Accommodation", outstanding: student.hostel ? 3150 : 0, maxAmount: 3150, priority: 21 },
      { headId: "LIB", headName: "Library Fee", category: "Library", outstanding: 500, maxAmount: 1000, priority: 30 },
      { headId: "LAB", headName: "Lab Fee", category: "Academics", outstanding: 1500, maxAmount: 1500, priority: 31 },
      { headId: "EXAM", headName: "Exam Fee", category: "Academics", outstanding: 500, maxAmount: 500, priority: 32 },
      { headId: "MISC", headName: "Miscellaneous", category: "Others", outstanding: 2000, maxAmount: 2000, priority: 50 },
    ].filter(head => head.outstanding > 0);

    return {
      type: "COMPONENT_BASED",
      name: "Traditional Component-Based Payment",
      feeHeads: mockFeeHeads,
      additionalFees: getAdditionalFees(student)
    };
  };

  const getQuarterlyStructure = (student: Student, structure: PaymentStructure): PaymentStructureData => {
    const totalAnnualFee = 40000; // Mock calculation
    const currentQuarter = "Q1 - April-June";
    const quarterAmount = 10000;
    
    return {
      type: "QUARTERLY",
      name: structure.name,
      quarterlyData: {
        currentQuarter,
        quarterAmount,
        quarterDueDate: "2025-06-30",
        outstandingAmount: quarterAmount,
        totalAnnualFee,
        nextQuarters: [
          { quarter: "Q2 - July-September", amount: 10000, dueDate: "2025-09-30", status: "upcoming" },
          { quarter: "Q3 - October-December", amount: 10000, dueDate: "2025-12-31", status: "upcoming" },
          { quarter: "Q4 - January-March", amount: 10000, dueDate: "2026-03-31", status: "upcoming" },
        ]
      },
      feeHeads: [], // Component breakdown available as reference
      additionalFees: getAdditionalFees(student)
    };
  };

  const getPartialMaxStructure = (student: Student, structure: PaymentStructure): PaymentStructureData => {
    const maxAmount = structure.settings.maxAnnualAmount || 50000;
    const minPercentage = structure.settings.minimumPaymentPercentage || 60;
    const currentPaid = 25000; // Mock data
    const carryover = student.id === "2" ? 5250 : 0;
    
    return {
      type: "PARTIAL_MAX",
      name: structure.name,
      partialMaxData: {
        maxAnnualAmount: maxAmount,
        minimumRequired: (maxAmount * minPercentage) / 100,
        currentPaid,
        remainingAmount: maxAmount - currentPaid,
        carryoverFromPrevious: carryover,
        allowedPaymentRange: {
          min: Math.max(0, (maxAmount * minPercentage) / 100 - currentPaid),
          max: maxAmount - currentPaid
        }
      },
      feeHeads: [], // Component breakdown available as reference
      additionalFees: getAdditionalFees(student)
    };
  };

  const getAdditionalFees = (student: Student) => {
    const mockAdditionalFees: Record<string, any[]> = {
      "1": [
        { headId: "FIELD_TRIP", headName: "Science Field Trip", amount: 1500, reason: "Educational trip to science museum", urgent: true, outstanding: 1500 },
      ],
      "2": [
        { headId: "UNIFORM_REPLACEMENT", headName: "Uniform Replacement", amount: 800, reason: "Lost uniform items", urgent: false, outstanding: 800 },
      ],
    };
    
    return mockAdditionalFees[student.id] || [];
  };

  const initializePaymentAllocations = (structure: PaymentStructureData) => {
    const allocations: Record<string, number> = {};
    
    if (structure.type === "COMPONENT_BASED" && structure.feeHeads) {
      structure.feeHeads.forEach(head => {
        allocations[head.headId] = 0;
      });
    }
    
    if (structure.additionalFees) {
      structure.additionalFees.forEach(fee => {
        allocations[fee.headId] = 0;
        setAdditionalFeeSelections(prev => ({ ...prev, [fee.headId]: false }));
      });
    }
    
    setPaymentAllocations(allocations);
  };

  const handleAutoAllocate = () => {
    if (!paymentStructure || totalAmount <= 0) return;

    const newAllocations: Record<string, number> = {};
    let remainingAmount = totalAmount;

    if (paymentStructure.type === "COMPONENT_BASED" && paymentStructure.feeHeads) {
      const sortedHeads = [...paymentStructure.feeHeads].sort((a, b) => a.priority - b.priority);
      
      for (const head of sortedHeads) {
        if (remainingAmount <= 0) break;
        const allocation = Math.min(remainingAmount, head.outstanding);
        newAllocations[head.headId] = allocation;
        remainingAmount -= allocation;
      }
    } else if (paymentStructure.type === "QUARTERLY" && paymentStructure.quarterlyData) {
      newAllocations["QUARTERLY_PAYMENT"] = Math.min(totalAmount, paymentStructure.quarterlyData.outstandingAmount);
    } else if (paymentStructure.type === "PARTIAL_MAX" && paymentStructure.partialMaxData) {
      const maxAllowed = paymentStructure.partialMaxData.allowedPaymentRange.max;
      newAllocations["PARTIAL_PAYMENT"] = Math.min(totalAmount, maxAllowed);
    }

    setPaymentAllocations(newAllocations);
  };

  const handlePaymentSubmit = () => {
    const paymentData = {
      studentId: student.id,
      paymentStructureType: paymentStructure?.type,
      totalAmount,
      paymentMethod,
      referenceNumber,
      remarks,
      allocations: paymentAllocations,
      additionalFeeSelections,
      waiverAmount,
      showLateFee,
      timestamp: new Date().toISOString()
    };

    onPaymentSubmit(paymentData);
    onClose();
  };

  const calculateTotalAllocated = () => {
    return Object.values(paymentAllocations).reduce((sum, amount) => sum + amount, 0);
  };

  const calculateOutstandingTotal = () => {
    if (!paymentStructure) return 0;

    if (paymentStructure.type === "COMPONENT_BASED" && paymentStructure.feeHeads) {
      let total = paymentStructure.feeHeads.reduce((sum, head) => sum + head.outstanding, 0);
      if (paymentStructure.additionalFees) {
        const selectedAdditional = paymentStructure.additionalFees
          .filter(fee => additionalFeeSelections[fee.headId])
          .reduce((sum, fee) => sum + fee.outstanding, 0);
        total += selectedAdditional;
      }
      return total;
    } else if (paymentStructure.type === "QUARTERLY" && paymentStructure.quarterlyData) {
      return paymentStructure.quarterlyData.outstandingAmount;
    } else if (paymentStructure.type === "PARTIAL_MAX" && paymentStructure.partialMaxData) {
      return paymentStructure.partialMaxData.remainingAmount;
    }

    return 0;
  };

  if (!paymentStructure) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <CreditCard className="h-5 w-5" />
            Collect Fee Payment
          </DialogTitle>
          <DialogDescription>
            Collecting payment for {student.firstName} {student.lastName} ({student.class})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Payment Structure Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>Payment Structure:</strong> {paymentStructure.name} ({paymentStructure.type.replace('_', ' ')})
            </AlertDescription>
          </Alert>

          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="primary">
                {paymentStructure.type === "COMPONENT_BASED" ? "Fee Components" : 
                 paymentStructure.type === "QUARTERLY" ? "Quarterly Payment" : "Partial Payment"}
              </TabsTrigger>
              <TabsTrigger value="additional">Additional Fees</TabsTrigger>
              <TabsTrigger value="payment">Payment Details</TabsTrigger>
            </TabsList>

            {/* Primary Payment Tab */}
            <TabsContent value="primary" className="space-y-4">
              {paymentStructure.type === "COMPONENT_BASED" && (
                <ComponentBasedPayment 
                  feeHeads={paymentStructure.feeHeads || []}
                  paymentAllocations={paymentAllocations}
                  setPaymentAllocations={setPaymentAllocations}
                />
              )}

              {paymentStructure.type === "QUARTERLY" && paymentStructure.quarterlyData && (
                <QuarterlyPayment 
                  quarterlyData={paymentStructure.quarterlyData}
                  paymentAllocations={paymentAllocations}
                  setPaymentAllocations={setPaymentAllocations}
                />
              )}

              {paymentStructure.type === "PARTIAL_MAX" && paymentStructure.partialMaxData && (
                <PartialMaxPayment 
                  partialMaxData={paymentStructure.partialMaxData}
                  paymentAllocations={paymentAllocations}
                  setPaymentAllocations={setPaymentAllocations}
                />
              )}
            </TabsContent>

            {/* Additional Fees Tab */}
            <TabsContent value="additional" className="space-y-4">
              <Alert className="mb-4">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Additional Fees for {paymentStructure.type === "QUARTERLY" ? "Quarterly" : paymentStructure.type === "PARTIAL_MAX" ? "Flexible Payment" : "Component-Based"} Structure:</strong>
                  {paymentStructure.type === "QUARTERLY" && " These are unexpected fees that came up during the academic year and need to be collected separately from your quarterly payments."}
                  {paymentStructure.type === "PARTIAL_MAX" && " These are extra charges beyond your maximum annual limit and must be paid separately as they weren't included in the original fee structure."}
                  {paymentStructure.type === "COMPONENT_BASED" && " These are additional fees that came up during the academic year beyond the standard fee components."}
                </AlertDescription>
              </Alert>
              <AdditionalFeesSection 
                additionalFees={paymentStructure.additionalFees || []}
                selections={additionalFeeSelections}
                setSelections={setAdditionalFeeSelections}
                paymentAllocations={paymentAllocations}
                setPaymentAllocations={setPaymentAllocations}
                paymentStructureType={paymentStructure.type}
              />
            </TabsContent>

            {/* Payment Details Tab */}
            <TabsContent value="payment" className="space-y-4">
              <Alert className="mb-4">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Payment Details:</strong> Configure how the payment will be processed, including payment method, reference numbers for tracking, 
                  total amount to collect, and any discounts or late fees. Use "Auto Allocate" to automatically distribute the payment amount 
                  across outstanding fees based on priority.
                </AlertDescription>
              </Alert>
              <PaymentDetailsSection 
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                referenceNumber={referenceNumber}
                setReferenceNumber={setReferenceNumber}
                totalAmount={totalAmount}
                setTotalAmount={setTotalAmount}
                showLateFee={showLateFee}
                setShowLateFee={setShowLateFee}
                waiverAmount={waiverAmount}
                setWaiverAmount={setWaiverAmount}
                remarks={remarks}
                setRemarks={setRemarks}
                onAutoAllocate={handleAutoAllocate}
                paymentStructureType={paymentStructure.type}
              />
            </TabsContent>
          </Tabs>

          {/* Enhanced Summary Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Summary</CardTitle>
              <CardDescription>
                {paymentStructure.type === "QUARTERLY" && "Smart allocation across current and future quarters"}
                {paymentStructure.type === "COMPONENT_BASED" && "Distribution across fee components"}
                {paymentStructure.type === "PARTIAL_MAX" && "Flexible payment within annual limits"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <Label className="text-sm text-gray-500">Total Outstanding</Label>
                  <div className="text-lg font-bold text-red-600">{formatCurrency(calculateOutstandingTotal())}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Payment Amount</Label>
                  <div className="text-lg font-bold text-blue-600">{formatCurrency(calculateTotalAllocated())}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Allocated Amount</Label>
                  <div className="text-lg font-bold text-green-600">{formatCurrency(calculateTotalAllocated())}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Unallocated</Label>
                  <div className="text-lg font-bold text-orange-600">{formatCurrency(0)}</div>
                </div>
              </div>

              {/* Quarterly Payment Breakdown */}
              {paymentStructure.type === "QUARTERLY" && paymentAllocations["QUARTERLY_PAYMENT"] > 0 && (
                <div className="border-t pt-4">
                  <div className="text-sm font-medium mb-3">Payment Allocation Breakdown:</div>
                  <div className="space-y-2 text-sm">
                    {(() => {
                      const amount = paymentAllocations["QUARTERLY_PAYMENT"];
                      const currentQuarterOutstanding = getPaymentData(paymentStructure.type).quarterlyData?.outstandingAmount || 10000;
                      const currentQuarter = Math.min(amount, currentQuarterOutstanding);
                      const advance = Math.max(0, amount - currentQuarterOutstanding);
                      
                      return (
                        <>
                          <div className="flex justify-between">
                            <span>Q1 - Current Quarter:</span>
                            <span className="font-medium">{formatCurrency(currentQuarter)}</span>
                          </div>
                          {advance > 0 && (
                            <div className="flex justify-between text-green-600">
                              <span>Q2 - Advance Payment:</span>
                              <span className="font-medium">{formatCurrency(advance)}</span>
                            </div>
                          )}
                          <div className="border-t pt-2 flex justify-between font-medium">
                            <span>Total Payment:</span>
                            <span>{formatCurrency(amount)}</span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handlePaymentSubmit}
            disabled={calculateTotalAllocated() <= 0}
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Collect Payment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Component-Based Payment Section
function ComponentBasedPayment({ 
  feeHeads, 
  paymentAllocations, 
  setPaymentAllocations 
}: {
  feeHeads: any[];
  paymentAllocations: Record<string, number>;
  setPaymentAllocations: (allocations: Record<string, number>) => void;
}) {
  const handleAllocationChange = (headId: string, amount: number) => {
    setPaymentAllocations((prev: Record<string, number>) => ({ ...prev, [headId]: amount }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fee Component Breakdown</CardTitle>
        <CardDescription>Outstanding amounts for each fee component</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {feeHeads.map(head => (
            <div key={head.headId} className="flex items-center justify-between p-3 border rounded">
              <div className="flex-1">
                <div className="font-medium">{head.headName}</div>
                <div className="text-sm text-gray-500">{head.category}</div>
                <div className="text-sm text-blue-600">Outstanding: {formatCurrency(head.outstanding)}</div>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-sm">Amount:</Label>
                <Input
                  type="number"
                  value={paymentAllocations[head.headId] || 0}
                  onChange={(e) => handleAllocationChange(head.headId, Number(e.target.value))}
                  className="w-24"
                  max={head.outstanding}
                />
                <div className="text-sm text-gray-500">Max: {formatCurrency(head.maxAmount)}</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Quarterly Payment Section
function QuarterlyPayment({ 
  quarterlyData, 
  paymentAllocations, 
  setPaymentAllocations 
}: {
  quarterlyData: any;
  paymentAllocations: Record<string, number>;
  setPaymentAllocations: (allocations: Record<string, number>) => void;
}) {
  const paymentAmount = paymentAllocations["QUARTERLY_PAYMENT"] || 0;

  // Calculate smart allocation for partial payments
  const calculateSmartAllocation = (amount: number) => {
    const quarterAmount = quarterlyData.quarterAmount;
    const totalQuarters = 4;
    const currentQuarterOutstanding = quarterlyData.outstandingAmount;
    
    let allocation = {
      currentQuarter: 0,
      advanceForNext: 0,
      totalAllocated: amount
    };

    if (amount <= currentQuarterOutstanding) {
      // Payment is less than or equal to current quarter outstanding
      allocation.currentQuarter = amount;
    } else if (amount > currentQuarterOutstanding) {
      // Payment exceeds current quarter - allocate advance
      allocation.currentQuarter = currentQuarterOutstanding;
      allocation.advanceForNext = amount - currentQuarterOutstanding;
    }

    return allocation;
  };

  const smartAllocation = calculateSmartAllocation(paymentAmount);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Current Quarter Payment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <Label className="text-sm text-gray-500">Current Quarter</Label>
              <div className="font-medium">{quarterlyData.currentQuarter}</div>
            </div>
            <div>
              <Label className="text-sm text-gray-500">Due Date</Label>
              <div className="font-medium">{quarterlyData.quarterDueDate}</div>
            </div>
            <div>
              <Label className="text-sm text-gray-500">Quarter Amount</Label>
              <div className="font-medium text-blue-600">{formatCurrency(quarterlyData.quarterAmount)}</div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-3 border rounded bg-blue-50">
              <div className="font-medium">Current Quarter Payment</div>
              <div className="text-sm text-gray-500 mb-3">Outstanding: {formatCurrency(quarterlyData.outstandingAmount)}</div>
              
              <div className="space-y-2">
                <Label>Amount:</Label>
                <Input
                  type="number"
                  placeholder="Enter amount to collect"
                  value={paymentAllocations["QUARTERLY_PAYMENT"] || ''}
                  onChange={(e) => setPaymentAllocations((prev: Record<string, number>) => ({ 
                    ...prev, 
                    "QUARTERLY_PAYMENT": Number(e.target.value) 
                  }))}
                  className="w-full"
                />
                <div className="text-xs text-gray-500">
                  Can collect partial or advance payments for future quarters
                </div>
              </div>
            </div>

            {/* Smart Allocation Display */}
            {paymentAmount > 0 && (
              <div className="p-3 border rounded bg-green-50">
                <div className="font-medium text-green-700 mb-2">Payment Allocation Preview</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Current Quarter ({quarterlyData.currentQuarter}):</span>
                    <span className="font-medium">{formatCurrency(smartAllocation.currentQuarter)}</span>
                  </div>
                  {smartAllocation.advanceForNext > 0 && (
                    <div className="flex justify-between">
                      <span>Advance for Future Quarters:</span>
                      <span className="font-medium text-blue-600">{formatCurrency(smartAllocation.advanceForNext)}</span>
                    </div>
                  )}
                  <div className="border-t pt-2 flex justify-between font-medium">
                    <span>Total Allocation:</span>
                    <span>{formatCurrency(smartAllocation.totalAllocated)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Quarters Summary</CardTitle>
          <CardDescription>Complete payment overview across all quarters</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Current Quarter */}
            <div className="p-3 border rounded bg-blue-50">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">{quarterlyData.currentQuarter}</div>
                  <div className="text-sm text-gray-500">Due: {quarterlyData.quarterDueDate}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-blue-600">{formatCurrency(quarterlyData.quarterAmount)}</div>
                  <div className="text-sm text-orange-500">Outstanding: {formatCurrency(quarterlyData.outstandingAmount)}</div>
                  {paymentAmount > 0 && smartAllocation.currentQuarter > 0 && (
                    <div className="text-sm text-green-600">
                      Collecting: {formatCurrency(smartAllocation.currentQuarter)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Future Quarters */}
            {quarterlyData.nextQuarters.map((quarter: any, index: number) => {
              const isAdvanceApplied = paymentAmount > 0 && smartAllocation.advanceForNext > 0 && index === 0;
              const advanceAmount = isAdvanceApplied ? Math.min(smartAllocation.advanceForNext, quarter.amount) : 0;
              
              return (
                <div key={index} className={`p-3 border rounded ${isAdvanceApplied ? 'bg-green-50' : ''}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{quarter.quarter}</div>
                      <div className="text-sm text-gray-500">Due: {quarter.dueDate}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-blue-600">{formatCurrency(quarter.amount)}</div>
                      <Badge variant="outline" className="mt-1">{quarter.status}</Badge>
                      {advanceAmount > 0 && (
                        <div className="text-sm text-green-600 mt-1">
                          Advance Payment: {formatCurrency(advanceAmount)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Total Summary */}
            <div className="p-3 border-2 border-gray-300 rounded bg-gray-50">
              <div className="flex justify-between items-center font-medium">
                <div>Total Annual Fees (4 Quarters)</div>
                <div>{formatCurrency(quarterlyData.quarterAmount * 4)}</div>
              </div>
              {paymentAmount > 0 && (
                <div className="flex justify-between items-center text-sm mt-1">
                  <div>After This Payment</div>
                  <div className="text-green-600">
                    Remaining: {formatCurrency((quarterlyData.quarterAmount * 4) - paymentAmount)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Partial Max Payment Section
function PartialMaxPayment({ 
  partialMaxData, 
  paymentAllocations, 
  setPaymentAllocations 
}: {
  partialMaxData: any;
  paymentAllocations: Record<string, number>;
  setPaymentAllocations: (allocations: Record<string, number>) => void;
}) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Flexible Payment Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <Label className="text-sm text-gray-500">Max Annual Amount</Label>
              <div className="font-medium">{formatCurrency(partialMaxData.maxAnnualAmount)}</div>
            </div>
            <div>
              <Label className="text-sm text-gray-500">Minimum Required</Label>
              <div className="font-medium text-orange-600">{formatCurrency(partialMaxData.minimumRequired)}</div>
            </div>
            <div>
              <Label className="text-sm text-gray-500">Already Paid</Label>
              <div className="font-medium text-green-600">{formatCurrency(partialMaxData.currentPaid)}</div>
            </div>
            <div>
              <Label className="text-sm text-gray-500">Remaining</Label>
              <div className="font-medium text-blue-600">{formatCurrency(partialMaxData.remainingAmount)}</div>
            </div>
          </div>

          {partialMaxData.carryoverFromPrevious > 0 && (
            <Alert className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Previous Year Carryover:</strong> {formatCurrency(partialMaxData.carryoverFromPrevious)} 
                from last academic year (includes interest)
              </AlertDescription>
            </Alert>
          )}

          <div className="flex items-center justify-between p-3 border rounded bg-green-50">
            <div>
              <div className="font-medium">Flexible Payment</div>
              <div className="text-sm text-gray-500">
                Range: {formatCurrency(partialMaxData.allowedPaymentRange.min)} - {formatCurrency(partialMaxData.allowedPaymentRange.max)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Label>Amount:</Label>
              <Input
                type="number"
                value={paymentAllocations["PARTIAL_PAYMENT"] || 0}
                onChange={(e) => setPaymentAllocations((prev: Record<string, number>) => ({ 
                  ...prev, 
                  "PARTIAL_PAYMENT": Number(e.target.value) 
                }))}
                className="w-32"
                min={partialMaxData.allowedPaymentRange.min}
                max={partialMaxData.allowedPaymentRange.max}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Additional Fees Section
function AdditionalFeesSection({ 
  additionalFees, 
  selections, 
  setSelections,
  paymentAllocations,
  setPaymentAllocations,
  paymentStructureType
}: {
  additionalFees: any[];
  selections: Record<string, boolean>;
  setSelections: (selections: Record<string, boolean>) => void;
  paymentAllocations: Record<string, number>;
  setPaymentAllocations: (allocations: Record<string, number>) => void;
  paymentStructureType: string;
}) {
  const handleFeeSelection = (feeId: string, selected: boolean) => {
    setSelections((prev: Record<string, boolean>) => ({ ...prev, [feeId]: selected }));
    if (!selected) {
      setPaymentAllocations((prev: Record<string, number>) => ({ ...prev, [feeId]: 0 }));
    }
  };

  if (additionalFees.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-gray-500">
          <div className="space-y-2">
            <div>No additional fees required for this student.</div>
            <div className="text-sm">
              {paymentStructureType === "QUARTERLY" && "All regular fees are covered by quarterly payments."}
              {paymentStructureType === "PARTIAL_MAX" && "All fees are within the annual maximum limit."}
              {paymentStructureType === "COMPONENT_BASED" && "All standard fee components are already included."}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getAdditionalFeeExplanation = () => {
    switch (paymentStructureType) {
      case "QUARTERLY":
        return {
          title: "Unexpected Fees (Beyond Quarterly Plan)",
          description: "These fees came up during the academic year and need to be collected separately from your quarterly payments",
          note: "Your quarterly payments cover the planned annual fees. These are additional charges."
        };
      case "PARTIAL_MAX":
        return {
          title: "Extra Fees (Beyond Annual Maximum)",
          description: "These fees exceed your annual maximum limit and must be paid separately",
          note: "Your flexible payment covers fees up to the maximum annual amount. These are additional charges."
        };
      default:
        return {
          title: "Additional Fees (Optional)",
          description: "Select additional fees that came up during the academic year",
          note: "These are beyond the standard fee components."
        };
    }
  };

  const explanation = getAdditionalFeeExplanation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{explanation.title}</CardTitle>
        <CardDescription>{explanation.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Alert className="mb-4 bg-blue-50 border-blue-200">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Important:</strong> {explanation.note}
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          {additionalFees.map(fee => (
            <div key={fee.headId} className="flex items-center justify-between p-3 border rounded">
              <div className="flex items-center gap-3">
                <Switch
                  checked={selections[fee.headId] || false}
                  onCheckedChange={(checked) => handleFeeSelection(fee.headId, checked)}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{fee.headName}</span>
                    {fee.urgent && <Badge variant="destructive" className="text-xs">Urgent</Badge>}
                    {paymentStructureType === "QUARTERLY" && <Badge variant="outline" className="text-xs">Extra</Badge>}
                    {paymentStructureType === "PARTIAL_MAX" && <Badge variant="outline" className="text-xs">Beyond Limit</Badge>}
                  </div>
                  <div className="text-sm text-gray-500">{fee.reason}</div>
                  <div className="text-sm text-blue-600">Amount: {formatCurrency(fee.amount)}</div>
                  {paymentStructureType === "QUARTERLY" && (
                    <div className="text-xs text-orange-600">Not covered by quarterly payments</div>
                  )}
                  {paymentStructureType === "PARTIAL_MAX" && (
                    <div className="text-xs text-orange-600">Exceeds annual maximum limit</div>
                  )}
                </div>
              </div>
              {selections[fee.headId] && (
                <div className="flex items-center gap-2">
                  <Label>Pay:</Label>
                  <Input
                    type="number"
                    value={paymentAllocations[fee.headId] || 0}
                    onChange={(e) => setPaymentAllocations((prev: Record<string, number>) => ({ 
                      ...prev, 
                      [fee.headId]: Number(e.target.value) 
                    }))}
                    className="w-24"
                    max={fee.outstanding}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Payment Details Section
function PaymentDetailsSection({
  paymentMethod,
  setPaymentMethod,
  referenceNumber,
  setReferenceNumber,
  totalAmount,
  setTotalAmount,
  showLateFee,
  setShowLateFee,
  waiverAmount,
  setWaiverAmount,
  remarks,
  setRemarks,
  onAutoAllocate,
  paymentStructureType
}: any) {
  return (
    <div className="space-y-6">
      {/* Payment Method and Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Transaction Details</CardTitle>
          <CardDescription>How the payment will be processed and tracked</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Payment Method *</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="Cheque">Cheque</SelectItem>
                  <SelectItem value="Online">Online Payment</SelectItem>
                  <SelectItem value="Card">Credit/Debit Card</SelectItem>
                </SelectContent>
              </Select>
              <div className="text-xs text-gray-500 mt-1">
                Select how the student will pay
              </div>
            </div>

            <div>
              <Label>Reference Number</Label>
              <Input
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="Transaction ID, Cheque No., etc."
              />
              <div className="text-xs text-gray-500 mt-1">
                For tracking and receipt generation
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Amount and Allocation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Payment Amount & Allocation</CardTitle>
          <CardDescription>Set the total amount and how it should be distributed</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Total Amount to Collect *</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(Number(e.target.value))}
                  placeholder="0"
                />
                <Button variant="outline" onClick={onAutoAllocate}>
                  <Calculator className="h-4 w-4 mr-2" />
                  Auto Allocate
                </Button>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Auto Allocate distributes amount across outstanding fees
              </div>
            </div>

            <div>
              <Label>Discount/Waiver Amount</Label>
              <Input
                type="number"
                value={waiverAmount}
                onChange={(e) => setWaiverAmount(Number(e.target.value))}
                placeholder="0"
              />
              <div className="text-xs text-gray-500 mt-1">
                Any scholarship or administrative discount
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Options */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Additional Options</CardTitle>
          <CardDescription>Late fees, notes, and special instructions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded">
              <div>
                <Label className="font-medium">Apply Late Fee</Label>
                <div className="text-sm text-gray-500">Add penalty for overdue payments</div>
              </div>
              <Switch checked={showLateFee} onCheckedChange={setShowLateFee} />
            </div>

            <div>
              <Label>Internal Remarks (Optional)</Label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add any internal notes for this payment..."
                rows={3}
              />
              <div className="text-xs text-gray-500 mt-1">
                These notes are for internal use and will appear on receipts
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Structure Context */}
      <Alert className="bg-gray-50">
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Payment Structure Context:</strong>
          {paymentStructureType === "QUARTERLY" && " This payment will be recorded against your quarterly payment schedule. Any additional fees will be tracked separately."}
          {paymentStructureType === "PARTIAL_MAX" && " This payment will count toward your annual maximum limit. Additional fees beyond the limit are tracked separately."}
          {paymentStructureType === "COMPONENT_BASED" && " This payment will be allocated across individual fee components based on priority and outstanding amounts."}
        </AlertDescription>
      </Alert>
    </div>
  );
}