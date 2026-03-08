import { useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

const HospitalSettings = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const navigate = useNavigate();
  const [passwords, setPasswords] = useState({ current: '', new_: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const changePassword = async () => {
    if (passwords.new_ !== passwords.confirm) { toast({ title: 'Passwords do not match', variant: 'destructive' }); return; }
    if (passwords.new_.length < 6) { toast({ title: 'Password must be at least 6 characters', variant: 'destructive' }); return; }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: passwords.new_ });
    setSaving(false);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Password updated successfully' });
    setPasswords({ current: '', new_: '', confirm: '' });
  };

  const handleSignOut = async () => { await supabase.auth.signOut(); navigate('/hospital/login'); };

  if (!hospital) return null;

  return (
    <div className="space-y-8 max-w-3xl">
      <h1 className="text-xl font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Settings</h1>

      {/* Hospital Profile */}
      <section>
        <h2 className="text-[14px] font-semibold mb-1" style={{ color: '#1E293B' }}>Hospital Profile</h2>
        <hr className="mandana-divider" />
        <div className="grid grid-cols-2 gap-4 mt-4 text-[13px]" style={{ fontFamily: 'Inter, sans-serif' }}>
          {[
            ['Hospital Name', hospital.hospital_name],
            ['License ID', hospital.license_id],
            ['Facility Type', hospital.facility_type],
            ['Year Established', hospital.year_established],
            ['Address', hospital.address],
            ['City', hospital.city],
            ['State', hospital.state],
            ['PIN Code', hospital.pin_code],
            ['Phone', hospital.phone],
            ['Emergency Helpline', hospital.emergency_helpline],
            ['Email', hospital.email],
            ['Website', hospital.website],
          ].map(([label, val]) => (
            <div key={label as string}>
              <p style={{ color: '#64748B' }}>{label}</p>
              <p className="font-medium" style={{ color: '#1E293B' }}>{val || '—'}</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] mt-3" style={{ color: '#94A3B8' }}>Some fields require admin re-verification to update.</p>
      </section>

      {/* Services */}
      <section>
        <h2 className="text-[14px] font-semibold mb-1" style={{ color: '#1E293B' }}>Services & Infrastructure</h2>
        <hr className="mandana-divider" />
        <div className="flex flex-wrap gap-3 mt-4 text-[13px]">
          <span className="px-3 py-1.5 rounded-full" style={{ background: hospital.emergency_24x7 ? '#F0FDF4' : '#F1F5F9', color: hospital.emergency_24x7 ? '#059669' : '#64748B' }}>
            {hospital.emergency_24x7 ? '✅' : '❌'} 24/7 Emergency
          </span>
          <span className="px-3 py-1.5 rounded-full" style={{ background: hospital.blood_bank ? '#F0FDF4' : '#F1F5F9', color: hospital.blood_bank ? '#059669' : '#64748B' }}>
            {hospital.blood_bank ? '✅' : '❌'} Blood Bank
          </span>
          <span className="px-3 py-1.5 rounded-full" style={{ background: hospital.pharmacy ? '#F0FDF4' : '#F1F5F9', color: hospital.pharmacy ? '#059669' : '#64748B' }}>
            {hospital.pharmacy ? '✅' : '❌'} Pharmacy
          </span>
        </div>
      </section>

      {/* Change Password */}
      <section>
        <h2 className="text-[14px] font-semibold mb-1" style={{ color: '#1E293B' }}>Change Password</h2>
        <hr className="mandana-divider" />
        <div className="space-y-3 mt-4 max-w-sm">
          <Input type="password" placeholder="Current Password" value={passwords.current} onChange={e => setPasswords({ ...passwords, current: e.target.value })} className="text-[13px]" />
          <Input type="password" placeholder="New Password" value={passwords.new_} onChange={e => setPasswords({ ...passwords, new_: e.target.value })} className="text-[13px]" />
          <Input type="password" placeholder="Confirm New Password" value={passwords.confirm} onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} className="text-[13px]" />
          <Button onClick={changePassword} disabled={saving} className="text-[13px]" style={{ background: '#F59E0B', color: '#fff' }}>
            {saving ? 'Saving...' : 'Update Password'}
          </Button>
        </div>
      </section>

      {/* Danger Zone */}
      <section>
        <h2 className="text-[14px] font-semibold mb-1" style={{ color: '#DC2626' }}>Danger Zone</h2>
        <div className="p-5 rounded-lg mt-2 space-y-3" style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}>
          <Button variant="outline" onClick={handleSignOut} className="text-[13px]" style={{ borderColor: '#EF4444', color: '#EF4444' }}>
            Sign Out of All Sessions
          </Button>
        </div>
      </section>
    </div>
  );
};

export default HospitalSettings;
