import { Hospital } from '../models/Hospital.js';
import { Bed } from '../models/Bed.js';
import { Staff } from '../models/Staff.js';
import { Inventory } from '../models/Inventory.js';
import { Bill } from '../models/Bill.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const registerHospital = asyncHandler(async (req, res) => {
  const existing = await Hospital.findOne({ adminUserId: req.user._id });
  if (existing) throw new ApiError(409, 'Hospital already registered for this account');

  const hospital = await Hospital.create({
    ...req.body,
    adminUserId: req.user._id,
    status: 'pending',
  });
  res.status(201).json(new ApiResponse(201, hospital, 'Hospital registration submitted'));
});

export const getOverview = asyncHandler(async (req, res) => {
  const hospitalId = req.hospital._id;
  const [totalBeds, occupiedBeds, staffCount, pendingBills] = await Promise.all([
    Bed.countDocuments({ hospitalId }),
    Bed.countDocuments({ hospitalId, isOccupied: true }),
    Staff.countDocuments({ hospitalId }),
    Bill.countDocuments({ hospitalId, status: { $ne: 'paid' } }),
  ]);

  res.json(
    new ApiResponse(200, {
      hospital: req.hospital,
      stats: { totalBeds, occupiedBeds, staffCount, pendingBills },
    })
  );
});

export const getBeds = asyncHandler(async (req, res) => {
  const beds = await Bed.find({ hospitalId: req.hospital._id });
  res.json(new ApiResponse(200, beds));
});

export const updateBed = asyncHandler(async (req, res) => {
  const bed = await Bed.findOneAndUpdate(
    { _id: req.params.bedId, hospitalId: req.hospital._id },
    { $set: req.body },
    { new: true }
  );
  if (!bed) throw new ApiError(404, 'Bed not found');
  res.json(new ApiResponse(200, bed, 'Bed updated'));
});

export const getStaff = asyncHandler(async (req, res) => {
  const staff = await Staff.find({ hospitalId: req.hospital._id });
  res.json(new ApiResponse(200, staff));
});

export const getInventory = asyncHandler(async (req, res) => {
  const items = await Inventory.find({ hospitalId: req.hospital._id });
  res.json(new ApiResponse(200, items));
});

export const getBills = asyncHandler(async (req, res) => {
  const bills = await Bill.find({ hospitalId: req.hospital._id }).populate('patientId', 'fullName phone');
  res.json(new ApiResponse(200, bills));
});
