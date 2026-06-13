import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { MessageCircle, Mail, Send } from 'lucide-react';
import { messagingAPI, clientAPI } from '../services';
import Button from '../components/Button';
import Input, { Textarea, Select } from '../components/Input';

const Messaging = () => {
  const [tab, setTab] = useState('whatsapp');
  const [logs, setLogs] = useState({ whatsapp: [], email: [] });
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ clientId: '', phone: '', email: '', message: '', subject: '', body: '' });

  useEffect(() => {
    messagingAPI.getLogs().then((r) => setLogs(r.data.data));
    clientAPI.getAll({ limit: 100 }).then((r) => setClients(r.data.data.clients));
  }, []);

  const sendWhatsApp = async (e) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === form.clientId);
    try {
      const r = await messagingAPI.whatsapp({ clientId: form.clientId, phone: form.phone || client?.phone, message: form.message });
      toast.success(r.data.data.note || 'Sent!');
      messagingAPI.getLogs().then((res) => setLogs(res.data.data));
    } catch { toast.error('Failed'); }
  };

  const sendEmail = async (e) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === form.clientId);
    try {
      const r = await messagingAPI.email({ clientId: form.clientId, email: form.email || client?.email, subject: form.subject, body: form.body });
      toast.success(r.data.data.note || 'Sent!');
      messagingAPI.getLogs().then((res) => setLogs(res.data.data));
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-dark-50">Messaging</h2>
      <div className="card p-4 bg-primary-600/5 border-primary-600/20 text-sm text-dark-300">
        WhatsApp & Email are simulated until you set WHATSAPP_API_KEY and SMTP_HOST in backend .env
      </div>
      <div className="flex gap-2">
        <button onClick={() => setTab('whatsapp')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${tab === 'whatsapp' ? 'bg-green-500/20 text-green-400' : 'text-dark-400'}`}><MessageCircle className="w-4 h-4" /> WhatsApp</button>
        <button onClick={() => setTab('email')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${tab === 'email' ? 'bg-blue-500/20 text-blue-400' : 'text-dark-400'}`}><Mail className="w-4 h-4" /> Email</button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          {tab === 'whatsapp' ? (
            <form onSubmit={sendWhatsApp} className="space-y-3">
              <Select label="Client" options={clients.map((c) => ({ value: c.id, label: c.fullName }))} value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} />
              <Textarea label="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required rows={4} />
              <Button type="submit" className="w-full"><Send className="w-4 h-4" /> Send WhatsApp</Button>
            </form>
          ) : (
            <form onSubmit={sendEmail} className="space-y-3">
              <Select label="Client" options={clients.map((c) => ({ value: c.id, label: c.fullName }))} value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} />
              <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
              <Textarea label="Body" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required rows={4} />
              <Button type="submit" className="w-full"><Send className="w-4 h-4" /> Send Email</Button>
            </form>
          )}
        </div>
        <div className="card p-5 max-h-96 overflow-y-auto">
          <h3 className="font-semibold text-dark-100 mb-3">Recent Logs</h3>
          {(tab === 'whatsapp' ? logs.whatsapp : logs.email).map((l) => (
            <div key={l.id} className="p-2 border-b border-dark-700/30 text-sm">
              <p className="text-dark-200">{tab === 'whatsapp' ? l.phone : l.subject}</p>
              <p className="text-dark-400 text-xs truncate">{tab === 'whatsapp' ? l.message : l.body}</p>
              <span className="text-xs text-primary-400">{l.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Messaging;
