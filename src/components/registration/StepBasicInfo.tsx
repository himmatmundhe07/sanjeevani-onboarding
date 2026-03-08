import { HospitalFormData, FACILITY_TYPES } from '@/types/registration';
import { Upload, Image } from 'lucide-react';
import { useRef, useState } from 'react';

interface StepProps {
  data: HospitalFormData;
  onChange: (updates: Partial<HospitalFormData>) => void;
  errors: Record<string, string>;
}

const StepBasicInfo = ({ data, onChange, errors }: StepProps) => {
  const licenseRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onChange({ hospitalLogo: file });
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setLogoPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setLogoPreview(null);
    }
  };

  return (
    <div className="step-card space-y-5">
      <h2 className="font-heading text-xl font-bold text-foreground">Basic Hospital Information</h2>

      <div>
        <label className="field-label">Hospital Name *</label>
        <input className="field-input" placeholder="e.g., Apollo Hospitals" value={data.hospitalName} onChange={(e) => onChange({ hospitalName: e.target.value })} />
        {errors.hospitalName && <p className="field-error">{errors.hospitalName}</p>}
      </div>

      <div>
        <label className="field-label">Hospital License ID *</label>
        <input className="field-input" placeholder="e.g., MH-12345-2024" value={data.licenseId} onChange={(e) => onChange({ licenseId: e.target.value })} />
        {errors.licenseId && <p className="field-error">{errors.licenseId}</p>}
      </div>

      <div>
        <label className="field-label">License Document Upload *</label>
        <input ref={licenseRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => onChange({ licenseDoc: e.target.files?.[0] || null })} />
        <button type="button" onClick={() => licenseRef.current?.click()} className="btn-outline w-full justify-start">
          <Upload className="w-4 h-4" />
          {data.licenseDoc ? data.licenseDoc.name : 'Upload PDF, JPG, or PNG'}
        </button>
        {errors.licenseDoc && <p className="field-error">{errors.licenseDoc}</p>}
      </div>

      <div>
        <label className="field-label">Type of Facility *</label>
        <select className="field-input" value={data.facilityType} onChange={(e) => onChange({ facilityType: e.target.value })}>
          <option value="">Select facility type</option>
          {FACILITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {errors.facilityType && <p className="field-error">{errors.facilityType}</p>}
      </div>

      <div>
        <label className="field-label">Year of Establishment</label>
        <input className="field-input" type="number" placeholder="e.g., 1995" value={data.yearEstablished} onChange={(e) => onChange({ yearEstablished: e.target.value })} />
      </div>

      <div>
        <label className="field-label">Hospital Logo (optional)</label>
        <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => logoRef.current?.click()} className="btn-outline">
            <Image className="w-4 h-4" /> Upload Logo
          </button>
          {logoPreview && (
            <img src={logoPreview} alt="Logo preview" className="w-14 h-14 rounded-lg object-cover border border-border" />
          )}
        </div>
      </div>
    </div>
  );
};

export default StepBasicInfo;
