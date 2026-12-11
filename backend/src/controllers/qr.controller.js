import { Patient } from '../models/Patient.js';
import { QRScanLog } from '../models/QRScanLog.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPublicQRProfile = asyncHandler(async (req, res) => {
  const { patientId } = req.params;
  const patient = await Patient.findOne({
    $or: [{ qrToken: patientId }, ...(patientId.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: patientId }] : [])],
  }).select('fullName bloodGroup allergies chronicConditions emergencyContact gender dateOfBirth');

  if (!patient) throw new ApiError(404, 'Patient QR profile not found');

  await QRScanLog.create({
    patientId: patient._id,
    ipAddress: req.ip,
  });

  res.json(new ApiResponse(200, patient));
});
