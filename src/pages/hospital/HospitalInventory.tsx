import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import JharokhaArch from '@/components/admin/JharokhaArch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, AlertTriangle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { format, addDays, isBefore } from 'date-fns';
import type { HospitalProfile } from '@/hooks/useHospitalContext';

type CatFilter = 'All' | 'Medicine' | 'Equipment' | 'Consumable' | 'Blood Unit' | 'Vaccine' | 'Surgical Supply' | 'Low Stock';

const HospitalInventory = () => {
  const { hospital } = useOutletContext<{ hospital: HospitalProfile | null }>();
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<CatFilter>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ item_name: '', category: 'Medicine', quantity: 0, unit: 'tablets', min_threshold: 10, supplier: '', expiry_date: '' });

  const fetchItems = async () => {
    if (!hospital) return;
    const { data } = await supabase.from('hospital_inventory').select('*').eq('hospital_id', hospital.id).order('item_name');
    setItems(data || []);
  };

  useEffect(() => { fetchItems(); }, [hospital]);

  const addItem = async () => {
    if (!hospital || !form.item_name) return;
    const { error } = await supabase.from('hospital_inventory').insert({
      hospital_id: hospital.id, item_name: form.item_name, category: form.category, quantity: form.quantity,
      unit: form.unit, min_threshold: form.min_threshold, supplier: form.supplier,
      expiry_date: form.expiry_date || null, last_restocked: new Date().toISOString(),
    });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Item added' });
    setForm({ item_name: '', category: 'Medicine', quantity: 0, unit: 'tablets', min_threshold: 10, supplier: '', expiry_date: '' });
    setShowAdd(false);
    fetchItems();
  };

  const getStatus = (item: any) => {
    if (item.quantity === 0) return { label: '❌ Out', bg: '#FEF2F2', color: '#DC2626' };
    if (item.quantity <= item.min_threshold) return { label: '⚠️ Low', bg: '#FFFBEB', color: '#D97706' };
    if (item.expiry_date && isBefore(new Date(item.expiry_date), new Date())) return { label: '💀 Expired', bg: '#FEF2F2', color: '#DC2626' };
    if (item.expiry_date && isBefore(new Date(item.expiry_date), addDays(new Date(), 30))) return { label: '🕐 Expiring', bg: '#FFFBEB', color: '#D97706' };
    return { label: '✅ OK', bg: '#F0FDF4', color: '#059669' };
  };

  const lowCount = items.filter(i => i.quantity <= i.min_threshold || i.quantity === 0).length;

  const filtered = items.filter(i => {
    if (filter === 'Low Stock' && i.quantity > i.min_threshold && i.quantity > 0) return false;
    if (filter !== 'All' && filter !== 'Low Stock' && i.category !== filter) return false;
    if (search && !i.item_name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const tabs: CatFilter[] = ['All', 'Medicine', 'Equipment', 'Consumable', 'Blood Unit', 'Vaccine', 'Low Stock'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl font-bold" style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1E293B' }}>Inventory</h1>
        <Button onClick={() => setShowAdd(!showAdd)} className="text-[13px]" style={{ background: '#F59E0B', color: '#fff' }}>
          <Plus size={16} /> Add Item
        </Button>
      </div>

      {lowCount > 0 && (
        <div className="flex items-center gap-2 p-3 rounded-lg" style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}>
          <AlertTriangle size={16} style={{ color: '#D97706' }} />
          <span className="text-[13px] font-medium" style={{ color: '#92400E' }}>⚠️ {lowCount} items are running low. Review and restock.</span>
          <button onClick={() => setFilter('Low Stock')} className="ml-auto text-[12px] font-medium" style={{ color: '#D97706' }}>View Low Stock</button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#94A3B8' }} />
          <Input placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 text-[13px]" style={{ borderColor: '#E2EEF1' }} />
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

      {showAdd && (
        <div className="bg-white rounded-xl border p-5 space-y-3" style={{ borderColor: '#E2EEF1' }}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Input placeholder="Item Name *" value={form.item_name} onChange={e => setForm({ ...form, item_name: e.target.value })} className="text-[13px]" />
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="text-[13px] rounded-md border px-3 py-2" style={{ borderColor: '#E2EEF1' }}>
              {['Medicine', 'Equipment', 'Consumable', 'Blood Unit', 'Vaccine', 'Surgical Supply'].map(c => <option key={c}>{c}</option>)}
            </select>
            <Input type="number" placeholder="Quantity" value={form.quantity} onChange={e => setForm({ ...form, quantity: +e.target.value })} className="text-[13px]" />
            <Input placeholder="Unit (tablets, vials)" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className="text-[13px]" />
            <Input type="number" placeholder="Min Threshold" value={form.min_threshold} onChange={e => setForm({ ...form, min_threshold: +e.target.value })} className="text-[13px]" />
            <Input placeholder="Supplier" value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} className="text-[13px]" />
            <Input type="date" placeholder="Expiry Date" value={form.expiry_date} onChange={e => setForm({ ...form, expiry_date: e.target.value })} className="text-[13px]" />
            <Button onClick={addItem} className="text-[13px]" style={{ background: '#F59E0B', color: '#fff' }}>Save</Button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: '#E2EEF1' }}>
        <JharokhaArch color="#F59E0B" opacity={0.18} />
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]" style={{ fontFamily: 'Inter, sans-serif' }}>
            <thead>
              <tr style={{ background: '#F7FBFC', borderBottom: '1px solid #E2EEF1' }}>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Item</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Category</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Qty</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Threshold</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Expiry</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Supplier</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8" style={{ color: '#64748B' }}>No items found.</td></tr>
              ) : filtered.map(i => {
                const st = getStatus(i);
                return (
                  <tr key={i.id} style={{ borderBottom: '1px solid #E2EEF1' }} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-medium" style={{ color: '#1E293B' }}>{i.item_name}</td>
                    <td className="px-4 py-3" style={{ color: '#64748B' }}>{i.category}</td>
                    <td className="px-4 py-3" style={{ color: '#1E293B' }}>{i.quantity} {i.unit}</td>
                    <td className="px-4 py-3" style={{ color: '#64748B' }}>{i.min_threshold}</td>
                    <td className="px-4 py-3" style={{ color: '#64748B' }}>{i.expiry_date ? format(new Date(i.expiry_date), 'dd MMM yyyy') : '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#64748B' }}>{i.supplier || '—'}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ background: st.bg, color: st.color }}>{st.label}</span></td>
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

export default HospitalInventory;
