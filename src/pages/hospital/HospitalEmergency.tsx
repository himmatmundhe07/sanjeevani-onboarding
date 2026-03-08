import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { AlertTriangle, Shield, Phone, Pill } from 'lucide-react';
import { format } from 'date-fns';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

const HospitalEmergency = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [scanLogs, setScanLogs] = useState<any[]>([]);

  const fetchAlerts = async () => {
    if (!hospital) return;
    const { data } = await supabase.from('qr_scan_logs')
      .select('*, patients(full_name, blood_group, allergies, current_medications, emergency_contact_name, emergency_contact_phone, gender, date_of_birth)')
      .eq('hospital_id', hospital.id)
      .order('scanned_at', { ascending: false })
      .limit(50);
    const all = data || [];
    setAlerts(all.filter(a => !a.action_taken));
    setScanLogs(all);
  };

  useEffect(() => { fetchAlerts(); }, [hospital]);

  useEffect(() => {
    if (!hospital) return;
    const ch = supabase.channel('hospital-emergency-rt')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'qr_scan_logs', filter: `hospital_id=eq.${hospital.id}` }, () => fetchAlerts())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [hospital]);

  const markResolved = async (id: string) => {
    await supabase.from('qr_scan_logs').update({ action_taken: 'Resolved' }).eq('id', id);
    fetchAlerts();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Emergency Alerts</h1>

      {/* Active Alerts */}
      <div className="rounded-xl p-5" style={{ background: alerts.length > 0 ? '#FEF2F2' : '#F0FDF4' }}>
        {alerts.length > 0 ? (
          <>
            <div className="flex items-center gap-2 mb-4">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              <h2 className="text-[16px] font-bold" style={{ color: '#DC2626' }}>ACTIVE EMERGENCY ALERTS ({alerts.length})</h2>
            </div>
            <div className="space-y-4">
              {alerts.map(alert => {
                const pat = alert.patients;
                const age = pat?.date_of_birth ? Math.floor((Date.now() - new Date(pat.date_of_birth).getTime()) / 31557600000) : null;
                return (
                  <div key={alert.id} className="bg-white rounded-xl p-5 border" style={{ borderColor: '#FECACA' }}>
                    <p className="text-[15px] font-bold mb-2" style={{ color: '#DC2626' }}>🚨 EMERGENCY QR SCAN</p>
                    <p className="text-[14px] font-medium mb-1" style={{ color: '#1E293B' }}>
                      Patient: {pat?.full_name || 'Unknown'} {pat?.gender ? `· ${pat.gender}` : ''} {age ? `· ${age} yrs` : ''}
                    </p>
                    {pat?.blood_group && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[13px] font-bold mb-2" style={{ background: '#FEF2F2', color: '#DC2626' }}>
                        {pat.blood_group}
                      </span>
                    )}
                    {pat?.allergies && pat.allergies.length > 0 && (
                      <p className="text-[13px] font-medium mb-1" style={{ color: '#DC2626' }}>
                        ⚠️ ALLERGIC TO: {pat.allergies.join(', ')}
                      </p>
                    )}
                    {pat?.current_medications && pat.current_medications.length > 0 && (
                      <p className="text-[13px] mb-1" style={{ color: '#1E293B' }}>
                        <Pill size={14} className="inline mr-1" /> Active Meds: {pat.current_medications.join(', ')}
                      </p>
                    )}
                    {pat?.emergency_contact_name && (
                      <p className="text-[13px] mb-2" style={{ color: '#1E293B' }}>
                        <Phone size={14} className="inline mr-1" /> {pat.emergency_contact_name}: {pat.emergency_contact_phone}
                      </p>
                    )}
                    <p className="text-[12px] mb-3" style={{ color: '#64748B' }}>
                      Scanned at: {alert.scan_location || 'Emergency Gate'} · {format(new Date(alert.scanned_at), 'HH:mm, dd MMM')}
                    </p>
                    <div className="flex gap-2">
                      <button className="px-4 py-2 rounded-lg text-[13px] font-medium text-white" style={{ background: '#F59E0B' }}>🏥 Admit Patient</button>
                      <button onClick={() => markResolved(alert.id)} className="px-4 py-2 rounded-lg text-[13px] font-medium text-white" style={{ background: '#10B981' }}>✅ Mark Resolved</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Shield size={20} style={{ color: '#059669' }} />
            <p className="text-[14px] font-medium" style={{ color: '#059669' }}>✅ No active emergency alerts.</p>
          </div>
        )}
      </div>

      {/* QR Scan Log */}
      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: '#E2EEF1' }}>
        <JharokhaArch color="#EF4444" opacity={0.18} />
        <div className="p-5">
          <h3 className="text-[15px] font-bold mb-4" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>QR Scan History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]" style={{ fontFamily: 'Inter, sans-serif' }}>
              <thead>
                <tr style={{ background: '#F7FBFC', borderBottom: '1px solid #E2EEF1' }}>
                  <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Timestamp</th>
                  <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Patient</th>
                  <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Location</th>
                  <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Scanned By</th>
                  <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {scanLogs.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8" style={{ color: '#64748B' }}>No scan records.</td></tr>
                ) : scanLogs.map(s => (
                  <tr key={s.id} style={{ borderBottom: '1px solid #E2EEF1' }}>
                    <td className="px-4 py-3" style={{ color: '#64748B' }}>{format(new Date(s.scanned_at), 'dd MMM yyyy, HH:mm')}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{s.patients?.full_name || 'Unknown'}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{s.scan_location || '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{s.scanned_by || '—'}</td>
                    <td className="px-4 py-3" style={{ color: s.action_taken ? '#059669' : '#D97706' }}>{s.action_taken || 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalEmergency;
