import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  GraduationCap, 
  Calculator, 
  Settings, 
  Info,
  AlertTriangle,
  Plus,
  Trash2,
  Copy,
  ChevronDown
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
  
  const [classes, setClasses] = useState<string[]>([
    "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", 
    "6th", "7th", "8th", "9th", "10th", "11th", "12th"
  ]);

  // Currently selected class for editing
  const [selectedClass, setSelectedClass] = useState<string>("LKG");
  
  // New class input
  const [newClassName, setNewClassName] = useState("");
  const [showAddClass, setShowAddClass] = useState(false);
  
  // Default fee components per class
  const [classComponentsMap, setClassComponentsMap] = useState<{[className: string]: FeeComponent[]}>(() => {
    const defaultComponents = [
      { id: "tuition", name: "Tuition", amount: 0, category: "Academic", optional: false },
      { id: "transport", name: "Transport", amount: 0, category: "Transport", optional: true },
      { id: "library", name: "Library", amount: 0, category: "Academic", optional: true },
      { id: "laboratory", name: "Laboratory", amount: 0, category: "Academic", optional: true },
    ];
    
    const map: {[className: string]: FeeComponent[]} = {};
    classes.forEach(className => {
      map[className] = [...defaultComponents];
    });
    return map;
  });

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
        classComponentsMap[className].reduce((acc, comp) => ({ ...acc, [comp.id]: 0 }), {} as { [key: string]: number }) : undefined,
      feeComponents: paymentStructureType === "COMPONENT_BASED" ? [...classComponentsMap[className]] : undefined,
      partialMaxConfig: paymentStructureType === "PARTIAL_MAX" ? {
        maximumAnnualFee: 0,
        minimumPercentage: 60,
        flexibilityOptions: []
      } : undefined,
    }))
  );

  // Get current class configuration
  const getCurrentClassConfig = () => {
    return configurations.find(c => c.className === selectedClass) || configurations[0];
  };

  const getCurrentClassComponents = () => {
    return classComponentsMap[selectedClass] || [];
  };

  // Add new class functionality
  const addNewClass = () => {
    if (!newClassName.trim()) return;
    
    const className = newClassName.trim();
    if (classes.includes(className)) {
      alert("Class already exists!");
      return;
    }

    // Add to classes list
    setClasses(prev => [...prev, className]);
    
    // Initialize components for new class (copy from default)
    const defaultComponents = [
      { id: "tuition", name: "Tuition", amount: 0, category: "Academic", optional: false },
      { id: "transport", name: "Transport", amount: 0, category: "Transport", optional: true },
      { id: "library", name: "Library", amount: 0, category: "Academic", optional: true },
      { id: "laboratory", name: "Laboratory", amount: 0, category: "Academic", optional: true },
    ];
    
    setClassComponentsMap(prev => ({
      ...prev,
      [className]: [...defaultComponents]
    }));

    // Initialize configuration for new class
    setConfigurations(prev => [...prev, {
      className,
      totalAnnualFee: 0,
      quarterlyBreakdown: paymentStructureType === "QUARTERLY" ? {
        q1: 0, q2: 0, q3: 0, q4: 0
      } : undefined,
      componentBreakdown: paymentStructureType === "COMPONENT_BASED" ? 
        defaultComponents.reduce((acc, comp) => ({ ...acc, [comp.id]: 0 }), {} as { [key: string]: number }) : undefined,
      feeComponents: paymentStructureType === "COMPONENT_BASED" ? [...defaultComponents] : undefined,
      partialMaxConfig: paymentStructureType === "PARTIAL_MAX" ? {
        maximumAnnualFee: 0,
        minimumPercentage: 60,
        flexibilityOptions: []
      } : undefined,
    }]);

    // Select the newly added class
    setSelectedClass(className);
    setNewClassName("");
    setShowAddClass(false);
  };

  const removeClass = (classToRemove: string) => {
    if (classes.length <= 1) {
      alert("Cannot remove the last class!");
      return;
    }

    // Remove from classes list
    setClasses(prev => prev.filter(c => c !== classToRemove));
    
    // Remove from components map
    setClassComponentsMap(prev => {
      const updated = { ...prev };
      delete updated[classToRemove];
      return updated;
    });

    // Remove from configurations
    setConfigurations(prev => prev.filter(config => config.className !== classToRemove));

    // If we're removing the selected class, select the first available class
    if (selectedClass === classToRemove) {
      const remainingClasses = classes.filter(c => c !== classToRemove);
      setSelectedClass(remainingClasses[0]);
    }
  };

  // Component management functions for selected class only
  const addComponentToCurrentClass = () => {
    if (!newComponentName.trim()) return;
    
    const newComponent: FeeComponent = {
      id: `${selectedClass}_${newComponentName.toLowerCase().replace(/\s+/g, '_')}`,
      name: newComponentName,
      amount: 0,
      category: newComponentCategory,
      optional: true
    };

    // Add to current class components
    setClassComponentsMap(prev => ({
      ...prev,
      [selectedClass]: [...prev[selectedClass], newComponent]
    }));

    // Add to current class configuration
    setConfigurations(prev => prev.map(config => 
      config.className === selectedClass ? {
        ...config,
        feeComponents: config.feeComponents ? [...config.feeComponents, newComponent] : [newComponent],
        componentBreakdown: config.componentBreakdown ? {
          ...config.componentBreakdown,
          [newComponent.id]: 0
        } : { [newComponent.id]: 0 }
      } : config
    ));

    setNewComponentName("");
  };

  const removeComponentFromCurrentClass = (componentId: string) => {
    // Remove from current class components
    setClassComponentsMap(prev => ({
      ...prev,
      [selectedClass]: prev[selectedClass].filter(comp => comp.id !== componentId)
    }));

    // Remove from current class configuration
    setConfigurations(prev => prev.map(config => 
      config.className === selectedClass ? {
        ...config,
        feeComponents: config.feeComponents?.filter(comp => comp.id !== componentId),
        componentBreakdown: config.componentBreakdown ? 
          Object.fromEntries(Object.entries(config.componentBreakdown).filter(([key]) => key !== componentId)) : undefined
      } : config
    ));
  };

  const updateComponentAmount = (componentId: string, amount: number) => {
    setConfigurations(prev => prev.map(config => 
      config.className === selectedClass ? {
        ...config,
        componentBreakdown: config.componentBreakdown ? {
          ...config.componentBreakdown,
          [componentId]: amount
        } : { [componentId]: amount }
      } : config
    ));
  };

  const updateClassConfiguration = (updates: Partial<ClassFeeConfiguration>) => {
    setConfigurations(prev => prev.map(config => 
      config.className === selectedClass ? { ...config, ...updates } : config
    ));
  };

  const autoCalculateQuarterly = (totalFee: number) => {
    if (paymentStructureType === "QUARTERLY") {
      const quarterlyAmount = Math.round(totalFee / 4);
      updateClassConfiguration({
        totalAnnualFee: totalFee,
        quarterlyBreakdown: {
          q1: quarterlyAmount,
          q2: quarterlyAmount,
          q3: quarterlyAmount,
          q4: totalFee - (quarterlyAmount * 3)
        }
      });
    }
  };

  const autoDistributeComponents = (totalFee: number) => {
    if (paymentStructureType === "COMPONENT_BASED") {
      const components = getCurrentClassComponents();
      if (!components.length) return;

      const totalComponents = components.length;
      const equalAmount = Math.round(totalFee / totalComponents);
      
      const componentBreakdown: { [key: string]: number } = {};
      components.forEach((comp, index) => {
        if (index === components.length - 1) {
          componentBreakdown[comp.id] = totalFee - (equalAmount * (totalComponents - 1));
        } else {
          componentBreakdown[comp.id] = equalAmount;
        }
      });

      updateClassConfiguration({
        totalAnnualFee: totalFee,
        componentBreakdown
      });
    }
  };

  const copyConfigToOtherClasses = () => {
    const sourceConfig = getCurrentClassConfig();
    if (!sourceConfig) return;

    // Copy configuration to all other classes
    setConfigurations(prev => prev.map(config => 
      config.className !== selectedClass ? {
        ...config,
        totalAnnualFee: sourceConfig.totalAnnualFee,
        quarterlyBreakdown: sourceConfig.quarterlyBreakdown ? { ...sourceConfig.quarterlyBreakdown } : undefined,
        componentBreakdown: sourceConfig.componentBreakdown ? { ...sourceConfig.componentBreakdown } : undefined,
        partialMaxConfig: sourceConfig.partialMaxConfig ? { ...sourceConfig.partialMaxConfig } : undefined
      } : config
    ));

    // Copy components to all other classes (for component-based structure)
    if (paymentStructureType === "COMPONENT_BASED") {
      const sourceComponents = getCurrentClassComponents();
      setClassComponentsMap(prev => {
        const updated = { ...prev };
        classes.forEach(className => {
          if (className !== selectedClass) {
            updated[className] = [...sourceComponents];
          }
        });
        return updated;
      });
    }
  };

  const getStructureExplanation = () => {
    switch (paymentStructureType) {
      case "QUARTERLY":
        return {
          title: "Quarterly Payment Structure",
          description: "Students pay their annual fees in 4 equal quarterly installments throughout the academic year.",
          note: "Set total annual fee, then distribute across quarters. Use the calculator to auto-distribute equally."
        };
      case "COMPONENT_BASED":
        return {
          title: "Component-Based Payment Structure", 
          description: "Configure individual fee components for each class. Each class can have different components.",
          note: "Add custom components per class. Students will see itemized breakdown during payment."
        };
      case "PARTIAL_MAX":
        return {
          title: "Partial Max Payment Structure",
          description: "Set maximum annual fees with flexibility for partial payments based on minimum percentage requirements.",
          note: "Configure maximum amounts and minimum payment percentages for flexibility."
        };
      default:
        return { title: "", description: "", note: "" };
    }
  };

  const explanation = getStructureExplanation();
  const currentConfig = getCurrentClassConfig();
  const currentComponents = getCurrentClassComponents();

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

      {/* Class Selection */}
      <Card className="border-2 border-purple-200 bg-purple-50">
        <CardHeader>
          <CardTitle className="text-purple-800 flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Select Class to Configure
          </CardTitle>
          <CardDescription className="text-purple-700">
            Choose a class to edit its fee configuration. Each class can have its own unique setup.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Class Selection Buttons */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label className="text-sm font-medium">Quick Class Selection:</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddClass(!showAddClass)}
                  className="text-xs"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add Custom Class
                </Button>
              </div>
              
              {/* Add New Class Input */}
              {showAddClass && (
                <div className="mb-3 p-3 bg-white border rounded-lg">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter class name (e.g., Pre-K, Diploma, Certificate)"
                      value={newClassName}
                      onChange={(e) => setNewClassName(e.target.value)}
                      className="flex-1"
                      onKeyPress={(e) => e.key === 'Enter' && addNewClass()}
                    />
                    <Button onClick={addNewClass} disabled={!newClassName.trim()}>
                      Add
                    </Button>
                    <Button variant="outline" onClick={() => {
                      setShowAddClass(false);
                      setNewClassName("");
                    }}>
                      Cancel
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Examples: Pre-K, Nursery, Diploma Year 1, Certificate Course, etc.
                  </p>
                </div>
              )}
              
              <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-8 gap-2">
                {classes.map((className) => (
                  <div key={className} className="relative group">
                    <Button
                      variant={selectedClass === className ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedClass(className)}
                      className={`w-full ${selectedClass === className ? "bg-purple-600 hover:bg-purple-700" : ""}`}
                    >
                      {className}
                    </Button>
                    {/* Remove button for custom classes (not default ones) */}
                    {!["LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"].includes(className) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeClass(className);
                        }}
                        className="absolute -top-2 -right-2 h-5 w-5 p-0 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Or Dropdown Selection */}
            <div className="flex items-center gap-4">
              <Label className="text-sm font-medium">Or select from dropdown:</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                  <ChevronDown className="h-4 w-4" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((className) => (
                    <SelectItem key={className} value={className}>
                      Class {className}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Component Management Section - For Current Class Only */}
      {paymentStructureType === "COMPONENT_BASED" && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800 flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Manage Fee Components for Class {selectedClass}
            </CardTitle>
            <CardDescription className="text-green-700">
              Add or remove fee breakdown components specifically for Class {selectedClass}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Current Components for Selected Class */}
              <div>
                <Label className="text-sm font-medium">Components for Class {selectedClass}:</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                  {currentComponents.map((component) => (
                    <div key={component.id} className="flex items-center justify-between p-2 bg-white border rounded">
                      <span className="text-sm">{component.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeComponentFromCurrentClass(component.id)}
                        className="h-6 w-6 p-0 hover:bg-red-100"
                        disabled={component.id === "tuition"}
                      >
                        <Trash2 className="h-3 w-3 text-red-600" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add New Component to Current Class */}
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
                <Button onClick={addComponentToCurrentClass} disabled={!newComponentName.trim()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add to {selectedClass}
                </Button>
              </div>

              <Alert className="bg-yellow-50 border-yellow-200">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  <strong>Class-Level Management:</strong> Components are managed per class. Changes only affect Class {selectedClass}. Use "Copy to All Classes" to apply to other classes.
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Configuration for Selected Class */}
      <Card className="border-2 border-blue-200">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-lg px-3 py-1">
                  {selectedClass}
                </Badge>
                Class Configuration
              </CardTitle>
              <CardDescription>
                {paymentStructureType === "QUARTERLY" && "Set quarterly payment amounts for this class"}
                {paymentStructureType === "COMPONENT_BASED" && "Configure individual fee components for this class"}
                {paymentStructureType === "PARTIAL_MAX" && "Set maximum annual fee and flexibility options for this class"}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={copyConfigToOtherClasses}
              className="text-xs"
            >
              <Copy className="h-3 w-3 mr-1" />
              Copy to All Classes
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Total Annual Fee */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Total Annual Fee for Class {selectedClass} *</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="0"
                    value={currentConfig.totalAnnualFee || ""}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      updateClassConfiguration({ totalAnnualFee: value });
                    }}
                  />
                  {paymentStructureType === "QUARTERLY" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => autoCalculateQuarterly(currentConfig.totalAnnualFee)}
                      disabled={!currentConfig.totalAnnualFee}
                    >
                      <Calculator className="h-4 w-4" />
                    </Button>
                  )}
                  {paymentStructureType === "COMPONENT_BASED" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => autoDistributeComponents(currentConfig.totalAnnualFee)}
                      disabled={!currentConfig.totalAnnualFee}
                    >
                      <Calculator className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {currentConfig.totalAnnualFee > 0 && formatCurrency(currentConfig.totalAnnualFee)}
                </div>
              </div>

              {/* Current Fee Display */}
              <div>
                <Label>Current Configuration</Label>
                <div className="p-3 bg-gray-50 rounded border">
                  {paymentStructureType === "QUARTERLY" && currentConfig.quarterlyBreakdown && (
                    <div className="text-sm">
                      <div>Q1: {formatCurrency(currentConfig.quarterlyBreakdown.q1)}</div>
                      <div>Q2: {formatCurrency(currentConfig.quarterlyBreakdown.q2)}</div>
                      <div>Q3: {formatCurrency(currentConfig.quarterlyBreakdown.q3)}</div>
                      <div>Q4: {formatCurrency(currentConfig.quarterlyBreakdown.q4)}</div>
                    </div>
                  )}
                  {paymentStructureType === "COMPONENT_BASED" && currentConfig.componentBreakdown && (
                    <div className="text-sm space-y-1">
                      {currentComponents.map((component) => (
                        <div key={component.id}>
                          {component.name}: {formatCurrency(currentConfig.componentBreakdown?.[component.id] || 0)}
                        </div>
                      ))}
                    </div>
                  )}
                  {paymentStructureType === "PARTIAL_MAX" && currentConfig.partialMaxConfig && (
                    <div className="text-sm">
                      <div>Maximum: {formatCurrency(currentConfig.partialMaxConfig.maximumAnnualFee)}</div>
                      <div>Minimum: {currentConfig.partialMaxConfig.minimumPercentage}%</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Structure-specific configurations */}
            {paymentStructureType === "QUARTERLY" && currentConfig.quarterlyBreakdown && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <Label className="text-xs">Quarter 1</Label>
                  <Input
                    type="number"
                    value={currentConfig.quarterlyBreakdown.q1 || ""}
                    onChange={(e) => updateClassConfiguration({
                      quarterlyBreakdown: { ...currentConfig.quarterlyBreakdown!, q1: Number(e.target.value) }
                    })}
                  />
                </div>
                <div>
                  <Label className="text-xs">Quarter 2</Label>
                  <Input
                    type="number"
                    value={currentConfig.quarterlyBreakdown.q2 || ""}
                    onChange={(e) => updateClassConfiguration({
                      quarterlyBreakdown: { ...currentConfig.quarterlyBreakdown!, q2: Number(e.target.value) }
                    })}
                  />
                </div>
                <div>
                  <Label className="text-xs">Quarter 3</Label>
                  <Input
                    type="number"
                    value={currentConfig.quarterlyBreakdown.q3 || ""}
                    onChange={(e) => updateClassConfiguration({
                      quarterlyBreakdown: { ...currentConfig.quarterlyBreakdown!, q3: Number(e.target.value) }
                    })}
                  />
                </div>
                <div>
                  <Label className="text-xs">Quarter 4</Label>
                  <Input
                    type="number"
                    value={currentConfig.quarterlyBreakdown.q4 || ""}
                    onChange={(e) => updateClassConfiguration({
                      quarterlyBreakdown: { ...currentConfig.quarterlyBreakdown!, q4: Number(e.target.value) }
                    })}
                  />
                </div>
              </div>
            )}

            {paymentStructureType === "COMPONENT_BASED" && currentConfig.componentBreakdown && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {currentComponents.map((component) => (
                  <div key={component.id}>
                    <Label className="text-xs">{component.name}</Label>
                    <Input
                      type="number"
                      value={currentConfig.componentBreakdown?.[component.id] || ""}
                      onChange={(e) => updateComponentAmount(component.id, Number(e.target.value))}
                    />
                  </div>
                ))}
              </div>
            )}

            {paymentStructureType === "PARTIAL_MAX" && currentConfig.partialMaxConfig && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs">Maximum Annual Fee</Label>
                  <Input
                    type="number"
                    value={currentConfig.partialMaxConfig.maximumAnnualFee || ""}
                    onChange={(e) => updateClassConfiguration({
                      partialMaxConfig: { ...currentConfig.partialMaxConfig!, maximumAnnualFee: Number(e.target.value) }
                    })}
                  />
                </div>
                <div>
                  <Label className="text-xs">Minimum Payment %</Label>
                  <Input
                    type="number"
                    min="10"
                    max="100"
                    value={currentConfig.partialMaxConfig.minimumPercentage || ""}
                    onChange={(e) => updateClassConfiguration({
                      partialMaxConfig: { ...currentConfig.partialMaxConfig!, minimumPercentage: Number(e.target.value) }
                    })}
                  />
                </div>
                <div>
                  <Label className="text-xs">Minimum Amount</Label>
                  <div className="p-2 bg-gray-100 rounded text-sm">
                    {formatCurrency((currentConfig.partialMaxConfig.maximumAnnualFee || 0) * (currentConfig.partialMaxConfig.minimumPercentage || 0) / 100)}
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onSave(configurations)}>
          Save Configuration
        </Button>
      </div>
    </div>
  );
}