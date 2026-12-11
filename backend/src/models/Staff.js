import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema(
  {
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    name: { type: String, required: true },
    role: { type: String, required: true },
    specialization: { type: String },
    phone: { type: String },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Staff = mongoose.model('Staff', staffSchema);
