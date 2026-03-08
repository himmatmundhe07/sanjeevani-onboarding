import { useState, useCallback } from 'react';
import { HospitalFormData, initialFormData } from '@/types/registration';

type Errors = Record<string, string>;

const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validators: Record<number, (data: HospitalFormData) => Errors> = {
  1: (data) => {
    const e: Errors = {};
    if (!data.hospitalName.trim()) e.hospitalName = 'Hospital name is required';
    if (!data.licenseId.trim()) e.licenseId = 'License ID is required';
    if (!data.licenseDoc) e.licenseDoc = 'Please upload your license document';
    if (!data.facilityType) e.facilityType = 'Please select a facility type';
    return e;
  },
  2: (data) => {
    const e: Errors = {};
    if (!data.fullAddress.trim()) e.fullAddress = 'Address is required';
    if (!data.city.trim()) e.city = 'City is required';
    if (!data.state.trim()) e.state = 'State is required';
    if (!data.pinCode.trim() || data.pinCode.length !== 6) e.pinCode = 'Valid 6-digit PIN code required';
    if (!data.phone.trim()) e.phone = 'Phone number is required';
    if (!data.emergencyHelpline.trim()) e.emergencyHelpline = 'Emergency helpline is required';
    if (!data.email.trim() || !validateEmail(data.email)) e.email = 'Valid email is required';
    return e;
  },
  3: (data) => {
    const e: Errors = {};
    if (!data.totalDoctors) e.totalDoctors = 'Required';
    if (!data.totalNurses) e.totalNurses = 'Required';
    if (!data.totalBeds) e.totalBeds = 'Required';
    return e;
  },
  4: (data) => {
    const e: Errors = {};
    if (data.specializations.length === 0) e.specializations = 'Select at least one specialization';
    return e;
  },
  5: (data) => {
    const e: Errors = {};
    if (!data.adminName.trim()) e.adminName = 'Name is required';
    if (!data.designation.trim()) e.designation = 'Designation is required';
    if (!data.adminEmail.trim() || !validateEmail(data.adminEmail)) e.adminEmail = 'Valid email is required';
    if (data.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (data.password !== data.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!data.agreeTerms) e.agreeTerms = 'You must agree to the terms';
    if (!data.confirmAccuracy) e.confirmAccuracy = 'You must confirm accuracy';
    return e;
  },
};

export const useRegistrationForm = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<HospitalFormData>(initialFormData);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  const updateForm = useCallback((updates: Partial<HospitalFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
    // Clear errors for updated fields
    const keys = Object.keys(updates);
    setErrors((prev) => {
      const next = { ...prev };
      keys.forEach((k) => delete next[k]);
      return next;
    });
  }, []);

  const validateStep = useCallback(() => {
    const validator = validators[step];
    if (!validator) return true;
    const stepErrors = validator(formData);
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }, [step, formData]);

  const next = useCallback(() => {
    if (validateStep()) {
      setStep((s) => Math.min(s + 1, 5));
    }
  }, [validateStep]);

  const back = useCallback(() => {
    setErrors({});
    setStep((s) => Math.max(s - 1, 1));
  }, []);

  const submit = useCallback(() => {
    if (validateStep()) {
      console.log('Form submitted:', formData);
      setSubmitted(true);
    }
  }, [validateStep, formData]);

  return { step, formData, errors, submitted, updateForm, next, back, submit };
};
