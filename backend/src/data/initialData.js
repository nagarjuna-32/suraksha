import bcrypt from 'bcryptjs';

const salt = bcrypt.genSaltSync(10);
const adminHashedPassword = bcrypt.hashSync('admin123', salt);
const staffHashedPassword = bcrypt.hashSync('staff123', salt);

export const initialUsers = [
  {
    id: 'USR-001',
    name: 'Rajesh Sharma',
    email: 'admin@suraksha.com',
    password: adminHashedPassword,
    role: 'admin',
    phone: '+91 98765 43210',
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z'
  },
  {
    id: 'USR-002',
    name: 'Priya Patel',
    email: 'staff@suraksha.com',
    password: staffHashedPassword,
    role: 'staff',
    phone: '+91 98765 12345',
    status: 'active',
    createdAt: '2026-01-15T10:30:00.000Z'
  },
  {
    id: 'USR-003',
    name: 'Vikram Singh',
    email: 'vikram.dispatch@suraksha.com',
    password: staffHashedPassword,
    role: 'staff',
    phone: '+91 98765 67890',
    status: 'active',
    createdAt: '2026-02-01T11:00:00.000Z'
  }
];

export const initialProducts = [
  {
    id: 'PRD-250ML',
    sku: 'AQ-250-PET',
    name: 'Suraksha Pocket 250 ML',
    size: '250 ML',
    category: 'Bottled Water',
    price: 8.0,
    costPrice: 4.2,
    stock: 3000,
    lowStockThreshold: 500,
    unit: 'Bottle',
    caseUnits: 24,
    description: 'Ultra-pure packaged water in compact size, ideal for conferences, airlines, parties, and personal travel.',
    imageUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'PRD-500ML',
    sku: 'AQ-500-PET',
    name: 'Suraksha Daily 500 ML',
    size: '500 ML',
    category: 'Bottled Water',
    price: 12.0,
    costPrice: 6.5,
    stock: 2000,
    lowStockThreshold: 400,
    unit: 'Bottle',
    caseUnits: 24,
    description: 'Everyday hydration pack. Ergonomic bottle grip, 8-stage RO+UV+Ozone purified water with vital balanced minerals.',
    imageUrl: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=600&q=80',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'PRD-1L',
    sku: 'AQ-1000-PET',
    name: 'Suraksha Prime 1 Litre',
    size: '1 Litre',
    category: 'Bottled Water',
    price: 20.0,
    costPrice: 10.0,
    stock: 1500,
    lowStockThreshold: 300,
    unit: 'Bottle',
    caseUnits: 12,
    description: 'Our most popular consumer choice for restaurants, highway travel, retail counters, and active lifestyles.',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'PRD-2L',
    sku: 'AQ-2000-PET',
    name: 'Suraksha Family 2 Litre',
    size: '2 Litre',
    category: 'Bottled Water',
    price: 35.0,
    costPrice: 18.0,
    stock: 800,
    lowStockThreshold: 150,
    unit: 'Bottle',
    caseUnits: 9,
    description: 'Convenient family bottle with integrated sturdy handle. Perfect for long drives, camping, picnics, and road trips.',
    imageUrl: 'https://images.unsplash.com/photo-1560023907-5f339617ea30?auto=format&fit=crop&w=600&q=80',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'PRD-5L',
    sku: 'AQ-5000-CAN',
    name: 'Suraksha Pantry 5 Litre',
    size: '5 Litre',
    category: 'Dispenser & Bulk',
    price: 65.0,
    costPrice: 35.0,
    stock: 500,
    lowStockThreshold: 100,
    unit: 'Can',
    caseUnits: 4,
    description: 'Square stackable food-grade pantry can with tap outlet option. Ideal for residential kitchens and clinic pantries.',
    imageUrl: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&w=600&q=80',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'PRD-20L',
    sku: 'AQ-20000-JAR',
    name: 'Suraksha BubbleTop 20 Litre Jar',
    size: '20 Litre Jar',
    category: 'Dispenser & Bulk',
    price: 80.0,
    costPrice: 38.0,
    stock: 300,
    lowStockThreshold: 50,
    unit: 'Jar',
    caseUnits: 1,
    description: 'Heavy-duty polycarbonate sanitised reusable jar for standard water dispensers in offices, schools, and hospitals.',
    imageUrl: 'https://images.unsplash.com/photo-1589365278144-c9e705f843ba?auto=format&fit=crop&w=600&q=80',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z'
  }
];

export const initialCustomers = [
  {
    id: 'CUST-1001',
    name: 'Apex Hypermarket Ltd',
    contactPerson: 'Suresh Menon',
    mobile: '+91 98450 11223',
    email: 'purchase@apexhypermarket.demo',
    address: 'Sector 14, Commercial District',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400051',
    customerType: 'Wholesaler',
    outstandingBalance: 12400.0,
    creditLimit: 50000.0,
    isActive: true,
    createdAt: '2026-01-12T10:00:00.000Z'
  },
  {
    id: 'CUST-1002',
    name: 'Metro Grand Hotel & Suites',
    contactPerson: 'Chef Anand Verma',
    mobile: '+91 98200 44556',
    email: 'stores@metrogrand.demo',
    address: '45 Marine Boulevard',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400020',
    customerType: 'Distributor',
    outstandingBalance: 5600.0,
    creditLimit: 75000.0,
    isActive: true,
    createdAt: '2026-01-15T11:20:00.000Z'
  },
  {
    id: 'CUST-1003',
    name: 'TechPark Corporate Facilities',
    contactPerson: 'Kavita Rao',
    mobile: '+91 97310 88990',
    email: 'admin@techparkfacilities.demo',
    address: 'Building 4, Electronic City Expressway',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560100',
    customerType: 'Wholesaler',
    outstandingBalance: 0.0,
    creditLimit: 100000.0,
    isActive: true,
    createdAt: '2026-01-20T14:15:00.000Z'
  },
  {
    id: 'CUST-1004',
    name: 'Green Valley Resident Welfare Association',
    contactPerson: 'Dr. P. K. Iyer',
    mobile: '+91 99100 23456',
    email: 'office@greenvalleymumbai.demo',
    address: 'Phase 2 Club House, Green Valley Enclave',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411045',
    customerType: 'Individual',
    outstandingBalance: 1600.0,
    creditLimit: 10000.0,
    isActive: true,
    createdAt: '2026-02-01T09:30:00.000Z'
  },
  {
    id: 'CUST-1005',
    name: 'Shree Balaji Mart & General Store',
    contactPerson: 'Ramesh Balaji',
    mobile: '+91 94480 67891',
    email: 'balajistore@gmail.demo',
    address: 'Main Market Square, Shop 12',
    city: 'Nashik',
    state: 'Maharashtra',
    pincode: '422001',
    customerType: 'Retailer',
    outstandingBalance: 3200.0,
    creditLimit: 25000.0,
    isActive: true,
    createdAt: '2026-02-05T16:40:00.000Z'
  }
];

export const initialInvoices = [
  {
    id: 'INV-2026-001',
    invoiceNumber: 'INV-2026-001',
    date: '2026-02-10T10:00:00.000Z',
    dueDate: '2026-02-24T10:00:00.000Z',
    customerId: 'CUST-1001',
    customerName: 'Apex Hypermarket Ltd',
    customerMobile: '+91 98450 11223',
    customerAddress: 'Sector 14, Commercial District, Mumbai',
    items: [
      {
        productId: 'PRD-1L',
        productName: 'Suraksha Prime 1 Litre',
        size: '1 Litre',
        quantity: 500,
        unitPrice: 20.0,
        total: 10000.0
      },
      {
        productId: 'PRD-500ML',
        productName: 'Suraksha Daily 500 ML',
        size: '500 ML',
        quantity: 400,
        unitPrice: 12.0,
        total: 4800.0
      }
    ],
    subtotal: 14800.0,
    discount: 400.0,
    taxRate: 18.0,
    taxAmount: 2592.0,
    grandTotal: 16992.0,
    paidAmount: 10000.0,
    balanceAmount: 6992.0,
    paymentStatus: 'Partially Paid',
    paymentMethod: 'Bank Transfer',
    notes: 'Bulk stock supply for Apex Hypermarket Central Hub.',
    createdBy: 'Priya Patel',
    createdAt: '2026-02-10T10:00:00.000Z'
  },
  {
    id: 'INV-2026-002',
    invoiceNumber: 'INV-2026-002',
    date: '2026-02-12T14:30:00.000Z',
    dueDate: '2026-02-26T14:30:00.000Z',
    customerId: 'CUST-1002',
    customerName: 'Metro Grand Hotel & Suites',
    customerMobile: '+91 98200 44556',
    customerAddress: '45 Marine Boulevard, Mumbai',
    items: [
      {
        productId: 'PRD-250ML',
        productName: 'Suraksha Pocket 250 ML',
        size: '250 ML',
        quantity: 1000,
        unitPrice: 8.0,
        total: 8000.0
      },
      {
        productId: 'PRD-1L',
        productName: 'Suraksha Prime 1 Litre',
        size: '1 Litre',
        quantity: 200,
        unitPrice: 20.0,
        total: 4000.0
      }
    ],
    subtotal: 12000.0,
    discount: 500.0,
    taxRate: 18.0,
    taxAmount: 2070.0,
    grandTotal: 13570.0,
    paidAmount: 13570.0,
    balanceAmount: 0.0,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI',
    notes: 'Banquet & room service weekly supply.',
    createdBy: 'Rajesh Sharma',
    createdAt: '2026-02-12T14:30:00.000Z'
  },
  {
    id: 'INV-2026-003',
    invoiceNumber: 'INV-2026-003',
    date: '2026-02-14T09:15:00.000Z',
    dueDate: '2026-02-28T09:15:00.000Z',
    customerId: 'CUST-1003',
    customerName: 'TechPark Corporate Facilities',
    customerMobile: '+91 97310 88990',
    customerAddress: 'Building 4, Electronic City Expressway, Bengaluru',
    items: [
      {
        productId: 'PRD-20L',
        productName: 'Suraksha BubbleTop 20 Litre Jar',
        size: '20 Litre Jar',
        quantity: 120,
        unitPrice: 80.0,
        total: 9600.0
      }
    ],
    subtotal: 9600.0,
    discount: 600.0,
    taxRate: 18.0,
    taxAmount: 1620.0,
    grandTotal: 10620.0,
    paidAmount: 10620.0,
    balanceAmount: 0.0,
    paymentStatus: 'Paid',
    paymentMethod: 'Bank Transfer',
    notes: 'Bi-weekly dispenser refills for IT park campus.',
    createdBy: 'Priya Patel',
    createdAt: '2026-02-14T09:15:00.000Z'
  },
  {
    id: 'INV-2026-004',
    invoiceNumber: 'INV-2026-004',
    date: '2026-02-14T16:00:00.000Z',
    dueDate: '2026-02-21T16:00:00.000Z',
    customerId: 'CUST-1005',
    customerName: 'Shree Balaji Mart & General Store',
    customerMobile: '+91 94480 67891',
    customerAddress: 'Main Market Square, Shop 12, Nashik',
    items: [
      {
        productId: 'PRD-1L',
        productName: 'Suraksha Prime 1 Litre',
        size: '1 Litre',
        quantity: 120,
        unitPrice: 20.0,
        total: 2400.0
      },
      {
        productId: 'PRD-500ML',
        productName: 'Suraksha Daily 500 ML',
        size: '500 ML',
        quantity: 100,
        unitPrice: 12.0,
        total: 1200.0
      }
    ],
    subtotal: 3600.0,
    discount: 100.0,
    taxRate: 18.0,
    taxAmount: 630.0,
    grandTotal: 4130.0,
    paidAmount: 0.0,
    balanceAmount: 4130.0,
    paymentStatus: 'Unpaid',
    paymentMethod: 'Cash',
    notes: 'Retail shelf replenishment.',
    createdBy: 'Vikram Singh',
    createdAt: '2026-02-14T16:00:00.000Z'
  }
];

export const initialDispatches = [
  {
    id: 'DSP-2026-001',
    dispatchNumber: 'DSP-2026-001',
    date: '2026-02-10T11:30:00.000Z',
    invoiceId: 'INV-2026-001',
    invoiceNumber: 'INV-2026-001',
    customerId: 'CUST-1001',
    customerName: 'Apex Hypermarket Ltd',
    customerMobile: '+91 98450 11223',
    deliveryAddress: 'Sector 14, Commercial District, Mumbai',
    items: [
      {
        productId: 'PRD-1L',
        productName: 'Suraksha Prime 1 Litre',
        size: '1 Litre',
        orderedQuantity: 500,
        dispatchedQuantity: 500,
        remainingQuantity: 0
      },
      {
        productId: 'PRD-500ML',
        productName: 'Suraksha Daily 500 ML',
        size: '500 ML',
        orderedQuantity: 400,
        dispatchedQuantity: 250,
        remainingQuantity: 150
      }
    ],
    vehicleNumber: 'MH-02-CQ-8812',
    driverName: 'Sanjay Yadav',
    driverPhone: '+91 98111 22334',
    staffName: 'Vikram Singh',
    status: 'Partially Dispatched',
    notes: 'Remaining 150 units of 500ML scheduled for next route batch.',
    createdAt: '2026-02-10T11:30:00.000Z'
  },
  {
    id: 'DSP-2026-002',
    dispatchNumber: 'DSP-2026-002',
    date: '2026-02-12T16:00:00.000Z',
    invoiceId: 'INV-2026-002',
    invoiceNumber: 'INV-2026-002',
    customerId: 'CUST-1002',
    customerName: 'Metro Grand Hotel & Suites',
    customerMobile: '+91 98200 44556',
    deliveryAddress: '45 Marine Boulevard, Mumbai',
    items: [
      {
        productId: 'PRD-250ML',
        productName: 'Suraksha Pocket 250 ML',
        size: '250 ML',
        orderedQuantity: 1000,
        dispatchedQuantity: 1000,
        remainingQuantity: 0
      },
      {
        productId: 'PRD-1L',
        productName: 'Suraksha Prime 1 Litre',
        size: '1 Litre',
        orderedQuantity: 200,
        dispatchedQuantity: 200,
        remainingQuantity: 0
      }
    ],
    vehicleNumber: 'MH-01-BK-4509',
    driverName: 'Mahesh Goud',
    driverPhone: '+91 98333 44556',
    staffName: 'Vikram Singh',
    status: 'Fully Dispatched',
    notes: 'Delivered directly to hotel receiving bay. Receiver sign verified.',
    createdAt: '2026-02-12T16:00:00.000Z'
  },
  {
    id: 'DSP-2026-003',
    dispatchNumber: 'DSP-2026-003',
    date: '2026-02-14T10:30:00.000Z',
    invoiceId: 'INV-2026-003',
    invoiceNumber: 'INV-2026-003',
    customerId: 'CUST-1003',
    customerName: 'TechPark Corporate Facilities',
    customerMobile: '+91 97310 88990',
    deliveryAddress: 'Building 4, Electronic City Expressway, Bengaluru',
    items: [
      {
        productId: 'PRD-20L',
        productName: 'Suraksha BubbleTop 20 Litre Jar',
        size: '20 Litre Jar',
        orderedQuantity: 120,
        dispatchedQuantity: 120,
        remainingQuantity: 0
      }
    ],
    vehicleNumber: 'KA-05-AA-7201',
    driverName: 'Ravi Kumar',
    driverPhone: '+91 98444 55667',
    staffName: 'Priya Patel',
    status: 'Fully Dispatched',
    notes: '120 empty return jars collected and inspected.',
    createdAt: '2026-02-14T10:30:00.000Z'
  }
];

export const initialPayments = [
  {
    id: 'PAY-2026-001',
    paymentReceiptNumber: 'PAY-2026-001',
    date: '2026-02-10T10:15:00.000Z',
    invoiceId: 'INV-2026-001',
    invoiceNumber: 'INV-2026-001',
    customerId: 'CUST-1001',
    customerName: 'Apex Hypermarket Ltd',
    amount: 10000.0,
    paymentMethod: 'Bank Transfer',
    referenceNumber: 'NEFT-88901234',
    notes: 'Advance installment for order INV-2026-001.',
    recordedBy: 'Priya Patel',
    createdAt: '2026-02-10T10:15:00.000Z'
  },
  {
    id: 'PAY-2026-002',
    paymentReceiptNumber: 'PAY-2026-002',
    date: '2026-02-12T14:45:00.000Z',
    invoiceId: 'INV-2026-002',
    invoiceNumber: 'INV-2026-002',
    customerId: 'CUST-1002',
    customerName: 'Metro Grand Hotel & Suites',
    amount: 13570.0,
    paymentMethod: 'UPI',
    referenceNumber: 'UPI-7766129845',
    notes: 'Full invoice settlement via corporate UPI QR.',
    recordedBy: 'Rajesh Sharma',
    createdAt: '2026-02-12T14:45:00.000Z'
  },
  {
    id: 'PAY-2026-003',
    paymentReceiptNumber: 'PAY-2026-003',
    date: '2026-02-14T09:30:00.000Z',
    invoiceId: 'INV-2026-003',
    invoiceNumber: 'INV-2026-003',
    customerId: 'CUST-1003',
    customerName: 'TechPark Corporate Facilities',
    amount: 10620.0,
    paymentMethod: 'Bank Transfer',
    referenceNumber: 'RTGS-99014523',
    notes: 'Paid within 30 min of delivery receipt verification.',
    recordedBy: 'Priya Patel',
    createdAt: '2026-02-14T09:30:00.000Z'
  }
];

export const initialStockTransactions = [
  {
    id: 'STX-001',
    date: '2026-02-01T08:00:00.000Z',
    productId: 'PRD-250ML',
    productName: 'Suraksha Pocket 250 ML',
    size: '250 ML',
    type: 'Production',
    quantity: 4000,
    previousStock: 0,
    newStock: 4000,
    referenceId: 'BATCH-2026-02A',
    notes: 'Automated line bottling production run #02A',
    performedBy: 'Plant Supervisor'
  },
  {
    id: 'STX-002',
    date: '2026-02-01T08:00:00.000Z',
    productId: 'PRD-500ML',
    productName: 'Suraksha Daily 500 ML',
    size: '500 ML',
    type: 'Production',
    quantity: 2250,
    previousStock: 0,
    newStock: 2250,
    referenceId: 'BATCH-2026-02B',
    notes: 'Production run #02B - mineral dosing verification passed',
    performedBy: 'Plant Supervisor'
  },
  {
    id: 'STX-003',
    date: '2026-02-01T08:00:00.000Z',
    productId: 'PRD-1L',
    productName: 'Suraksha Prime 1 Litre',
    size: '1 Litre',
    type: 'Production',
    quantity: 2200,
    previousStock: 0,
    newStock: 2200,
    referenceId: 'BATCH-2026-02C',
    notes: 'Production run #02C - 1L PET standard bottling line',
    performedBy: 'Plant Supervisor'
  },
  {
    id: 'STX-004',
    date: '2026-02-01T08:00:00.000Z',
    productId: 'PRD-20L',
    productName: 'Suraksha BubbleTop 20 Litre Jar',
    size: '20 Litre Jar',
    type: 'Production',
    quantity: 420,
    previousStock: 0,
    newStock: 420,
    referenceId: 'BATCH-2026-02D',
    notes: '5-stage thermal jet wash & robotic fill 20L jars',
    performedBy: 'Plant Supervisor'
  },
  {
    id: 'STX-005',
    date: '2026-02-10T11:30:00.000Z',
    productId: 'PRD-1L',
    productName: 'Suraksha Prime 1 Litre',
    size: '1 Litre',
    type: 'Dispatch',
    quantity: -500,
    previousStock: 2200,
    newStock: 1700,
    referenceId: 'DSP-2026-001',
    notes: 'Dispatched to Apex Hypermarket Ltd',
    performedBy: 'Vikram Singh'
  },
  {
    id: 'STX-006',
    date: '2026-02-10T11:30:00.000Z',
    productId: 'PRD-500ML',
    productName: 'Suraksha Daily 500 ML',
    size: '500 ML',
    type: 'Dispatch',
    quantity: -250,
    previousStock: 2250,
    newStock: 2000,
    referenceId: 'DSP-2026-001',
    notes: 'Dispatched partial batch to Apex Hypermarket Ltd',
    performedBy: 'Vikram Singh'
  },
  {
    id: 'STX-007',
    date: '2026-02-12T16:00:00.000Z',
    productId: 'PRD-250ML',
    productName: 'Suraksha Pocket 250 ML',
    size: '250 ML',
    type: 'Dispatch',
    quantity: -1000,
    previousStock: 4000,
    newStock: 3000,
    referenceId: 'DSP-2026-002',
    notes: 'Dispatched to Metro Grand Hotel & Suites',
    performedBy: 'Vikram Singh'
  },
  {
    id: 'STX-008',
    date: '2026-02-12T16:00:00.000Z',
    productId: 'PRD-1L',
    productName: 'Suraksha Prime 1 Litre',
    size: '1 Litre',
    type: 'Dispatch',
    quantity: -200,
    previousStock: 1700,
    newStock: 1500,
    referenceId: 'DSP-2026-002',
    notes: 'Dispatched to Metro Grand Hotel & Suites',
    performedBy: 'Vikram Singh'
  },
  {
    id: 'STX-009',
    date: '2026-02-14T10:30:00.000Z',
    productId: 'PRD-20L',
    productName: 'Suraksha BubbleTop 20 Litre Jar',
    size: '20 Litre Jar',
    type: 'Dispatch',
    quantity: -120,
    previousStock: 420,
    newStock: 300,
    referenceId: 'DSP-2026-003',
    notes: 'Dispatched to TechPark Corporate Facilities',
    performedBy: 'Priya Patel'
  }
];

export const initialBusinessSettings = {
  companyName: 'Suraksha Beverages & Packaged Drinking Water',
  tradeName: 'Suraksha India Pvt Ltd',
  tagline: 'Pure Water. Trusted Quality. Every Drop Matters.',
  logo: '/logo.svg',
  phone: '+91 98765 43210',
  secondaryPhone: '+91 98765 00000',
  email: 'contact@surakshabeverages.demo',
  supportEmail: 'orders@surakshabeverages.demo',
  address: 'Plot 42, Crystal Springs Industrial Corridor, Sector 9',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400705',
  gstin: '27AABCU9603R1ZM',
  fssaiLicense: '11521018000412 (Placeholder for demonstration)',
  currency: '₹',
  taxRateDefault: 18.0,
  invoicePrefix: 'INV-2026-',
  dispatchPrefix: 'DSP-2026-',
  bankDetails: {
    accountName: 'Suraksha Beverages Pvt Ltd',
    accountNumber: '992010200034567',
    ifsc: 'HDFC0001234',
    bankName: 'HDFC Bank, Crystal Park Branch',
    upiId: 'suraksha@hdfcbank'
  }
};
