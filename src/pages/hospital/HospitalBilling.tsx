import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Download, Eye } from 'lucide-react';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

type StatusFilter = 'All' | 'Pending' | 'Partial' | 'Paid' | 'Insurance Claim';

const statusStyles: Record<string, { bg: string; color: string }> = {
  Pending: { bg: '#FFFBEB', color: '#D97706' },
  Partial: { bg: '#EBF7FA', color: '#0891B2' },
  Paid: { bg: '#F0FDF4', color: '#059669' },
  'Insurance Claim': { bg: '#F1F5F9', color: '#64748B' },
};

const HospitalBilling = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const [bills, setBills] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('All');

  const fetchBills = async () => {
    if (!hospital) return;
    const { data } = await supabase.from('hospital_bills')
      .select('*, patients(full_name)')
      .eq('hospital_id', hospital.id)
      .order('bill_date', { ascending: false });
    setBills(data || []);
  };

  useEffect(() => { fetchBills(); }, [hospital]);

  const filtered = bills.filter(b => {
    if (filter !== 'All' && b.payment_status !== filter) return false;
    if (search) {
      const s = search.toLowerCase();
      return (b.patients?.full_name || '').toLowerCase().includes(s) || (b.bill_number || '').toLowerCase().includes(s);
    }
    return true;
  });

  const downloadPDF = (bill: any) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Sanjeevani — Hospital Bill', 20, 25);
    doc.setFontSize(12);
    doc.text(`Bill #: ${bill.bill_number || bill.id.slice(0, 8)}`, 20, 40);
    doc.text(`Patient: ${bill.patients?.full_name || 'N/A'}`, 20, 50);
    doc.text(`Date: ${format(new Date(bill.bill_date), 'dd MMM yyyy')}`, 20, 60);
    doc.text(`Total: ₹${bill.total || 0}`, 20, 70);
    doc.text(`Paid: ₹${bill.paid_amount || 0}`, 20, 80);
    doc.text(`Balance: ₹${bill.balance || 0}`, 20, 90);
    doc.text(`Status: ${bill.payment_status}`, 20, 100);
    doc.save(`bill-${bill.bill_number || bill.id.slice(0, 8)}.pdf`);
  };

  const tabs: StatusFilter[] = ['All', 'Pending', 'Partial', 'Paid', 'Insurance Claim'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Billing</h1>
        <Button className="text-[13px]" style={{ background: '#F59E0B', color: '#fff' }}>
          <Plus size={16} /> Create Bill
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#94A3B8' }} />
          <Input placeholder="Search by patient name or bill number..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 text-[13px]" style={{ borderColor: '#E2EEF1' }} />
        </div>
        <div className="flex gap-1 overflow-x-auto">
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
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Bill #</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Patient</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Date</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Total</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Paid</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Balance</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Status</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8" style={{ color: '#64748B' }}>No bills found.</td></tr>
              ) : filtered.map(b => {
                const st = statusStyles[b.payment_status] || statusStyles.Pending;
                return (
                  <tr key={b.id} style={{ borderBottom: '1px solid #E2EEF1' }} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-mono text-[12px]" style={{ color: '#0891B2' }}>{b.bill_number || b.id.slice(0, 8)}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{b.patients?.full_name || '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#64748B' }}>{format(new Date(b.bill_date), 'dd MMM yyyy')}</td>
                    <td className="px-4 py-3 font-medium" style={{ color: '#1E293B' }}>₹{b.total || 0}</td>
                    <td className="px-4 py-3" style={{ color: '#059669' }}>₹{b.paid_amount || 0}</td>
                    <td className="px-4 py-3" style={{ color: '#DC2626' }}>₹{b.balance || 0}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ background: st.bg, color: st.color }}>{b.payment_status}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded hover:bg-gray-100"><Eye size={14} style={{ color: '#0891B2' }} /></button>
                        <button onClick={() => downloadPDF(b)} className="p-1.5 rounded hover:bg-gray-100"><Download size={14} style={{ color: '#F59E0B' }} /></button>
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

export default HospitalBilling;
