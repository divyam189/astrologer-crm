import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Sparkles, Heart, Calendar, Star } from 'lucide-react';
import { kundliAPI, muhuratAPI, matchmakingAPI, clientAPI } from '../services';
import Button from '../components/Button';
import Input, { Select } from '../components/Input';
import Modal from '../components/Modal';

const Astrology = () => {
  const [tab, setTab] = useState('kundli');
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [kundli, setKundli] = useState(null);
  const [dasha, setDasha] = useState([]);
  const [muhurats, setMuhurats] = useState([]);
  const [matches, setMatches] = useState([]);
  const [matchModal, setMatchModal] = useState(false);
  const [muhuratForm, setMuhuratForm] = useState({ title: '', date: '', type: 'GENERAL', description: '' });

  useEffect(() => {
    clientAPI.getAll({ limit: 100 }).then((r) => setClients(r.data.data.clients));
    muhuratAPI.getAll({ month: new Date().getMonth() + 1, year: new Date().getFullYear() }).then((r) => setMuhurats(r.data.data));
    matchmakingAPI.getAll().then((r) => setMatches(r.data.data));
  }, []);

  useEffect(() => {
    if (selectedClient) {
      kundliAPI.get(selectedClient).then((r) => setKundli(r.data.data));
      kundliAPI.getDasha(selectedClient).then((r) => setDasha(r.data.data));
    }
  }, [selectedClient]);

  const generateKundli = async () => {
    try {
      const r = await kundliAPI.generate(selectedClient);
      setKundli(r.data.data);
      toast.success('Kundli generated!');
    } catch { toast.error('Failed'); }
  };

  const createMuhurat = async (e) => {
    e.preventDefault();
    try { await muhuratAPI.create(muhuratForm); toast.success('Muhurat added'); loadMuhurats(); }
    catch { toast.error('Failed'); }
  };

  const loadMuhurats = () => muhuratAPI.getAll({ month: new Date().getMonth() + 1 }).then((r) => setMuhurats(r.data.data));

  const createMatch = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await matchmakingAPI.create({ client1Id: fd.get('c1'), client2Id: fd.get('c2') });
      toast.success('Matchmaking report created!');
      setMatchModal(false);
      matchmakingAPI.getAll().then((r) => setMatches(r.data.data));
    } catch { toast.error('Failed'); }
  };

  const tabs = [
    { id: 'kundli', label: 'Kundli', icon: Star },
    { id: 'muhurat', label: 'Muhurat', icon: Calendar },
    { id: 'matchmaking', label: 'Matchmaking', icon: Heart },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-dark-50">Astrology Tools</h2>
      <div className="flex gap-2 flex-wrap">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${tab === id ? 'bg-primary-600/20 text-primary-400 border border-primary-600/30' : 'text-dark-400 hover:bg-dark-700/50'}`}>
            <Icon className="w-4 h-4" />{label}
          </button>
        ))}
      </div>

      {tab === 'kundli' && (
        <div className="space-y-4">
          <Select label="Select Client" options={clients.map((c) => ({ value: c.id, label: c.fullName }))} value={selectedClient} onChange={(e) => setSelectedClient(e.target.value)} placeholder="Choose client" />
          {selectedClient && (
            <>
              <Button onClick={generateKundli}><Sparkles className="w-4 h-4" /> Generate Kundli</Button>
              {kundli && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[['Lagna', kundli.lagna], ['Moon Sign', kundli.moonSign], ['Sun Sign', kundli.sunSign], ['Nakshatra', kundli.nakshatra], ['Charan', kundli.charan], ['Dasha Lord', kundli.dashaLord], ['Antardasha', kundli.antardasha]].map(([k, v]) => (
                    <div key={k} className="card p-4"><p className="text-xs text-dark-400">{k}</p><p className="text-lg font-semibold text-primary-400 mt-1">{v}</p></div>
                  ))}
                </div>
              )}
              {kundli?.chartNotes && <div className="card p-4"><p className="text-dark-300 text-sm whitespace-pre-wrap">{kundli.chartNotes}</p></div>}
              {dasha.length > 0 && (
                <div className="card p-4">
                  <h3 className="font-semibold text-dark-100 mb-3">Dasha Timeline</h3>
                  {dasha.map((d) => (
                    <div key={d.id} className="flex justify-between py-2 border-b border-dark-700/30 text-sm">
                      <span className="text-primary-400">{d.planet} ({d.type})</span>
                      <span className="text-dark-400">{new Date(d.startDate).toLocaleDateString()} - {new Date(d.endDate).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'muhurat' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={createMuhurat} className="card p-5 space-y-3">
            <h3 className="font-semibold text-dark-100">Add Muhurat</h3>
            <Input label="Title" value={muhuratForm.title} onChange={(e) => setMuhuratForm({ ...muhuratForm, title: e.target.value })} required />
            <Input label="Date" type="date" value={muhuratForm.date} onChange={(e) => setMuhuratForm({ ...muhuratForm, date: e.target.value })} required />
            <Select label="Type" options={['MARRIAGE','BUSINESS','PROPERTY','TRAVEL','GENERAL'].map((t) => ({ value: t, label: t }))} value={muhuratForm.type} onChange={(e) => setMuhuratForm({ ...muhuratForm, type: e.target.value })} />
            <Input label="Description" value={muhuratForm.description} onChange={(e) => setMuhuratForm({ ...muhuratForm, description: e.target.value })} />
            <Button type="submit" className="w-full">Add Muhurat</Button>
          </form>
          <div className="card p-5 space-y-3">
            <h3 className="font-semibold text-dark-100">Upcoming Muhurats</h3>
            {muhurats.map((m) => (
              <div key={m.id} className="p-3 bg-dark-700/30 rounded-lg">
                <p className="font-medium text-dark-100">{m.title}</p>
                <p className="text-sm text-primary-400">{new Date(m.date).toLocaleDateString('en-IN')} • {m.type}</p>
                {m.description && <p className="text-xs text-dark-400 mt-1">{m.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'matchmaking' && (
        <div>
          <Button onClick={() => setMatchModal(true)} className="mb-4"><Heart className="w-4 h-4" /> New Kundli Milan</Button>
          <div className="space-y-4">
            {matches.map((m) => (
              <div key={m.id} className="card p-5">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-semibold text-dark-100">{m.client1.fullName} & {m.client2.fullName}</h3>
                  <span className={`text-lg font-bold ${m.gunaScore >= 28 ? 'text-green-400' : m.gunaScore >= 22 ? 'text-yellow-400' : 'text-red-400'}`}>{m.gunaScore}/36</span>
                </div>
                <pre className="text-sm text-dark-300 whitespace-pre-wrap">{m.report}</pre>
              </div>
            ))}
          </div>
          <Modal isOpen={matchModal} onClose={() => setMatchModal(false)} title="Kundli Milan">
            <form onSubmit={createMatch} className="space-y-4">
              <Select name="c1" label="Client 1 (Groom/Bride)" options={clients.map((c) => ({ value: c.id, label: c.fullName }))} required />
              <Select name="c2" label="Client 2 (Groom/Bride)" options={clients.map((c) => ({ value: c.id, label: c.fullName }))} required />
              <Button type="submit" className="w-full">Generate Report</Button>
            </form>
          </Modal>
        </div>
      )}
    </div>
  );
};

export default Astrology;
