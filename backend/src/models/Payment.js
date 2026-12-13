import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    paymentReceiptNumber: { type: String, required: true, unique: true, uppercase: true },
    date: { type: Date, default: Date.now },
    invoiceId: { type: String, default: '' },
    invoiceNumber: { type: String, default: '' },
    customerId: { type: String, default: 'CUST-DIRECT' },
    customerName: { type: String, required: true },
    amount: { type: Number, required: true, min: 0.01 },
    paymentMethod: {
      type: String,
      required: true,
      enum: ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque']
    },
    referenceNumber: { type: String, default: '' },
    notes: { type: String, default: '' },
    recordedBy: { type: String, default: 'Staff' }
  },
  { timestamps: true }
);

paymentSchema.index({ paymentReceiptNumber: 1, customerId: 1, date: -1 });

export const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
