import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, RefreshCw } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

type RoleFilter = 'All' | 'Doctor' | 'Nurse' | 'Support Staff' | 'On Duty';

const roleColors: Record<string, string> = { Doctor: '#0891B2', Nurse: '#F59E0B', Technician: '#64748B', 'Support Staff': '#94A3B8', 'Admin Staff': '#64748B', Pharmacist: '#10B981', Paramedic: '#EF4444' };

const HospitalStaff = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const [staff, setStaff] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RoleFilter>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ full_name: '', role: 'Doctor', specialization: '', registration_no: '', phone: '', email: '', shift: 'Morning' });

  const fetchStaff = async () => {
    if (!hospital) return;
    const { data } = await supabase.from('hospital_staff').select('*').eq('hospital_id', hospital.id).order('full_name');
    setStaff(data || []);
  };

  useEffect(() => { fetchStaff(); }, [hospital]);

  const addStaff = async () => {
    if (!hospital || !form.full_name) return;
    const { error } = await supabase.from('hospital_staff').insert({ hospital_id: hospital.id, ...form });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Staff member added' });
    setForm({ full_name: '', role: 'Doctor', specialization: '', registration_no: '', phone: '', email: '', shift: 'Morning' });
    setShowAdd(false);
    fetchStaff();
  };

  const toggleDuty = async (id: string, current: boolean) => {
    await supabase.from('hospital_staff').update({ is_on_duty: !current }).eq('id', id);
    fetchStaff();
  };

  const filtered = staff.filter(s => {
    if (filter === 'On Duty' && !s.is_on_duty) return false;
    if (filter !== 'All' && filter !== 'On Duty' && s.role !== filter) return false;
    if (search && !s.full_name.toLowerCase().includes(search.toLowerCase()) && !(s.specialization || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const tabs: RoleFilter[] = ['All', 'Doctor', 'Nurse', 'Support Staff', 'On Duty'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Staff Roster</h1>
        <Button onClick={() => setShowAdd(!showAdd)} className="text-[13px]" style={{ background: '#F59E0B', color: '#fff' }}>
          <Plus size={16} /> Add Staff Member
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#94A3B8' }} />
          <Input placeholder="Search by name or specialization..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 text-[13px]" style={{ borderColor: '#E2EEF1' }} />
        </div>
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

      {showAdd && (
        <div className="bg-white rounded-xl border p-5 space-y-3" style={{ borderColor: '#E2EEF1' }}>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <Input placeholder="Full Name *" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} className="text-[13px]" />
            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="text-[13px] rounded-md border px-3 py-2" style={{ borderColor: '#E2EEF1' }}>
              {['Doctor', 'Nurse', 'Technician', 'Support Staff', 'Admin Staff', 'Pharmacist', 'Paramedic'].map(r => <option key={r}>{r}</option>)}
            </select>
            <Input placeholder="Specialization" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} className="text-[13px]" />
            <Input placeholder="Registration No." value={form.registration_no} onChange={e => setForm({ ...form, registration_no: e.target.value })} className="text-[13px]" />
            <Input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="text-[13px]" />
            <select value={form.shift} onChange={e => setForm({ ...form, shift: e.target.value })} className="text-[13px] rounded-md border px-3 py-2" style={{ borderColor: '#E2EEF1' }}>
              {['Morning', 'Afternoon', 'Night', 'Rotating'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <Button onClick={addStaff} className="text-[13px]" style={{ background: '#F59E0B', color: '#fff' }}>Save Staff Member</Button>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl border p-8 text-center" style={{ borderColor: '#E2EEF1' }}>
            <p className="text-[14px]" style={{ color: '#64748B' }}>No staff members found.</p>
          </div>
        ) : filtered.map(s => (
          <div key={s.id} className="bg-white rounded-xl border overflow-hidden hover:shadow-md transition-all" style={{ borderColor: '#E2EEF1' }}>
            <JharokhaArch color={roleColors[s.role] || '#64748B'} opacity={0.18} />
            <div className="p-4 text-center">
              <div className="w-14 h-14 rounded-full mx-auto mb-2 flex items-center justify-center text-[16px] font-bold text-white" style={{ background: roleColors[s.role] || '#64748B' }}>
                {s.full_name.slice(0, 2).toUpperCase()}
              </div>
              <p className="text-[15px] font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>{s.full_name}</p>
              <p className="text-[12px] mb-1" style={{ color: roleColors[s.role] }}>🩺 {s.specialization || s.role}</p>
              {s.registration_no && <p className="text-[11px]" style={{ color: '#64748B' }}>Reg: {s.registration_no}</p>}
              {s.phone && <p className="text-[11px]" style={{ color: '#64748B' }}>📞 {s.phone}</p>}
              <p className="text-[11px] mt-1" style={{ color: '#64748B' }}>Shift: {s.shift || '—'}</p>
              <div className="flex items-center justify-center gap-2 mt-3">
                <span className="text-[12px] font-medium" style={{ color: s.is_on_duty ? '#059669' : '#64748B' }}>
                  {s.is_on_duty ? '🟢 On Duty' : '⚫ Off Duty'}
                </span>
                <button onClick={() => toggleDuty(s.id, s.is_on_duty)} className="p-1.5 rounded hover:bg-gray-100" title="Toggle Duty">
                  <RefreshCw size={14} style={{ color: '#F59E0B' }} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HospitalStaff;
