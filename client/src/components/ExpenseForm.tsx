import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus,
  Trash2,
  Upload,
  FileText,
  Calculator,
  AlertCircle,
  CheckCircle,
  Fuel,
  Wrench,
  MapPin,
  Receipt,
  DollarSign,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Expense,
  expenseSchema,
  sampleVendors,
  sampleCategories,
  sampleCostCenters,
  sampleUsers,
  sampleAutoApprovalMatrix,
} from '@shared/expenseSchema';
import { ExpenseCalculator } from '@/lib/expenseCalculator';

// Enhanced form schema with conditional validation  
const expenseFormSchema = expenseSchema.extend({
  lineItems: z.array(z.object({
    id: z.string(),
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().min(0.01, 'Quantity must be positive'),
    unitPrice: z.number().min(0.01, 'Unit price must be positive'),
    taxRate: z.number().min(0).max(100, 'Tax rate must be between 0-100'),
    total: z.number().min(0),
  })).min(1, 'At least one line item is required'),
  
  // Conditional meta fields based on category
  meta: z.object({
    // Fuel fields
    odometer: z.number().optional(),
    previousOdometer: z.number().optional(),
    liters: z.number().optional(),
    pricePerLiter: z.number().optional(),
    distance: z.number().optional(),
    kmPerLiter: z.number().optional(),
    costPerKm: z.number().optional(),
    
    // Maintenance fields
    workType: z.string().optional(),
    serviceDue: z.string().optional(),
    mileageAtService: z.number().optional(),
    
    // Travel fields
    fromLocation: z.string().optional(),
    toLocation: z.string().optional(),
    purpose: z.string().optional(),
    
    // General fields
    originalAmount: z.number().optional(),
    exchangeRate: z.number().optional(),
    currency: z.string().optional(),
  }).optional(),
});

type ExpenseFormData = z.infer<typeof expenseFormSchema>;

interface ExpenseFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense?: Expense;
  onSubmit: (data: ExpenseFormData) => void;
}

export default function ExpenseForm({
  open,
  onOpenChange,
  expense,
  onSubmit,
}: ExpenseFormProps) {
  const { toast } = useToast();
  const [autoApprovalStatus, setAutoApprovalStatus] = useState<{
    eligible: boolean;
    rule?: string;
    reason?: string;
  } | null>(null);
  const [activeTab, setActiveTab] = useState('basic');

  const form = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      type: 'Bill',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'Card',
      lineItems: [
        {
          id: '1',
          description: '',
          quantity: 1,
          unitPrice: 0,
          taxRate: 18,
          total: 0,
        },
      ],
      subtotal: 0,
      taxAmount: 0,
      tdsAmount: 0,
      total: 0,
      status: 'Draft',
      attachments: [],
      meta: {},
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'lineItems',
  });

  const watchedValues = form.watch();
  const selectedCategory = form.watch('categoryId');

  // Auto-calculate totals when line items change
  useEffect(() => {
    const lineItems = form.getValues('lineItems');
    const subtotal = lineItems.reduce((sum: number, item: any) => {
      const itemTotal = item.quantity * item.unitPrice;
      form.setValue(`lineItems.${lineItems.indexOf(item)}.total`, itemTotal);
      return sum + itemTotal;
    }, 0);

    const taxAmount = lineItems.reduce((sum: number, item: any) => {
      return sum + (item.total * item.taxRate) / 100;
    }, 0);

    const tdsAmount = form.getValues('tdsAmount') || 0;
    const total = subtotal + taxAmount - tdsAmount;

    form.setValue('subtotal', subtotal);
    form.setValue('taxAmount', taxAmount);
    form.setValue('total', total);

    // Check auto-approval eligibility
    checkAutoApprovalEligibility(total);
  }, [watchedValues.lineItems, form]);

  // Auto-approval check
  const checkAutoApprovalEligibility = (amount: number) => {
    const categoryId = form.getValues('categoryId');
    const costCenterId = form.getValues('costCenterId');
    
    if (!categoryId || !costCenterId || amount <= 0) {
      setAutoApprovalStatus(null);
      return;
    }

    // Find matching auto-approval rules
    const matchingRules = sampleAutoApprovalMatrix.filter((rule: any) => 
      rule.isActive &&
      rule.userIds.includes('current-user') && // In real app, use actual user ID
      rule.categoryIds.includes(categoryId)
    );

    if (matchingRules.length === 0) {
      setAutoApprovalStatus({
        eligible: false,
        reason: 'No auto-approval rule configured for this category'
      });
      return;
    }

    // Find the most restrictive rule (smallest spending cap)
    const applicableRule = matchingRules.reduce((mostRestrictive: any, current: any) => {
      if (!current.spendingCap) return mostRestrictive;
      if (!mostRestrictive?.spendingCap) return current;
      return current.spendingCap < mostRestrictive.spendingCap ? current : mostRestrictive;
    });

    if (applicableRule?.spendingCap && amount > applicableRule.spendingCap) {
      setAutoApprovalStatus({
        eligible: false,
        rule: applicableRule.id,
        reason: `Amount exceeds spending cap of ₹${applicableRule.spendingCap.toLocaleString()}`
      });
      return;
    }

    setAutoApprovalStatus({
      eligible: true,
      rule: applicableRule?.id,
      reason: `Auto-approved by rule: ${applicableRule?.mode === 'APPROVE_AND_PAY' ? 'Approve & Pay' : 'Approve Only'}`
    });
  };

  const handleSubmit = (data: ExpenseFormData) => {
    // Add auto-approval fields if eligible
    if (autoApprovalStatus?.eligible) {
      data.autoApprovalRuleId = autoApprovalStatus.rule;
      data.isAutoApproved = true;
      data.status = 'Approved';
    }

    onSubmit(data);
    onOpenChange(false);
    form.reset();
    
    toast({
      title: autoApprovalStatus?.eligible ? 'Expense Auto-Approved' : 'Expense Created',
      description: autoApprovalStatus?.eligible 
        ? `Your expense has been automatically approved and is ready for payment.`
        : 'Your expense has been created and submitted for approval.',
    });
  };

  const addLineItem = () => {
    append({
      id: Date.now().toString(),
      description: '',
      quantity: 1,
      unitPrice: 0,
      taxRate: 18,
      total: 0,
    });
  };

  const getCategoryIcon = (categoryId: string) => {
    switch (categoryId) {
      case 'FUEL': return <Fuel className="h-4 w-4" />;
      case 'MAINTENANCE': return <Wrench className="h-4 w-4" />;
      case 'TRAVEL': return <MapPin className="h-4 w-4" />;
      default: return <Receipt className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {expense ? 'Edit Expense' : 'Create New Expense'}
          </DialogTitle>
          <DialogDescription>
            Enter expense details and line items. Category-specific fields will appear based on your selection.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="items">Line Items</TabsTrigger>
                <TabsTrigger value="category">Category Details</TabsTrigger>
                <TabsTrigger value="attachments">Attachments</TabsTrigger>
              </TabsList>

              {/* Basic Information Tab */}
              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expense Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-expense-type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Bill">Bill</SelectItem>
                            <SelectItem value="Receipt">Receipt</SelectItem>
                            <SelectItem value="Reimbursement">Reimbursement</SelectItem>
                            <SelectItem value="Advance">Advance</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-expense-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {sampleCategories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                <div className="flex items-center gap-2">
                                  {getCategoryIcon(category.id)}
                                  {category.name}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="vendorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vendor</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-vendor">
                              <SelectValue placeholder="Select vendor" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {sampleVendors.map((vendor) => (
                              <SelectItem key={vendor.id} value={vendor.id}>
                                {vendor.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="costCenterId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cost Center</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-cost-center">
                              <SelectValue placeholder="Select cost center" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {sampleCostCenters.map((cc) => (
                              <SelectItem key={cc.id} value={cc.id}>
                                {cc.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Method</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-payment-method">
                              <SelectValue placeholder="Select payment method" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Cash">Cash</SelectItem>
                            <SelectItem value="Card">Card</SelectItem>
                            <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                            <SelectItem value="UPI">UPI</SelectItem>
                            <SelectItem value="Cheque">Cheque</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="referenceNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reference Number</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Invoice/Bill number" 
                            {...field} 
                            data-testid="input-reference-number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Additional notes or description" 
                            className="min-h-[80px]"
                            {...field} 
                            data-testid="textarea-notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Auto-approval Status */}
                {autoApprovalStatus && (
                  <Card className={`border-l-4 ${autoApprovalStatus.eligible ? 'border-l-green-400 bg-green-50' : 'border-l-yellow-400 bg-yellow-50'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        {autoApprovalStatus.eligible ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-yellow-600" />
                        )}
                        <div>
                          <p className={`font-medium ${autoApprovalStatus.eligible ? 'text-green-800' : 'text-yellow-800'}`}>
                            {autoApprovalStatus.eligible ? 'Auto-Approval Eligible' : 'Manual Approval Required'}
                          </p>
                          <p className={`text-sm ${autoApprovalStatus.eligible ? 'text-green-600' : 'text-yellow-600'}`}>
                            {autoApprovalStatus.reason}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Line Items Tab */}
              <TabsContent value="items" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Line Items</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addLineItem}
                    data-testid="button-add-line-item"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </div>

                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <Card key={field.id}>
                      <CardContent className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
                          <div className="md:col-span-2">
                            <Label>Description</Label>
                            <Input
                              {...form.register(`lineItems.${index}.description`)}
                              placeholder="Item description"
                              data-testid={`input-line-item-description-${index}`}
                            />
                          </div>
                          
                          <div>
                            <Label>Quantity</Label>
                            <Input
                              type="number"
                              step="0.01"
                              {...form.register(`lineItems.${index}.quantity`, { valueAsNumber: true })}
                              data-testid={`input-line-item-quantity-${index}`}
                            />
                          </div>
                          
                          <div>
                            <Label>Unit Price</Label>
                            <Input
                              type="number"
                              step="0.01"
                              {...form.register(`lineItems.${index}.unitPrice`, { valueAsNumber: true })}
                              data-testid={`input-line-item-price-${index}`}
                            />
                          </div>
                          
                          <div>
                            <Label>Tax %</Label>
                            <Input
                              type="number"
                              step="0.01"
                              {...form.register(`lineItems.${index}.taxRate`, { valueAsNumber: true })}
                              data-testid={`input-line-item-tax-${index}`}
                            />
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <div className="flex-1">
                              <Label>Total</Label>
                              <div className="text-lg font-bold p-2 bg-muted rounded">
                                ₹{ExpenseCalculator.formatCurrency(form.watch(`lineItems.${index}.total`) || 0)}
                              </div>
                            </div>
                            
                            {fields.length > 1 && (
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => remove(index)}
                                data-testid={`button-remove-line-item-${index}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Totals Summary */}
                <Card className="bg-muted/50">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <Label>Subtotal</Label>
                        <p className="text-lg font-bold">₹{ExpenseCalculator.formatCurrency(form.watch('subtotal') || 0)}</p>
                      </div>
                      <div>
                        <Label>Tax Amount</Label>
                        <p className="text-lg font-bold">₹{ExpenseCalculator.formatCurrency(form.watch('taxAmount') || 0)}</p>
                      </div>
                      <div>
                        <Label>TDS Amount</Label>
                        <Input
                          type="number"
                          step="0.01"
                          {...form.register('tdsAmount', { valueAsNumber: true })}
                          placeholder="0.00"
                          data-testid="input-tds-amount"
                        />
                      </div>
                      <div>
                        <Label>Total Amount</Label>
                        <p className="text-xl font-bold text-primary">₹{ExpenseCalculator.formatCurrency(form.watch('total') || 0)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Category-Specific Details Tab */}
              <TabsContent value="category" className="space-y-4">
                {selectedCategory === 'FUEL' && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Fuel className="h-5 w-5" />
                        Fuel Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="meta.odometer"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Current Odometer</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="15,420" 
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                data-testid="input-odometer"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="meta.previousOdometer"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Previous Odometer</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="15,280" 
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                data-testid="input-previous-odometer"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="meta.liters"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Liters</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                step="0.01"
                                placeholder="35.5" 
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                data-testid="input-liters"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="meta.pricePerLiter"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price per Liter</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                step="0.01"
                                placeholder="102.50" 
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                data-testid="input-price-per-liter"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                )}

                {selectedCategory === 'MAINTENANCE' && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Wrench className="h-5 w-5" />
                        Maintenance Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="meta.workType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Work Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-work-type">
                                  <SelectValue placeholder="Select work type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Regular Service">Regular Service</SelectItem>
                                <SelectItem value="Oil Change">Oil Change</SelectItem>
                                <SelectItem value="Tire Replacement">Tire Replacement</SelectItem>
                                <SelectItem value="Engine Repair">Engine Repair</SelectItem>
                                <SelectItem value="Brake Service">Brake Service</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="meta.serviceDue"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Next Service Due</FormLabel>
                            <FormControl>
                              <Input 
                                type="date" 
                                {...field}
                                data-testid="input-service-due"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="meta.mileageAtService"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mileage at Service</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="15,420 km" 
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                data-testid="input-mileage-at-service"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                )}

                {selectedCategory === 'TRAVEL' && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MapPin className="h-5 w-5" />
                        Travel Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="meta.fromLocation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>From Location</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Starting location" 
                                {...field}
                                data-testid="input-from-location"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="meta.toLocation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>To Location</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Destination" 
                                {...field}
                                data-testid="input-to-location"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="meta.purpose"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel>Purpose</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Business purpose for travel" 
                                {...field}
                                data-testid="textarea-travel-purpose"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                )}

                {!selectedCategory && (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-muted-foreground mb-2">Select a Category</h3>
                      <p className="text-sm text-muted-foreground">
                        Choose a category in the Basic Info tab to see category-specific fields here.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Attachments Tab */}
              <TabsContent value="attachments" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Upload className="h-5 w-5" />
                      Attachments
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-muted-foreground mb-2">Upload Receipts</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Drag and drop files here, or click to select files
                      </p>
                      <Button variant="outline" data-testid="button-upload-attachment">
                        <Upload className="h-4 w-4 mr-2" />
                        Select Files
                      </Button>
                      <p className="text-xs text-muted-foreground mt-2">
                        Supported formats: PDF, JPG, PNG, DOC (Max 10MB each)
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Form Actions */}
            <div className="flex items-center justify-between pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => form.setValue('status', 'Draft')}
                  data-testid="button-save-draft"
                >
                  Save as Draft
                </Button>
                <Button 
                  type="submit"
                  data-testid="button-submit-expense"
                  className={autoApprovalStatus?.eligible ? 'bg-green-600 hover:bg-green-700' : ''}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  {autoApprovalStatus?.eligible ? 'Submit & Auto-Approve' : 'Submit for Approval'}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}