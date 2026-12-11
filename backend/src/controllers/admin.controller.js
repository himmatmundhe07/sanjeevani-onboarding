import { Hospital } from '../models/Hospital.js';
import { Patient } from '../models/Patient.js';
import { AdminLog } from '../models/AdminLog.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notification.service.js';

export const getStats = asyncHandler(async (_req, res) => {
  const [hospitals, pendingHospitals, patients] = await Promise.all([
    Hospital.countDocuments(),
    Hospital.countDocuments({ status: 'pending' }),
    Patient.countDocuments(),
  ]);
  res.json(new ApiResponse(200, { hospitals, pendingHospitals, patients }));
});

export const getHospitals = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const hospitals = await Hospital.find(filter).sort({ createdAt: -1 });
  res.json(new ApiResponse(200, hospitals));
});

export const updateHospitalStatus = asyncHandler(async (req, res) => {
  const { status, reason } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    throw new ApiError(400, 'Status must be approved or rejected');
  }

  const hospital = await Hospital.findByIdAndUpdate(
    req.params.id,
    { status, rejectionReason: status === 'rejected' ? reason : undefined },
    { new: true }
  );
  if (!hospital) throw new ApiError(404, 'Hospital not found');

  await AdminLog.create({
    adminUserId: req.user._id,
    action: `hospital_${status}`,
    targetType: 'Hospital',
    targetId: hospital._id.toString(),
    details: { reason },
  });

  await createNotification({
    userId: hospital.adminUserId,
    title: `Hospital ${status}`,
    message:
      status === 'approved'
        ? `${hospital.name} has been approved.`
        : `${hospital.name} was rejected: ${reason || 'No reason provided'}`,
    type: status === 'approved' ? 'success' : 'error',
  });

  res.json(new ApiResponse(200, hospital, `Hospital ${status}`));
});

export const getLogs = asyncHandler(async (_req, res) => {
  const logs = await AdminLog.find().sort({ createdAt: -1 }).limit(100);
  res.json(new ApiResponse(200, logs));
});
