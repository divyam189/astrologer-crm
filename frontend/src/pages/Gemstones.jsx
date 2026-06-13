import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Gem } from 'lucide-react';
import { gemstoneAPI, clientAPI } from '../services';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input, { Select } from '../components/Input';
import { formatCurrency } from '../utils/constants';

const Gemstones = () => {
  const [gems, setGems] = useState([]);
  const [clients, setClients] = useState([]);
  const [addModal, setAddModal] = useState(false);
  const [sellModal, setSellModal] = useState(false);
  const [form, setForm] = useState({ name: '', hindiName: '', planet: '', weight: '', price: '', stock: 5 });

  const load = () => gemstoneAPI.getAll().then((r) => setGems(r.data.data));

  useEffect(() => {
    load();
    clientAPI.getAll({ limit: 100 }).then((r) => setClients(r.data.data.clients));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await gemstoneAPI.create({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock) });
      toast.success('Gemstone added'); setAddModal(false); load();
    } catch { toast.error('Failed'); }
  };

  const handleSell = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await gemstoneAPI.sell({ gemstoneId: fd.get('gemstoneId'), clientId: fd.get('clientId'), quantity: parseInt(fd.get('qty') || 1) });
      toast.success('Sale recorded'); setSellModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <div><h2 className="text-xl font-semibold text-dark-50">Gemstone Inventory</h2><p className="text-dark-400 text-sm">Manage ratna stock & sales</p></div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setSellModal(true)}>Record Sale</Button>
          <Button onClick={() => setAddModal(true)}><Plus className="w-4 h-4" /> Add</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {gems.map((g) => (
          <div key={g.id} className="card-hover p-5">
            <Gem className="w-8 h-8 text-primary-400 mb-2" />
            <h3 className="font-semibold text-dark-100">{g.name}</h3>
            {g.hindiName && <p className="text-sm text-dark-400">{g.hindiName}</p>}
            <div className="flex justify-between mt-3 text-sm">
              <span className="text-primary-400 font-bold">{formatCurrency(g.price)}</span>
              <span className={`${g.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>Stock: {g.stock}</span>
            </div>
            {g.planet && <p className="text-xs text-dark-500 mt-1">Planet: {g.planet}</p>}
          </div>
        ))}
      </div>
      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="Add Gemstone">
        <form onSubmit={handleAdd} className="space-y-3">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Hindi Name" value={form.hindiName} onChange={(e) => setForm({ ...form, hindiName: e.target.value })} />
          <Input label="Planet" value={form.planet} onChange={(e) => setForm({ ...form, planet: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <Input label="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </div>
          <Button type="submit" className="w-full">Add</Button>
        </form>
      </Modal>
      <Modal isOpen={sellModal} onClose={() => setSellModal(false)} title="Record Sale">
        <form onSubmit={handleSell} className="space-y-3">
          <Select name="gemstoneId" label="Gemstone" options={gems.filter((g) => g.stock > 0).map((g) => ({ value: g.id, label: `${g.name} (${g.stock} in stock)` }))} required />
          <Select name="clientId" label="Client" options={clients.map((c) => ({ value: c.id, label: c.fullName }))} required />
          <Input name="qty" label="Quantity" type="number" defaultValue={1} />
          <Button type="submit" className="w-full">Record Sale</Button>
        </form>
      </Modal>
    </div>
  );
};

export default Gemstones;
