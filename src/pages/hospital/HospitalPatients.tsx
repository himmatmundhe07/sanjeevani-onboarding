import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { Search, Plus, Eye, FileText, LogOut as DischargeIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

type RelType = 'All' | 'Admitted' | 'Outpatient' | 'Discharged' | 'Emergency';

const statusStyles: Record<string, { bg: string; color: string; label: string }> = {
  Admitted: { bg: '#EBF7FA', color: '#0891B2', label: '🛏 Admitted' },
  Outpatient: { bg: '#FFFBEB', color: '#D97706', label: '🚶 Outpatient' },
  Discharged: { bg: '#F0FDF4', color: '#059669', label: '✅ Discharged' },
  Emergency: { bg: '#FEF2F2', color: '#DC2626', label: '🚨 Emergency' },
};

const HospitalPatients = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const [patients, setPatients] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RelType>('All');
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    if (!hospital) return;
    let q = supabase
      .from('hospital_patients')
      .select('*, patients(id, full_name, profile_photo_url, date_of_birth, gender, blood_group, abha_id, allergies, chronic_conditions, current_medications, emergency_contact_name, emergency_contact_phone, insurance_provider, phone)')
      .eq('hospital_id', hospital.id)
      .order('admitted_at', { ascending: false });
    if (filter !== 'All') q = q.eq('relationship_type', filter);
    const { data } = await q;
    setPatients(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchPatients(); }, [hospital, filter]);

  const filtered = patients.filter(p => {
    if (!search) return true;
    const name = p.patients?.full_name?.toLowerCase() || '';
    const abha = p.patients?.abha_id?.toLowerCase() || '';
    const diag = p.diagnosis?.toLowerCase() || '';
    const s = search.toLowerCase();
    return name.includes(s) || abha.includes(s) || diag.includes(s);
  });

  const tabs: RelType[] = ['All', 'Admitted', 'Outpatient', 'Discharged', 'Emergency'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Patients</h1>
        <Button className="text-[13px]" style={{ background: '#F59E0B', color: '#fff' }}>
          <Plus size={16} /> Admit New Patient
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#94A3B8' }} />
          <Input placeholder="Search by patient name, ABHA ID, or diagnosis..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 text-[13px]" style={{ borderColor: '#E2EEF1' }} />
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className="px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap transition-all"
              style={{ background: filter === t ? '#FFFBEB' : 'transparent', color: filter === t ? '#F59E0B' : '#64748B', border: filter === t ? '1px solid #F59E0B' : '1px solid transparent' }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: '#E2EEF1' }}>
        <JharokhaArch color="#F59E0B" opacity={0.18} />
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]" style={{ fontFamily: 'Inter, sans-serif' }}>
            <thead>
              <tr style={{ background: '#F7FBFC', borderBottom: '1px solid #E2EEF1' }}>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Patient</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Age/Gender</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Diagnosis</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Ward/Bed</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Doctor</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Status</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Admitted</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-8" style={{ color: '#64748B' }}>Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8" style={{ color: '#64748B' }}>No patients found.</td></tr>
              ) : filtered.map(p => {
                const pat = p.patients;
                const st = statusStyles[p.relationship_type] || statusStyles.Admitted;
                const age = pat?.date_of_birth ? Math.floor((Date.now() - new Date(pat.date_of_birth).getTime()) / 31557600000) : '—';
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid #E2EEF1' }} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {pat?.profile_photo_url ? (
                          <img src={pat.profile_photo_url} alt="" className="w-7 h-7 rounded-full object-cover" />
                        ) : (
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: '#0891B2' }}>
                            {(pat?.full_name || '?').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-medium" style={{ color: '#1E293B' }}>{pat?.full_name || '—'}</p>
                          {pat?.abha_id && <p className="text-[11px]" style={{ color: '#0891B2' }}>{pat.abha_id}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{age} / {pat?.gender || '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{p.diagnosis || '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{p.ward || '—'} / {p.bed_number || '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{p.treating_doctor || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ background: st.bg, color: st.color }}>{st.label}</span>
                    </td>
                    <td className="px-4 py-3" style={{ color: '#64748B' }}>{p.admitted_at ? format(new Date(p.admitted_at), 'dd MMM yyyy') : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded hover:bg-gray-100" title="View"><Eye size={14} style={{ color: '#0891B2' }} /></button>
                        <button className="p-1.5 rounded hover:bg-gray-100" title="Notes"><FileText size={14} style={{ color: '#F59E0B' }} /></button>
                        {p.relationship_type === 'Admitted' && (
                          <button className="p-1.5 rounded hover:bg-gray-100" title="Discharge"><DischargeIcon size={14} style={{ color: '#10B981' }} /></button>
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

export default HospitalPatients;
