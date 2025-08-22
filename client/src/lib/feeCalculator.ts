import { 
  FeeSchemaConfig, 
  FeeHead, 
  FeeRule, 
  Payer, 
  FeeInvoice, 
  LateFeePolicy 
} from "@shared/feeSchema";

// Fee calculation engine
export class FeeCalculator {
  private schema: FeeSchemaConfig;
  private payer: Payer;

  constructor(schema: FeeSchemaConfig, payer: Payer) {
    this.schema = schema;
    this.payer = payer;
  }

  // Check if a fee head applies to the current payer
  private doesFeeHeadApply(feeHead: FeeHead): boolean {
    // Check visibility
    if (!feeHead.visibility.includes(this.payer.type)) {
      return false;
    }

    // Check appliesTo conditions
    if (feeHead.appliesTo) {
      const { classes, sections, campus, hostel, transport, tags } = feeHead.appliesTo;

      if (classes && this.payer.class && !classes.includes(this.payer.class)) {
        return false;
      }

      if (sections && this.payer.section && !sections.includes(this.payer.section)) {
        return false;
      }

      if (campus && this.payer.campus && !campus.includes(this.payer.campus)) {
        return false;
      }

      if (hostel !== undefined && this.payer.hostel !== hostel) {
        return false;
      }

      if (transport !== undefined && this.payer.transport !== transport) {
        return false;
      }

      if (tags && tags.length > 0) {
        const hasRequiredTag = tags.some(tag => this.payer.tags.includes(tag));
        if (!hasRequiredTag) {
          return false;
        }
      }
    }

    return true;
  }

  // Check if a rule condition matches the payer
  private doesRuleMatch(rule: FeeRule): boolean {
    const condition = rule.if;

    if (condition.class && this.payer.class !== condition.class) {
      return false;
    }

    if (condition.section && this.payer.section !== condition.section) {
      return false;
    }

    if (condition.campus && this.payer.campus !== condition.campus) {
      return false;
    }

    if (condition.hostel !== undefined && this.payer.hostel !== condition.hostel) {
      return false;
    }

    if (condition.transport !== undefined && this.payer.transport !== condition.transport) {
      return false;
    }

    if (condition.staffType && this.payer.staffType !== condition.staffType) {
      return false;
    }

    if (condition.scholarshipTier && this.payer.scholarshipTier !== condition.scholarshipTier) {
      return false;
    }

    if (condition.tags && condition.tags.length > 0) {
      const hasRequiredTag = condition.tags.some(tag => this.payer.tags.includes(tag));
      if (!hasRequiredTag) {
        return false;
      }
    }

    return true;
  }

  // Calculate amount for a fee head
  private calculateFeeHeadAmount(feeHead: FeeHead): number {
    let baseAmount = 0;

    switch (feeHead.chargeType) {
      case "FLAT":
        baseAmount = feeHead.amount || 0;
        break;
      case "PER_UNIT":
        // For demo, assume 1 unit. In real app, this would come from payer data
        baseAmount = feeHead.amountPerUnit || 0;
        break;
      case "PERCENT":
        // Would need base amount calculation
        baseAmount = feeHead.amount || 0;
        break;
      case "PER_DAY":
        // Would need day calculation
        baseAmount = feeHead.amount || 0;
        break;
    }

    // Apply rules
    const matchingRules = this.schema.rules.filter(rule => 
      this.doesRuleMatch(rule) && 
      (!rule.then.appliesToHeads || rule.then.appliesToHeads.includes(feeHead.id))
    );

    // Sort rules by priority
    matchingRules.sort((a, b) => (a.priority || 0) - (b.priority || 0));

    let finalAmount = baseAmount;

    for (const rule of matchingRules) {
      const action = rule.then;

      if (action.setAmount && action.setAmount.headId === feeHead.id) {
        finalAmount = action.setAmount.amount;
      }

      if (action.waivePercent) {
        finalAmount = finalAmount * (1 - action.waivePercent / 100);
      }

      if (action.capAmount && finalAmount > action.capAmount) {
        finalAmount = action.capAmount;
      }
    }

    return Math.round(finalAmount);
  }

  // Calculate tax amount
  private calculateTaxAmount(baseAmount: number, feeHead: FeeHead): number {
    if (!feeHead.taxable || !feeHead.taxRate) {
      return 0;
    }
    return Math.round(baseAmount * feeHead.taxRate);
  }

  // Calculate late fee
  private calculateLateFee(dueDate: string, currentDate: string = new Date().toISOString().split('T')[0]): number {
    const due = new Date(dueDate);
    const current = new Date(currentDate);
    const policy = this.schema.lateFeePolicy;

    if (current <= due) {
      return 0;
    }

    const daysOverdue = Math.floor((current.getTime() - due.getTime()) / (24 * 60 * 60 * 1000));
    
    if (daysOverdue <= policy.startAfterDays) {
      return 0;
    }

    const applicableDays = daysOverdue - policy.startAfterDays;
    const lateFee = applicableDays * policy.perDay;

    return Math.min(lateFee, policy.cap);
  }

  // Generate invoice for the payer
  generateInvoice(
    invoiceDate: string = new Date().toISOString().split('T')[0],
    dueDate: string = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    existingPayments: { [headId: string]: number } = {}
  ): FeeInvoice {
    const applicableFeeHeads = this.schema.feeHeads.filter(head => this.doesFeeHeadApply(head));
    
    // Sort by priority
    applicableFeeHeads.sort((a, b) => a.priority - b.priority);

    const invoiceLines = applicableFeeHeads.map(feeHead => {
      const baseAmount = this.calculateFeeHeadAmount(feeHead);
      const taxAmount = this.calculateTaxAmount(baseAmount, feeHead);
      const lateFeeAmount = this.calculateLateFee(dueDate);
      const totalAmount = baseAmount + taxAmount + lateFeeAmount;
      const paid = existingPayments[feeHead.id] || 0;
      const outstanding = Math.max(0, totalAmount - paid);

      let status: "pending" | "partial" | "paid" | "waived" = "pending";
      if (paid >= totalAmount) {
        status = "paid";
      } else if (paid > 0) {
        status = "partial";
      }

      return {
        headId: feeHead.id,
        headName: feeHead.name,
        category: feeHead.category,
        baseAmount,
        taxAmount,
        lateFeeAmount,
        discountAmount: 0,
        totalAmount,
        paid,
        outstanding,
        status,
        dueDate,
        optional: feeHead.optional,
      };
    });

    const subtotal = invoiceLines.reduce((sum, line) => sum + line.baseAmount, 0);
    const taxTotal = invoiceLines.reduce((sum, line) => sum + line.taxAmount, 0);
    const lateFeeTotal = invoiceLines.reduce((sum, line) => sum + line.lateFeeAmount, 0);
    const discountTotal = 0;
    const grandTotal = subtotal + taxTotal + lateFeeTotal - discountTotal;
    const paidTotal = invoiceLines.reduce((sum, line) => sum + line.paid, 0);
    const outstandingTotal = grandTotal - paidTotal;

    let invoiceStatus: "pending" | "partial" | "paid" | "overdue" = "pending";
    if (paidTotal >= grandTotal) {
      invoiceStatus = "paid";
    } else if (paidTotal > 0) {
      invoiceStatus = "partial";
    } else if (new Date() > new Date(dueDate)) {
      invoiceStatus = "overdue";
    }

    return {
      id: `INV-${this.payer.id}-${Date.now()}`,
      payerId: this.payer.id,
      invoiceNumber: `INV/${new Date().getFullYear()}/${Date.now()}`,
      invoiceDate,
      dueDate,
      session: "2025-26",
      lines: invoiceLines,
      subtotal,
      taxTotal,
      lateFeeTotal,
      discountTotal,
      grandTotal,
      paidTotal,
      outstandingTotal,
      status: invoiceStatus,
    };
  }

  // Get applicable fee heads for the payer
  getApplicableFeeHeads(): FeeHead[] {
    return this.schema.feeHeads.filter(head => this.doesFeeHeadApply(head));
  }

  // Get matching rules for the payer
  getMatchingRules(): FeeRule[] {
    return this.schema.rules.filter(rule => this.doesRuleMatch(rule));
  }
}

// Utility functions for calculator expressions
export function evaluateCalculatorExpression(expression: string): number {
  // Simple calculator that supports basic arithmetic
  // In production, use a proper expression parser
  try {
    // Remove any non-numeric and basic operator characters for security
    const sanitized = expression.replace(/[^0-9+\-*/.() ]/g, '');
    
    // Use Function constructor to evaluate (safer than eval in this controlled context)
    const result = new Function(`return ${sanitized}`)();
    
    return typeof result === 'number' && !isNaN(result) ? Math.round(result) : 0;
  } catch {
    return 0;
  }
}

// Format currency for Indian Rupee
export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

// Format date for Indian format
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

// Calculate payment allocation
export function calculatePaymentAllocation(
  totalAmount: number,
  feeLines: Array<{ headId: string; outstanding: number; priority: number }>,
  allocationOrder: 'oldest' | 'priority' = 'priority'
): Array<{ headId: string; amount: number }> {
  let remainingAmount = totalAmount;
  const allocations: Array<{ headId: string; amount: number }> = [];

  // Sort based on allocation order
  const sortedLines = [...feeLines].sort((a, b) => {
    if (allocationOrder === 'priority') {
      return a.priority - b.priority;
    }
    return 0; // For 'oldest', would need due date comparison
  });

  for (const line of sortedLines) {
    if (remainingAmount <= 0) break;

    const allocationAmount = Math.min(remainingAmount, line.outstanding);
    if (allocationAmount > 0) {
      allocations.push({
        headId: line.headId,
        amount: allocationAmount,
      });
      remainingAmount -= allocationAmount;
    }
  }

  return allocations;
}