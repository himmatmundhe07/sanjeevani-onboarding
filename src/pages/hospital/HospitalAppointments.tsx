import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Plus, Check, Calendar, X, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

type StatusFilter = 'All' | 'Upcoming' | 'Completed' | 'Cancelled';

const statusStyles: Record<string, { bg: string; color: string }> = {
  Upcoming: { bg: '#FFFBEB', color: '#D97706' },
  Completed: { bg: '#F0FDF4', color: '#059669' },
  Cancelled: { bg: '#FEF2F2', color: '#DC2626' },
};

const HospitalAppointments = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [filter, setFilter] = useState<StatusFilter>('All');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    if (!hospital) return;
    let q = supabase.from('patient_appointments')
      .select('*, patients(id, full_name, profile_photo_url, phone, blood_group)')
      .eq('hospital_id', hospital.id)
      .eq('appointment_date', date)
      .order('appointment_time', { ascending: true });
    if (filter !== 'All') q = q.eq('status', filter);
    const { data } = await q;
    setAppointments(data || []);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [hospital, filter, date]);

  useEffect(() => {
    if (!hospital) return;
    const ch = supabase.channel('hospital-appt-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'patient_appointments', filter: `hospital_id=eq.${hospital.id}` }, (payload) => {
        toast({ title: '📅 New Appointment', description: `New appointment request received.` });
        fetch();
      }).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [hospital]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('patient_appointments').update({ status }).eq('id', id);
    toast({ title: `Appointment ${status}` });
    fetch();
  };

  const tabs: StatusFilter[] = ['All', 'Upcoming', 'Completed', 'Cancelled'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Appointments</h1>
        <Button className="text-[13px]" style={{ background: '#F59E0B', color: '#fff' }}>
          <Plus size={16} /> Add Walk-in
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-auto text-[13px]" style={{ borderColor: '#E2EEF1' }} />
        <div className="flex gap-1">
          {tabs.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className="px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap"
              style={{ background: filter === t ? '#FFFBEB' : 'transparent', color: filter === t ? '#F59E0B' : '#64748B', border: filter === t ? '1px solid #F59E0B' : '1px solid transparent' }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: '#E2EEF1' }}>
        <JharokhaArch color="#F59E0B" opacity={0.18} />
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]" style={{ fontFamily: 'Inter, sans-serif' }}>
            <thead>
              <tr style={{ background: '#F7FBFC', borderBottom: '1px solid #E2EEF1' }}>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Time</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Patient</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Reason</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Doctor</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Status</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8" style={{ color: '#64748B' }}>Loading...</td></tr>
              ) : appointments.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8" style={{ color: '#64748B' }}>No appointments for this date.</td></tr>
              ) : appointments.map(a => {
                const st = statusStyles[a.status] || statusStyles.Upcoming;
                return (
                  <tr key={a.id} style={{ borderBottom: '1px solid #E2EEF1' }} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-mono" style={{ color: '#0891B2' }}>{a.appointment_time || '—'}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium" style={{ color: '#1E293B' }}>{a.patients?.full_name || '—'}</p>
                    </td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{a.reason || '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{a.doctor_name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ background: st.bg, color: st.color }}>{a.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {a.status === 'Upcoming' && (
                          <>
                            <button onClick={() => updateStatus(a.id, 'Completed')} className="p-1.5 rounded hover:bg-gray-100" title="Complete"><Check size={14} style={{ color: '#10B981' }} /></button>
                            <button onClick={() => updateStatus(a.id, 'Cancelled')} className="p-1.5 rounded hover:bg-gray-100" title="Cancel"><X size={14} style={{ color: '#EF4444' }} /></button>
                          </>
                        )}
                        <button className="p-1.5 rounded hover:bg-gray-100" title="View"><Eye size={14} style={{ color: '#0891B2' }} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HospitalAppointments;
