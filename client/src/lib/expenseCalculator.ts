import { Category, LineItem, Budget, PolicyRule } from '@shared/expenseSchema';

export class ExpenseCalculator {
  static calculateLineItemTotal(
    quantity: number,
    unitPrice: number,
    taxRate: number = 0,
    tdsRate: number = 0
  ): { subtotal: number; taxAmount: number; tdsAmount: number; total: number } {
    const subtotal = quantity * unitPrice;
    const taxAmount = (subtotal * taxRate) / 100;
    const tdsAmount = (subtotal * tdsRate) / 100;
    const total = subtotal + taxAmount - tdsAmount;
    
    return { subtotal, taxAmount, tdsAmount, total };
  }

  static calculateExpenseTotal(lineItems: LineItem[]): {
    subtotal: number;
    taxAmount: number;
    tdsAmount: number;
    total: number;
  } {
    return lineItems.reduce(
      (acc, item) => ({
        subtotal: acc.subtotal + (item.quantity * item.unitPrice),
        taxAmount: acc.taxAmount + ((item.quantity * item.unitPrice * item.taxRate) / 100),
        tdsAmount: acc.tdsAmount + ((item.quantity * item.unitPrice * (item.tdsRate || 0)) / 100),
        total: acc.total + item.total
      }),
      { subtotal: 0, taxAmount: 0, tdsAmount: 0, total: 0 }
    );
  }

  static checkPolicyViolations(
    amount: number,
    category: Category,
    hasReceipt: boolean = false
  ): { violations: string[]; warnings: string[] } {
    const violations: string[] = [];
    const warnings: string[] = [];

    category.policyRules.forEach(rule => {
      if (rule.if.maxPerBill && amount > rule.if.maxPerBill) {
        violations.push(`Amount exceeds maximum per bill limit of ₹${rule.if.maxPerBill.toLocaleString()}`);
      }
      
      if (rule.if.receiptRequired && !hasReceipt) {
        violations.push(`Receipt is required for ${category.name} expenses`);
      }
      
      if (rule.if.maxPerDay && amount > rule.if.maxPerDay) {
        warnings.push(`Amount exceeds daily limit of ₹${rule.if.maxPerDay.toLocaleString()}`);
      }
    });

    return { violations, warnings };
  }

  static calculateBudgetUtilization(
    categoryId: string,
    costCenterId: string,
    budgets: Budget[],
    newAmount: number = 0
  ): { 
    budget?: Budget; 
    utilization: number; 
    remaining: number; 
    alert: 'none' | 'warning' | 'critical' 
  } {
    const budget = budgets.find(b => 
      b.categoryId === categoryId && b.costCenterId === costCenterId
    );

    if (!budget) {
      return { utilization: 0, remaining: 0, alert: 'none' };
    }

    const totalSpent = (budget.spent || 0) + newAmount;
    const utilization = (totalSpent / budget.amount) * 100;
    const remaining = budget.amount - totalSpent;

    let alert: 'none' | 'warning' | 'critical' = 'none';
    if (utilization >= 100 && budget.alert100) {
      alert = 'critical';
    } else if (utilization >= 80 && budget.alert80) {
      alert = 'warning';
    }

    return { budget, utilization, remaining, alert };
  }

  static calculateMileageAmount(kilometers: number, category: Category): number {
    const mileageRule = category.policyRules.find(rule => rule.if.mileageRatePerKm);
    if (!mileageRule) return 0;
    
    return kilometers * (mileageRule.if.mileageRatePerKm || 0);
  }

  static calculatePerDiem(
    days: number,
    cityClass: 'A' | 'B',
    category: Category
  ): number {
    const perDiemRule = category.policyRules.find(rule => rule.if.perDiem);
    if (!perDiemRule || !perDiemRule.if.perDiem) return 0;
    
    const rate = cityClass === 'A' 
      ? perDiemRule.if.perDiem.cityClassA 
      : perDiemRule.if.perDiem.cityClassB;
    
    return days * rate;
  }

  static evaluateInlineCalculation(expression: string): number {
    // Simple calculator for expressions like "3*499" or "1500+200"
    try {
      // Remove any non-numeric, operator, or decimal characters for security
      const sanitized = expression.replace(/[^0-9+\-*/.() ]/g, '');
      if (sanitized !== expression) {
        throw new Error('Invalid characters in expression');
      }
      
      // Use Function constructor instead of eval for safer evaluation
      const result = new Function('return ' + sanitized)();
      return typeof result === 'number' && !isNaN(result) ? result : 0;
    } catch {
      return 0;
    }
  }

  static formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  }

  static generateExpenseNumber(type: string): string {
    const timestamp = Date.now().toString().slice(-6);
    const typePrefix = type.substring(0, 3).toUpperCase();
    return `${typePrefix}-${timestamp}`;
  }
}