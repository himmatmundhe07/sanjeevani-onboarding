import { useEffect, useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { BedDouble, Users, CalendarDays, UserCog, Receipt, AlertTriangle, ArrowRight } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

const HospitalOverview = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalBeds: 0, availableBeds: 0, admitted: 0, todayAppts: 0, staffOnDuty: 0, pendingBills: 0 });
  const [beds, setBeds] = useState<any[]>([]);
  const [todayAppointments, setTodayAppointments] = useState<any[]>([]);
  const [emergencyAlerts, setEmergencyAlerts] = useState<any[]>([]);

  useEffect(() => {
    if (!hospital) return;
    const fetchAll = async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      const [bedsRes, patientsRes, apptsRes, staffRes, billsRes, qrRes, todayApptsRes] = await Promise.all([
        supabase.from('hospital_beds').select('*').eq('hospital_id', hospital.id),
        supabase.from('hospital_patients').select('*', { count: 'exact', head: true }).eq('hospital_id', hospital.id).eq('relationship_type', 'Admitted'),
        supabase.from('patient_appointments').select('*', { count: 'exact', head: true }).eq('hospital_id', hospital.id).eq('appointment_date', today),
        supabase.from('hospital_staff').select('*', { count: 'exact', head: true }).eq('hospital_id', hospital.id).eq('is_on_duty', true),
        supabase.from('hospital_bills').select('*', { count: 'exact', head: true }).eq('hospital_id', hospital.id).eq('payment_status', 'Pending'),
        supabase.from('qr_scan_logs').select('*, patients(full_name, blood_group)').eq('hospital_id', hospital.id).order('scanned_at', { ascending: false }).limit(5),
        supabase.from('patient_appointments').select('*, patients(full_name, profile_photo_url)').eq('hospital_id', hospital.id).eq('appointment_date', today).eq('status', 'Upcoming').order('appointment_time', { ascending: true }).limit(5),
      ]);

      const bedsData = bedsRes.data || [];
      setBeds(bedsData);
      setEmergencyAlerts(qrRes.data || []);
      setTodayAppointments(todayApptsRes.data || []);
      setStats({
        totalBeds: bedsData.length,
        availableBeds: bedsData.filter(b => b.status === 'Available').length,
        admitted: patientsRes.count || 0,
        todayAppts: apptsRes.count || 0,
        staffOnDuty: staffRes.count || 0,
        pendingBills: billsRes.count || 0,
      });
    };
    fetchAll();

    // Realtime
    const ch = supabase.channel('hospital-overview')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hospital_beds', filter: `hospital_id=eq.${hospital.id}` }, () => fetchAll())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'patient_appointments', filter: `hospital_id=eq.${hospital.id}` }, () => fetchAll())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'qr_scan_logs', filter: `hospital_id=eq.${hospital.id}` }, () => fetchAll())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [hospital]);

  const statCards = [
    { label: 'Total Beds', value: stats.totalBeds, icon: BedDouble, color: '#0891B2' },
    { label: 'Available Beds', value: stats.availableBeds, icon: BedDouble, color: '#10B981' },
    { label: 'Admitted Patients', value: stats.admitted, icon: Users, color: '#F59E0B' },
    { label: "Today's Appointments", value: stats.todayAppts, icon: CalendarDays, color: '#0891B2' },
    { label: 'Staff On Duty', value: stats.staffOnDuty, icon: UserCog, color: '#10B981' },
    { label: 'Pending Bills', value: stats.pendingBills, icon: Receipt, color: '#EF4444' },
  ];

  // Group beds by ward for mini-map
  const wardMap = beds.reduce((acc: Record<string, any[]>, bed) => {
    const ward = bed.ward_name || 'Unknown';
    if (!acc[ward]) acc[ward] = [];
    acc[ward].push(bed);
    return acc;
  }, {});

  const bedColorMap: Record<string, string> = { Available: '#10B981', Occupied: '#EF4444', Reserved: '#F59E0B', 'Under Maintenance': '#94A3B8' };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl p-6 jaali-pattern" style={{ background: '#EBF7FA', border: '1px solid #D1EBF1' }}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold mb-1" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {hospital?.hospital_name} 🏥
            </h1>
            <p className="text-[13px]" style={{ color: '#64748B' }}>{format(new Date(), 'EEEE, dd MMMM yyyy')}</p>
            <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-[12px] font-semibold" style={{ background: '#F0FDF4', color: '#059669' }}>
              ⚡ Emergency Network Active
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1.5 rounded-full text-[12px] font-medium" style={{ background: '#F0FDF4', color: '#059669' }}>🛏️ Beds Available: {stats.availableBeds}</span>
            {stats.todayAppts > 0 && <span className="px-3 py-1.5 rounded-full text-[12px] font-medium" style={{ background: '#FFFBEB', color: '#D97706' }}>⚠️ Pending Appointments: {stats.todayAppts}</span>}
            {emergencyAlerts.length > 0 && <span className="px-3 py-1.5 rounded-full text-[12px] font-medium" style={{ background: '#FEF2F2', color: '#DC2626' }}>🚨 Active Alerts: {emergencyAlerts.length}</span>}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className="bg-white rounded-xl border overflow-hidden hover:shadow-md transition-all cursor-pointer" style={{ borderColor: '#E2EEF1' }}>
            <JharokhaArch color="#F59E0B" opacity={0.18} />
            <div className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <s.icon size={18} style={{ color: s.color }} />
                <span className="text-[12px]" style={{ color: '#64748B', fontFamily: 'Inter, sans-serif' }}>{s.label}</span>
              </div>
              <p className="text-3xl font-bold" style={{ color: s.color }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Bed Availability + Today's Appointments */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bed mini-map */}
        <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: '#E2EEF1' }}>
          <JharokhaArch color="#0891B2" opacity={0.18} />
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Bed Availability — Live</h3>
              <button onClick={() => navigate('/hospital/dashboard/beds')} className="text-[12px] font-medium flex items-center gap-1" style={{ color: '#F59E0B' }}>
                Manage Beds <ArrowRight size={14} />
              </button>
            </div>
            {Object.keys(wardMap).length === 0 ? (
              <p className="text-[13px]" style={{ color: '#64748B' }}>No beds configured yet. Go to Bed Management to add beds.</p>
            ) : (
              Object.entries(wardMap).map(([ward, wardBeds]) => (
                <div key={ward} className="mb-3">
                  <p className="text-[12px] font-semibold mb-1" style={{ color: '#64748B' }}>{ward}</p>
                  <div className="flex flex-wrap gap-1">
                    {(wardBeds as any[]).map((bed: any) => (
                      <div key={bed.id} className="w-4 h-4 rounded-sm" style={{ background: bedColorMap[bed.status] || '#94A3B8' }} title={`${bed.bed_number} — ${bed.status}`} />
                    ))}
                  </div>
                </div>
              ))
            )}
            <div className="flex gap-3 mt-3 text-[11px]" style={{ color: '#64748B' }}>
              {Object.entries(bedColorMap).map(([label, color]) => (
                <span key={label} className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: color }} />{label}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Today's Appointments */}
        <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: '#E2EEF1' }}>
          <JharokhaArch color="#F59E0B" opacity={0.18} />
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Today's Appointments</h3>
              <button onClick={() => navigate('/hospital/dashboard/appointments')} className="text-[12px] font-medium flex items-center gap-1" style={{ color: '#F59E0B' }}>
                View All <ArrowRight size={14} />
              </button>
            </div>
            {todayAppointments.length === 0 ? (
              <p className="text-[13px]" style={{ color: '#64748B' }}>No appointments scheduled for today.</p>
            ) : (
              <div className="space-y-3">
                {todayAppointments.map((apt: any) => (
                  <div key={apt.id} className="flex items-center gap-3 p-2.5 rounded-lg" style={{ background: '#F7FBFC' }}>
                    <span className="text-[12px] font-mono" style={{ color: '#0891B2' }}>{apt.appointment_time || '—'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium truncate" style={{ color: '#1E293B' }}>{apt.patients?.full_name || 'Patient'}</p>
                      <p className="text-[11px]" style={{ color: '#64748B' }}>{apt.reason || 'General Consultation'}</p>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full" style={{ background: '#FFFBEB', color: '#D97706' }}>Pending</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Emergency Alerts */}
      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: emergencyAlerts.length > 0 ? '#EF4444' : '#E2EEF1' }}>
        <JharokhaArch color={emergencyAlerts.length > 0 ? '#EF4444' : '#10B981'} opacity={0.2} />
        <div className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={18} style={{ color: emergencyAlerts.length > 0 ? '#EF4444' : '#10B981' }} />
            <h3 className="text-[15px] font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Emergency Alerts</h3>
            {emergencyAlerts.length > 0 && (
              <span className="relative flex h-2.5 w-2.5 ml-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
            )}
          </div>
          {emergencyAlerts.length === 0 ? (
            <p className="text-[13px]" style={{ color: '#059669' }}>✅ No active emergency alerts.</p>
          ) : (
            <div className="space-y-2">
              {emergencyAlerts.map((alert: any) => (
                <div key={alert.id} className="p-3 rounded-lg" style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}>
                  <p className="text-[13px] font-medium" style={{ color: '#DC2626' }}>
                    🚨 {alert.patients?.full_name || 'Unknown Patient'} — {alert.scan_location || 'Emergency Gate'}
                  </p>
                  <p className="text-[11px]" style={{ color: '#64748B' }}>
                    {alert.scanned_by || 'Emergency Responder'} • {format(new Date(alert.scanned_at), 'HH:mm')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HospitalOverview;
