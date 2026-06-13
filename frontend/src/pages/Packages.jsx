import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Package, Gift } from 'lucide-react';
import { packageAPI, referralAPI, clientAPI } from '../services';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input, { Select, Textarea } from '../components/Input';
import { formatCurrency, formatLabel } from '../utils/constants';

const Packages = () => {
  const [tab, setTab] = useState('packages');
  const [packages, setPackages] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [clients, setClients] = useState([]);
  const [pkgModal, setPkgModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', sessions: 3, price: 5000, type: 'GENERAL' });

  const load = () => {
    packageAPI.getAll().then((r) => setPackages(r.data.data));
    referralAPI.getAll().then((r) => setReferrals(r.data.data));
    clientAPI.getAll({ limit: 100 }).then((r) => setClients(r.data.data.clients));
  };

  useEffect(() => { load(); }, []);

  const createPackage = async (e) => {
    e.preventDefault();
    try { await packageAPI.create({ ...form, sessions: parseInt(form.sessions), price: parseFloat(form.price) }); toast.success('Package created'); setPkgModal(false); load(); }
    catch { toast.error('Failed'); }
  };

  const assignPackage = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try { await packageAPI.assign({ clientId: fd.get('clientId'), packageId: fd.get('packageId') }); toast.success('Package assigned'); setAssignModal(false); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div><h2 className="text-xl font-semibold text-dark-50">Packages & Referrals</h2></div>
        <div className="flex gap-2">
          <div className="flex bg-dark-800 rounded-lg border border-dark-700/50 p-1">
            <button onClick={() => setTab('packages')} className={`px-3 py-1.5 rounded text-sm ${tab === 'packages' ? 'bg-primary-600/20 text-primary-400' : 'text-dark-400'}`}>Packages</button>
            <button onClick={() => setTab('referrals')} className={`px-3 py-1.5 rounded text-sm ${tab === 'referrals' ? 'bg-primary-600/20 text-primary-400' : 'text-dark-400'}`}>Referrals</button>
          </div>
          {tab === 'packages' && <><Button size="sm" variant="secondary" onClick={() => setAssignModal(true)}>Assign</Button><Button size="sm" onClick={() => setPkgModal(true)}><Plus className="w-4 h-4" /></Button></>}
        </div>
      </div>
      {tab === 'packages' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {packages.map((p) => (
            <div key={p.id} className="card-hover p-6">
              <Package className="w-8 h-8 text-primary-400 mb-3" />
              <h3 className="font-semibold text-dark-100">{p.name}</h3>
              <p className="text-sm text-dark-400 mt-1">{p.description}</p>
              <div className="flex justify-between mt-4">
                <span className="text-primary-400 font-bold">{formatCurrency(p.price)}</span>
                <span className="text-sm text-dark-400">{p.sessions} sessions</span>
              </div>
              <p className="text-xs text-dark-500 mt-2">{formatLabel(p.type)}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="card divide-y divide-dark-700/50">
          {referrals.map((r) => (
            <div key={r.id} className="p-4 flex items-center gap-3">
              <Gift className="w-5 h-5 text-primary-400" />
              <div><p className="text-dark-100">{r.fullName}</p><p className="text-xs text-dark-400">Referred by: {r.referredBy?.fullName} ({r.referredBy?.referralCode})</p></div>
            </div>
          ))}
          {!referrals.length && <p className="p-6 text-dark-400 text-sm text-center">No referrals yet</p>}
        </div>
      )}
      <Modal isOpen={pkgModal} onClose={() => setPkgModal(false)} title="Create Package">
        <form onSubmit={createPackage} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Sessions" type="number" value={form.sessions} onChange={(e) => setForm({ ...form, sessions: e.target.value })} />
            <Input label="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <Button type="submit" className="w-full">Create</Button>
        </form>
      </Modal>
      <Modal isOpen={assignModal} onClose={() => setAssignModal(false)} title="Assign Package">
        <form onSubmit={assignPackage} className="space-y-4">
          <Select name="clientId" label="Client" options={clients.map((c) => ({ value: c.id, label: c.fullName }))} required />
          <Select name="packageId" label="Package" options={packages.map((p) => ({ value: p.id, label: `${p.name} - ${formatCurrency(p.price)}` }))} required />
          <Button type="submit" className="w-full">Assign</Button>
        </form>
      </Modal>
    </div>
  );
};

export default Packages;
