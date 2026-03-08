import { useEffect, useState } from 'react';
import { usePatientContext } from '@/hooks/usePatientContext';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { Calendar, Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const STATUS_TABS = ['Upcoming', 'Completed', 'Cancelled'];

const PatientAppointments = () => {
  const { patient } = usePatientContext();
  const [tab, setTab] = useState('Upcoming');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [showBook, setShowBook] = useState(false);

  const fetchAppointments = async () => {
    const { data } = await supabase.from('patient_appointments').select('*').eq('patient_id', patient.id).eq('status', tab).order('appointment_date', { ascending: tab === 'Upcoming' });
    setAppointments(data || []);
  };

  useEffect(() => { fetchAppointments(); }, [patient.id, tab]);

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this appointment?')) return;
    await supabase.from('patient_appointments').update({ status: 'Cancelled' }).eq('id', id);
    toast.success('Appointment cancelled');
    fetchAppointments();
  };

  const archColor = tab === 'Upcoming' ? '#0891B2' : tab === 'Completed' ? '#64748B' : '#EF4444';

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg" style={{ background: '#F1F5F9' }}>
        {STATUS_TABS.map(s => (
          <button key={s} onClick={() => setTab(s)}
            className="flex-1 px-4 py-2 rounded-md text-[13px] font-medium transition-all"
            style={{
              background: tab === s ? '#FFFFFF' : 'transparent',
              color: tab === s ? '#0891B2' : '#64748B',
              boxShadow: tab === s ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}>
            {s}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>
          {tab} Appointments ({appointments.length})
        </h3>
        <button onClick={() => setShowBook(true)}
          className="flex items-center gap-1 px-4 py-2 rounded-lg text-[13px] font-semibold text-white" style={{ background: '#0891B2' }}>
          <Plus size={14} /> Book Appointment
        </button>
      </div>

      {appointments.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center" style={{ border: '1px solid #E2EEF1' }}>
          <Calendar size={40} className="mx-auto mb-3" style={{ color: '#D1EBF1' }} />
          <p className="text-[14px]" style={{ color: '#94A3B8' }}>No {tab.toLowerCase()} appointments.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map(a => (
            <div key={a.id} className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #E2EEF1' }}>
              <JharokhaArch color={archColor} opacity={0.18} />
              <div className="p-5 flex flex-col md:flex-row md:items-center gap-4">
                {/* Date block */}
                <div className="text-center shrink-0 w-16">
                  <p className="text-[24px] font-bold" style={{ color: '#0891B2', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    {a.appointment_date ? format(new Date(a.appointment_date), 'dd') : '—'}
                  </p>
                  <p className="text-[12px] font-medium" style={{ color: '#64748B' }}>
                    {a.appointment_date ? format(new Date(a.appointment_date), 'MMM yyyy') : ''}
                  </p>
                </div>

                {/* Details */}
                <div className="flex-1">
                  <p className="text-[14px] font-bold" style={{ color: '#1E293B' }}>{a.doctor_name}</p>
                  {a.specialization && <span className="text-[11px] px-2 py-0.5 rounded-full" style={{ background: '#F1F5F9', color: '#64748B' }}>{a.specialization}</span>}
                  {a.hospital_name && <p className="text-[13px] mt-1" style={{ color: '#64748B' }}>{a.hospital_name}</p>}
                  {a.appointment_time && <p className="text-[12px]" style={{ color: '#64748B' }}>⏰ {a.appointment_time}</p>}
                  {a.reason && <p className="text-[12px] italic mt-1" style={{ color: '#94A3B8' }}>{a.reason}</p>}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-[11px] font-medium" style={{
                    background: tab === 'Upcoming' ? '#EBF7FA' : tab === 'Completed' ? '#F1F5F9' : '#FEF2F2',
                    color: tab === 'Upcoming' ? '#0891B2' : tab === 'Completed' ? '#64748B' : '#EF4444',
                  }}>
                    {a.status}
                  </span>
                  {tab === 'Upcoming' && (
                    <button onClick={() => handleCancel(a.id)}
                      className="px-3 py-1 rounded-md text-[12px] font-medium" style={{ border: '1px solid #EF4444', color: '#EF4444' }}>
                      Cancel
                    </button>
                  )}
                  {(tab === 'Completed' || tab === 'Cancelled') && (
                    <button onClick={() => setShowBook(true)}
                      className="px-3 py-1 rounded-md text-[12px] font-medium text-white" style={{ background: '#0891B2' }}>
                      Rebook
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Book Modal */}
      {showBook && <BookAppointmentModal patientId={patient.id} onClose={() => setShowBook(false)} onSaved={() => { setShowBook(false); fetchAppointments(); }} />}
    </div>
  );
};

const BookAppointmentModal = ({ patientId, onClose, onSaved }: { patientId: string; onClose: () => void; onSaved: () => void }) => {
  const [form, setForm] = useState({ doctor_name: '', specialization: '', hospital_name: '', appointment_date: '', appointment_time: '', reason: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.doctor_name || !form.appointment_date) { toast.error('Doctor name and date are required'); return; }
    setSaving(true);
    try {
      await supabase.from('patient_appointments').insert([{ ...form, patient_id: patientId, status: 'Upcoming' }]);
      toast.success('Appointment booked!');
      onSaved();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl max-w-[520px] w-full max-h-[90vh] overflow-y-auto" style={{ border: '1px solid #E2EEF1' }}>
        <JharokhaArch color="#0891B2" opacity={0.18} />
        <div className="p-6">
          <h3 className="text-lg font-bold mb-4" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Book Appointment</h3>
          <div className="space-y-3">
            <div><label className="field-label">Doctor Name *</label><input className="field-input" value={form.doctor_name} onChange={e => setForm(f => ({ ...f, doctor_name: e.target.value }))} /></div>
            <div><label className="field-label">Specialization</label><input className="field-input" value={form.specialization} onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))} /></div>
            <div><label className="field-label">Hospital Name</label><input className="field-input" value={form.hospital_name} onChange={e => setForm(f => ({ ...f, hospital_name: e.target.value }))} /></div>
            <div><label className="field-label">Appointment Date *</label><input className="field-input" type="date" value={form.appointment_date} onChange={e => setForm(f => ({ ...f, appointment_date: e.target.value }))} /></div>
            <div><label className="field-label">Time</label><input className="field-input" type="time" value={form.appointment_time} onChange={e => setForm(f => ({ ...f, appointment_time: e.target.value }))} /></div>
            <div><label className="field-label">Reason for Visit</label><textarea className="field-input" rows={2} value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} /></div>
          </div>
          <div className="flex gap-3 mt-6">
            <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold text-white disabled:opacity-50" style={{ background: '#0891B2' }}>
              {saving ? 'Booking...' : 'Confirm Appointment'}
            </button>
            <button onClick={onClose} className="px-6 py-2.5 rounded-lg text-[13px] font-medium" style={{ border: '1px solid #E2EEF1', color: '#64748B' }}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientAppointments;
