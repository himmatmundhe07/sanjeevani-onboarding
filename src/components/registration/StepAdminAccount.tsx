import { HospitalFormData } from '@/types/registration';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

interface StepProps {
  data: HospitalFormData;
  onChange: (updates: Partial<HospitalFormData>) => void;
  errors: Record<string, string>;
}

const StepAdminAccount = ({ data, onChange, errors }: StepProps) => {
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="step-card space-y-5">
      <h2 className="font-heading text-xl font-bold text-foreground">Admin Account Setup</h2>
      <p className="text-sm text-muted-foreground">This account will be used to manage your hospital on Sanjeevani.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="field-label">Admin Full Name *</label>
          <input className="field-input" placeholder="Dr. Rajesh Kumar" value={data.adminName} onChange={(e) => onChange({ adminName: e.target.value })} />
          {errors.adminName && <p className="field-error">{errors.adminName}</p>}
        </div>
        <div>
          <label className="field-label">Designation *</label>
          <input className="field-input" placeholder="Hospital Administrator" value={data.designation} onChange={(e) => onChange({ designation: e.target.value })} />
          {errors.designation && <p className="field-error">{errors.designation}</p>}
        </div>
      </div>

      <div>
        <label className="field-label">Admin Email *</label>
        <input className="field-input" type="email" placeholder="admin@hospital.com" value={data.adminEmail} onChange={(e) => onChange({ adminEmail: e.target.value })} />
        {errors.adminEmail && <p className="field-error">{errors.adminEmail}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="field-label">Password *</label>
          <div className="relative">
            <input
              className="field-input pr-10"
              type={showPass ? 'text' : 'password'}
              placeholder="Min 8 characters"
              value={data.password}
              onChange={(e) => onChange({ password: e.target.value })}
            />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <div>
          <label className="field-label">Confirm Password *</label>
          <div className="relative">
            <input
              className="field-input pr-10"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Re-enter password"
              value={data.confirmPassword}
              onChange={(e) => onChange({ confirmPassword: e.target.value })}
            />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.agreeTerms}
            onChange={(e) => onChange({ agreeTerms: e.target.checked })}
            className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-ring"
          />
          <span className="text-sm text-foreground">
            I agree to Sanjeevani's <a href="#" className="text-primary underline">Terms & Conditions</a> and <a href="#" className="text-primary underline">Privacy Policy</a>
          </span>
        </label>
        {errors.agreeTerms && <p className="field-error ml-7">{errors.agreeTerms}</p>}

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.confirmAccuracy}
            onChange={(e) => onChange({ confirmAccuracy: e.target.checked })}
            className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-ring"
          />
          <span className="text-sm text-foreground">
            I confirm all submitted information is accurate and the license is valid
          </span>
        </label>
        {errors.confirmAccuracy && <p className="field-error ml-7">{errors.confirmAccuracy}</p>}
      </div>
    </div>
  );
};

export default StepAdminAccount;
