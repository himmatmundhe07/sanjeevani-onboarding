import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Plus, Check, Calendar, X, Eye, RotateCcw } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

type StatusFilter = 'All' | 'Upcoming' | 'Completed' | 'Cancelled';

const statusStyles: Record<string, { bg: string; color: string }> = {
  Upcoming: { bg: '#FFFBEB', color: '#D97706' },
  'Pending Confirmation': { bg: '#FFFBEB', color: '#D97706' },
  Confirmed: { bg: '#EBF7FA', color: '#0891B2' },
  Completed: { bg: '#F0FDF4', color: '#059669' },
  Cancelled: { bg: '#FEF2F2', color: '#DC2626' },
  Rescheduled: { bg: '#F7FBFC', color: '#64748B' },
};

const HospitalAppointments = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [filter, setFilter] = useState<StatusFilter>('All');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [doctorFilter, setDoctorFilter] = useState('');

  const fetchAppointments = async () => {
    if (!hospital) return;
    let q = supabase.from('patient_appointments')
      .select('*, patients(id, full_name, profile_photo_url, phone, blood_group)')
      .eq('hospital_id', hospital.id)
      .eq('appointment_date', date)
      .order('appointment_time', { ascending: true });
    if (filter !== 'All') q = q.eq('status', filter);
    if (doctorFilter) q = q.eq('doctor_name', doctorFilter);
    const { data } = await q;
    setAppointments(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchAppointments(); }, [hospital, filter, date, doctorFilter]);

  useEffect(() => {
    if (!hospital) return;
    supabase.from('hospital_staff').select('full_name').eq('hospital_id', hospital.id).eq('role', 'Doctor').then(({ data }) => {
      setDoctors(data || []);
    });
    const ch = supabase.channel('hospital-appt-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'patient_appointments', filter: `hospital_id=eq.${hospital.id}` }, () => {
        toast.info('📅 New appointment request received.');
        fetchAppointments();
      }).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [hospital]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('patient_appointments').update({ status }).eq('id', id);
    toast.success(`Appointment ${status.toLowerCase()}`);
    fetchAppointments();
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

      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-auto text-[13px]" style={{ borderColor: '#E2EEF1' }} />
        <select value={doctorFilter} onChange={e => setDoctorFilter(e.target.value)}
          className="text-[13px] rounded-md border px-3 py-2" style={{ borderColor: '#E2EEF1' }}>
          <option value="">All Doctors</option>
          {doctors.map(d => <option key={d.full_name} value={d.full_name}>{d.full_name}</option>)}
        </select>
        <div className="flex gap-1">
          {tabs.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className="px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap"
              style={{ background: filter === t ? '#EBF7FA' : 'transparent', color: filter === t ? '#0891B2' : '#64748B', border: filter === t ? '1px solid #0891B2' : '1px solid transparent' }}>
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
                {['Time', 'Patient', 'Reason', 'Doctor', 'Type', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-8" style={{ color: '#64748B' }}>Loading...</td></tr>
              ) : appointments.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 italic" style={{ color: '#64748B' }}>No appointments for this date.</td></tr>
              ) : appointments.map(a => {
                const st = statusStyles[a.status] || statusStyles.Upcoming;
                return (
                  <tr key={a.id} style={{ borderBottom: '1px solid #E2EEF1' }} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-mono" style={{ color: '#0891B2' }}>{a.appointment_time || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {a.patients?.profile_photo_url ? (
                          <img src={a.patients.profile_photo_url} alt="" className="w-7 h-7 rounded-full object-cover" />
                        ) : (
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: '#0891B2' }}>
                            {(a.patients?.full_name || '?').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-medium" style={{ color: '#1E293B' }}>{a.patients?.full_name || '—'}</p>
                          {a.patients?.phone && <p className="text-[11px]" style={{ color: '#64748B' }}>{a.patients.phone}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{a.reason || '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{a.doctor_name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="text-[11px] px-2 py-0.5 rounded-full" style={{ background: '#F7FBFC', color: '#64748B' }}>{a.appointment_type || 'Outpatient'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ background: st.bg, color: st.color }}>{a.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {(a.status === 'Upcoming' || a.status === 'Pending Confirmation') && (
                          <>
                            <button onClick={() => updateStatus(a.id, 'Confirmed')} className="p-1.5 rounded hover:bg-gray-100" title="Confirm"><Check size={14} style={{ color: '#10B981' }} /></button>
                            <button onClick={() => updateStatus(a.id, 'Completed')} className="p-1.5 rounded hover:bg-gray-100" title="Complete"><Calendar size={14} style={{ color: '#0891B2' }} /></button>
                            <button onClick={() => updateStatus(a.id, 'Cancelled')} className="p-1.5 rounded hover:bg-gray-100" title="Cancel"><X size={14} style={{ color: '#EF4444' }} /></button>
                          </>
                        )}
                        {a.status === 'Confirmed' && (
                          <>
                            <button onClick={() => updateStatus(a.id, 'Completed')} className="p-1.5 rounded hover:bg-gray-100" title="Complete"><Check size={14} style={{ color: '#10B981' }} /></button>
                            <button onClick={() => updateStatus(a.id, 'Cancelled')} className="p-1.5 rounded hover:bg-gray-100" title="Cancel"><X size={14} style={{ color: '#EF4444' }} /></button>
                          </>
                        )}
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
