import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Phone, Mail, MapPin, Briefcase, Upload, Trash2, Star, Activity } from 'lucide-react';
import { clientAPI, extendedAPI, documentAPI, portalAPI } from '../../services';
import LoadingSpinner from '../../components/LoadingSpinner';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import { formatLabel, formatDate, formatDateTime } from '../../utils/constants';

const ClientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef();
  const [client, setClient] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([
      clientAPI.getById(id),
      extendedAPI.getTimeline(id),
      documentAPI.getAll(id),
    ]).then(([c, t, d]) => {
      setClient(c.data.data);
      setTimeline(t.data.data);
      setDocuments(d.data.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await documentAPI.upload(id, file);
      toast.success('Document uploaded');
      load();
    } catch { toast.error('Upload failed'); }
  };

  const handleDeleteData = async () => {
    if (!confirm('Permanently delete ALL client data? This cannot be undone.')) return;
    try {
      await extendedAPI.deleteClientData(id);
      toast.success('Client data deleted');
      navigate('/clients');
    } catch { toast.error('Failed'); }
  };

  const createPortal = async () => {
    const email = prompt('Portal email for client:', client.email || '');
    const password = prompt('Portal password (min 6 chars):');
    if (!email || !password) return;
    try {
      await portalAPI.register({ clientId: id, email, password });
      toast.success('Portal account created!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (!client) return <p className="text-dark-400">Client not found</p>;

  const infoItems = [
    { icon: Phone, label: 'Phone', value: client.phone },
    { icon: Mail, label: 'Email', value: client.email },
    { icon: MapPin, label: 'Place of Birth', value: client.placeOfBirth },
    { icon: Briefcase, label: 'Occupation', value: client.occupation },
  ];

  return (
    <div className="space-y-6">
      <Link to="/clients" className="inline-flex items-center gap-2 text-dark-400 hover:text-dark-200 text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Clients
      </Link>

      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 rounded-2xl bg-primary-600/20 flex items-center justify-center">
              <span className="text-3xl font-bold text-primary-400">{client.fullName.charAt(0)}</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-dark-50">{client.fullName}</h2>
              <div className="flex flex-wrap gap-2 mt-2">
                {client.gender && <Badge status={client.gender} />}
                {client.maritalStatus && <span className="badge bg-dark-600/50 text-dark-300">{formatLabel(client.maritalStatus)}</span>}
                {client.referralCode && <span className="badge bg-primary-600/10 text-primary-400 border border-primary-600/20">Ref: {client.referralCode}</span>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                {infoItems.map(({ icon: Icon, label, value }) => value && (
                  <div key={label} className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-primary-500" />
                    <div><p className="text-xs text-dark-400">{label}</p><p className="text-sm text-dark-200">{value}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/astrology"><Button size="sm" variant="secondary"><Star className="w-4 h-4" /> Kundli</Button></Link>
            <Button size="sm" variant="secondary" onClick={createPortal}>Portal Access</Button>
            <Button size="sm" variant="danger" onClick={handleDeleteData}><Trash2 className="w-4 h-4" /> GDPR Delete</Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[['Date of Birth', formatDate(client.dateOfBirth)], ['Time of Birth', client.timeOfBirth || '—'], ['Member Since', formatDate(client.createdAt)]].map(([l, v]) => (
          <div key={l} className="card p-4"><p className="text-sm text-dark-400">{l}</p><p className="text-lg font-semibold text-dark-100 mt-1">{v}</p></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-dark-100 mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-primary-400" /> Activity Timeline</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {timeline.map((item, i) => (
              <div key={i} className="flex gap-3 p-2 border-l-2 border-primary-600/30 pl-3">
                <div><p className="text-sm text-dark-200">{item.title}</p><p className="text-xs text-dark-500">{formatDateTime(item.date)}</p></div>
              </div>
            ))}
            {!timeline.length && <p className="text-dark-400 text-sm">No activity yet</p>}
          </div>
        </div>
        <div className="card p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-dark-100">Documents</h3>
            <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}><Upload className="w-4 h-4" /> Upload</Button>
            <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
          </div>
          {documents.map((d) => (
            <div key={d.id} className="flex justify-between items-center p-2 bg-dark-700/30 rounded-lg mb-2 text-sm">
              <span className="text-dark-200">{d.fileName}</span>
              <button onClick={() => documentAPI.delete(d.id).then(load)} className="text-red-400 text-xs">Delete</button>
            </div>
          ))}
          {!documents.length && <p className="text-dark-400 text-sm">No documents uploaded</p>}
        </div>
      </div>

      {client.notes && <div className="card p-5"><h3 className="font-semibold text-dark-100 mb-2">Notes</h3><p className="text-dark-300">{client.notes}</p></div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-dark-100 mb-4">Recent Appointments</h3>
          {client.appointments?.length > 0 ? client.appointments.map((apt) => (
            <div key={apt.id} className="flex justify-between p-3 bg-dark-700/30 rounded-lg mb-2">
              <div><p className="text-sm text-dark-200">{formatDate(apt.date)} at {apt.time}</p><p className="text-xs text-dark-400">{apt.astrologer.fullName}</p></div>
              <Badge status={apt.status} />
            </div>
          )) : <p className="text-dark-400 text-sm">No appointments</p>}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-dark-100 mb-4">Recent Consultations</h3>
          {client.consultations?.length > 0 ? client.consultations.map((c) => (
            <Link key={c.id} to={`/consultations/${c.id}`} className="block p-3 bg-dark-700/30 rounded-lg mb-2 hover:bg-dark-700/50">
              <p className="text-sm text-dark-200">{formatDate(c.createdAt)}</p>
              <p className="text-xs text-dark-400 truncate">{c.problemsDiscussed || 'General'}</p>
            </Link>
          )) : <p className="text-dark-400 text-sm">No consultations</p>}
        </div>
      </div>
    </div>
  );
};

export default ClientDetail;
