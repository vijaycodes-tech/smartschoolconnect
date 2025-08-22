import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  DollarSign,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  sampleVendors,
  sampleCategories,
  sampleCostCenters,
  sampleAutoApprovalMatrix,
  sampleBudgets,
} from '@shared/expenseSchema';

// Simple form schema
const simpleExpenseFormSchema = z.object({
  type: z.string().min(1, 'Type is required'),
  date: z.string().min(1, 'Date is required'),
  categoryId: z.string().min(1, 'Category is required'),
  vendorId: z.string().min(1, 'Vendor is required'),
  costCenterId: z.string().min(1, 'Cost center is required'),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  referenceNumber: z.string().optional(),
  description: z.string().min(1, 'Description is required'),
  amount: z.number().min(0.01, 'Amount must be positive'),
  notes: z.string().optional(),
});

type SimpleExpenseFormData = z.infer<typeof simpleExpenseFormSchema>;

interface SimpleExpenseFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: SimpleExpenseFormData) => void;
}

export default function SimpleExpenseForm({
  open,
  onOpenChange,
  onSubmit,
}: SimpleExpenseFormProps) {
  const { toast } = useToast();
  const [autoApprovalStatus, setAutoApprovalStatus] = useState<{
    eligible: boolean;
    rule?: string;
    reason?: string;
  } | null>(null);
  const [budgetStatus, setBudgetStatus] = useState<{
    available: number;
    total: number;
    utilizationPercent: number;
    warning?: string;
  } | null>(null);

  const form = useForm<SimpleExpenseFormData>({
    resolver: zodResolver(simpleExpenseFormSchema),
    defaultValues: {
      type: 'Bill',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'Card',
      amount: 0,
    },
  });

  const watchedValues = form.watch();

  // Check auto-approval eligibility
  React.useEffect(() => {
    const categoryId = form.getValues('categoryId');
    const costCenterId = form.getValues('costCenterId');
    const amount = form.getValues('amount');
    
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

    // Check budget status
    const budget = sampleBudgets.find(b => 
      b.categoryId === categoryId && b.costCenterId === costCenterId
    );

    if (budget) {
      const currentSpent = budget.spent || 0;
      const available = budget.amount - currentSpent;
      const utilizationPercent = ((currentSpent + amount) / budget.amount) * 100;
      
      let warning;
      if (currentSpent + amount > budget.amount) {
        warning = `This expense would exceed the budget by ₹${((currentSpent + amount) - budget.amount).toLocaleString()}`;
      } else if (utilizationPercent > 80) {
        warning = `This expense would utilize ${utilizationPercent.toFixed(1)}% of the budget`;
      }

      setBudgetStatus({
        available,
        total: budget.amount,
        utilizationPercent,
        warning
      });
    } else {
      setBudgetStatus(null);
    }
  }, [watchedValues.categoryId, watchedValues.costCenterId, watchedValues.amount, form]);

  const handleSubmit = (data: SimpleExpenseFormData) => {
    // Add auto-approval fields if eligible
    const submissionData = {
      ...data,
      autoApprovalRuleId: autoApprovalStatus?.eligible ? autoApprovalStatus.rule : undefined,
      isAutoApproved: autoApprovalStatus?.eligible || false,
      status: autoApprovalStatus?.eligible ? 'Approved' : 'Submitted',
    };

    onSubmit(submissionData);
    onOpenChange(false);
    form.reset();
    
    toast({
      title: autoApprovalStatus?.eligible ? 'Expense Auto-Approved' : 'Expense Created',
      description: autoApprovalStatus?.eligible 
        ? `Your expense has been automatically approved and is ready for payment.`
        : 'Your expense has been created and submitted for approval.',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Create New Expense
          </DialogTitle>
          <DialogDescription>
            Enter expense details below. Auto-approval status will be shown if applicable.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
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
                            {category.name}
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
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount (₹)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.01"
                        placeholder="0.00" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-amount"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Brief description of the expense" 
                        {...field} 
                        data-testid="input-description"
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
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Additional notes or comments" 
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

            {/* Budget Status */}
            {budgetStatus && (
              <Card className={`border-l-4 ${budgetStatus.utilizationPercent > 100 ? 'border-l-red-400 bg-red-50' : budgetStatus.utilizationPercent > 80 ? 'border-l-yellow-400 bg-yellow-50' : 'border-l-blue-400 bg-blue-50'}`}>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <DollarSign className={`h-5 w-5 ${budgetStatus.utilizationPercent > 100 ? 'text-red-600' : budgetStatus.utilizationPercent > 80 ? 'text-yellow-600' : 'text-blue-600'}`} />
                        <div>
                          <p className={`font-medium ${budgetStatus.utilizationPercent > 100 ? 'text-red-800' : budgetStatus.utilizationPercent > 80 ? 'text-yellow-800' : 'text-blue-800'}`}>
                            Budget Impact
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Available: ₹{budgetStatus.available.toLocaleString()} of ₹{budgetStatus.total.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${budgetStatus.utilizationPercent > 100 ? 'text-red-600' : budgetStatus.utilizationPercent > 80 ? 'text-yellow-600' : 'text-blue-600'}`}>
                          {budgetStatus.utilizationPercent.toFixed(1)}%
                        </div>
                        <div className="text-xs text-muted-foreground">utilized</div>
                      </div>
                    </div>
                    {budgetStatus.warning && (
                      <div className={`text-sm ${budgetStatus.utilizationPercent > 100 ? 'text-red-600' : 'text-yellow-600'}`}>
                        ⚠️ {budgetStatus.warning}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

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
              <Button 
                type="submit"
                data-testid="button-submit-expense"
                className={autoApprovalStatus?.eligible ? 'bg-green-600 hover:bg-green-700' : ''}
              >
                <DollarSign className="h-4 w-4 mr-2" />
                {autoApprovalStatus?.eligible ? 'Submit & Auto-Approve' : 'Submit for Approval'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}