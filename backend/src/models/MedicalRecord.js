import mongoose from 'mongoose';

const medicalRecordSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    type: { type: String, enum: ['vital', 'treatment', 'medication', 'note'], required: true },
    title: { type: String, required: true },
    details: { type: mongoose.Schema.Types.Mixed },
    recordedBy: { type: String },
  },
  { timestamps: true }
);

export const MedicalRecord = mongoose.model('MedicalRecord', medicalRecordSchema);
