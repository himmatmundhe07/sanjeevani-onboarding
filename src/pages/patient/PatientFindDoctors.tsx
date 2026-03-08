import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { Search, MapPin, Phone, Stethoscope, Building2, Bed } from 'lucide-react';

const PatientFindDoctors = () => {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchHospitals = async () => {
    setLoading(true);
    let q = supabase.from('hospitals').select('*').eq('verification_status', 'Verified');
    if (search) q = q.or(`city.ilike.%${search}%,hospital_name.ilike.%${search}%`);
    const { data } = await q.limit(20);
    setHospitals(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchHospitals(); }, [search]);

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="bg-white rounded-lg p-4 flex flex-col md:flex-row gap-3" style={{ border: '1px solid #E2EEF1' }}>
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-2.5" style={{ color: '#94A3B8' }} />
          <input className="field-input pl-9" placeholder="Search by hospital name or city..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <p className="text-center py-12 text-[13px]" style={{ color: '#94A3B8' }}>Loading hospitals...</p>
      ) : hospitals.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center" style={{ border: '1px solid #E2EEF1' }}>
          <Building2 size={40} className="mx-auto mb-3" style={{ color: '#D1EBF1' }} />
          <p className="text-[14px]" style={{ color: '#94A3B8' }}>No verified hospitals found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hospitals.map(h => (
            <div key={h.id} className="bg-white rounded-xl overflow-hidden hover:shadow-md transition-shadow" style={{ border: '1px solid #E2EEF1' }}>
              <JharokhaArch color="#F59E0B" opacity={0.18} />
              <div className="p-4">
                <div className="flex items-start gap-3 mb-3">
                  {h.logo_url ? (
                    <img src={h.logo_url} alt="" className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: '#EBF7FA' }}>
                      <Building2 size={20} style={{ color: '#0891B2' }} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-bold truncate" style={{ color: '#1E293B' }}>{h.hospital_name}</p>
                    <p className="text-[12px]" style={{ color: '#64748B' }}>{h.facility_type}</p>
                    {h.emergency_24x7 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: '#FEF2F2', color: '#EF4444' }}>⚡ 24/7 Emergency</span>
                    )}
                  </div>
                </div>

                <div className="space-y-1 text-[12px]" style={{ color: '#64748B' }}>
                  <p className="flex items-center gap-1"><MapPin size={12} /> {h.city}, {h.state}</p>
                  <p className="flex items-center gap-1"><Bed size={12} /> {h.total_beds || 0} beds · {h.total_doctors || 0} doctors</p>
                </div>

                {h.specializations?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {h.specializations.slice(0, 3).map((s: string) => (
                      <span key={s} className="px-2 py-0.5 rounded-full text-[10px]" style={{ background: '#EBF7FA', color: '#0891B2' }}>{s}</span>
                    ))}
                    {h.specializations.length > 3 && <span className="text-[10px]" style={{ color: '#64748B' }}>+{h.specializations.length - 3}</span>}
                  </div>
                )}

                <div className="flex gap-2 mt-3 pt-3" style={{ borderTop: '1px solid #F1F5F9' }}>
                  {h.emergency_helpline && (
                    <a href={`tel:${h.emergency_helpline}`} className="flex items-center gap-1 text-[12px] font-bold" style={{ color: '#EF4444' }}>
                      <Phone size={12} /> {h.emergency_helpline}
                    </a>
                  )}
                  {h.maps_link && (
                    <a href={h.maps_link} target="_blank" rel="noopener noreferrer" className="ml-auto text-[12px] font-medium" style={{ color: '#64748B' }}>
                      View on Maps →
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientFindDoctors;
