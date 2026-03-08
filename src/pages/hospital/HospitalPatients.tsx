import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { Search, Plus, Eye, FileText, LogOut as DischargeIcon, X, Receipt } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { toast } from 'sonner';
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
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [drawerTab, setDrawerTab] = useState('overview');
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [dischargePatient, setDischargePatient] = useState<any>(null);
  const [admitStep, setAdmitStep] = useState(1);
  const [patientSearch, setPatientSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedAdmitPatient, setSelectedAdmitPatient] = useState<any>(null);
  const [admitForm, setAdmitForm] = useState({ relationship_type: 'Admitted', ward: '', bed_id: '', doctor_id: '', doctor_name: '', diagnosis: '', notes: '' });
  const [wards, setWards] = useState<string[]>([]);
  const [availableBeds, setAvailableBeds] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [dischargeForm, setDischargeForm] = useState({ discharge_summary: '', discharge_condition: 'Recovered', follow_up_date: '', follow_up_doctor: '' });

  const fetchPatients = useCallback(async () => {
    if (!hospital) return;
    let q = supabase
      .from('hospital_patients')
      .select('*, patients(id, full_name, profile_photo_url, date_of_birth, gender, blood_group, abha_id, allergies, chronic_conditions, current_medications, past_surgeries, emergency_contact_name, emergency_contact_phone, emergency_contact_relation, insurance_provider, insurance_policy_no, phone, organ_donor)')
      .eq('hospital_id', hospital.id)
      .order('admitted_at', { ascending: false });
    if (filter !== 'All') q = q.eq('relationship_type', filter);
    const { data } = await q;
    setPatients(data || []);
    setLoading(false);
  }, [hospital, filter]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  useEffect(() => {
    if (!hospital) return;
    // Fetch wards and doctors for admit modal
    const fetchMeta = async () => {
      const [bedsRes, staffRes] = await Promise.all([
        supabase.from('hospital_beds').select('ward_name').eq('hospital_id', hospital.id),
        supabase.from('hospital_staff').select('id, full_name, specialization').eq('hospital_id', hospital.id).eq('role', 'Doctor'),
      ]);
      const uniqueWards = [...new Set((bedsRes.data || []).map(b => b.ward_name))];
      setWards(uniqueWards);
      setDoctors(staffRes.data || []);
    };
    fetchMeta();
  }, [hospital]);

  const fetchNotes = async (patientId: string) => {
    if (!hospital) return;
    const { data } = await supabase.from('treatment_notes')
      .select('*')
      .eq('patient_id', patientId)
      .eq('hospital_id', hospital.id)
      .order('created_at', { ascending: false });
    setNotes(data || []);
  };

  const openDrawer = (p: any) => {
    setSelectedPatient(p);
    setDrawerTab('overview');
    fetchNotes(p.patients?.id || p.patient_id);
  };

  const addNote = async () => {
    if (!hospital || !selectedPatient || !newNote.trim()) return;
    await supabase.from('treatment_notes').insert({
      patient_id: selectedPatient.patients?.id || selectedPatient.patient_id,
      hospital_id: hospital.id,
      staff_name: hospital.admin_name || 'Admin',
      staff_role: 'Admin',
      note: newNote.trim(),
    });
    setNewNote('');
    fetchNotes(selectedPatient.patients?.id || selectedPatient.patient_id);
    toast.success('Note added');
  };

  // Admit flow
  const searchPatients = async () => {
    if (!patientSearch.trim()) return;
    const q = patientSearch.trim();
    const { data } = await supabase.from('patients')
      .select('id, full_name, profile_photo_url, blood_group, allergies, abha_id')
      .or(`abha_id.eq.${q},full_name.ilike.%${q}%,email.eq.${q}`)
      .limit(5);
    setSearchResults(data || []);
  };

  const fetchAvailableBeds = async (ward: string) => {
    if (!hospital) return;
    const { data } = await supabase.from('hospital_beds')
      .select('id, bed_number, bed_type')
      .eq('hospital_id', hospital.id)
      .eq('ward_name', ward)
      .eq('status', 'Available');
    setAvailableBeds(data || []);
  };

  const confirmAdmit = async () => {
    if (!hospital || !selectedAdmitPatient) return;
    const { error } = await supabase.from('hospital_patients').insert({
      hospital_id: hospital.id,
      patient_id: selectedAdmitPatient.id,
      treating_doctor_id: admitForm.doctor_id || null,
      treating_doctor: admitForm.doctor_name || null,
      relationship_type: admitForm.relationship_type,
      ward: admitForm.ward,
      bed_number: availableBeds.find(b => b.id === admitForm.bed_id)?.bed_number || null,
      diagnosis: admitForm.diagnosis,
      notes: admitForm.notes,
    });
    if (error) { toast.error(error.message); return; }
    if (admitForm.bed_id) {
      await supabase.from('hospital_beds')
        .update({ status: 'Occupied', patient_id: selectedAdmitPatient.id, admitted_at: new Date().toISOString() })
        .eq('id', admitForm.bed_id);
    }
    toast.success(`🏥 ${selectedAdmitPatient.full_name} admitted to ${admitForm.ward}`);
    setShowAdmitModal(false);
    resetAdmitForm();
    fetchPatients();
  };

  const resetAdmitForm = () => {
    setAdmitStep(1);
    setPatientSearch('');
    setSearchResults([]);
    setSelectedAdmitPatient(null);
    setAdmitForm({ relationship_type: 'Admitted', ward: '', bed_id: '', doctor_id: '', doctor_name: '', diagnosis: '', notes: '' });
  };

  const confirmDischarge = async () => {
    if (!hospital || !dischargePatient) return;
    await supabase.from('hospital_patients').update({
      discharged_at: new Date().toISOString(),
      relationship_type: 'Discharged',
      discharge_summary: dischargeForm.discharge_summary,
      discharge_condition: dischargeForm.discharge_condition,
      follow_up_date: dischargeForm.follow_up_date || null,
      follow_up_doctor: dischargeForm.follow_up_doctor || null,
    }).eq('id', dischargePatient.id);

    if (dischargePatient.bed_number) {
      await supabase.from('hospital_beds')
        .update({ status: 'Available', patient_id: null, admitted_at: null })
        .eq('hospital_id', hospital.id)
        .eq('bed_number', dischargePatient.bed_number);
    }
    toast.success(`✅ ${dischargePatient.patients?.full_name} discharged successfully.`);
    setShowDischargeModal(false);
    setDischargePatient(null);
    setDischargeForm({ discharge_summary: '', discharge_condition: 'Recovered', follow_up_date: '', follow_up_doctor: '' });
    fetchPatients();
  };

  const filtered = patients.filter(p => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (p.patients?.full_name?.toLowerCase() || '').includes(s) ||
      (p.patients?.abha_id?.toLowerCase() || '').includes(s) ||
      (p.diagnosis?.toLowerCase() || '').includes(s);
  });

  const tabs: RelType[] = ['All', 'Admitted', 'Outpatient', 'Discharged', 'Emergency'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Patients</h1>
        <Button onClick={() => { setShowAdmitModal(true); resetAdmitForm(); }} className="text-[13px]" style={{ background: '#F59E0B', color: '#fff' }}>
          <Plus size={16} /> Admit New Patient
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#94A3B8' }} />
          <Input placeholder="Search by patient name, ABHA ID, or diagnosis..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 text-[13px]" style={{ borderColor: '#E2EEF1' }} />
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className="px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap transition-all"
              style={{ background: filter === t ? '#EBF7FA' : 'transparent', color: filter === t ? '#0891B2' : '#64748B', border: filter === t ? '1px solid #0891B2' : '1px solid transparent' }}>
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
                {['Patient', 'Age/Gender', 'Diagnosis', 'Ward/Bed', 'Doctor', 'Status', 'Admitted', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>{h}</th>
                ))}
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
                          {pat?.abha_id && <p className="text-[11px]" style={{ color: '#0891B2' }}>ABHA: {pat.abha_id}</p>}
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
                        <button onClick={() => openDrawer(p)} className="p-1.5 rounded hover:bg-gray-100" title="View"><Eye size={14} style={{ color: '#0891B2' }} /></button>
                        <button onClick={() => { openDrawer(p); setDrawerTab('notes'); }} className="p-1.5 rounded hover:bg-gray-100" title="Notes"><FileText size={14} style={{ color: '#F59E0B' }} /></button>
                        {p.relationship_type === 'Admitted' && (
                          <button onClick={() => { setDischargePatient(p); setShowDischargeModal(true); }} className="p-1.5 rounded hover:bg-gray-100" title="Discharge"><DischargeIcon size={14} style={{ color: '#10B981' }} /></button>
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

      {/* Patient Detail Drawer */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/20" onClick={() => setSelectedPatient(null)} />
          <div className="relative w-full max-w-[560px] h-full bg-white shadow-xl overflow-y-auto animate-in slide-in-from-right duration-200">
            <JharokhaArch color="#F59E0B" opacity={0.18} />
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {selectedPatient.patients?.profile_photo_url ? (
                    <img src={selectedPatient.patients.profile_photo_url} alt="" className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: '#0891B2' }}>
                      {(selectedPatient.patients?.full_name || '?').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: '#1E293B' }}>{selectedPatient.patients?.full_name}</h2>
                    <div className="flex gap-2 mt-1">
                      {selectedPatient.patients?.blood_group && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background: '#FEF2F2', color: '#DC2626' }}>{selectedPatient.patients.blood_group}</span>
                      )}
                      {selectedPatient.patients?.abha_id && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ background: '#EBF7FA', color: '#0891B2' }}>ABHA: {selectedPatient.patients.abha_id}</span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ background: statusStyles[selectedPatient.relationship_type]?.bg, color: statusStyles[selectedPatient.relationship_type]?.color }}>
                        {statusStyles[selectedPatient.relationship_type]?.label}
                      </span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelectedPatient(null)} className="p-1.5 rounded hover:bg-gray-100"><X size={18} style={{ color: '#64748B' }} /></button>
              </div>

              <Tabs value={drawerTab} onValueChange={setDrawerTab}>
                <TabsList className="w-full justify-start mb-4" style={{ background: '#F7FBFC' }}>
                  <TabsTrigger value="overview" className="text-[12px]">Overview</TabsTrigger>
                  <TabsTrigger value="medical" className="text-[12px]">Medical</TabsTrigger>
                  <TabsTrigger value="vitals" className="text-[12px]">Vitals</TabsTrigger>
                  <TabsTrigger value="notes" className="text-[12px]">Notes</TabsTrigger>
                  <TabsTrigger value="billing" className="text-[12px]">Billing</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                  <div className="space-y-4 text-[13px]">
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        ['Name', selectedPatient.patients?.full_name],
                        ['DOB', selectedPatient.patients?.date_of_birth ? format(new Date(selectedPatient.patients.date_of_birth), 'dd MMM yyyy') : '—'],
                        ['Gender', selectedPatient.patients?.gender],
                        ['Blood Group', selectedPatient.patients?.blood_group],
                        ['Ward', selectedPatient.ward],
                        ['Bed', selectedPatient.bed_number],
                        ['Doctor', selectedPatient.treating_doctor],
                        ['Admitted', selectedPatient.admitted_at ? format(new Date(selectedPatient.admitted_at), 'dd MMM yyyy') : '—'],
                      ].map(([l, v]) => (
                        <div key={l as string}>
                          <p className="text-[11px]" style={{ color: '#64748B' }}>{l}</p>
                          <p className="font-medium" style={{ color: '#1E293B' }}>{v || '—'}</p>
                        </div>
                      ))}
                    </div>
                    {selectedPatient.patients?.emergency_contact_name && (
                      <div className="p-3 rounded-lg" style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}>
                        <p className="text-[12px] font-semibold mb-1" style={{ color: '#DC2626' }}>Emergency Contact</p>
                        <p style={{ color: '#1E293B' }}>{selectedPatient.patients.emergency_contact_name} ({selectedPatient.patients.emergency_contact_relation})</p>
                        <p style={{ color: '#1E293B' }}>{selectedPatient.patients.emergency_contact_phone}</p>
                      </div>
                    )}
                    {selectedPatient.patients?.insurance_provider && (
                      <div className="p-3 rounded-lg" style={{ background: '#F7FBFC', border: '1px solid #E2EEF1' }}>
                        <p className="text-[12px] font-semibold mb-1" style={{ color: '#64748B' }}>Insurance</p>
                        <p style={{ color: '#1E293B' }}>{selectedPatient.patients.insurance_provider} — {selectedPatient.patients.insurance_policy_no || 'N/A'}</p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="medical">
                  <div className="space-y-4 text-[13px]">
                    {selectedPatient.patients?.allergies?.length > 0 && (
                      <div className="p-3 rounded-lg" style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}>
                        <p className="text-[12px] font-semibold mb-2" style={{ color: '#DC2626' }}>⚠️ Allergies</p>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedPatient.patients.allergies.map((a: string) => (
                            <span key={a} className="px-2 py-0.5 rounded-full text-[11px]" style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>{a}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedPatient.patients?.chronic_conditions?.length > 0 && (
                      <div>
                        <p className="text-[12px] font-semibold mb-2" style={{ color: '#D97706' }}>Chronic Conditions</p>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedPatient.patients.chronic_conditions.map((c: string) => (
                            <span key={c} className="px-2 py-0.5 rounded-full text-[11px]" style={{ background: '#FFFBEB', color: '#D97706', border: '1px solid #FDE68A' }}>{c}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedPatient.patients?.current_medications?.length > 0 && (
                      <div>
                        <p className="text-[12px] font-semibold mb-2" style={{ color: '#0891B2' }}>Current Medications</p>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedPatient.patients.current_medications.map((m: string) => (
                            <span key={m} className="px-2 py-0.5 rounded-full text-[11px]" style={{ background: '#EBF7FA', color: '#0891B2', border: '1px solid #D1EBF1' }}>{m}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedPatient.patients?.past_surgeries?.length > 0 && (
                      <div>
                        <p className="text-[12px] font-semibold mb-2" style={{ color: '#64748B' }}>Past Surgeries</p>
                        <ul className="list-disc pl-4 space-y-1" style={{ color: '#1E293B' }}>
                          {selectedPatient.patients.past_surgeries.map((s: string) => <li key={s}>{s}</li>)}
                        </ul>
                      </div>
                    )}
                    <div className="flex gap-3">
                      {selectedPatient.patients?.organ_donor && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ background: '#F0FDF4', color: '#059669' }}>🫀 Organ Donor</span>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="vitals">
                  <p className="text-[13px] italic" style={{ color: '#64748B' }}>Vitals recording will be available in Part 2.</p>
                </TabsContent>

                <TabsContent value="notes">
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input placeholder="Add a treatment note..." value={newNote} onChange={e => setNewNote(e.target.value)} className="flex-1 text-[13px]" />
                      <Button onClick={addNote} className="text-[13px]" style={{ background: '#0891B2', color: '#fff' }}>Save</Button>
                    </div>
                    {notes.length === 0 ? (
                      <p className="text-[13px] italic" style={{ color: '#64748B' }}>No treatment notes yet.</p>
                    ) : notes.map(n => (
                      <div key={n.id} className="p-3 rounded-lg" style={{ background: '#F7FBFC', borderLeft: `3px solid ${n.staff_role === 'Doctor' ? '#0891B2' : n.staff_role === 'Nurse' ? '#F59E0B' : '#94A3B8'}` }}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[12px] font-semibold" style={{ color: '#1E293B' }}>{n.staff_name}</span>
                          <span className="text-[11px]" style={{ color: '#64748B' }}>{n.staff_role}</span>
                          <span className="text-[11px] ml-auto" style={{ color: '#94A3B8' }}>{format(new Date(n.created_at), 'dd MMM, HH:mm')}</span>
                        </div>
                        <p className="text-[13px]" style={{ color: '#1E293B' }}>{n.note}</p>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="billing">
                  <p className="text-[13px] italic" style={{ color: '#64748B' }}>Billing details will be available in Part 2.</p>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      )}

      {/* Admit New Patient Modal */}
      {showAdmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/20" onClick={() => setShowAdmitModal(false)} />
          <div className="relative w-full max-w-[520px] bg-white rounded-xl shadow-xl overflow-hidden">
            <JharokhaArch color="#F59E0B" opacity={0.18} />
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold" style={{ color: '#1E293B' }}>Admit New Patient</h2>
                <button onClick={() => setShowAdmitModal(false)}><X size={18} style={{ color: '#64748B' }} /></button>
              </div>

              {admitStep === 1 && (
                <div className="space-y-4">
                  <p className="text-[13px] font-semibold" style={{ color: '#64748B' }}>Step 1 — Find Patient</p>
                  <div className="flex gap-2">
                    <Input placeholder="Search by ABHA ID, name, or email..." value={patientSearch} onChange={e => setPatientSearch(e.target.value)} className="flex-1 text-[13px]" />
                    <Button onClick={searchPatients} className="text-[13px]" style={{ background: '#0891B2', color: '#fff' }}>Search</Button>
                  </div>
                  {searchResults.map(p => (
                    <button key={p.id} onClick={() => { setSelectedAdmitPatient(p); setAdmitStep(2); }}
                      className="w-full p-3 rounded-lg border text-left hover:shadow-sm transition-all" style={{ borderColor: '#E2EEF1' }}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: '#0891B2' }}>
                          {p.full_name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-[13px] font-medium" style={{ color: '#1E293B' }}>{p.full_name}</p>
                          <div className="flex gap-2">
                            {p.blood_group && <span className="text-[11px] font-bold" style={{ color: '#DC2626' }}>{p.blood_group}</span>}
                            {p.abha_id && <span className="text-[11px]" style={{ color: '#0891B2' }}>ABHA: {p.abha_id}</span>}
                          </div>
                        </div>
                      </div>
                      {p.allergies?.length > 0 && (
                        <div className="mt-2 p-2 rounded" style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}>
                          <p className="text-[11px]" style={{ color: '#D97706' }}>⚠️ Allergies: {p.allergies.join(', ')}</p>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {admitStep === 2 && selectedAdmitPatient && (
                <div className="space-y-4">
                  <p className="text-[13px] font-semibold" style={{ color: '#64748B' }}>Step 2 — Admission Details for {selectedAdmitPatient.full_name}</p>
                  <div className="flex gap-2">
                    {['Admitted', 'Outpatient', 'Emergency'].map(t => (
                      <button key={t} onClick={() => setAdmitForm({ ...admitForm, relationship_type: t })}
                        className="px-3 py-1.5 rounded-full text-[12px] font-medium"
                        style={{ background: admitForm.relationship_type === t ? '#EBF7FA' : 'transparent', color: admitForm.relationship_type === t ? '#0891B2' : '#64748B', border: admitForm.relationship_type === t ? '1px solid #0891B2' : '1px solid #E2EEF1' }}>
                        {t}
                      </button>
                    ))}
                  </div>
                  <select value={admitForm.ward} onChange={e => { setAdmitForm({ ...admitForm, ward: e.target.value, bed_id: '' }); fetchAvailableBeds(e.target.value); }}
                    className="w-full text-[13px] rounded-md border px-3 py-2.5" style={{ borderColor: '#E2EEF1' }}>
                    <option value="">Select Ward</option>
                    {wards.map(w => <option key={w} value={w}>{w}</option>)}
                  </select>
                  {admitForm.ward && (
                    <select value={admitForm.bed_id} onChange={e => setAdmitForm({ ...admitForm, bed_id: e.target.value })}
                      className="w-full text-[13px] rounded-md border px-3 py-2.5" style={{ borderColor: '#E2EEF1' }}>
                      <option value="">Select Available Bed</option>
                      {availableBeds.map(b => <option key={b.id} value={b.id}>{b.bed_number} ({b.bed_type})</option>)}
                    </select>
                  )}
                  <select value={admitForm.doctor_id} onChange={e => {
                    const doc = doctors.find(d => d.id === e.target.value);
                    setAdmitForm({ ...admitForm, doctor_id: e.target.value, doctor_name: doc?.full_name || '' });
                  }}
                    className="w-full text-[13px] rounded-md border px-3 py-2.5" style={{ borderColor: '#E2EEF1' }}>
                    <option value="">Select Treating Doctor</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.full_name} — {d.specialization}</option>)}
                  </select>
                  <Input placeholder="Diagnosis" value={admitForm.diagnosis} onChange={e => setAdmitForm({ ...admitForm, diagnosis: e.target.value })} className="text-[13px]" />
                  <textarea placeholder="Notes..." value={admitForm.notes} onChange={e => setAdmitForm({ ...admitForm, notes: e.target.value })}
                    className="w-full text-[13px] rounded-md border px-3 py-2.5 min-h-[80px]" style={{ borderColor: '#E2EEF1' }} />
                  <div className="flex gap-2">
                    <Button onClick={() => setAdmitStep(1)} variant="outline" className="text-[13px]">Back</Button>
                    <Button onClick={confirmAdmit} className="text-[13px] flex-1" style={{ background: '#F59E0B', color: '#fff' }}>Confirm Admission</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Discharge Modal */}
      {showDischargeModal && dischargePatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/20" onClick={() => setShowDischargeModal(false)} />
          <div className="relative w-full max-w-[480px] bg-white rounded-xl shadow-xl overflow-hidden">
            <JharokhaArch color="#10B981" opacity={0.18} />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold" style={{ color: '#1E293B' }}>Discharge {dischargePatient.patients?.full_name}</h2>
                <button onClick={() => setShowDischargeModal(false)}><X size={18} style={{ color: '#64748B' }} /></button>
              </div>
              <textarea placeholder="Discharge Summary..." value={dischargeForm.discharge_summary} onChange={e => setDischargeForm({ ...dischargeForm, discharge_summary: e.target.value })}
                className="w-full text-[13px] rounded-md border px-3 py-2.5 min-h-[100px]" style={{ borderColor: '#E2EEF1' }} />
              <select value={dischargeForm.discharge_condition} onChange={e => setDischargeForm({ ...dischargeForm, discharge_condition: e.target.value })}
                className="w-full text-[13px] rounded-md border px-3 py-2.5" style={{ borderColor: '#E2EEF1' }}>
                {['Recovered', 'Improved', 'Referred', 'Against Medical Advice', 'Deceased'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <Input type="date" placeholder="Follow-up Date" value={dischargeForm.follow_up_date} onChange={e => setDischargeForm({ ...dischargeForm, follow_up_date: e.target.value })} className="text-[13px]" />
              <Input placeholder="Follow-up Doctor" value={dischargeForm.follow_up_doctor} onChange={e => setDischargeForm({ ...dischargeForm, follow_up_doctor: e.target.value })} className="text-[13px]" />
              <Button onClick={confirmDischarge} className="w-full text-[13px]" style={{ background: '#10B981', color: '#fff' }}>Confirm Discharge</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalPatients;
