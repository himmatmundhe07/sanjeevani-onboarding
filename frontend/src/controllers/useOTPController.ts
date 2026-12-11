import { useState } from 'react';
import { authApi } from '@/api/auth.api';

export const useOTPController = () => {
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const sendPhoneOtp = async (phone: string) => {
    setSending(true);
    try {
      return await authApi.sendOtp(phone);
    } finally {
      setSending(false);
    }
  };

  const verifyPhoneOtp = async (phone: string, code: string) => {
    setVerifying(true);
    try {
      return await authApi.verifyOtp(phone, code);
    } finally {
      setVerifying(false);
    }
  };

  return { sending, verifying, sendPhoneOtp, verifyPhoneOtp };
};
