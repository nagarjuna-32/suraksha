import mongoose from 'mongoose';

const businessSettingsSchema = new mongoose.Schema(
  {
    companyName: { type: String, default: 'Suraksha Beverages & Packaged Drinking Water' },
    tradeName: { type: String, default: 'Suraksha India Pvt Ltd' },
    tagline: { type: String, default: 'Pure Water. Trusted Quality. Every Drop Matters.' },
    logo: { type: String, default: '/logo.svg' },
    phone: { type: String, default: '+91 98765 43210' },
    secondaryPhone: { type: String, default: '+91 98765 00000' },
    email: { type: String, default: 'contact@surakshabeverages.demo' },
    supportEmail: { type: String, default: 'orders@surakshabeverages.demo' },
    address: { type: String, default: 'Plot 42, Crystal Springs Industrial Corridor, Sector 9' },
    city: { type: String, default: 'Mumbai' },
    state: { type: String, default: 'Maharashtra' },
    pincode: { type: String, default: '400705' },
    gstin: { type: String, default: '27AABCU9603R1ZM' },
    fssaiLicense: { type: String, default: '11521018000412 (Placeholder for demonstration)' },
    currency: { type: String, default: '₹' },
    taxRateDefault: { type: Number, default: 18.0 },
    invoicePrefix: { type: String, default: 'INV-2026-' },
    dispatchPrefix: { type: String, default: 'DSP-2026-' },
    bankDetails: {
      accountName: { type: String, default: 'Suraksha Beverages Pvt Ltd' },
      accountNumber: { type: String, default: '992010200034567' },
      ifsc: { type: String, default: 'HDFC0001234' },
      bankName: { type: String, default: 'HDFC Bank, Crystal Park Branch' },
      upiId: { type: String, default: 'suraksha@hdfcbank' }
    }
  },
  { timestamps: true }
);

export const BusinessSettings = mongoose.model('BusinessSettings', businessSettingsSchema);
export default BusinessSettings;
