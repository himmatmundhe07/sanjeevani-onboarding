import { getTwilioClient } from '../config/twilio.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export const sendVerificationOtp = async (phone) => {
  const client = getTwilioClient();
  if (!client || !env.twilioVerifyServiceSid) {
    throw new ApiError(503, 'Twilio Verify service is not configured');
  }
  return client.verify.v2
    .services(env.twilioVerifyServiceSid)
    .verifications.create({ to: phone, channel: 'sms' });
};

export const checkVerificationOtp = async (phone, code) => {
  const client = getTwilioClient();
  if (!client || !env.twilioVerifyServiceSid) {
    throw new ApiError(503, 'Twilio Verify service is not configured');
  }
  return client.verify.v2
    .services(env.twilioVerifyServiceSid)
    .verificationChecks.create({ to: phone, code });
};

export const sendSmsAlert = async (to, body) => {
  const client = getTwilioClient();
  if (!client || !env.twilioPhoneNumber) {
    throw new ApiError(503, 'Twilio SMS sender is not configured');
  }
  return client.messages.create({
    to,
    from: env.twilioPhoneNumber,
    body,
  });
};
