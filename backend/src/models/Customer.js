import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    customerId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    contactPerson: { type: String, default: '', trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true, default: '' },
    address: { type: String, required: true, trim: true },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    pincode: { type: String, default: '', trim: true },
    customerType: {
      type: String,
      required: true,
      enum: ['Retailer', 'Wholesaler', 'Distributor', 'Individual'],
      default: 'Retailer'
    },
    outstandingBalance: { type: Number, default: 0 },
    creditLimit: { type: Number, default: 50000 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

customerSchema.index({ customerId: 1, name: 1, mobile: 1 });

export const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
