import { Appointment } from '../models/Appointment.js';
import { Patient } from '../models/Patient.js';
import { Hospital } from '../models/Hospital.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listAppointments = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) throw new ApiError(404, 'Patient profile not found');
    filter.patientId = patient._id;
  } else if (req.user.role === 'hospital_admin') {
    const hospital = await Hospital.findOne({ adminUserId: req.user._id });
    if (!hospital) throw new ApiError(404, 'Hospital not found');
    filter.hospitalId = hospital._id;
  }

  const appointments = await Appointment.find(filter)
    .populate('patientId', 'fullName phone')
    .populate('hospitalId', 'name city')
    .sort({ scheduledAt: -1 });
  res.json(new ApiResponse(200, appointments));
});

export const createAppointment = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) throw new ApiError(404, 'Patient profile not found');

  const appointment = await Appointment.create({
    ...req.body,
    patientId: patient._id,
  });
  res.status(201).json(new ApiResponse(201, appointment, 'Appointment booked'));
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );
  if (!appointment) throw new ApiError(404, 'Appointment not found');
  res.json(new ApiResponse(200, appointment, 'Appointment status updated'));
});
