import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Users, Eye, Pencil, Trash2 } from 'lucide-react';
import { clientAPI } from '../../services';
import SearchBar from '../../components/SearchBar';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input, { Select, Textarea } from '../../components/Input';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { TableSkeleton } from '../../components/Skeleton';
import { GENDERS, MARITAL_STATUSES, formatLabel, formatDate } from '../../utils/constants';

const ClientForm = ({ defaultValues, onSubmit, loading }) => {
  const { register, handleSubmit } = useForm({ defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Full Name *" {...register('fullName', { required: true })} />
        <Input label="Phone *" {...register('phone', { required: true })} />
        <Input label="Email" type="email" {...register('email')} />
        <Input label="Date of Birth" type="date" {...register('dateOfBirth')} />
        <Input label="Time of Birth" placeholder="10:30 AM" {...register('timeOfBirth')} />
        <Input label="Place of Birth" {...register('placeOfBirth')} />
        <Select
          label="Gender"
          placeholder="Select gender"
          options={GENDERS.map((g) => ({ value: g, label: formatLabel(g) }))}
          {...register('gender')}
        />
        <Select
          label="Marital Status"
          placeholder="Select status"
          options={MARITAL_STATUSES.map((s) => ({ value: s, label: formatLabel(s) }))}
          {...register('maritalStatus')}
        />
        <Input label="Occupation" className="md:col-span-2" {...register('occupation')} />
        <Textarea label="Notes" className="md:col-span-2" {...register('notes')} />
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <Button type="submit" loading={loading}>Save Client</Button>
      </div>
    </form>
  );
};

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const res = await clientAPI.getAll({
        search,
        gender: genderFilter || undefined,
        page: pagination.page,
        limit: 10,
      });
      setClients(res.data.data.clients);
      setPagination(res.data.data.pagination);
    } catch {
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  }, [search, genderFilter, pagination.page]);

  useEffect(() => {
    const timer = setTimeout(fetchClients, 300);
    return () => clearTimeout(timer);
  }, [fetchClients]);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editingClient) {
        await clientAPI.update(editingClient.id, data);
        toast.success('Client updated');
      } else {
        await clientAPI.create(data);
        toast.success('Client created');
      }
      setModalOpen(false);
      setEditingClient(null);
      fetchClients();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this client?')) return;
    try {
      await clientAPI.delete(id);
      toast.success('Client deleted');
      fetchClients();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-dark-50">Clients</h2>
          <p className="text-dark-400 text-sm">Manage your client database</p>
        </div>
        <Button onClick={() => { setEditingClient(null); setModalOpen(true); }}>
          <Plus className="w-4 h-4" /> Add Client
        </Button>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-4">
        <SearchBar
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, email..."
          className="flex-1"
        />
        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          className="input-field w-full sm:w-48"
        >
          <option value="">All Genders</option>
          {GENDERS.map((g) => (
            <option key={g} value={g}>{formatLabel(g)}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6"><TableSkeleton /></div>
        ) : clients.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No clients found"
            description="Start building your client database by adding your first client."
            action={
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4" /> Add Client
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700/50">
                  <th className="text-left p-4 text-sm font-medium text-dark-400">Name</th>
                  <th className="text-left p-4 text-sm font-medium text-dark-400">Phone</th>
                  <th className="text-left p-4 text-sm font-medium text-dark-400 hidden md:table-cell">Email</th>
                  <th className="text-left p-4 text-sm font-medium text-dark-400 hidden lg:table-cell">DOB</th>
                  <th className="text-left p-4 text-sm font-medium text-dark-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id} className="border-b border-dark-700/30 hover:bg-dark-700/20 transition-colors">
                    <td className="p-4">
                      <p className="font-medium text-dark-100">{client.fullName}</p>
                      <p className="text-xs text-dark-400">{formatLabel(client.gender)}</p>
                    </td>
                    <td className="p-4 text-dark-300">{client.phone}</td>
                    <td className="p-4 text-dark-300 hidden md:table-cell">{client.email || '—'}</td>
                    <td className="p-4 text-dark-300 hidden lg:table-cell">{formatDate(client.dateOfBirth)}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <Link to={`/clients/${client.id}`} className="btn-ghost p-2">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => { setEditingClient(client); setModalOpen(true); }}
                          className="btn-ghost p-2"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(client.id)} className="btn-ghost p-2 text-red-400">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="p-4">
          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            onPageChange={(p) => setPagination((prev) => ({ ...prev, page: p }))}
          />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingClient(null); }}
        title={editingClient ? 'Edit Client' : 'Add New Client'}
        size="lg"
      >
        <ClientForm
          defaultValues={editingClient || {}}
          onSubmit={handleSave}
          loading={saving}
        />
      </Modal>
    </div>
  );
};

export default Clients;
