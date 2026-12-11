import mongoose from 'mongoose';

const bedSchema = new mongoose.Schema(
  {
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    ward: { type: String, required: true },
    bedNumber: { type: String, required: true },
    type: { type: String, enum: ['general', 'icu', 'emergency', 'private'], default: 'general' },
    isOccupied: { type: Boolean, default: false },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', default: null },
  },
  { timestamps: true }
);

export const Bed = mongoose.model('Bed', bedSchema);
