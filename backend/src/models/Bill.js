import mongoose from 'mongoose';

const billSchema = new mongoose.Schema(
  {
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    items: [
      {
        description: String,
        amount: Number,
      },
    ],
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['unpaid', 'paid', 'partial'], default: 'unpaid' },
  },
  { timestamps: true }
);

export const Bill = mongoose.model('Bill', billSchema);
