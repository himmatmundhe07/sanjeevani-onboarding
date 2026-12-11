import { Hospital } from '../models/Hospital.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const requireApprovedHospital = asyncHandler(async (req, _res, next) => {
  const hospital = await Hospital.findOne({ adminUserId: req.user._id });
  if (!hospital) {
    throw new ApiError(404, 'Hospital profile not found');
  }
  if (hospital.status !== 'approved') {
    throw new ApiError(403, `Hospital access blocked (status: ${hospital.status})`);
  }
  req.hospital = hospital;
  next();
});
