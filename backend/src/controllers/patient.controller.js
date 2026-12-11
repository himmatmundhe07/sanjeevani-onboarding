import { Patient } from '../models/Patient.js';
import { MedicalRecord } from '../models/MedicalRecord.js';
import { Report } from '../models/Report.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) throw new ApiError(404, 'Patient profile not found');
  res.json(new ApiResponse(200, patient));
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOneAndUpdate(
    { userId: req.user._id },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!patient) throw new ApiError(404, 'Patient profile not found');
  res.json(new ApiResponse(200, patient, 'Profile updated'));
});

export const getMyRecords = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) throw new ApiError(404, 'Patient profile not found');
  const records = await MedicalRecord.find({ patientId: patient._id }).sort({ createdAt: -1 });
  res.json(new ApiResponse(200, records));
});

export const getMyReports = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) throw new ApiError(404, 'Patient profile not found');
  const reports = await Report.find({ patientId: patient._id }).sort({ createdAt: -1 });
  res.json(new ApiResponse(200, reports));
});

export const uploadReport = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) throw new ApiError(404, 'Patient profile not found');
  if (!req.file) throw new ApiError(400, 'Report file is required');

  const report = await Report.create({
    patientId: patient._id,
    title: req.body.title || req.file.originalname,
    category: req.body.category || 'general',
    fileUrl: `/uploads/${req.file.filename}`,
    mimeType: req.file.mimetype,
  });

  res.status(201).json(new ApiResponse(201, report, 'Report uploaded'));
});
