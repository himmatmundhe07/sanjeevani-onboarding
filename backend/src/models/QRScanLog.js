import mongoose from 'mongoose';

const qrScanLogSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    scannedByHospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    ipAddress: { type: String },
  },
  { timestamps: true }
);

export const QRScanLog = mongoose.model('QRScanLog', qrScanLogSchema);
