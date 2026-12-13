import mongoose from 'mongoose';

const stockTransactionSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true, uppercase: true },
    date: { type: Date, default: Date.now },
    productId: { type: String, required: true },
    productName: { type: String, required: true },
    size: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: ['Production', 'Stock-In', 'Dispatch', 'Damage', 'Return', 'Adjustment']
    },
    quantity: { type: Number, required: true }, // positive for addition, negative for deduction
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    referenceId: { type: String, default: '' },
    notes: { type: String, default: '' },
    performedBy: { type: String, default: 'Staff' }
  },
  { timestamps: true }
);

stockTransactionSchema.index({ productId: 1, date: -1 });

export const StockTransaction = mongoose.model('StockTransaction', stockTransactionSchema);
export default StockTransaction;
