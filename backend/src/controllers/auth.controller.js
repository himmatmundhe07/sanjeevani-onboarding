import crypto from 'crypto';
import { User } from '../models/User.js';
import { Patient } from '../models/Patient.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateTokens, verifyRefreshToken } from '../services/token.service.js';
import { sendVerificationOtp, checkVerificationOtp } from '../services/twilio.service.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const register = asyncHandler(async (req, res) => {
  const { email, password, role = 'patient', phone, fullName } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');
  if (!['patient', 'hospital_admin'].includes(role)) throw new ApiError(400, 'Invalid role');

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, 'Email already registered');

  const user = await User.create({ email, password, role, phone });
  if (role === 'patient') {
    await Patient.create({
      userId: user._id,
      fullName: fullName || email.split('@')[0],
      phone,
      qrToken: crypto.randomUUID(),
    });
  }

  const { accessToken, refreshToken } = generateTokens(user);
  user.refreshToken = refreshToken;
  await user.save();

  res
    .cookie('refreshToken', refreshToken, cookieOptions)
    .status(201)
    .json(
      new ApiResponse(
        201,
        {
          accessToken,
          user: { id: user._id, email: user.email, role: user.role, phone: user.phone, phoneVerified: user.phoneVerified },
        },
        'Registered successfully'
      )
    );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const { accessToken, refreshToken } = generateTokens(user);
  user.refreshToken = refreshToken;
  await user.save();

  res
    .cookie('refreshToken', refreshToken, cookieOptions)
    .json(
      new ApiResponse(200, {
        accessToken,
        user: { id: user._id, email: user.email, role: user.role, phone: user.phone, phoneVerified: user.phoneVerified },
      })
    );
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, 'Refresh token missing');

  const decoded = verifyRefreshToken(token);
  const user = await User.findById(decoded.sub).select('+refreshToken');
  if (!user || user.refreshToken !== token) throw new ApiError(401, 'Invalid refresh token');

  const { accessToken, refreshToken } = generateTokens(user);
  user.refreshToken = refreshToken;
  await user.save();

  res.cookie('refreshToken', refreshToken, cookieOptions).json(new ApiResponse(200, { accessToken }));
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user?._id) {
    await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
  }
  res.clearCookie('refreshToken').json(new ApiResponse(200, null, 'Logged out'));
});

export const me = asyncHandler(async (req, res) => {
  res.json(new ApiResponse(200, { user: req.user }));
});

export const sendOtp = asyncHandler(async (req, res) => {
  const { phone } = req.body;
  if (!phone) throw new ApiError(400, 'Phone number is required');
  const verification = await sendVerificationOtp(phone);
  res.json(new ApiResponse(200, { status: verification.status }, 'OTP sent'));
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { phone, code } = req.body;
  if (!phone || !code) throw new ApiError(400, 'Phone and code are required');
  const check = await checkVerificationOtp(phone, code);
  if (check.status !== 'approved') {
    throw new ApiError(400, 'Invalid or expired OTP');
  }
  if (req.user?._id) {
    await User.findByIdAndUpdate(req.user._id, { phone, phoneVerified: true });
  }
  res.json(new ApiResponse(200, { verified: true }, 'Phone verified'));
});
