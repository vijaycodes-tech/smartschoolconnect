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
  Info
} from "lucide-react";
import { PaymentStructure, samplePaymentStructures } from "@shared/flexibleFeeSchema";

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
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="pros-cons">Pros & Cons</TabsTrigger>
                <TabsTrigger value="implementation">Implementation</TabsTrigger>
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
                                    <div className="text-xs text-gray-500">{quarter.months}</div>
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