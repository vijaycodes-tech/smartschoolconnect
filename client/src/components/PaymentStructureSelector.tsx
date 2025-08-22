import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Building2, 
  Settings, 
  Users, 
  TrendingUp,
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

function determineSchoolType(studentCount: number): "micro" | "small" | "medium" | "large" | "corporate" {
  if (studentCount <= 100) return "micro";
  if (studentCount <= 500) return "small";
  if (studentCount <= 1500) return "medium";
  if (studentCount <= 3000) return "large";
  return "corporate";
}

function getRecommendedStructures(studentCount: number): string[] {
  const schoolType = determineSchoolType(studentCount);
  switch (schoolType) {
    case "micro": return ["COMPONENT_BASED"];
    case "small": return ["COMPONENT_BASED", "QUARTERLY"];
    case "medium": return ["QUARTERLY", "COMPONENT_BASED"];
    case "large": return ["QUARTERLY", "PARTIAL_MAX"];
    case "corporate": return ["PARTIAL_MAX", "QUARTERLY"];
    default: return ["QUARTERLY"];
  }
}

function getSchoolTypeInfo(schoolType: string) {
  switch (schoolType) {
    case "micro":
      return {
        label: "Micro School",
        description: "Up to 100 students - Simple component-based fee collection",
        icon: Users,
        color: "bg-green-100 text-green-800"
      };
    case "small":
      return {
        label: "Small School",
        description: "100-500 students - Structured quarterly or component-based payments",
        icon: Building2,
        color: "bg-blue-100 text-blue-800"
      };
    case "medium":
      return {
        label: "Medium School", 
        description: "500-1500 students - Quarterly payment structure recommended",
        icon: TrendingUp,
        color: "bg-purple-100 text-purple-800"
      };
    case "large":
      return {
        label: "Large School",
        description: "1500-3000 students - Flexible quarterly or partial max payments",
        icon: Building2,
        color: "bg-orange-100 text-orange-800"
      };
    case "corporate":
      return {
        label: "Corporate Institution",
        description: "3000+ students - Advanced partial max payment flexibility",
        icon: Building2,
        color: "bg-red-100 text-red-800"
      };
    default:
      return {
        label: "School",
        description: "Educational institution",
        icon: Building2,
        color: "bg-gray-100 text-gray-800"
      };
  }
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
  const [schoolConfig] = useState<SchoolConfiguration>({
    schoolName,
    schoolType: determineSchoolType(totalStudents),
    studentCount: totalStudents,
    recommendedStructures: getRecommendedStructures(totalStudents),
    academicYear
  });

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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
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
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label className="text-sm text-gray-500">School Name</Label>
                  <div className="font-medium">{schoolConfig.schoolName}</div>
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