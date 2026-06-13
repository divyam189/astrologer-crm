import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, CheckCircle } from 'lucide-react';
import { remedyAPI, clientAPI } from '../services';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input, { Textarea } from '../components/Input';
import Badge from '../components/Badge';

const Remedies = () => {
  const [remedies, setRemedies] = useState([]);
  const [clients, setClients] = useState([]);
  const [modal, setModal] = useState(false);

  const load = () => remedyAPI.getAll().then((r) => setRemedies(r.data.data));

  useEffect(() => {
    load();
    clientAPI.getAll({ limit: 100 }).then((r) => setClients(r.data.data.clients));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await remedyAPI.create({
        clientId: fd.get('clientId'), title: fd.get('title'), description: fd.get('description'),
        dueDate: fd.get('dueDate') || undefined,
      });
      toast.success('Remedy added'); setModal(false); load();
    } catch { toast.error('Failed'); }
  };

  const markComplete = async (id) => {
    await remedyAPI.update(id, { status: 'COMPLETED', progress: 100 });
    toast.success('Marked complete'); load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <div><h2 className="text-xl font-semibold text-dark-50">Remedy Tracker</h2><p className="text-dark-400 text-sm">Track client remedy compliance</p></div>
        <Button onClick={() => setModal(true)}><Plus className="w-4 h-4" /> Add Remedy</Button>
      </div>
      <div className="space-y-3">
        {remedies.map((r) => (
          <div key={r.id} className="card p-4 flex items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-dark-100">{r.title}</h3>
                <Badge status={r.status} />
              </div>
              <p className="text-sm text-dark-400">{r.client.fullName}</p>
              {r.description && <p className="text-sm text-dark-300 mt-1">{r.description}</p>}
              <div className="mt-2 w-full bg-dark-700 rounded-full h-1.5">
                <div className="bg-primary-500 h-1.5 rounded-full" style={{ width: `${r.progress}%` }} />
              </div>
            </div>
            {r.status === 'ACTIVE' && (
              <Button size="sm" variant="secondary" onClick={() => markComplete(r.id)}><CheckCircle className="w-4 h-4" /></Button>
            )}
          </div>
        ))}
      </div>
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add Remedy">
        <form onSubmit={handleCreate} className="space-y-3">
          <select name="clientId" className="input-field" required>
            <option value="">Select Client</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.fullName}</option>)}
          </select>
          <Input name="title" label="Remedy Title" required />
          <Textarea name="description" label="Description" />
          <Input name="dueDate" label="Due Date" type="date" />
          <Button type="submit" className="w-full">Add</Button>
        </form>
      </Modal>
    </div>
  );
};

export default Remedies;
