import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Building2, 
  Calendar, 
  Calculator, 
  Settings, 
  Users, 
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  Info,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Copy
} from "lucide-react";
import { PaymentStructure, samplePaymentStructures } from "@shared/flexibleFeeSchema";
import { FeeHead, sampleFeeSchema } from "@shared/feeSchema";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { formatCurrency } from "@/lib/feeCalculator";

interface PaymentStructureSelectorProps {
  schoolName: string;
  academicYear: string;
  totalStudents: number;
  onStructureSelect: (structure: PaymentStructure) => void;
  onClose: () => void;
  isOpen: boolean;
}

interface SchoolConfiguration {
  schoolName: string;
  schoolType: "micro" | "small" | "medium" | "large" | "corporate";
  studentCount: number;
  recommendedStructures: string[];
  currentStructure?: string;
  academicYear: string;
}

export default function PaymentStructureSelector({
  schoolName,
  academicYear,
  totalStudents,
  onStructureSelect,
  onClose,
  isOpen
}: PaymentStructureSelectorProps) {
  const [selectedStructureId, setSelectedStructureId] = useState<string>("");
  const [schoolConfig, setSchoolConfig] = useState<SchoolConfiguration>({
    schoolName,
    schoolType: determineSchoolType(totalStudents),
    studentCount: totalStudents,
    recommendedStructures: getRecommendedStructures(totalStudents),
    academicYear
  });

  // Fee Head Management State (for component-based structure)
  const [feeHeads, setFeeHeads] = useState<FeeHead[]>(sampleFeeSchema.feeHeads);
  const [isEditingFeeHead, setIsEditingFeeHead] = useState(false);
  const [editingHead, setEditingHead] = useState<FeeHead | null>(null);
  
  const feeHeadForm = useForm<FeeHead>({
    defaultValues: {
      id: "",
      name: "",
      code: "",
      category: "",
      chargeType: "FLAT",
      amount: 0,
      taxable: false,
      taxRate: 0,
      optional: false,
      refundable: false,
      visibility: ["Student"],
      appliesTo: {
        classes: [],
        sections: [],
        campus: [],
        hostel: false,
        transport: false,
        tags: [],
      },
      effectiveFrom: new Date().toISOString().split('T')[0],
      priority: 50,
      glCode: "",
      version: 1,
    },
  });

  function determineSchoolType(studentCount: number): SchoolConfiguration["schoolType"] {
    if (studentCount <= 100) return "micro";
    if (studentCount <= 500) return "small";
    if (studentCount <= 1500) return "medium";
    if (studentCount <= 3000) return "large";
    return "corporate";
  }

  function getRecommendedStructures(studentCount: number): string[] {
    if (studentCount <= 100) return ["COMPONENT_BASED"];
    if (studentCount <= 500) return ["COMPONENT_BASED", "QUARTERLY"];
    if (studentCount <= 1500) return ["QUARTERLY", "PARTIAL_MAX"];
    return ["QUARTERLY", "PARTIAL_MAX", "COMPONENT_BASED"];
  }

  // Fee Head Management Functions
  const handleAddFeeHead = () => {
    setEditingHead(null);
    feeHeadForm.reset();
    setIsEditingFeeHead(true);
  };

  const handleEditFeeHead = (head: FeeHead) => {
    setEditingHead(head);
    feeHeadForm.reset(head);
    setIsEditingFeeHead(true);
  };

  const handleSaveFeeHead = (data: FeeHead) => {
    if (editingHead) {
      setFeeHeads(prev => prev.map(head => 
        head.id === editingHead.id ? { ...data, version: head.version + 1 } : head
      ));
    } else {
      const newHead: FeeHead = {
        ...data,
        id: data.id || `FH_${Date.now()}`,
        code: data.code || `${data.name.toUpperCase().replace(/\s+/g, '_')}_${Date.now()}`,
      };
      setFeeHeads(prev => [...prev, newHead]);
    }
    setIsEditingFeeHead(false);
  };

  const handleDeleteFeeHead = (headId: string) => {
    if (confirm("Are you sure you want to delete this fee head? This action cannot be undone.")) {
      setFeeHeads(prev => prev.filter(head => head.id !== headId));
    }
  };

  const handleDuplicateFeeHead = (head: FeeHead) => {
    const duplicated: FeeHead = {
      ...head,
      id: `${head.id}_COPY_${Date.now()}`,
      name: `${head.name} (Copy)`,
      code: `${head.code}_COPY`,
      version: 1,
    };
    setFeeHeads(prev => [...prev, duplicated]);
  };

  const getSchoolTypeInfo = (type: SchoolConfiguration["schoolType"]) => {
    const info = {
      micro: {
        label: "Micro School",
        description: "Up to 100 students - Simple component-based fee collection",
        color: "bg-blue-100 text-blue-800",
        icon: Building2
      },
      small: {
        label: "Small School", 
        description: "101-500 students - Component-based or quarterly payments",
        color: "bg-green-100 text-green-800",
        icon: Users
      },
      medium: {
        label: "Medium School",
        description: "501-1500 students - Quarterly or flexible payment options",
        color: "bg-yellow-100 text-yellow-800", 
        icon: TrendingUp
      },
      large: {
        label: "Large School",
        description: "1501-3000 students - Advanced payment structures recommended",
        color: "bg-orange-100 text-orange-800",
        icon: Calculator
      },
      corporate: {
        label: "Corporate Institution",
        description: "3000+ students - Full enterprise payment management",
        color: "bg-purple-100 text-purple-800",
        icon: Settings
      }
    };
    return info[type];
  };

  const getStructureDetails = (structureId: string) => {
    const structure = samplePaymentStructures.find(s => s.id === structureId);
    if (!structure) return null;

    const details = {
      COMPONENT_BASED: {
        pros: ["Clear fee breakdown", "Easy to understand", "Traditional approach", "Good for smaller schools"],
        cons: ["Can be complex with many components", "Requires detailed tracking", "Less flexible timing"],
        bestFor: "Schools with simple fee structures and straightforward payment schedules"
      },
      QUARTERLY: {
        pros: ["Predictable payment schedule", "Easier budgeting for parents", "Reduced transaction overhead", "Good cash flow management"],
        cons: ["Less granular control", "May need additional fees handling", "Fixed quarterly amounts"],
        bestFor: "Medium to large schools with consistent fee structures across academic year"
      },
      PARTIAL_MAX: {
        pros: ["Maximum flexibility for parents", "Accommodates different financial situations", "Reduces payment pressure", "Better retention"],
        cons: ["Complex tracking", "Unpredictable cash flow", "Requires careful monitoring"],
        bestFor: "Large institutions with diverse student economic backgrounds"
      }
    };

    return details[structure.type as keyof typeof details];
  };

  const handleStructureSelect = () => {
    const selectedStructure = samplePaymentStructures.find(s => s.id === selectedStructureId);
    if (selectedStructure) {
      onStructureSelect(selectedStructure);
      onClose();
    }
  };

  const typeInfo = getSchoolTypeInfo(schoolConfig.schoolType);
  const IconComponent = typeInfo.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Settings className="h-5 w-5" />
            Payment Structure Configuration - {academicYear}
          </DialogTitle>
          <DialogDescription>
            Select the payment structure for {schoolName} based on your school size and requirements
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* School Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconComponent className="h-5 w-5" />
                School Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm text-gray-500">School Name</Label>
                  <div className="font-medium">{schoolConfig.schoolName}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Total Students</Label>
                  <div className="font-medium">{schoolConfig.studentCount.toLocaleString()}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">School Category</Label>
                  <div>
                    <Badge className={typeInfo.color}>{typeInfo.label}</Badge>
                    <div className="text-xs text-gray-500 mt-1">{typeInfo.description}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Structure Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Select Payment Structure</CardTitle>
              <CardDescription>Choose the payment collection method that best fits your school's needs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>Payment Structure</Label>
                  <Select value={selectedStructureId} onValueChange={setSelectedStructureId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a payment structure" />
                    </SelectTrigger>
                    <SelectContent>
                      {samplePaymentStructures
                        .filter(structure => structure.active)
                        .map(structure => (
                          <SelectItem key={structure.id} value={structure.id}>
                            <div className="flex items-center gap-2">
                              <span>{structure.name}</span>
                              {schoolConfig.recommendedStructures.includes(structure.type) && (
                                <Badge variant="outline" className="text-xs">Recommended</Badge>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Recommended Structures Alert */}
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Recommended for {typeInfo.label}:</strong> Based on your school size ({schoolConfig.studentCount} students), 
                    we recommend {schoolConfig.recommendedStructures.join(", ").replace("_", " ")} payment structures.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>

          {/* Structure Details */}
          {selectedStructureId && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className={`grid w-full ${(() => {
                const structure = samplePaymentStructures.find(s => s.id === selectedStructureId);
                return structure?.type === "COMPONENT_BASED" ? "grid-cols-4" : "grid-cols-3";
              })()}`}>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="pros-cons">Pros & Cons</TabsTrigger>
                <TabsTrigger value="implementation">Implementation</TabsTrigger>
                {(() => {
                  const structure = samplePaymentStructures.find(s => s.id === selectedStructureId);
                  return structure?.type === "COMPONENT_BASED" && (
                    <TabsTrigger value="fee-heads">Fee Components</TabsTrigger>
                  );
                })()}
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                {(() => {
                  const structure = samplePaymentStructures.find(s => s.id === selectedStructureId);
                  if (!structure) return null;

                  return (
                    <Card>
                      <CardHeader>
                        <CardTitle>{structure.name}</CardTitle>
                        <CardDescription>{structure.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label className="text-sm text-gray-500">Structure Type</Label>
                              <div className="font-medium">{structure.type.replace("_", " ")}</div>
                            </div>
                            <div>
                              <Label className="text-sm text-gray-500">Applies To</Label>
                              <div className="font-medium">
                                {structure.appliesTo?.classes?.join(", ") || "All Classes"}
                              </div>
                            </div>
                          </div>

                          {structure.type === "QUARTERLY" && (
                            <div>
                              <Label className="text-sm text-gray-500">Quarter Schedule</Label>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                                {structure.settings.quarters?.map((quarter, index) => (
                                  <div key={index} className="p-2 border rounded text-sm">
                                    <div className="font-medium">{quarter.name}</div>
                                    <div className="text-xs text-gray-500">{quarter.dueDate}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {structure.type === "PARTIAL_MAX" && (
                            <div>
                              <Label className="text-sm text-gray-500">Flexibility Settings</Label>
                              <div className="grid grid-cols-2 gap-4 mt-2">
                                <div className="p-3 border rounded">
                                  <div className="text-sm font-medium">Maximum Annual Amount</div>
                                  <div className="text-lg text-blue-600">₹{structure.settings.maxAnnualAmount?.toLocaleString()}</div>
                                </div>
                                <div className="p-3 border rounded">
                                  <div className="text-sm font-medium">Minimum Payment Required</div>
                                  <div className="text-lg text-orange-600">{structure.settings.minimumPaymentPercentage}%</div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })()}
              </TabsContent>

              <TabsContent value="pros-cons" className="space-y-4">
                {(() => {
                  const structure = samplePaymentStructures.find(s => s.id === selectedStructureId);
                  const details = structure ? getStructureDetails(selectedStructureId) : null;
                  
                  if (!details) return null;

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-green-700">
                            <CheckCircle className="h-5 w-5" />
                            Advantages
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {details.pros.map((pro, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <span className="text-sm">{pro}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-orange-700">
                            <AlertTriangle className="h-5 w-5" />
                            Considerations
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {details.cons.map((con, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <AlertTriangle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                                <span className="text-sm">{con}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>

                      <Card className="md:col-span-2">
                        <CardHeader>
                          <CardTitle>Best Suited For</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-gray-700">{details.bestFor}</p>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })()}
              </TabsContent>

              <TabsContent value="implementation" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Implementation Impact</CardTitle>
                    <CardDescription>What changes when you switch to this payment structure</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          <strong>Academic Year:</strong> {academicYear} - This structure will apply to all new fee collections for the selected academic year.
                        </AlertDescription>
                      </Alert>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-3 border rounded">
                          <div className="font-medium text-sm">Fee Collection Interface</div>
                          <div className="text-xs text-gray-500 mt-1">Updates to match selected payment structure</div>
                        </div>
                        <div className="p-3 border rounded">
                          <div className="font-medium text-sm">Financial Reports</div>
                          <div className="text-xs text-gray-500 mt-1">Adapted to new payment tracking</div>
                        </div>
                        <div className="p-3 border rounded">
                          <div className="font-medium text-sm">Parent Communication</div>
                          <div className="text-xs text-gray-500 mt-1">Updated payment instructions</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Fee Components Tab - Only for Component-Based Structure */}
              {(() => {
                const structure = samplePaymentStructures.find(s => s.id === selectedStructureId);
                return structure?.type === "COMPONENT_BASED" && (
                  <TabsContent value="fee-heads" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Fee Components Management</CardTitle>
                            <CardDescription>Configure individual fee components for traditional payment structure</CardDescription>
                          </div>
                          <Button onClick={handleAddFeeHead} size="sm">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Component
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* Fee Heads List */}
                          <div className="grid gap-4">
                            {feeHeads.map((head) => (
                              <div key={head.id} className="p-4 border rounded-lg">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <h4 className="font-medium">{head.name}</h4>
                                      <Badge variant="outline">{head.category}</Badge>
                                      {head.optional && <Badge variant="secondary" className="text-xs">Optional</Badge>}
                                    </div>
                                    <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                                      <div>
                                        <span className="text-gray-500">Amount:</span> {formatCurrency(head.amount || 0)}
                                      </div>
                                      <div>
                                        <span className="text-gray-500">Type:</span> {head.chargeType}
                                      </div>
                                      <div>
                                        <span className="text-gray-500">Priority:</span> {head.priority}
                                      </div>
                                    </div>
                                    {head.appliesTo?.classes && head.appliesTo.classes.length > 0 && (
                                      <div className="mt-2">
                                        <span className="text-xs text-gray-500">Classes: </span>
                                        <span className="text-xs">{head.appliesTo.classes.join(', ')}</span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="sm" onClick={() => handleEditFeeHead(head)}>
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => handleDuplicateFeeHead(head)}>
                                      <Copy className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => handleDeleteFeeHead(head.id)}>
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Summary */}
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex justify-between items-center">
                              <span className="font-medium">Total Fee Components:</span>
                              <span className="font-bold">{feeHeads.length}</span>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                              <span className="font-medium">Total Base Amount:</span>
                              <span className="font-bold text-blue-600">
                                {formatCurrency(feeHeads.reduce((sum, head) => sum + (head.amount || 0), 0))}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Fee Head Edit Dialog */}
                    {isEditingFeeHead && (
                      <Dialog open={isEditingFeeHead} onOpenChange={setIsEditingFeeHead}>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{editingHead ? 'Edit Fee Component' : 'Add New Fee Component'}</DialogTitle>
                            <DialogDescription>
                              Configure the details for this fee component
                            </DialogDescription>
                          </DialogHeader>
                          <Form {...feeHeadForm}>
                            <form onSubmit={feeHeadForm.handleSubmit(handleSaveFeeHead)} className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                  control={feeHeadForm.control}
                                  name="name"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Component Name</FormLabel>
                                      <FormControl>
                                        <Input placeholder="e.g., Tuition Fee" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={feeHeadForm.control}
                                  name="category"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Category</FormLabel>
                                      <FormControl>
                                        <Select value={field.value} onValueChange={field.onChange}>
                                          <SelectTrigger>
                                            <SelectValue placeholder="Select category" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="Academic">Academic</SelectItem>
                                            <SelectItem value="Transport">Transport</SelectItem>
                                            <SelectItem value="Hostel">Hostel</SelectItem>
                                            <SelectItem value="Activity">Activity</SelectItem>
                                            <SelectItem value="Other">Other</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormField
                                  control={feeHeadForm.control}
                                  name="amount"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Amount (₹)</FormLabel>
                                      <FormControl>
                                        <Input 
                                          type="number" 
                                          placeholder="0"
                                          {...field}
                                          value={field.value || ''}
                                          onChange={(e) => field.onChange(Number(e.target.value))}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={feeHeadForm.control}
                                  name="chargeType"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Charge Type</FormLabel>
                                      <FormControl>
                                        <Select value={field.value} onValueChange={field.onChange}>
                                          <SelectTrigger>
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="FLAT">Fixed Amount</SelectItem>
                                            <SelectItem value="PERCENTAGE">Percentage</SelectItem>
                                            <SelectItem value="PER_DAY">Per Day</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={feeHeadForm.control}
                                  name="priority"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Priority</FormLabel>
                                      <FormControl>
                                        <Input 
                                          type="number" 
                                          placeholder="50"
                                          {...field}
                                          value={field.value || ''}
                                          onChange={(e) => field.onChange(Number(e.target.value))}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormField
                                  control={feeHeadForm.control}
                                  name="optional"
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                      <div className="space-y-0.5">
                                        <FormLabel>Optional</FormLabel>
                                        <div className="text-xs text-gray-500">
                                          Can be skipped by students
                                        </div>
                                      </div>
                                      <FormControl>
                                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={feeHeadForm.control}
                                  name="taxable"
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                      <div className="space-y-0.5">
                                        <FormLabel>Taxable</FormLabel>
                                        <div className="text-xs text-gray-500">
                                          Subject to taxation
                                        </div>
                                      </div>
                                      <FormControl>
                                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={feeHeadForm.control}
                                  name="refundable"
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                      <div className="space-y-0.5">
                                        <FormLabel>Refundable</FormLabel>
                                        <div className="text-xs text-gray-500">
                                          Can be refunded
                                        </div>
                                      </div>
                                      <FormControl>
                                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                              </div>

                              <div className="flex justify-end gap-2 pt-4">
                                <Button type="button" variant="outline" onClick={() => setIsEditingFeeHead(false)}>
                                  <X className="h-4 w-4 mr-2" />
                                  Cancel
                                </Button>
                                <Button type="submit">
                                  <Save className="h-4 w-4 mr-2" />
                                  {editingHead ? 'Update' : 'Add'} Component
                                </Button>
                              </div>
                            </form>
                          </Form>
                        </DialogContent>
                      </Dialog>
                    )}
                  </TabsContent>
                );
              })()}
            </Tabs>
          )}
        </div>

        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleStructureSelect}
            disabled={!selectedStructureId}
          >
            <Settings className="h-4 w-4 mr-2" />
            Configure Structure & Class Amounts
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}