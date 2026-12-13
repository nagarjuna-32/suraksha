import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    size: {
      type: String,
      required: true,
      enum: ['250 ML', '500 ML', '1 Litre', '2 Litre', '5 Litre', '20 Litre Jar', 'Custom']
    },
    category: { type: String, default: 'Bottled Water' },
    price: { type: Number, required: true, min: 0 },
    costPrice: { type: Number, default: 0, min: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 100, min: 0 },
    unit: { type: String, default: 'Bottle' },
    caseUnits: { type: Number, default: 12 },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

productSchema.index({ sku: 1, name: 1 });

export const Product = mongoose.model('Product', productSchema);
export default Product;
