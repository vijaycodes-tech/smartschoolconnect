import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Calendar, 
  CreditCard, 
  Clock, 
  TrendingDown, 
  Plus, 
  Settings, 
  FileText,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Users,
  IndianRupee
} from "lucide-react";
import { 
  PaymentStructure, 
  QuarterlyFeePlan, 
  CarryoverRecord,
  samplePaymentStructures,
  sampleQuarterlyPlans,
  sampleCarryoverRecords
} from "@shared/flexibleFeeSchema";
import { formatCurrency } from "@/lib/feeCalculator";

export default function FlexiblePaymentManager() {
  const [selectedTab, setSelectedTab] = useState("structures");
  const [paymentStructures, setPaymentStructures] = useState<PaymentStructure[]>(samplePaymentStructures);
  const [quarterlyPlans, setQuarterlyPlans] = useState<QuarterlyFeePlan[]>(sampleQuarterlyPlans);
  const [carryoverRecords, setCarryoverRecords] = useState<CarryoverRecord[]>(sampleCarryoverRecords);
  const [selectedClass, setSelectedClass] = useState<string>("all");

  const classes = ["LKG", "UKG", "1A", "2A", "3A", "4A", "5A", "6A", "7A", "8A", "9A", "9B", "10A", "10B", "11A", "11B", "12A", "12B"];

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Flexible Payment Management</h1>
          <p className="text-gray-500">Configure payment structures, quarterly plans, and academic year carryover</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => window.location.href = '/financial-dashboard'} variant="outline">
            <ArrowRight className="h-4 w-4 mr-2" />
            Back to Financial Dashboard
          </Button>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="structures">Payment Structures</TabsTrigger>
          <TabsTrigger value="quarterly">Quarterly Plans</TabsTrigger>
          <TabsTrigger value="carryover">Academic Carryover</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Payment Structures Tab */}
        <TabsContent value="structures" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Payment Structure Templates</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Structure
            </Button>
          </div>

          <div className="grid gap-4">
            {paymentStructures.map((structure) => (
              <Card key={structure.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div>
                          <h4 className="font-medium text-lg">{structure.name}</h4>
                          <p className="text-sm text-gray-500">{structure.description}</p>
                        </div>
                        <Badge className={structure.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                          {structure.active ? "Active" : "Inactive"}
                        </Badge>
                        <Badge variant="outline">{structure.type}</Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Type</p>
                          <p className="font-medium">{structure.type.replace('_', ' ')}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Applies To</p>
                          <p className="font-medium">
                            {structure.appliesTo?.classes?.length 
                              ? `${structure.appliesTo.classes.length} Classes`
                              : "All Classes"
                            }
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Effective From</p>
                          <p className="font-medium">{structure.effectiveFrom}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Status</p>
                          <p className="font-medium">{structure.active ? "Active" : "Inactive"}</p>
                        </div>
                      </div>

                      {/* Structure-specific details */}
                      {structure.type === "QUARTERLY" && structure.settings.quarters && (
                        <div className="space-y-2">
                          <h5 className="text-sm font-medium">Quarterly Breakdown:</h5>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {structure.settings.quarters.map(quarter => (
                              <div key={quarter.id} className="p-2 border rounded text-sm">
                                <div className="font-medium">{quarter.name}</div>
                                <div className="text-gray-500">{quarter.percentage}%</div>
                                <div className="text-xs text-gray-400">Due: {quarter.dueDate}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {structure.type === "PARTIAL_MAX" && (
                        <div className="space-y-2">
                          <h5 className="text-sm font-medium">Partial Payment Settings:</h5>
                          <div className="grid grid-cols-3 gap-4">
                            <div className="p-2 border rounded text-sm">
                              <div className="font-medium">Max Annual</div>
                              <div className="text-gray-500">{formatCurrency(structure.settings.maxAnnualAmount || 0)}</div>
                            </div>
                            <div className="p-2 border rounded text-sm">
                              <div className="font-medium">Min Payment</div>
                              <div className="text-gray-500">{structure.settings.minimumPaymentPercentage}%</div>
                            </div>
                            <div className="p-2 border rounded text-sm">
                              <div className="font-medium">Carryover</div>
                              <div className="text-gray-500">
                                {structure.settings.carryoverPolicy?.enabled ? "Enabled" : "Disabled"}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {structure.appliesTo?.classes && (
                        <div className="space-y-2">
                          <h5 className="text-sm font-medium">Applicable Classes:</h5>
                          <div className="flex flex-wrap gap-1">
                            {structure.appliesTo.classes.map(cls => (
                              <Badge key={cls} variant="outline" className="text-xs">{cls}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 ml-6">
                      <Button size="sm" variant="outline">
                        <Settings className="h-4 w-4 mr-2" />
                        Configure
                      </Button>
                      <Button size="sm" variant="outline">
                        <Users className="h-4 w-4 mr-2" />
                        Assign Students
                      </Button>
                      <Button size="sm" variant="outline">
                        <FileText className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Quarterly Plans Tab */}
        <TabsContent value="quarterly" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Quarterly Payment Plans</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Quarterly Plan
            </Button>
          </div>

          <div className="grid gap-4">
            {quarterlyPlans.map((plan) => (
              <Card key={plan.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-medium text-lg">{plan.name}</h4>
                      <p className="text-sm text-gray-500">
                        {plan.class} • Session: {plan.session} • Total: {formatCurrency(plan.totalAnnualFee)}
                      </p>
                    </div>
                    <Badge variant="outline">{plan.session}</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {plan.quarters.map((quarter) => (
                      <Card key={quarter.quarter} className="border">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-center mb-2">
                            <div className="font-medium">{quarter.quarter}</div>
                            <Badge className={
                              quarter.status === "paid" ? "bg-green-100 text-green-800" :
                              quarter.status === "current" ? "bg-blue-100 text-blue-800" :
                              quarter.status === "overdue" ? "bg-red-100 text-red-800" :
                              "bg-gray-100 text-gray-800"
                            }>
                              {quarter.status}
                            </Badge>
                          </div>
                          <div className="text-lg font-bold text-blue-600 mb-1">
                            {formatCurrency(quarter.amount)}
                          </div>
                          <div className="text-sm text-gray-500 mb-2">
                            Due: {quarter.dueDate}
                          </div>
                          <div className="text-sm text-gray-500 mb-2">
                            {quarter.name}
                          </div>
                          <div className="space-y-1">
                            <div className="text-xs font-medium">Late Fee Policy:</div>
                            <div className="text-xs text-gray-500">
                              Grace: {quarter.lateFeePolicy.graceDays} days
                            </div>
                            <div className="text-xs text-gray-500">
                              Penalty: {formatCurrency(quarter.lateFeePolicy.penaltyPerDay)}/day
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Academic Carryover Tab */}
        <TabsContent value="carryover" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Academic Year Carryover Records</h3>
              <p className="text-sm text-gray-500">Outstanding amounts carried forward from previous academic years</p>
            </div>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Process Carryover
            </Button>
          </div>

          <div className="grid gap-4">
            {carryoverRecords.map((record) => (
              <Card key={record.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div>
                          <h4 className="font-medium text-lg">Student ID: {record.studentId}</h4>
                          <p className="text-sm text-gray-500">
                            From {record.previousSession} → {record.currentSession}
                          </p>
                        </div>
                        <Badge className={
                          record.status === "settled" ? "bg-green-100 text-green-800" :
                          record.status === "active" ? "bg-blue-100 text-blue-800" :
                          "bg-gray-100 text-gray-800"
                        }>
                          {record.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Outstanding Amount</p>
                          <p className="font-medium text-red-600">{formatCurrency(record.outstandingAmount)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Interest Applied</p>
                          <p className="font-medium">{formatCurrency(record.interestApplied)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Total Due</p>
                          <p className="font-medium text-blue-600">{formatCurrency(record.paymentPlan.totalAmount)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Remaining</p>
                          <p className="font-medium">{formatCurrency(record.paymentPlan.remainingAmount)}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <h5 className="text-sm font-medium mb-2">Fee Head Breakdown:</h5>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {record.feeHeadBreakdown.map((fee, index) => (
                              <div key={index} className="p-2 border rounded text-sm">
                                <div className="font-medium">{fee.headName}</div>
                                <div className="text-blue-600">{formatCurrency(fee.amount)}</div>
                                <div className="text-xs text-gray-500">Due: {fee.originalDueDate}</div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h5 className="text-sm font-medium mb-2">Payment Plan:</h5>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            {record.paymentPlan.installments.map((installment, index) => (
                              <div key={index} className="p-2 border rounded text-sm">
                                <div className="flex justify-between items-center">
                                  <span className="font-medium">Installment {index + 1}</span>
                                  <Badge className={
                                    installment.status === "paid" ? "bg-green-100 text-green-800" :
                                    installment.status === "overdue" ? "bg-red-100 text-red-800" :
                                    "bg-gray-100 text-gray-800"
                                  } size="sm">
                                    {installment.status}
                                  </Badge>
                                </div>
                                <div className="text-blue-600 font-medium">{formatCurrency(installment.amount)}</div>
                                <div className="text-xs text-gray-500">Due: {installment.dueDate}</div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {record.notes && (
                          <div>
                            <h5 className="text-sm font-medium mb-1">Notes:</h5>
                            <p className="text-sm text-gray-600">{record.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-6">
                      <Button size="sm" variant="outline">
                        <CreditCard className="h-4 w-4 mr-2" />
                        Collect Payment
                      </Button>
                      <Button size="sm" variant="outline">
                        <Settings className="h-4 w-4 mr-2" />
                        Modify Plan
                      </Button>
                      <Button size="sm" variant="outline">
                        <FileText className="h-4 w-4 mr-2" />
                        View History
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Summary Cards */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Payment Structures</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {paymentStructures.filter(s => s.active).length}
                    </p>
                  </div>
                  <Settings className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Carryover Records</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {carryoverRecords.filter(r => r.status === "active").length}
                    </p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Carryover Amount</p>
                    <p className="text-2xl font-bold text-red-600">
                      {formatCurrency(
                        carryoverRecords
                          .filter(r => r.status === "active")
                          .reduce((sum, r) => sum + r.paymentPlan.remainingAmount, 0)
                      )}
                    </p>
                  </div>
                  <IndianRupee className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Payment Structure Distribution</CardTitle>
              <CardDescription>Students enrolled by payment structure type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentStructures.map(structure => (
                  <div key={structure.id} className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <div className="font-medium">{structure.name}</div>
                      <div className="text-sm text-gray-500">{structure.type}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        {structure.appliesTo?.classes?.length || 0} Classes
                      </div>
                      <div className="text-sm text-gray-500">
                        ~{(structure.appliesTo?.classes?.length || 0) * 30} Students
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}