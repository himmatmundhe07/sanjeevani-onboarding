import twilio from 'twilio';
import { env } from './env.js';

let twilioClient = null;

export const getTwilioClient = () => {
  if (!env.twilioAccountSid || !env.twilioAuthToken) {
    return null;
  }
  if (!twilioClient) {
    twilioClient = twilio(env.twilioAccountSid, env.twilioAuthToken);
  }
  return twilioClient;
};
