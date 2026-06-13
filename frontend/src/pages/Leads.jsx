import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, UserPlus } from 'lucide-react';
import { leadAPI } from '../services';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input, { Select } from '../components/Input';
import Badge from '../components/Badge';
import { formatLabel } from '../utils/constants';

const LEAD_STATUSES = ['NEW','CONTACTED','QUALIFIED','CONVERTED','LOST'];
const LEAD_SOURCES = ['INSTAGRAM','REFERRAL','WALK_IN','WEBSITE','WHATSAPP','OTHER'];

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', source: 'OTHER', status: 'NEW' });

  const load = () => leadAPI.getAll({ limit: 50 }).then((r) => setLeads(r.data.data.leads));

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try { await leadAPI.create(form); toast.success('Lead added'); setModal(false); load(); }
    catch { toast.error('Failed'); }
  };

  const handleConvert = async (id) => {
    try { await leadAPI.convert(id); toast.success('Converted to client!'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const updateStatus = async (id, status) => {
    await leadAPI.update(id, { status });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <div><h2 className="text-xl font-semibold text-dark-50">Lead Management</h2><p className="text-dark-400 text-sm">Track inquiries & convert to clients</p></div>
        <Button onClick={() => setModal(true)}><Plus className="w-4 h-4" /> Add Lead</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {leads.map((l) => (
          <div key={l.id} className="card p-5">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-semibold text-dark-100">{l.fullName}</h3>
              <Badge status={l.status} />
            </div>
            <p className="text-sm text-dark-400">{l.phone}</p>
            <p className="text-xs text-dark-500 mt-1">{formatLabel(l.source)}</p>
            {l.notes && <p className="text-sm text-dark-300 mt-2">{l.notes}</p>}
            <div className="flex gap-2 mt-4">
              {l.status !== 'CONVERTED' && (
                <>
                  <select value={l.status} onChange={(e) => updateStatus(l.id, e.target.value)} className="input-field py-1 text-xs flex-1">
                    {LEAD_STATUSES.map((s) => <option key={s} value={s}>{formatLabel(s)}</option>)}
                  </select>
                  <Button size="sm" onClick={() => handleConvert(l.id)}><UserPlus className="w-4 h-4" /></Button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add Lead">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Select label="Source" options={LEAD_SOURCES.map((s) => ({ value: s, label: formatLabel(s) }))} value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
          <Button type="submit" className="w-full">Add Lead</Button>
        </form>
      </Modal>
    </div>
  );
};

export default Leads;
