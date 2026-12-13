import mongoose from 'mongoose';

export const invoiceItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  size: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 }
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, uppercase: true },
    date: { type: Date, default: Date.now },
    dueDate: { type: Date },
    customerId: { type: String, default: 'CUST-DIRECT' },
    customerName: { type: String, required: true, trim: true },
    customerMobile: { type: String, default: '', trim: true },
    customerAddress: { type: String, default: '', trim: true },
    items: [invoiceItemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
    discountAmount: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 }, // backwards compatibility
    taxRate: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, required: true, min: 0 },
    balanceAmount: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ['Paid'],
      default: 'Paid'
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'UPI', 'Card', 'Bank Transfer'],
      default: 'Cash',
      required: true
    },
    notes: { type: String, default: '' },
    createdBy: { type: String, default: 'Staff' }
  },
  { timestamps: true }
);

invoiceSchema.index({ invoiceNumber: 1, customerName: 1, date: -1 });

export const Invoice = mongoose.model('Invoice', invoiceSchema);
export default Invoice;
