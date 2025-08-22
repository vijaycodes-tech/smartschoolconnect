import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Upload, Download, ToggleLeft, ToggleRight, HelpCircle } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AutoApprovalMatrix,
  User,
  sampleUsers,
  sampleAutoApprovalMatrix,
  sampleCategories,
} from '@shared/expenseSchema';

const autoApprovalFormSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  categoryId: z.string().min(1, 'Category is required'),
  enabled: z.boolean().default(true),
  capAmount: z.string().optional(),
  mode: z.enum(['APPROVE', 'APPROVE_AND_PAY']),
});

type AutoApprovalFormData = z.infer<typeof autoApprovalFormSchema>;

interface AutoApprovalSettingsProps {
  className?: string;
}

export function AutoApprovalSettings({ className }: AutoApprovalSettingsProps) {
  const [autoApprovals, setAutoApprovals] = useState<AutoApprovalMatrix[]>(sampleAutoApprovalMatrix);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<AutoApprovalMatrix | null>(null);

  const form = useForm<AutoApprovalFormData>({
    resolver: zodResolver(autoApprovalFormSchema),
    defaultValues: {
      enabled: true,
      mode: 'APPROVE',
    },
  });

  const handleSubmit = (data: AutoApprovalFormData) => {
    const newRule: AutoApprovalMatrix = {
      id: editingRule ? editingRule.id : `AA-${Date.now()}`,
      userId: data.userId,
      categoryId: data.categoryId,
      enabled: data.enabled,
      capAmount: data.capAmount ? parseFloat(data.capAmount) : undefined,
      mode: data.mode,
      createdAt: editingRule ? editingRule.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'current-user',
    };

    if (editingRule) {
      setAutoApprovals(prev => prev.map(rule => rule.id === editingRule.id ? newRule : rule));
    } else {
      setAutoApprovals(prev => [...prev, newRule]);
    }

    setDialogOpen(false);
    setEditingRule(null);
    form.reset();
  };

  const handleEdit = (rule: AutoApprovalMatrix) => {
    setEditingRule(rule);
    form.reset({
      userId: rule.userId,
      categoryId: rule.categoryId,
      enabled: rule.enabled,
      capAmount: rule.capAmount?.toString(),
      mode: rule.mode,
    });
    setDialogOpen(true);
  };

  const handleToggle = (ruleId: string) => {
    setAutoApprovals(prev =>
      prev.map(rule =>
        rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
      )
    );
  };

  const handleDelete = (ruleId: string) => {
    setAutoApprovals(prev => prev.filter(rule => rule.id !== ruleId));
  };

  const getUserName = (userId: string) => {
    return sampleUsers.find(user => user.id === userId)?.name || 'Unknown User';
  };

  const getCategoryName = (categoryId: string) => {
    return sampleCategories.find(cat => cat.id === categoryId)?.name || 'Unknown Category';
  };

  const handleExport = () => {
    const csvContent = [
      ['User', 'Category', 'Cap Amount', 'Mode', 'Status', 'Last Updated'],
      ...autoApprovals.map(rule => [
        getUserName(rule.userId),
        getCategoryName(rule.categoryId),
        rule.capAmount?.toString() || 'No Limit',
        rule.mode === 'APPROVE_AND_PAY' ? 'Approve & Mark Paid' : 'Approve',
        rule.enabled ? 'Enabled' : 'Disabled',
        new Date(rule.updatedAt).toLocaleDateString(),
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'auto-approval-rules.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <TooltipProvider>
      <div className={`space-y-6 ${className}`}>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  Auto Approval Rules
                  <Tooltip>
                    <TooltipTrigger>
                      <HelpCircle className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Rules are evaluated at submit time.<br />The smallest cap wins if multiple rules exist.</p>
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
                <CardDescription>
                  Configure automatic approval rules for users and expense categories
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleExport} data-testid="button-export-rules">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" data-testid="button-add-rule">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Rule
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle>
                        {editingRule ? 'Edit Auto Approval Rule' : 'Create Auto Approval Rule'}
                      </DialogTitle>
                      <DialogDescription>
                        Set up automatic approval rules for specific users and expense categories.
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="userId"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>User</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-user">
                                      <SelectValue placeholder="Select user" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {sampleUsers.map((user) => (
                                      <SelectItem key={user.id} value={user.id}>
                                        {user.name}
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
                            name="categoryId"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Category</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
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
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="capAmount"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Cap Amount (₹)</FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    type="number"
                                    placeholder="Optional spending limit"
                                    data-testid="input-cap-amount"
                                  />
                                </FormControl>
                                <FormDescription>
                                  Leave empty for no limit
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="mode"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Approval Mode</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-mode">
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="APPROVE">Approve Only</SelectItem>
                                    <SelectItem value="APPROVE_AND_PAY">Approve & Mark Paid</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormDescription>
                                  Choose whether to approve or approve and mark as paid
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name="enabled"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  Enable Rule
                                </FormLabel>
                                <FormDescription>
                                  Active rules will automatically process matching expenses
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  data-testid="switch-enabled"
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <div className="flex justify-end gap-2 pt-4">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setDialogOpen(false);
                              setEditingRule(null);
                              form.reset();
                            }}
                          >
                            Cancel
                          </Button>
                          <Button type="submit" data-testid="button-save-rule">
                            {editingRule ? 'Update Rule' : 'Create Rule'}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Cap Amount</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {autoApprovals.map((rule) => (
                  <TableRow key={rule.id} data-testid={`row-rule-${rule.id}`}>
                    <TableCell className="font-medium">
                      {getUserName(rule.userId)}
                    </TableCell>
                    <TableCell>
                      {getCategoryName(rule.categoryId)}
                    </TableCell>
                    <TableCell>
                      {rule.capAmount ? `₹${rule.capAmount.toLocaleString()}` : 'No Limit'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={rule.mode === 'APPROVE_AND_PAY' ? 'default' : 'secondary'}>
                        {rule.mode === 'APPROVE_AND_PAY' ? 'Approve & Pay' : 'Approve'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggle(rule.id)}
                          data-testid={`button-toggle-${rule.id}`}
                        >
                          {rule.enabled ? (
                            <ToggleRight className="h-4 w-4 text-green-600" />
                          ) : (
                            <ToggleLeft className="h-4 w-4 text-gray-400" />
                          )}
                        </Button>
                        <Badge variant={rule.enabled ? 'default' : 'secondary'}>
                          {rule.enabled ? 'Enabled' : 'Disabled'}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      {new Date(rule.updatedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(rule)}
                          data-testid={`button-edit-${rule.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(rule.id)}
                          data-testid={`button-delete-${rule.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {autoApprovals.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No auto approval rules configured. Click "Add Rule" to get started.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}