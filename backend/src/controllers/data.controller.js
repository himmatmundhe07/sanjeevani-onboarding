import { Hospital } from '../models/Hospital.js';
import { Patient } from '../models/Patient.js';
import { Appointment } from '../models/Appointment.js';
import { MedicalRecord } from '../models/MedicalRecord.js';
import { Report } from '../models/Report.js';
import { Bed } from '../models/Bed.js';
import { Staff } from '../models/Staff.js';
import { Inventory } from '../models/Inventory.js';
import { Bill } from '../models/Bill.js';
import { Notification } from '../models/Notification.js';
import { QRScanLog } from '../models/QRScanLog.js';
import { AdminLog } from '../models/AdminLog.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const COLLECTION_MAP = {
  hospitals: Hospital,
  patients: Patient,
  patient_appointments: Appointment,
  patient_vitals: MedicalRecord,
  patient_medications: MedicalRecord,
  patient_treatments: MedicalRecord,
  treatment_notes: MedicalRecord,
  patient_reports: Report,
  hospital_beds: Bed,
  hospital_staff: Staff,
  hospital_inventory: Inventory,
  hospital_bills: Bill,
  notifications: Notification,
  qr_scan_logs: QRScanLog,
  admin_logs: AdminLog,
};

const getModel = (collection) => {
  const Model = COLLECTION_MAP[collection];
  if (!Model) throw new ApiError(404, `Unknown collection: ${collection}`);
  return Model;
};

export const queryCollection = asyncHandler(async (req, res) => {
  const Model = getModel(req.params.collection);
  const { filters = {}, sort = { createdAt: -1 }, limit = 100, single = false } = req.body || {};

  if (single) {
    const doc = await Model.findOne(filters).sort(sort);
    return res.json(new ApiResponse(200, doc));
  }

  const docs = await Model.find(filters).sort(sort).limit(Number(limit) || 100);
  res.json(new ApiResponse(200, docs));
});

export const insertCollection = asyncHandler(async (req, res) => {
  const Model = getModel(req.params.collection);
  const payload = req.body?.payload;
  if (!payload) throw new ApiError(400, 'Payload is required');

  const created = Array.isArray(payload) ? await Model.insertMany(payload) : await Model.create(payload);
  res.status(201).json(new ApiResponse(201, created));
});

export const updateCollection = asyncHandler(async (req, res) => {
  const Model = getModel(req.params.collection);
  const { filters = {}, payload = {} } = req.body || {};
  const updated = await Model.updateMany(filters, { $set: payload });
  res.json(new ApiResponse(200, updated));
});

export const deleteCollection = asyncHandler(async (req, res) => {
  const Model = getModel(req.params.collection);
  const { filters = {} } = req.body || {};
  const deleted = await Model.deleteMany(filters);
  res.json(new ApiResponse(200, deleted));
});
