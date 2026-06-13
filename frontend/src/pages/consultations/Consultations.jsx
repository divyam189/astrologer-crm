import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, FileText, Eye, Pencil, Trash2, Sparkles } from 'lucide-react';
import { consultationAPI, clientAPI, authAPI } from '../../services';
import { useAuth } from '../../context/AuthContext';
import SearchBar from '../../components/SearchBar';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input, { Select, Textarea } from '../../components/Input';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { TableSkeleton } from '../../components/Skeleton';
import { formatDate } from '../../utils/constants';

const ConsultationForm = ({ defaultValues, clients, astrologers, onSubmit, loading }) => {
  const { register, handleSubmit } = useForm({ defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Client *"
          placeholder="Select client"
          options={clients.map((c) => ({ value: c.id, label: c.fullName }))}
          {...register('clientId', { required: true })}
        />
        <Select
          label="Astrologer *"
          placeholder="Select astrologer"
          options={astrologers.map((a) => ({ value: a.id, label: a.fullName }))}
          {...register('astrologerId', { required: true })}
        />
      </div>
      <Textarea label="Consultation Notes" {...register('consultationNotes')} />
      <Textarea label="Problems Discussed" {...register('problemsDiscussed')} />
      <Textarea label="Remedies Suggested" {...register('remediesSuggested')} />
      <Textarea label="Gemstones Recommended" {...register('gemstonesRecommended')} />
      <Input label="Follow-up Date" type="date" {...register('followUpDate')} />
      <div className="flex justify-end">
        <Button type="submit" loading={loading}>Save Consultation</Button>
      </div>
    </form>
  );
};

const Consultations = () => {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [clients, setClients] = useState([]);
  const [astrologers, setAstrologers] = useState([]);
  const [saving, setSaving] = useState(false);

  const fetchConsultations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await consultationAPI.getAll({ search, page: pagination.page, limit: 10 });
      setConsultations(res.data.data.consultations);
      setPagination(res.data.data.pagination);
    } catch {
      toast.error('Failed to load consultations');
    } finally {
      setLoading(false);
    }
  }, [search, pagination.page]);

  useEffect(() => {
    const timer = setTimeout(fetchConsultations, 300);
    return () => clearTimeout(timer);
  }, [fetchConsultations]);

  useEffect(() => {
    Promise.all([
      clientAPI.getAll({ limit: 100 }),
      authAPI.getAstrologers(),
    ]).then(([cRes, aRes]) => {
      setClients(cRes.data.data.clients);
      setAstrologers(aRes.data.data);
    });
  }, []);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editing) {
        await consultationAPI.update(editing.id, data);
        toast.success('Consultation updated');
      } else {
        await consultationAPI.create(data);
        toast.success('Consultation created');
      }
      setModalOpen(false);
      setEditing(null);
      fetchConsultations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this consultation?')) return;
    try {
      await consultationAPI.delete(id);
      toast.success('Deleted');
      fetchConsultations();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-dark-50">Consultations</h2>
          <p className="text-dark-400 text-sm">Record and manage consultation history</p>
        </div>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus className="w-4 h-4" /> New Consultation
        </Button>
      </div>

      <div className="card p-4">
        <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search consultations..." />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6"><TableSkeleton /></div>
        ) : consultations.length === 0 ? (
          <EmptyState icon={FileText} title="No consultations" description="Create your first consultation record." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700/50">
                  <th className="text-left p-4 text-sm font-medium text-dark-400">Client</th>
                  <th className="text-left p-4 text-sm font-medium text-dark-400 hidden md:table-cell">Problems</th>
                  <th className="text-left p-4 text-sm font-medium text-dark-400">Date</th>
                  <th className="text-left p-4 text-sm font-medium text-dark-400 hidden lg:table-cell">Follow-up</th>
                  <th className="text-left p-4 text-sm font-medium text-dark-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {consultations.map((c) => (
                  <tr key={c.id} className="border-b border-dark-700/30 hover:bg-dark-700/20">
                    <td className="p-4">
                      <p className="font-medium text-dark-100">{c.client.fullName}</p>
                      <p className="text-xs text-dark-400">{c.astrologer.fullName}</p>
                    </td>
                    <td className="p-4 text-dark-300 hidden md:table-cell max-w-xs truncate">
                      {c.problemsDiscussed || '—'}
                    </td>
                    <td className="p-4 text-dark-300">{formatDate(c.createdAt)}</td>
                    <td className="p-4 text-dark-300 hidden lg:table-cell">{formatDate(c.followUpDate)}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <Link to={`/consultations/${c.id}`} className="btn-ghost p-2">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button onClick={() => { setEditing(c); setModalOpen(true); }} className="btn-ghost p-2">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(c.id)} className="btn-ghost p-2 text-red-400">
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
          <Pagination page={pagination.page} pages={pagination.pages} onPageChange={(p) => setPagination((prev) => ({ ...prev, page: p }))} />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? 'Edit Consultation' : 'New Consultation'}
        size="lg"
      >
        <ConsultationForm
          defaultValues={editing || { astrologerId: user?.id }}
          clients={clients}
          astrologers={astrologers}
          onSubmit={handleSave}
          loading={saving}
        />
      </Modal>
    </div>
  );
};

export default Consultations;
