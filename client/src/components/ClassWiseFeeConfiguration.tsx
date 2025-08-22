import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  GraduationCap, 
  Calculator, 
  IndianRupee, 
  Settings, 
  Info,
  AlertTriangle,
  Plus,
  Trash2,
  Copy
} from "lucide-react";
import { formatCurrency } from "@/lib/feeCalculator";

interface FeeComponent {
  id: string;
  name: string;
  amount: number;
  category: string;
  optional: boolean;
}

interface ClassFeeConfiguration {
  className: string;
  section?: string;
  totalAnnualFee: number;
  quarterlyBreakdown?: {
    q1: number;
    q2: number;
    q3: number;
    q4: number;
  };
  componentBreakdown?: {
    [key: string]: number;
  };
  feeComponents?: FeeComponent[];
  partialMaxConfig?: {
    maximumAnnualFee: number;
    minimumPercentage: number;
    flexibilityOptions: string[];
  };
}

interface ClassWiseFeeConfigurationProps {
  paymentStructureType: "COMPONENT_BASED" | "QUARTERLY" | "PARTIAL_MAX";
  academicYear: string;
  onSave: (configurations: ClassFeeConfiguration[]) => void;
  onCancel: () => void;
}

export default function ClassWiseFeeConfiguration({
  paymentStructureType,
  academicYear,
  onSave,
  onCancel
}: ClassWiseFeeConfigurationProps) {
  
  const [classes] = useState<string[]>([
    "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", 
    "6th", "7th", "8th", "9th", "10th", "11th", "12th"
  ]);

  // Default fee components
  const [availableComponents, setAvailableComponents] = useState<FeeComponent[]>([
    { id: "tuition", name: "Tuition", amount: 0, category: "Academic", optional: false },
    { id: "transport", name: "Transport", amount: 0, category: "Transport", optional: true },
    { id: "library", name: "Library", amount: 0, category: "Academic", optional: true },
    { id: "laboratory", name: "Laboratory", amount: 0, category: "Academic", optional: true },
  ]);

  const [newComponentName, setNewComponentName] = useState("");
  const [newComponentCategory, setNewComponentCategory] = useState("Academic");

  const [configurations, setConfigurations] = useState<ClassFeeConfiguration[]>(
    classes.map(className => ({
      className,
      totalAnnualFee: 0,
      quarterlyBreakdown: paymentStructureType === "QUARTERLY" ? {
        q1: 0, q2: 0, q3: 0, q4: 0
      } : undefined,
      componentBreakdown: paymentStructureType === "COMPONENT_BASED" ? 
        availableComponents.reduce((acc, comp) => ({ ...acc, [comp.id]: 0 }), {} as { [key: string]: number }) : undefined,
      feeComponents: paymentStructureType === "COMPONENT_BASED" ? [...availableComponents] : undefined,
      partialMaxConfig: paymentStructureType === "PARTIAL_MAX" ? {
        maximumAnnualFee: 0,
        minimumPercentage: 60,
        flexibilityOptions: []
      } : undefined,
    }))
  );

  // Component management functions
  const addNewComponent = () => {
    if (!newComponentName.trim()) return;
    
    const newComponent: FeeComponent = {
      id: newComponentName.toLowerCase().replace(/\s+/g, '_'),
      name: newComponentName,
      amount: 0,
      category: newComponentCategory,
      optional: true
    };

    // Add to available components
    setAvailableComponents(prev => [...prev, newComponent]);

    // Add to all class configurations
    setConfigurations(prev => prev.map(config => ({
      ...config,
      feeComponents: config.feeComponents ? [...config.feeComponents, newComponent] : [newComponent],
      componentBreakdown: config.componentBreakdown ? {
        ...config.componentBreakdown,
        [newComponent.id]: 0
      } : { [newComponent.id]: 0 }
    })));

    setNewComponentName("");
  };

  const removeComponent = (componentId: string) => {
    // Remove from available components
    setAvailableComponents(prev => prev.filter(comp => comp.id !== componentId));

    // Remove from all class configurations
    setConfigurations(prev => prev.map(config => ({
      ...config,
      feeComponents: config.feeComponents?.filter(comp => comp.id !== componentId),
      componentBreakdown: config.componentBreakdown ? 
        Object.fromEntries(Object.entries(config.componentBreakdown).filter(([key]) => key !== componentId)) : undefined
    })));
  };

  const updateComponentAmount = (className: string, componentId: string, amount: number) => {
    setConfigurations(prev => prev.map(config => 
      config.className === className ? {
        ...config,
        componentBreakdown: config.componentBreakdown ? {
          ...config.componentBreakdown,
          [componentId]: amount
        } : { [componentId]: amount }
      } : config
    ));
  };

  const updateClassConfiguration = (className: string, updates: Partial<ClassFeeConfiguration>) => {
    setConfigurations(prev => prev.map(config => 
      config.className === className ? { ...config, ...updates } : config
    ));
  };

  const autoCalculateQuarterly = (className: string, totalFee: number) => {
    if (paymentStructureType === "QUARTERLY") {
      const quarterlyAmount = Math.round(totalFee / 4);
      updateClassConfiguration(className, {
        totalAnnualFee: totalFee,
        quarterlyBreakdown: {
          q1: quarterlyAmount,
          q2: quarterlyAmount,
          q3: quarterlyAmount,
          q4: totalFee - (quarterlyAmount * 3) // Adjust for rounding
        }
      });
    }
  };

  const autoDistributeComponents = (className: string, totalFee: number) => {
    if (paymentStructureType === "COMPONENT_BASED") {
      const config = configurations.find(c => c.className === className);
      if (!config?.feeComponents) return;

      const totalComponents = config.feeComponents.length;
      const equalAmount = Math.round(totalFee / totalComponents);
      
      const componentBreakdown: { [key: string]: number } = {};
      config.feeComponents.forEach((comp, index) => {
        if (index === config.feeComponents!.length - 1) {
          // Last component gets the remainder to avoid rounding errors
          componentBreakdown[comp.id] = totalFee - (equalAmount * (totalComponents - 1));
        } else {
          componentBreakdown[comp.id] = equalAmount;
        }
      });

      updateClassConfiguration(className, {
        totalAnnualFee: totalFee,
        componentBreakdown
      });
    }
  };

      const componentBreakdown = {
        tuition: Math.round(totalFee * distribution.tuition),
        transport: Math.round(totalFee * distribution.transport),
        library: Math.round(totalFee * distribution.library),
        laboratory: Math.round(totalFee * distribution.laboratory),
        sports: Math.round(totalFee * distribution.sports),
        examination: Math.round(totalFee * distribution.examination),
        other: Math.round(totalFee * distribution.other)
      };

      // Adjust for rounding errors
      const sum = Object.values(componentBreakdown).reduce((a, b) => a + b, 0);
      if (sum !== totalFee) {
        componentBreakdown.tuition += (totalFee - sum);
      }

      updateClassConfiguration(className, {
        totalAnnualFee: totalFee,
        componentBreakdown
      });
    }
  };

  const copyToAllClasses = (sourceClassName: string) => {
    const sourceConfig = configurations.find(c => c.className === sourceClassName);
    if (!sourceConfig) return;

    setConfigurations(prev => prev.map(config => ({
      ...config,
      totalAnnualFee: sourceConfig.totalAnnualFee,
      quarterlyBreakdown: sourceConfig.quarterlyBreakdown ? { ...sourceConfig.quarterlyBreakdown } : undefined,
      componentBreakdown: sourceConfig.componentBreakdown ? { ...sourceConfig.componentBreakdown } : undefined,
      partialMaxConfig: sourceConfig.partialMaxConfig ? { ...sourceConfig.partialMaxConfig } : undefined
    })));
  };

  const getStructureExplanation = () => {
    switch (paymentStructureType) {
      case "QUARTERLY":
        return {
          title: "Quarterly Payment Structure",
          description: "Configure quarterly fee amounts for each class. The system will automatically calculate 4 equal installments.",
          note: "Students will pay the same amount each quarter, but you can customize quarterly distribution if needed."
        };
      case "COMPONENT_BASED":
        return {
          title: "Component-Based Payment Structure",
          description: "Configure individual fee components for each class. Students can pay for each component separately.",
          note: "Set specific amounts for each fee component. Students will see itemized breakdown during payment."
        };
      case "PARTIAL_MAX":
        return {
          title: "Flexible Payment Structure",
          description: "Set maximum annual fee limits for each class. Students can pay any amount up to this limit.",
          note: "Configure maximum amounts and minimum payment percentages for flexibility."
        };
      default:
        return { title: "", description: "", note: "" };
    }
  };

  const explanation = getStructureExplanation();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <GraduationCap className="h-6 w-6" />
          Class-wise Fee Configuration
        </h2>
        <p className="text-gray-600 mt-1">
          Set up fee amounts for each class in Academic Year {academicYear}
        </p>
      </div>

      {/* Structure Explanation */}
      <Alert className="bg-blue-50 border-blue-200">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <strong>{explanation.title}:</strong> {explanation.description}
          <div className="mt-2 text-sm">{explanation.note}</div>
        </AlertDescription>
      </Alert>

      {/* Component Management Section - Only for Component-Based */}
      {paymentStructureType === "COMPONENT_BASED" && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800 flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Manage Fee Components
            </CardTitle>
            <CardDescription className="text-green-700">
              Add or remove fee breakdown components that will be used for all classes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Current Components */}
              <div>
                <Label className="text-sm font-medium">Current Components:</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                  {availableComponents.map((component) => (
                    <div key={component.id} className="flex items-center justify-between p-2 bg-white border rounded">
                      <span className="text-sm">{component.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeComponent(component.id)}
                        className="h-6 w-6 p-0 hover:bg-red-100"
                        disabled={component.id === "tuition"} // Prevent removing tuition
                      >
                        <Trash2 className="h-3 w-3 text-red-600" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add New Component */}
              <div className="flex gap-2">
                <Input
                  placeholder="Component name (e.g., Sports, Activity)"
                  value={newComponentName}
                  onChange={(e) => setNewComponentName(e.target.value)}
                  className="flex-1"
                />
                <Select value={newComponentCategory} onValueChange={setNewComponentCategory}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Academic">Academic</SelectItem>
                    <SelectItem value="Transport">Transport</SelectItem>
                    <SelectItem value="Activity">Activity</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={addNewComponent} disabled={!newComponentName.trim()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>

              <Alert className="bg-yellow-50 border-yellow-200">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  <strong>Note:</strong> Adding or removing components will affect all classes. Changes will be applied immediately to all class configurations.
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Configuration for each class */}
      <div className="grid gap-4">
        {configurations.map((config, index) => (
          <Card key={config.className} className="relative">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                      {config.className}
                    </Badge>
                    Class Configuration
                  </CardTitle>
                  <CardDescription>
                    {paymentStructureType === "QUARTERLY" && "Set quarterly payment amounts"}
                    {paymentStructureType === "COMPONENT_BASED" && "Configure individual fee components"}
                    {paymentStructureType === "PARTIAL_MAX" && "Set maximum annual fee and flexibility options"}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToAllClasses(config.className)}
                  className="text-xs"
                >
                  <Copy className="h-3 w-3 mr-1" />
                  Copy to All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Total Annual Fee */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Total Annual Fee *</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="0"
                        value={config.totalAnnualFee || ""}
                        onChange={(e) => {
                          const value = Number(e.target.value);
                          updateClassConfiguration(config.className, { totalAnnualFee: value });
                        }}
                      />
                      {paymentStructureType === "QUARTERLY" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => autoCalculateQuarterly(config.className, config.totalAnnualFee)}
                          disabled={!config.totalAnnualFee}
                        >
                          <Calculator className="h-4 w-4" />
                        </Button>
                      )}
                      {paymentStructureType === "COMPONENT_BASED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => autoDistributeComponents(config.className, config.totalAnnualFee)}
                          disabled={!config.totalAnnualFee}
                        >
                          <Calculator className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {config.totalAnnualFee > 0 && formatCurrency(config.totalAnnualFee)}
                    </div>
                  </div>

                  {/* Current Fee Display */}
                  <div>
                    <Label>Current Configuration</Label>
                    <div className="p-3 bg-gray-50 rounded border">
                      {paymentStructureType === "QUARTERLY" && config.quarterlyBreakdown && (
                        <div className="text-sm">
                          <div>Q1: {formatCurrency(config.quarterlyBreakdown.q1)}</div>
                          <div>Q2: {formatCurrency(config.quarterlyBreakdown.q2)}</div>
                          <div>Q3: {formatCurrency(config.quarterlyBreakdown.q3)}</div>
                          <div>Q4: {formatCurrency(config.quarterlyBreakdown.q4)}</div>
                        </div>
                      )}
                      {paymentStructureType === "COMPONENT_BASED" && config.componentBreakdown && (
                        <div className="text-sm space-y-1">
                          {availableComponents.map((component) => (
                            <div key={component.id}>
                              {component.name}: {formatCurrency(config.componentBreakdown?.[component.id] || 0)}
                            </div>
                          ))}
                        </div>
                      )}
                      {paymentStructureType === "PARTIAL_MAX" && config.partialMaxConfig && (
                        <div className="text-sm">
                          <div>Maximum: {formatCurrency(config.partialMaxConfig.maximumAnnualFee)}</div>
                          <div>Minimum: {config.partialMaxConfig.minimumPercentage}%</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Structure-specific configurations */}
                {paymentStructureType === "QUARTERLY" && config.quarterlyBreakdown && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <Label className="text-xs">Quarter 1</Label>
                      <Input
                        type="number"
                        value={config.quarterlyBreakdown.q1 || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          quarterlyBreakdown: { ...config.quarterlyBreakdown!, q1: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Quarter 2</Label>
                      <Input
                        type="number"
                        value={config.quarterlyBreakdown.q2 || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          quarterlyBreakdown: { ...config.quarterlyBreakdown!, q2: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Quarter 3</Label>
                      <Input
                        type="number"
                        value={config.quarterlyBreakdown.q3 || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          quarterlyBreakdown: { ...config.quarterlyBreakdown!, q3: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Quarter 4</Label>
                      <Input
                        type="number"
                        value={config.quarterlyBreakdown.q4 || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          quarterlyBreakdown: { ...config.quarterlyBreakdown!, q4: Number(e.target.value) }
                        })}
                      />
                    </div>
                  </div>
                )}

                {paymentStructureType === "COMPONENT_BASED" && config.componentBreakdown && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <Label className="text-xs">Tuition</Label>
                      <Input
                        type="number"
                        value={config.componentBreakdown.tuition || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          componentBreakdown: { ...config.componentBreakdown!, tuition: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Transport</Label>
                      <Input
                        type="number"
                        value={config.componentBreakdown.transport || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          componentBreakdown: { ...config.componentBreakdown!, transport: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Library</Label>
                      <Input
                        type="number"
                        value={config.componentBreakdown.library || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          componentBreakdown: { ...config.componentBreakdown!, library: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Laboratory</Label>
                      <Input
                        type="number"
                        value={config.componentBreakdown.laboratory || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          componentBreakdown: { ...config.componentBreakdown!, laboratory: Number(e.target.value) }
                        })}
                      />
                    </div>
                  </div>
                )}

                {paymentStructureType === "PARTIAL_MAX" && config.partialMaxConfig && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <Label className="text-xs">Maximum Annual Fee</Label>
                      <Input
                        type="number"
                        value={config.partialMaxConfig.maximumAnnualFee || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          partialMaxConfig: { ...config.partialMaxConfig!, maximumAnnualFee: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Minimum Payment %</Label>
                      <Input
                        type="number"
                        min="10"
                        max="100"
                        value={config.partialMaxConfig.minimumPercentage || ""}
                        onChange={(e) => updateClassConfiguration(config.className, {
                          partialMaxConfig: { ...config.partialMaxConfig!, minimumPercentage: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Minimum Amount</Label>
                      <div className="p-2 bg-gray-100 rounded text-sm">
                        {formatCurrency((config.partialMaxConfig.maximumAnnualFee * config.partialMaxConfig.minimumPercentage) / 100)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>
          Cancel Configuration
        </Button>
        <Button 
          onClick={() => onSave(configurations)}
          className="bg-green-600 hover:bg-green-700"
        >
          <Settings className="h-4 w-4 mr-2" />
          Save Class-wise Configuration
        </Button>
      </div>

      {/* Summary */}
      <Alert className="bg-green-50 border-green-200">
        <AlertTriangle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          <strong>Configuration Summary:</strong> 
          {configurations.filter(c => c.totalAnnualFee > 0).length} out of {configurations.length} classes configured.
          Total configured classes will use the {paymentStructureType.toLowerCase().replace('_', '-')} payment structure.
        </AlertDescription>
      </Alert>
    </div>
  );
}