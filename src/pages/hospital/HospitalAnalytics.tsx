import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import JharokhaArch from '@/components/admin/JharokhaArch';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

const COLORS = ['#F59E0B', '#0891B2', '#10B981', '#EF4444', '#8B5CF6', '#EC4899'];

const HospitalAnalytics = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const [metrics, setMetrics] = useState({ avgOccupancy: 0, avgStay: 0, topSpec: 'N/A', collectionRate: 0 });
  const [admissionData, setAdmissionData] = useState<any[]>([]);
  const [bedData, setBedData] = useState<any[]>([]);
  const [revenueData, setRevenueData] = useState<any[]>([]);

  useEffect(() => {
    if (!hospital) return;
    const fetchAnalytics = async () => {
      // Beds
      const { data: beds } = await supabase.from('hospital_beds').select('status').eq('hospital_id', hospital.id);
      const totalBeds = (beds || []).length;
      const occupied = (beds || []).filter(b => b.status === 'Occupied').length;
      const avgOcc = totalBeds > 0 ? Math.round((occupied / totalBeds) * 100) : 0;

      // Bills
      const { data: bills } = await supabase.from('hospital_bills').select('total, paid_amount').eq('hospital_id', hospital.id);
      const totalBilled = (bills || []).reduce((s, b) => s + (Number(b.total) || 0), 0);
      const totalCollected = (bills || []).reduce((s, b) => s + (Number(b.paid_amount) || 0), 0);
      const collRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

      setMetrics({ avgOccupancy: avgOcc, avgStay: 4, topSpec: 'General Medicine', collectionRate: collRate });

      // Mock chart data for demo
      const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (6 - i));
        return { day: d.toLocaleDateString('en', { weekday: 'short' }), admissions: Math.floor(Math.random() * 10) + 2, occupancy: Math.min(100, avgOcc + Math.floor(Math.random() * 20) - 10) };
      });
      setAdmissionData(days);
      setBedData(days);
      setRevenueData([
        { name: 'Week 1', billed: Math.floor(totalBilled * 0.3), collected: Math.floor(totalCollected * 0.3) },
        { name: 'Week 2', billed: Math.floor(totalBilled * 0.25), collected: Math.floor(totalCollected * 0.25) },
        { name: 'Week 3', billed: Math.floor(totalBilled * 0.25), collected: Math.floor(totalCollected * 0.25) },
        { name: 'Week 4', billed: Math.floor(totalBilled * 0.2), collected: Math.floor(totalCollected * 0.2) },
      ]);
    };
    fetchAnalytics();
  }, [hospital]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Analytics</h1>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avg Bed Occupancy', value: `${metrics.avgOccupancy}%` },
          { label: 'Avg Length of Stay', value: `${metrics.avgStay} days` },
          { label: 'Top Specialization', value: metrics.topSpec },
          { label: 'Collection Rate', value: `${metrics.collectionRate}%` },
        ].map(m => (
          <div key={m.label} className="bg-white rounded-xl border p-4" style={{ borderColor: '#E2EEF1' }}>
            <p className="text-[12px]" style={{ color: '#64748B' }}>{m.label}</p>
            <p className="text-lg font-bold" style={{ color: '#1E293B' }}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: '#E2EEF1' }}>
          <JharokhaArch color="#F59E0B" opacity={0.18} />
          <div className="p-5">
            <h3 className="text-[14px] font-bold mb-4" style={{ color: '#1E293B' }}>Patient Admissions (Last 7 days)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={admissionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2EEF1" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="admissions" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: '#E2EEF1' }}>
          <JharokhaArch color="#0891B2" opacity={0.18} />
          <div className="p-5">
            <h3 className="text-[14px] font-bold mb-4" style={{ color: '#1E293B' }}>Bed Occupancy Rate (Last 7 days)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={bedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2EEF1" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="occupancy" stroke="#0891B2" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border overflow-hidden lg:col-span-2" style={{ borderColor: '#E2EEF1' }}>
          <JharokhaArch color="#F59E0B" opacity={0.18} />
          <div className="p-5">
            <h3 className="text-[14px] font-bold mb-4" style={{ color: '#1E293B' }}>Revenue Overview</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2EEF1" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="billed" fill="#F59E0B" name="Billed" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collected" fill="#10B981" name="Collected" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalAnalytics;
