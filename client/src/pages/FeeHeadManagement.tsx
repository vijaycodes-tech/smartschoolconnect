import { useState } from "react";
import { Plus, Edit, Trash2, Save, X, Copy, Info, AlertTriangle, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FeeHead, sampleFeeSchema } from "@shared/feeSchema";
import { formatCurrency } from "@/lib/feeCalculator";

export default function FeeHeadManagement() {
  const [feeHeads, setFeeHeads] = useState<FeeHead[]>(sampleFeeSchema.feeHeads);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingHead, setEditingHead] = useState<FeeHead | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [classes, setClasses] = useState<string[]>(["10A", "10B", "11A", "11B", "12A", "12B", "LKG", "UKG", "1A", "2A", "3A"]);
  const [isClassDialogOpen, setIsClassDialogOpen] = useState(false);
  const [newClassName, setNewClassName] = useState("");

  const form = useForm<FeeHead>({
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

  const handleAddNew = () => {
    setEditingHead(null);
    form.reset();
    setIsDialogOpen(true);
  };

  const handleEdit = (head: FeeHead) => {
    setEditingHead(head);
    form.reset(head);
    setIsDialogOpen(true);
  };

  const handleSave = (data: FeeHead) => {
    if (editingHead) {
      // Update existing
      setFeeHeads(prev => prev.map(head => 
        head.id === editingHead.id ? { ...data, version: head.version + 1 } : head
      ));
    } else {
      // Add new
      const newHead: FeeHead = {
        ...data,
        id: data.id || `FH_${Date.now()}`,
        code: data.code || `${data.name.toUpperCase().replace(/\s+/g, '_')}_${Date.now()}`,
      };
      setFeeHeads(prev => [...prev, newHead]);
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (headId: string) => {
    if (confirm("Are you sure you want to delete this fee head? This action cannot be undone.")) {
      setFeeHeads(prev => prev.filter(head => head.id !== headId));
    }
  };

  const handleDuplicate = (head: FeeHead) => {
    const duplicated: FeeHead = {
      ...head,
      id: `${head.id}_COPY_${Date.now()}`,
      name: `${head.name} (Copy)`,
      code: `${head.code}_COPY`,
      version: 1,
    };
    setFeeHeads(prev => [...prev, duplicated]);
  };

  const applyToClass = (className: string, selectedHeads: string[]) => {
    setFeeHeads(prev => prev.map(head => {
      if (selectedHeads.includes(head.id)) {
        const updatedAppliesTo = {
          ...head.appliesTo,
          classes: head.appliesTo?.classes 
            ? [...new Set([...head.appliesTo.classes, className])]
            : [className]
        };
        return { ...head, appliesTo: updatedAppliesTo, version: head.version + 1 };
      }
      return head;
    }));
  };

  const filteredFeeHeads = selectedClass === "all" 
    ? feeHeads 
    : feeHeads.filter(head => 
        head.appliesTo?.classes?.includes(selectedClass) || !head.appliesTo?.classes?.length
      );

  const handleAddClass = () => {
    if (newClassName.trim() && !classes.includes(newClassName.trim())) {
      setClasses(prev => [...prev, newClassName.trim()]);
      setNewClassName("");
      setIsClassDialogOpen(false);
    }
  };

  const handleDeleteClass = (className: string) => {
    if (confirm(`Are you sure you want to delete class ${className}? This will remove it from all fee assignments.`)) {
      setClasses(prev => prev.filter(cls => cls !== className));
      // Remove class from all fee heads
      setFeeHeads(prev => prev.map(head => ({
        ...head,
        appliesTo: {
          ...head.appliesTo,
          classes: head.appliesTo?.classes?.filter(cls => cls !== className)
        }
      })));
    }
  };

  const categories = ["Academics", "Transport", "Accommodation", "Activities", "Others", "Medical", "Library"];

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Fee Head Management</h1>
          <p className="text-gray-500">Configure fee components, rules, and class-level assignments</p>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              <Info className="h-3 w-3 mr-1" />
              School-Level Configuration
            </Badge>
            <span className="text-sm text-gray-500">Applied to all students across payment structures</span>
          </div>
        </div>
        <Button onClick={handleAddNew} data-testid="add-fee-head">
          <Plus className="h-4 w-4 mr-2" />
          Add Fee Head
        </Button>
      </div>

      {/* Payment Structure Integration Alert */}
      <Alert className="bg-amber-50 border-amber-200">
        <AlertTriangle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          <strong>Payment Structure Integration:</strong> Fee heads work differently with each payment structure:
          <div className="mt-2 space-y-1 text-sm">
            <div><strong>Component-Based:</strong> Fee heads are directly used for individual payments</div>
            <div><strong>Quarterly:</strong> Fee heads are aggregated into quarterly amounts, used for internal allocation</div>
            <div><strong>Partial Max:</strong> Fee heads used for categorization and proportional allocation</div>
          </div>
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="fee-heads" className="space-y-4">
        <TabsList>
          <TabsTrigger value="fee-heads">Fee Heads</TabsTrigger>
          <TabsTrigger value="payment-structure">Payment Structure Integration</TabsTrigger>
          <TabsTrigger value="class-assignment">Class Assignment</TabsTrigger>
          <TabsTrigger value="bulk-operations">Bulk Operations</TabsTrigger>
        </TabsList>

        <TabsContent value="payment-structure" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Payment Structure Integration
              </CardTitle>
              <CardDescription>
                Understand how fee heads work with different payment structures
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Component-Based Structure */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    Component-Based
                  </Badge>
                  <span className="text-sm text-gray-600">Traditional fee structure</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div><strong>How Fee Heads Work:</strong> Each fee head represents a direct payment component</div>
                  <div><strong>Student Experience:</strong> Students see and pay for individual fee components</div>
                  <div><strong>Configuration:</strong> Set specific amounts for each fee head</div>
                  <div><strong>Collection:</strong> Direct mapping between fee heads and payments</div>
                </div>
              </div>

              {/* Quarterly Structure */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    Quarterly Payments
                  </Badge>
                  <span className="text-sm text-gray-600">Scheduled payment approach</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div><strong>How Fee Heads Work:</strong> Fee heads are aggregated into quarterly totals</div>
                  <div><strong>Student Experience:</strong> Students pay quarterly amounts, not individual components</div>
                  <div><strong>Configuration:</strong> Fee head amounts determine quarterly calculations</div>
                  <div><strong>Collection:</strong> System internally allocates quarterly payments across fee heads</div>
                  <div className="bg-blue-50 p-3 rounded mt-2">
                    <div className="font-medium text-blue-800">Example:</div>
                    <div className="text-blue-700">Tuition (₹20,000) + Transport (₹4,000) = ₹24,000 annual</div>
                    <div className="text-blue-700">Quarterly payments: ₹6,000 each quarter</div>
                    <div className="text-blue-700">System allocates: ₹5,000 to Tuition, ₹1,000 to Transport per quarter</div>
                  </div>
                </div>
              </div>

              {/* Partial Max Structure */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                    Partial Max (Flexible)
                  </Badge>
                  <span className="text-sm text-gray-600">Flexible payment amounts</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div><strong>How Fee Heads Work:</strong> Fee heads used for categorization and proportional allocation</div>
                  <div><strong>Student Experience:</strong> Students pay any amount up to annual maximum</div>
                  <div><strong>Configuration:</strong> Set percentage allocation for each fee head category</div>
                  <div><strong>Collection:</strong> Payments allocated proportionally across fee heads</div>
                  <div className="bg-purple-50 p-3 rounded mt-2">
                    <div className="font-medium text-purple-800">Example:</div>
                    <div className="text-purple-700">Annual maximum: ₹50,000</div>
                    <div className="text-purple-700">Student pays: ₹20,000</div>
                    <div className="text-purple-700">Allocation: 60% Tuition (₹12,000), 25% Transport (₹5,000), 15% Others (₹3,000)</div>
                  </div>
                </div>
              </div>

              <Alert className="bg-gray-50">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Key Point:</strong> Fee heads remain consistent across all payment structures. 
                  The difference is in how students interact with them and how payments are processed. 
                  This ensures consistent accounting and reporting regardless of the payment structure chosen.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fee-heads" className="space-y-4">
          <div className="flex gap-4">
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by class" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {classes.map(cls => (
                  <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4">
            {filteredFeeHeads.map((head) => (
              <Card key={head.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div>
                          <h3 className="font-medium text-lg">{head.name}</h3>
                          <p className="text-sm text-gray-500">
                            Code: {head.code} • Category: {head.category} • Priority: {head.priority}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant={head.optional ? "secondary" : "default"}>
                            {head.optional ? "Optional" : "Mandatory"}
                          </Badge>
                          <Badge variant={head.taxable ? "destructive" : "outline"}>
                            {head.taxable ? `Tax ${head.taxRate! * 100}%` : "No Tax"}
                          </Badge>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Charge Type</p>
                          <p className="font-medium">{head.chargeType}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Amount</p>
                          <p className="font-medium">
                            {head.chargeType === "PER_UNIT" 
                              ? `${formatCurrency(head.amountPerUnit || 0)} per ${head.unitLabel}`
                              : formatCurrency(head.amount || 0)
                            }
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Applies To</p>
                          <p className="font-medium">
                            {head.appliesTo?.classes?.length 
                              ? head.appliesTo.classes.join(", ")
                              : "All Classes"
                            }
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Visibility</p>
                          <p className="font-medium">{head.visibility.join(", ")}</p>
                        </div>
                      </div>

                      {head.appliesTo && (
                        <div className="space-y-2">
                          <h5 className="text-sm font-medium">Conditions:</h5>
                          <div className="flex flex-wrap gap-2">
                            {head.appliesTo.hostel && <Badge variant="outline">Hostel Students</Badge>}
                            {head.appliesTo.transport && <Badge variant="outline">Transport Users</Badge>}
                            {head.appliesTo.tags?.map(tag => (
                              <Badge key={tag} variant="outline">Tag: {tag}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 ml-6">
                      <Button size="sm" variant="outline" onClick={() => handleEdit(head)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDuplicate(head)}>
                        <Copy className="h-4 w-4 mr-2" />
                        Duplicate
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(head.id)}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="class-assignment" className="space-y-4">
          <ClassAssignmentTab 
            feeHeads={feeHeads} 
            availableClasses={classes}
            onApplyToClass={applyToClass}
            onAddClass={handleAddClass}
            onDeleteClass={handleDeleteClass}
            isClassDialogOpen={isClassDialogOpen}
            setIsClassDialogOpen={setIsClassDialogOpen}
            newClassName={newClassName}
            setNewClassName={setNewClassName}
          />
        </TabsContent>

        <TabsContent value="bulk-operations" className="space-y-4">
          <BulkOperationsTab feeHeads={feeHeads} setFeeHeads={setFeeHeads} />
        </TabsContent>
      </Tabs>

      {/* Fee Head Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingHead ? "Edit Fee Head" : "Add New Fee Head"}</DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fee Head Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Tuition Fee" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="chargeType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Charge Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="FLAT">Flat Amount</SelectItem>
                          <SelectItem value="PER_UNIT">Per Unit</SelectItem>
                          <SelectItem value="PERCENT">Percentage</SelectItem>
                          <SelectItem value="PER_DAY">Per Day</SelectItem>
                          <SelectItem value="QUARTERLY">Quarterly Installments</SelectItem>
                          <SelectItem value="PARTIAL_MAX">Partial with Max Limit</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {form.watch("chargeType") === "PER_UNIT" ? (
                  <>
                    <FormField
                      control={form.control}
                      name="amountPerUnit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount Per Unit *</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="unitLabel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unit Label</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., events, months, days" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                ) : (
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount *</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority (Lower = Higher Priority)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="taxable"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Taxable</FormLabel>
                        <p className="text-sm text-gray-500">Apply tax to this fee</p>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch("taxable") && (
                  <FormField
                    control={form.control}
                    name="taxRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tax Rate (Decimal)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01" 
                            placeholder="0.18 for 18%" 
                            {...field} 
                            onChange={e => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="optional"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Optional Fee</FormLabel>
                        <p className="text-sm text-gray-500">Students can choose to pay</p>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="refundable"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Refundable</FormLabel>
                        <p className="text-sm text-gray-500">Can be refunded if needed</p>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  <Save className="h-4 w-4 mr-2" />
                  {editingHead ? "Update" : "Create"} Fee Head
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Class Assignment Component
function ClassAssignmentTab({ 
  feeHeads, 
  availableClasses, 
  onApplyToClass,
  onAddClass,
  onDeleteClass,
  isClassDialogOpen,
  setIsClassDialogOpen,
  newClassName,
  setNewClassName
}: {
  feeHeads: FeeHead[];
  availableClasses: string[];
  onApplyToClass: (className: string, selectedHeads: string[]) => void;
  onAddClass: () => void;
  onDeleteClass: (className: string) => void;
  isClassDialogOpen: boolean;
  setIsClassDialogOpen: (open: boolean) => void;
  newClassName: string;
  setNewClassName: (name: string) => void;
}) {
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedHeads, setSelectedHeads] = useState<string[]>([]);

  const handleApply = () => {
    if (selectedClass && selectedHeads.length > 0) {
      onApplyToClass(selectedClass, selectedHeads);
      setSelectedHeads([]);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Class Management</CardTitle>
            <Button onClick={() => setIsClassDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add New Class
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {availableClasses.map(className => (
              <div key={className} className="flex items-center justify-between p-2 border rounded">
                <span className="font-medium">{className}</span>
                <Button 
                  size="sm" 
                  variant="destructive" 
                  onClick={() => onDeleteClass(className)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assign Fee Heads to Class</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Select Class</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose class" />
                </SelectTrigger>
                <SelectContent>
                  {availableClasses.map(cls => (
                    <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Label>Select Fee Heads</Label>
              <div className="grid grid-cols-2 gap-2 mt-2 max-h-48 overflow-y-auto">
                {feeHeads.map(head => (
                  <label key={head.id} className="flex items-center space-x-2 p-2 border rounded cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={selectedHeads.includes(head.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedHeads(prev => [...prev, head.id]);
                        } else {
                          setSelectedHeads(prev => prev.filter(id => id !== head.id));
                        }
                      }}
                    />
                    <span className="text-sm">{head.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <Button onClick={handleApply} disabled={!selectedClass || selectedHeads.length === 0}>
            Apply to Class {selectedClass}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Class Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {availableClasses.map(className => {
              const classHeads = feeHeads.filter(head => 
                head.appliesTo?.classes?.includes(className) || !head.appliesTo?.classes?.length
              );
              return (
                <div key={className} className="border-l-4 border-l-blue-500 pl-4">
                  <h4 className="font-medium">Class {className}</h4>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {classHeads.map(head => (
                      <Badge key={head.id} variant="secondary">
                        {head.name} - {formatCurrency(head.amount || head.amountPerUnit || 0)}
                      </Badge>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Bulk Operations Component
function BulkOperationsTab({
  feeHeads,
  setFeeHeads
}: {
  feeHeads: FeeHead[];
  setFeeHeads: (heads: FeeHead[]) => void;
}) {
  const [bulkCategory, setBulkCategory] = useState("");
  const [bulkIncrease, setBulkIncrease] = useState<number>(0);
  const [increaseType, setIncreaseType] = useState<"percent" | "flat">("percent");

  const handleBulkIncrease = () => {
    if (bulkCategory && bulkIncrease > 0) {
      setFeeHeads(feeHeads.map(head => {
        if (head.category === bulkCategory) {
          const currentAmount = head.amount || head.amountPerUnit || 0;
          const newAmount = increaseType === "percent" 
            ? currentAmount * (1 + bulkIncrease / 100)
            : currentAmount + bulkIncrease;
          
          return {
            ...head,
            ...(head.amount ? { amount: Math.round(newAmount) } : { amountPerUnit: Math.round(newAmount) }),
            version: head.version + 1
          };
        }
        return head;
      }));
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Bulk Fee Increase</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Category</Label>
              <Select value={bulkCategory} onValueChange={setBulkCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from(new Set(feeHeads.map(h => h.category))).map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Increase Type</Label>
              <Select value={increaseType} onValueChange={(value: "percent" | "flat") => setIncreaseType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">Percentage</SelectItem>
                  <SelectItem value="flat">Flat Amount</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Increase Value</Label>
              <Input
                type="number"
                value={bulkIncrease}
                onChange={(e) => setBulkIncrease(Number(e.target.value))}
                placeholder={increaseType === "percent" ? "10 for 10%" : "1000 for ₹1000"}
              />
            </div>

            <div className="flex items-end">
              <Button onClick={handleBulkIncrease} disabled={!bulkCategory || bulkIncrease <= 0}>
                Apply Increase
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}