import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema(
  {
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    itemName: { type: String, required: true },
    category: { type: String },
    quantity: { type: Number, default: 0 },
    unit: { type: String, default: 'units' },
    reorderLevel: { type: Number, default: 10 },
  },
  { timestamps: true }
);

export const Inventory = mongoose.model('Inventory', inventorySchema);
