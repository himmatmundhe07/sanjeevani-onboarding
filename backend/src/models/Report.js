import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    title: { type: String, required: true },
    category: { type: String },
    fileUrl: { type: String, required: true },
    mimeType: { type: String },
  },
  { timestamps: true }
);

export const Report = mongoose.model('Report', reportSchema);
