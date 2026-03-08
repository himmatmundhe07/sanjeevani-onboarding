import { useState } from 'react';
import { usePatientContext } from '@/hooks/usePatientContext';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const PatientSettings = () => {
  const { patient } = usePatientContext();
  const navigate = useNavigate();

  // Personal
  const [fullName, setFullName] = useState(patient.full_name);
  const [saving, setSaving] = useState(false);

  // Password
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const maskedAadhaar = patient.aadhaar_number ? `XXXX-XXXX-${patient.aadhaar_number.slice(-4)}` : 'Not set';

  const handleUpdateProfile = async () => {
    setSaving(true);
    try {
      const { error } = await supabase.from('patients').update({ full_name: fullName }).eq('id', patient.id);
      if (error) throw error;
      toast.success('Profile updated');
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return; }
    setChangingPw(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast.success('Password updated');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setChangingPw(false);
    }
  };

  const handleSignOutAll = async () => {
    await supabase.auth.signOut({ scope: 'global' });
    navigate('/patient/login');
  };

  const handleDeleteAccount = async () => {
    const confirmation = prompt('Type DELETE to confirm account deletion');
    if (confirmation !== 'DELETE') return;
    toast.error('Account deletion requires admin support. Please contact support@sanjeevani.in');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Personal Profile */}
      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #E2EEF1' }}>
        <JharokhaArch color="#64748B" opacity={0.18} />
        <div className="p-6">
          <h3 className="text-base font-bold mb-1" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Personal Profile</h3>
          <hr className="mandana-divider" />
          <div className="space-y-3">
            <div>
              <label className="field-label">Full Name</label>
              <input className="field-input" value={fullName} onChange={e => setFullName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="field-label">Date of Birth</label>
                <input className="field-input opacity-60" value={patient.date_of_birth || '—'} readOnly />
              </div>
              <div>
                <label className="field-label">Gender</label>
                <input className="field-input opacity-60" value={patient.gender || '—'} readOnly />
              </div>
            </div>
            <div>
              <label className="field-label">Blood Group <span className="text-[10px] text-muted-foreground">(read-only)</span></label>
              <input className="field-input opacity-60" value={patient.blood_group || '—'} readOnly />
            </div>
            <button onClick={handleUpdateProfile} disabled={saving}
              className="px-6 py-2 rounded-lg text-[13px] font-semibold text-white disabled:opacity-50" style={{ background: '#0891B2' }}>
              {saving ? 'Saving...' : 'Update Profile'}
            </button>
          </div>
        </div>
      </div>

      {/* Identity & ABHA */}
      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #E2EEF1' }}>
        <JharokhaArch color="#64748B" opacity={0.18} />
        <div className="p-6">
          <h3 className="text-base font-bold mb-1" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Identity & ABHA</h3>
          <hr className="mandana-divider" />
          <div className="space-y-3">
            <div>
              <label className="field-label">ABHA Card Number</label>
              <div className="flex items-center gap-2">
                <input className="field-input flex-1 opacity-60" value={patient.abha_card_no || 'Not linked'} readOnly />
                {patient.abha_card_no && <span className="text-[11px] font-bold px-2 py-0.5 rounded" style={{ background: '#10B981', color: '#fff' }}>Verified</span>}
              </div>
            </div>
            <div>
              <label className="field-label">Aadhaar</label>
              <input className="field-input opacity-60" value={maskedAadhaar} readOnly />
            </div>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #E2EEF1' }}>
        <JharokhaArch color="#64748B" opacity={0.18} />
        <div className="p-6">
          <h3 className="text-base font-bold mb-1" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Change Password</h3>
          <hr className="mandana-divider" />
          <div className="space-y-3">
            <div>
              <label className="field-label">New Password</label>
              <input className="field-input" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Confirm New Password</label>
              <input className="field-input" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
            </div>
            <button onClick={handleChangePassword} disabled={changingPw}
              className="px-6 py-2 rounded-lg text-[13px] font-semibold text-white disabled:opacity-50" style={{ background: '#0891B2' }}>
              {changingPw ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </div>
      </div>

      {/* Privacy & Data */}
      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #E2EEF1' }}>
        <JharokhaArch color="#0891B2" opacity={0.18} />
        <div className="p-6">
          <h3 className="text-base font-bold mb-1" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Privacy & Data</h3>
          <hr className="mandana-divider" />
          <div className="p-3 rounded-lg text-[13px]" style={{ background: '#EBF7FA', color: '#0891B2' }}>
            Your emergency QR shows only: Blood group, allergies, emergency contact, and active medications.
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-xl p-6" style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}>
        <h3 className="text-base font-bold mb-3" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Danger Zone</h3>
        <div className="flex flex-wrap gap-3">
          <button onClick={handleSignOutAll} className="px-4 py-2 rounded-lg text-[13px] font-medium" style={{ border: '1px solid #EF4444', color: '#EF4444' }}>
            Sign Out of All Sessions
          </button>
          <button onClick={handleDeleteAccount} className="px-4 py-2 rounded-lg text-[13px] font-medium" style={{ border: '1px solid #7F1D1D', color: '#7F1D1D' }}>
            Delete My Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientSettings;
