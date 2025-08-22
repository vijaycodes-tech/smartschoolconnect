# Fee Component Management Examples

## Adding New Fee Components

### Example 1: Uniform Fee for Primary Classes
```typescript
{
  id: "UNIFORM_PRIMARY",
  name: "Primary Uniform Fee",
  code: "UF001", 
  category: "Others",
  chargeType: "FLAT",
  amount: 1500,
  taxable: false,
  optional: false,
  visibility: ["Student"],
  appliesTo: { 
    classes: ["LKG", "UKG", "1A", "2A", "3A"] 
  },
  effectiveFrom: "2025-04-01",
  priority: 35,
  glCode: "4010",
}
```

### Example 2: Computer Lab Fee (Per Hour)
```typescript
{
  id: "COMPUTER_LAB",
  name: "Computer Lab Sessions",
  code: "CL001",
  category: "Academics", 
  chargeType: "PER_UNIT",
  unitLabel: "hours",
  amountPerUnit: 150,
  taxable: false,
  optional: true,
  visibility: ["Student"],
  appliesTo: { 
    classes: ["9A", "10A", "11A", "12A"] 
  },
  effectiveFrom: "2025-04-01",
  priority: 32,
}
```

### Example 3: Medical Insurance (Annual)
```typescript
{
  id: "MEDICAL_INSURANCE",
  name: "Student Medical Insurance", 
  code: "MI001",
  category: "Medical",
  chargeType: "FLAT",
  amount: 5000,
  taxable: true,
  taxRate: 0.18,
  optional: true,
  visibility: ["Student"],
  // Applies to all classes (no appliesTo restriction)
  effectiveFrom: "2025-04-01",
  priority: 45,
}
```

## Deleting Fee Components

### Method 1: Through Interface
1. Go to Financial Dashboard
2. Click "Manage Fee Heads" 
3. Find the fee head to delete
4. Click "Delete" button
5. Confirm deletion

### Method 2: Schema Edit
Remove the fee head object from `feeHeads` array in `shared/feeSchema.ts`

## Class-Level Assignment

### Automatic Application
When you set `appliesTo.classes: ["10A", "10B"]`, the fee automatically appears for ALL students in those classes.

### Bulk Class Assignment Example
```typescript
// Add Stationery Fee for all primary classes
{
  id: "STATIONERY", 
  name: "Stationery Fee",
  amount: 800,
  appliesTo: { 
    classes: ["LKG", "UKG", "1A", "2A", "3A", "4A", "5A"] 
  }
}
```

### Conditional Class Rules
```typescript
// 10% discount for primary classes on stationery
{
  id: "PRIMARY_STATIONERY_DISCOUNT",
  name: "Primary Stationery Discount",
  if: { 
    class: "LKG" // Can also use arrays: classes: ["LKG", "UKG"]
  },
  then: { 
    waivePercent: 10, 
    appliesToHeads: ["STATIONERY"] 
  }
}
```

## Advanced Fee Configuration

### Conditional Fees Based on Services
```typescript
{
  id: "TRANSPORT_INSURANCE",
  name: "Transport Insurance",
  amount: 1200,
  appliesTo: { 
    transport: true, // Only students using transport
    classes: ["1A", "2A", "3A"] // Only junior classes
  }
}
```

### Hostel-Specific Fees
```typescript
{
  id: "HOSTEL_WIFI", 
  name: "Hostel WiFi Charges",
  chargeType: "PER_UNIT",
  unitLabel: "months",
  amountPerUnit: 300,
  appliesTo: { 
    hostel: true // Only hostel residents
  }
}
```

### Staff Discount Rules
```typescript
{
  id: "STAFF_CHILD_DISCOUNT",
  name: "Staff Child 30% Discount",
  if: { 
    staffType: "Teacher" 
  },
  then: { 
    waivePercent: 30,
    appliesToHeads: ["TUITION", "LIBRARY", "LAB"] 
  }
}
```

## Real-World Implementation Workflow

### Step 1: Add Fee Head
```
Navigate to /fee-head-management → Add Fee Head → Configure details
```

### Step 2: Set Class Application
```
Class Assignment Tab → Select classes → Apply to selected fee heads
```

### Step 3: Test Payment Collection
```
Financial Dashboard → Fee Collection Tab → Select student → Verify fees appear
```

### Step 4: Verify Rules
```
Check if scholarships, discounts, and conditions apply correctly
```

## Payment Allocation Logic

### Priority-Based Allocation
```
Auto Allocate → Priority Order:
1. Tuition (Priority 10)
2. Transport (Priority 15) 
3. Hostel (Priority 20)
4. Mess (Priority 21)
5. Library (Priority 30)
6. Lab (Priority 31)
7. Exam (Priority 32)
8. Sports (Priority 40)
9. Miscellaneous (Priority 50)
```

### Manual Allocation
```
Enter amounts for each fee head individually → System updates totals automatically
```