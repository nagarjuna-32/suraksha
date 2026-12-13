import mongoose from 'mongoose';

export const dispatchItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  size: { type: String, required: true },
  orderedQuantity: { type: Number, required: true, min: 0 },
  dispatchedQuantity: { type: Number, required: true, min: 1 },
  remainingQuantity: { type: Number, default: 0, min: 0 }
});

const dispatchSchema = new mongoose.Schema(
  {
    dispatchNumber: { type: String, required: true, unique: true, uppercase: true },
    date: { type: Date, default: Date.now },
    invoiceId: { type: String, default: '' },
    invoiceNumber: { type: String, default: '' },
    customerId: { type: String, required: true },
    customerName: { type: String, required: true },
    customerMobile: { type: String, default: '' },
    deliveryAddress: { type: String, default: '' },
    items: [dispatchItemSchema],
    vehicleNumber: { type: String, default: '' },
    driverName: { type: String, default: '' },
    driverPhone: { type: String, default: '' },
    staffName: { type: String, default: 'Staff' },
    status: {
      type: String,
      enum: ['Pending', 'Partially Dispatched', 'Fully Dispatched', 'Cancelled'],
      default: 'Fully Dispatched'
    },
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

dispatchSchema.index({ dispatchNumber: 1, customerId: 1, date: -1 });

export const Dispatch = mongoose.model('Dispatch', dispatchSchema);
export default Dispatch;
