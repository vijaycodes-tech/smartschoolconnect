import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Fuel, Upload, Calculator } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  sampleCostCenters,
  sampleVendors,
  sampleAutoApprovalMatrix,
  Expense,
} from '@shared/expenseSchema';

const quickFuelSchema = z.object({
  costCenterId: z.string().min(1, 'Bus is required'),
  vendorId: z.string().min(1, 'Vendor is required'),
  date: z.string().min(1, 'Date is required'),
  odometer: z.string().min(1, 'Odometer reading is required'),
  liters: z.string().min(1, 'Liters is required'),
  pricePerLiter: z.string().min(1, 'Price per liter is required'),
  receipt: z.any().optional(),
});

type QuickFuelFormData = z.infer<typeof quickFuelSchema>;

interface QuickFuelFormProps {
  onSubmit: (expense: Partial<Expense>) => void;
  className?: string;
}

export function QuickFuelForm({ onSubmit, className }: QuickFuelFormProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [autoApprovalInfo, setAutoApprovalInfo] = useState<{
    isEligible: boolean;
    rule?: any;
    willAutoApprove: boolean;
  } | null>(null);
  const { toast } = useToast();

  const form = useForm<QuickFuelFormData>({
    resolver: zodResolver(quickFuelSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
    },
  });

  const busOptions = sampleCostCenters.filter(cc => cc.id.startsWith('BUS-'));
  const fuelVendors = sampleVendors.filter(v => v.preferredCategory === 'FUEL');

  const watchedValues = form.watch(['liters', 'pricePerLiter', 'costCenterId']);
  const [liters, pricePerLiter, costCenterId] = watchedValues;

  const calculatedAmount = liters && pricePerLiter 
    ? parseFloat(liters) * parseFloat(pricePerLiter)
    : 0;

  // Check auto-approval eligibility whenever amount or bus changes
  // Check auto-approval eligibility whenever amount or bus changes
  React.useEffect(() => {
    if (calculatedAmount > 0 && costCenterId) {
      checkAutoApprovalEligibility(calculatedAmount);
    }
  }, [calculatedAmount, costCenterId]);

  const checkAutoApprovalEligibility = (amount: number) => {
    const currentUserId = 'U-001'; // In real app, get from auth context
    const fuelRules = sampleAutoApprovalMatrix.filter(
      rule => rule.userId === currentUserId && 
              rule.categoryId === 'FUEL' && 
              rule.enabled
    );

    if (fuelRules.length === 0) {
      setAutoApprovalInfo({
        isEligible: false,
        willAutoApprove: false,
      });
      return;
    }

    // Find applicable rule (smallest cap that still allows approval)
    const applicableRule = fuelRules.find(rule => 
      !rule.capAmount || amount <= rule.capAmount
    );

    setAutoApprovalInfo({
      isEligible: fuelRules.length > 0,
      rule: applicableRule,
      willAutoApprove: !!applicableRule,
    });
  };

  const handleSubmit = (data: QuickFuelFormData) => {
    const totalAmount = calculatedAmount;
    const taxAmount = totalAmount * 0.05; // 5% GST on fuel
    const finalTotal = totalAmount + taxAmount;

    // Calculate fuel efficiency metrics (mock previous odometer)
    const currentOdometer = parseFloat(data.odometer);
    const mockPreviousOdometer = currentOdometer - 150; // Assume 150km since last fill
    const distance = currentOdometer - mockPreviousOdometer;
    const kmPerLiter = distance / parseFloat(data.liters);
    const costPerKm = finalTotal / distance;

    const expense: Partial<Expense> = {
      id: `EXP-FUEL-${Date.now()}`,
      type: 'Bill',
      categoryId: 'FUEL',
      vendorId: data.vendorId,
      costCenterId: data.costCenterId,
      date: data.date,
      referenceNumber: `FUEL-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      notes: `Quick fuel entry - ${parseFloat(data.liters).toFixed(1)}L @ ₹${parseFloat(data.pricePerLiter).toFixed(2)}/L`,
      lineItems: [{
        id: '1',
        description: 'Fuel',
        quantity: parseFloat(data.liters),
        unitPrice: parseFloat(data.pricePerLiter),
        taxRate: 5,
        total: finalTotal,
      }],
      subtotal: totalAmount,
      taxAmount: taxAmount,
      tdsAmount: 0,
      total: finalTotal,
      status: autoApprovalInfo?.willAutoApprove 
        ? (autoApprovalInfo.rule?.mode === 'APPROVE_AND_PAY' ? 'Paid' : 'Approved')
        : 'Submitted',
      attachments: [],
      createdBy: 'U-001',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      autoApprovalRuleId: autoApprovalInfo?.rule?.id,
      isAutoApproved: autoApprovalInfo?.willAutoApprove || false,
      meta: {
        odometer: currentOdometer,
        previousOdometer: mockPreviousOdometer,
        liters: parseFloat(data.liters),
        pricePerLiter: parseFloat(data.pricePerLiter),
        distance: distance,
        kmPerLiter: kmPerLiter,
        costPerKm: costPerKm,
      },
    };

    onSubmit(expense);
    setDialogOpen(false);
    form.reset();

    toast({
      title: autoApprovalInfo?.willAutoApprove ? "Fuel expense auto-approved!" : "Fuel expense submitted",
      description: autoApprovalInfo?.willAutoApprove 
        ? `Automatically ${autoApprovalInfo.rule?.mode === 'APPROVE_AND_PAY' ? 'approved and marked as paid' : 'approved'} by rule`
        : "Submitted for approval",
      variant: autoApprovalInfo?.willAutoApprove ? "default" : "secondary",
    });
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className={className} data-testid="button-quick-fuel">
          <Fuel className="h-4 w-4 mr-2" />
          Quick Fuel
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Fuel className="h-5 w-5" />
            Quick Fuel Entry
          </DialogTitle>
          <DialogDescription>
            Quickly log fuel expenses with automatic efficiency calculations
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="costCenterId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bus</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-bus">
                          <SelectValue placeholder="Select bus" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {busOptions.map((bus) => (
                          <SelectItem key={bus.id} value={bus.id}>
                            {bus.name}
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
                    <FormLabel>Fuel Station</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-vendor">
                          <SelectValue placeholder="Select vendor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {fuelVendors.map((vendor) => (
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
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input {...field} type="date" data-testid="input-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="odometer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Odometer (km)</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" placeholder="Current reading" data-testid="input-odometer" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="liters"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Liters</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" step="0.01" placeholder="Fuel quantity" data-testid="input-liters" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pricePerLiter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price per Liter (₹)</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" step="0.01" placeholder="Rate" data-testid="input-price-per-liter" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Calculated Amount Display */}
            {calculatedAmount > 0 && (
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calculator className="h-4 w-4" />
                      <span className="font-medium">Calculated Amount</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">₹{calculatedAmount.toFixed(2)}</div>
                      <div className="text-sm text-muted-foreground">
                        + ₹{(calculatedAmount * 0.05).toFixed(2)} GST = ₹{(calculatedAmount * 1.05).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Auto Approval Status */}
            {autoApprovalInfo && calculatedAmount > 0 && (
              <Card className={autoApprovalInfo.willAutoApprove ? "border-green-200 bg-green-50" : "border-orange-200 bg-orange-50"}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Auto-Approval Status</div>
                      <div className="text-sm text-muted-foreground">
                        {autoApprovalInfo.willAutoApprove 
                          ? `Will be ${autoApprovalInfo.rule?.mode === 'APPROVE_AND_PAY' ? 'approved and marked as paid' : 'auto-approved'}`
                          : autoApprovalInfo.isEligible 
                            ? 'Amount exceeds cap - requires manual approval'
                            : 'No auto-approval rule configured'
                        }
                      </div>
                    </div>
                    <Badge variant={autoApprovalInfo.willAutoApprove ? "default" : "secondary"}>
                      {autoApprovalInfo.willAutoApprove ? "Auto-Approved" : "Manual Approval"}
                    </Badge>
                  </div>
                  {autoApprovalInfo.rule && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      Rule: Fuel ≤ ₹{autoApprovalInfo.rule.capAmount?.toLocaleString() || 'No Limit'}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDialogOpen(false);
                  form.reset();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="button-submit-fuel">
                Submit Fuel Expense
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}