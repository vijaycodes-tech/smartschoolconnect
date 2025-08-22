import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Plus, Minus, Upload, Calculator, AlertTriangle, CheckCircle, 
  FileText, Receipt, CreditCard, Wallet, Truck, Package, Save
} from 'lucide-react';
import {
  sampleCategories, sampleVendors, sampleCostCenters, sampleBudgets,
  expenseSchema, type ExpenseFormData, type Expense, type LineItem
} from '@shared/expenseSchema';
import { ExpenseCalculator } from '@/lib/expenseCalculator';
import { useToast } from '@/hooks/use-toast';

interface ExpenseFormProps {
  expense?: Expense | null;
  onClose: () => void;
  onSave?: (expense: ExpenseFormData) => void;
}

export function ExpenseForm({ expense, onClose, onSave }: ExpenseFormProps) {
  const { toast } = useToast();
  const [policyChecks, setPolicyChecks] = useState<{ violations: string[]; warnings: string[] }>({
    violations: [],
    warnings: []
  });
  const [budgetInfo, setBudgetInfo] = useState<any>(null);
  const [calculatorExpression, setCalculatorExpression] = useState('');

  const form = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      type: 'Bill',
      categoryId: '',
      vendorId: '',
      costCenterId: '',
      date: new Date().toISOString().split('T')[0],
      referenceNumber: '',
      paymentMethod: '',
      notes: '',
      lineItems: [{
        id: '1',
        description: '',
        quantity: 1,
        unitPrice: 0,
        taxRate: 0,
        tdsRate: 0,
        total: 0
      }],
      attachments: []
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'lineItems'
  });

  const watchedValues = form.watch();
  const selectedCategory = sampleCategories.find(c => c.id === watchedValues.categoryId);

  // Calculate totals
  const totals = ExpenseCalculator.calculateExpenseTotal(watchedValues.lineItems);

  // Update policy checks and budget info when form changes
  useEffect(() => {
    if (selectedCategory && totals.total > 0) {
      const checks = ExpenseCalculator.checkPolicyViolations(
        totals.total,
        selectedCategory,
        watchedValues.attachments.length > 0
      );
      setPolicyChecks(checks);

      const budget = ExpenseCalculator.calculateBudgetUtilization(
        watchedValues.categoryId,
        watchedValues.costCenterId,
        sampleBudgets,
        totals.total
      );
      setBudgetInfo(budget);
    }
  }, [watchedValues, selectedCategory, totals]);

  // Auto-fill tax rates when category changes
  useEffect(() => {
    if (selectedCategory) {
      const currentLineItems = form.getValues('lineItems');
      const updatedLineItems = currentLineItems.map(item => ({
        ...item,
        taxRate: selectedCategory.taxSettings.gstPercent,
        tdsRate: selectedCategory.taxSettings.tdsPercent || 0
      }));
      form.setValue('lineItems', updatedLineItems);
    }
  }, [watchedValues.categoryId, selectedCategory, form]);

  const handleLineItemChange = (index: number, field: keyof LineItem, value: any) => {
    const currentItems = form.getValues('lineItems');
    const updatedItems = [...currentItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };

    // Recalculate total for this line item
    if (['quantity', 'unitPrice', 'taxRate', 'tdsRate'].includes(field)) {
      const item = updatedItems[index];
      const calculation = ExpenseCalculator.calculateLineItemTotal(
        item.quantity,
        item.unitPrice,
        item.taxRate,
        item.tdsRate || 0
      );
      updatedItems[index].total = calculation.total;
    }

    form.setValue('lineItems', updatedItems);
  };

  const handleCalculatorInput = (index: number, expression: string) => {
    if (expression.includes('=')) {
      const result = ExpenseCalculator.evaluateInlineCalculation(expression.split('=')[1]);
      if (result > 0) {
        handleLineItemChange(index, 'unitPrice', result);
      }
    }
  };

  const addLineItem = () => {
    append({
      id: String(fields.length + 1),
      description: '',
      quantity: 1,
      unitPrice: 0,
      taxRate: selectedCategory?.taxSettings.gstPercent || 0,
      tdsRate: selectedCategory?.taxSettings.tdsPercent || 0,
      total: 0
    });
  };

  const handleSubmit = (data: ExpenseFormData) => {
    // Check for policy violations
    if (policyChecks.violations.length > 0) {
      toast({
        title: "Policy Violations Detected",
        description: "Please resolve all policy violations before submitting.",
        variant: "destructive"
      });
      return;
    }

    // Generate expense number if new
    const expenseNumber = expense?.id || ExpenseCalculator.generateExpenseNumber(data.type);
    
    toast({
      title: "Expense Saved",
      description: `Expense ${expenseNumber} has been saved successfully.`,
    });

    onSave?.(data);
    onClose();
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      'Bill': <FileText className="h-4 w-4" />,
      'Card': <CreditCard className="h-4 w-4" />,
      'Reimbursement': <Receipt className="h-4 w-4" />,
      'PettyCash': <Wallet className="h-4 w-4" />,
      'Advance': <Package className="h-4 w-4" />,
      'PO': <Truck className="h-4 w-4" />
    };
    return icons[type as keyof typeof icons];
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h3 className="text-lg font-semibold">
                {expense ? 'Edit Expense' : 'New Expense'}
              </h3>
              {expense && <Badge variant="outline">{expense.id}</Badge>}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="button" variant="outline">
                <Save className="h-4 w-4 mr-2" />
                Save Draft
              </Button>
              <Button type="submit">
                Submit for Approval
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {['Bill', 'Card', 'Reimbursement', 'PettyCash', 'Advance', 'PO'].map(type => (
                                <SelectItem key={type} value={type}>
                                  <div className="flex items-center gap-2">
                                    {getTypeIcon(type)}
                                    {type}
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
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date *</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="categoryId"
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
                              {sampleCategories.map(category => (
                                <SelectItem key={category.id} value={category.id}>
                                  {category.name} ({category.code})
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
                          <FormLabel>Vendor *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select vendor" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {sampleVendors.map(vendor => (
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
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="costCenterId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cost Center *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select cost center" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {sampleCostCenters.map(cc => (
                                <SelectItem key={cc.id} value={cc.id}>
                                  {cc.name} ({cc.code})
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
                      name="referenceNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reference Number</FormLabel>
                          <FormControl>
                            <Input placeholder="Invoice/Bill number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Additional notes..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Line Items */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Line Items</CardTitle>
                    <Button type="button" size="sm" onClick={addLineItem}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {fields.map((field, index) => (
                      <div key={field.id} className="grid grid-cols-12 gap-2 items-end p-4 border rounded-lg">
                        <div className="col-span-4">
                          <Label className="text-xs">Description *</Label>
                          <Input
                            placeholder="Item description"
                            value={watchedValues.lineItems[index]?.description || ''}
                            onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                            className="text-sm"
                          />
                        </div>
                        <div className="col-span-1">
                          <Label className="text-xs">Qty</Label>
                          <Input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={watchedValues.lineItems[index]?.quantity || 1}
                            onChange={(e) => handleLineItemChange(index, 'quantity', parseFloat(e.target.value) || 1)}
                            className="text-sm"
                          />
                        </div>
                        <div className="col-span-2">
                          <Label className="text-xs">Unit Price</Label>
                          <div className="relative">
                            <Input
                              placeholder="=3*499"
                              value={calculatorExpression}
                              onChange={(e) => {
                                setCalculatorExpression(e.target.value);
                                if (!e.target.value.includes('=')) {
                                  handleLineItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0);
                                }
                              }}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter' && calculatorExpression.includes('=')) {
                                  handleCalculatorInput(index, calculatorExpression);
                                  setCalculatorExpression('');
                                }
                              }}
                              className="text-sm"
                            />
                            <Calculator className="h-3 w-3 absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          </div>
                        </div>
                        <div className="col-span-1">
                          <Label className="text-xs">GST%</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={watchedValues.lineItems[index]?.taxRate || 0}
                            onChange={(e) => handleLineItemChange(index, 'taxRate', parseFloat(e.target.value) || 0)}
                            className="text-sm"
                          />
                        </div>
                        <div className="col-span-1">
                          <Label className="text-xs">TDS%</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={watchedValues.lineItems[index]?.tdsRate || 0}
                            onChange={(e) => handleLineItemChange(index, 'tdsRate', parseFloat(e.target.value) || 0)}
                            className="text-sm"
                          />
                        </div>
                        <div className="col-span-2">
                          <Label className="text-xs">Total</Label>
                          <div className="font-medium text-sm">
                            {ExpenseCalculator.formatCurrency(watchedValues.lineItems[index]?.total || 0)}
                          </div>
                        </div>
                        <div className="col-span-1">
                          {fields.length > 1 && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => remove(index)}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Attachments */}
              <Card>
                <CardHeader>
                  <CardTitle>Attachments</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500 mb-2">
                      Drop files here or click to upload
                    </p>
                    <Button type="button" variant="outline" size="sm">
                      Choose Files
                    </Button>
                    <div className="mt-2">
                      <Button type="button" variant="ghost" size="sm">
                        <Receipt className="h-4 w-4 mr-2" />
                        Extract from Receipt (OCR)
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Summary */}
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{ExpenseCalculator.formatCurrency(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (GST):</span>
                    <span>{ExpenseCalculator.formatCurrency(totals.taxAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>TDS:</span>
                    <span className="text-red-600">-{ExpenseCalculator.formatCurrency(totals.tdsAmount)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total:</span>
                    <span>{ExpenseCalculator.formatCurrency(totals.total)}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Policy Checks */}
              {(policyChecks.violations.length > 0 || policyChecks.warnings.length > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle>Policy Checks</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {policyChecks.violations.map((violation, index) => (
                      <div key={index} className="flex items-start gap-2 text-red-600 text-sm">
                        <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        {violation}
                      </div>
                    ))}
                    {policyChecks.warnings.map((warning, index) => (
                      <div key={index} className="flex items-start gap-2 text-yellow-600 text-sm">
                        <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        {warning}
                      </div>
                    ))}
                    {policyChecks.violations.length === 0 && policyChecks.warnings.length === 0 && (
                      <div className="flex items-center gap-2 text-green-600 text-sm">
                        <CheckCircle className="h-4 w-4" />
                        All policy checks passed
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Budget Impact */}
              {budgetInfo?.budget && (
                <Card>
                  <CardHeader>
                    <CardTitle>Budget Impact</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Budget:</span>
                        <span>{ExpenseCalculator.formatCurrency(budgetInfo.budget.amount)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Spent:</span>
                        <span>{ExpenseCalculator.formatCurrency(budgetInfo.budget.spent || 0)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>This Expense:</span>
                        <span className="text-red-600">+{ExpenseCalculator.formatCurrency(totals.total)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between text-sm font-medium">
                        <span>Remaining:</span>
                        <span className={budgetInfo.remaining < 0 ? 'text-red-600' : 'text-green-600'}>
                          {ExpenseCalculator.formatCurrency(budgetInfo.remaining)}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span>Utilization</span>
                          <span>{budgetInfo.utilization.toFixed(1)}%</span>
                        </div>
                        <Progress 
                          value={Math.min(budgetInfo.utilization, 100)} 
                          className="h-2"
                        />
                        {budgetInfo.alert !== 'none' && (
                          <p className={`text-xs ${budgetInfo.alert === 'critical' ? 'text-red-600' : 'text-yellow-600'}`}>
                            {budgetInfo.alert === 'critical' ? 'Budget exceeded!' : 'Budget threshold reached!'}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}