import { Patient } from '../models/Patient.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSmsAlert } from '../services/twilio.service.js';

export const triggerEmergencyAlert = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) throw new ApiError(404, 'Patient profile not found');

  const contactPhone = patient.emergencyContact?.phone;
  if (!contactPhone) {
    throw new ApiError(400, 'No emergency contact phone configured');
  }

  const message = `SANJEEVANI EMERGENCY ALERT: ${patient.fullName} has triggered an emergency SOS. Please check on them immediately.`;
  const sms = await sendSmsAlert(contactPhone, message);

  res.json(new ApiResponse(200, { sid: sms.sid }, 'Emergency SMS dispatched'));
});
