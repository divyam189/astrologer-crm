import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Clock, Ban } from 'lucide-react';
import { availabilityAPI } from '../services';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Input from '../components/Input';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const Availability = () => {
  const { user } = useAuth();
  const [slots, setSlots] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [newSlot, setNewSlot] = useState({ dayOfWeek: 1, startTime: '09:00', endTime: '17:00' });
  const [blockDate, setBlockDate] = useState('');

  const load = () => availabilityAPI.get().then((r) => {
    setSlots(r.data.data.slots);
    setBlocked(r.data.data.blocked);
  });

  useEffect(() => { load(); }, []);

  const addSlot = () => {
    const updated = [...slots, newSlot];
    availabilityAPI.set(updated).then(() => { toast.success('Saved'); load(); });
  };

  const removeSlot = (idx) => {
    const updated = slots.filter((_, i) => i !== idx);
    availabilityAPI.set(updated).then(() => { toast.success('Removed'); load(); });
  };

  const handleBlock = async () => {
    if (!blockDate) return;
    await availabilityAPI.block({ date: blockDate, reason: 'Leave' });
    toast.success('Date blocked'); setBlockDate(''); load();
  };

  return (
    <div className="space-y-6">
      <div><h2 className="text-xl font-semibold text-dark-50">Availability & Slots</h2><p className="text-dark-400 text-sm">Set working hours for {user?.fullName}</p></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-dark-100 mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-primary-400" /> Weekly Schedule</h3>
          <div className="space-y-2 mb-4">
            {slots.map((s, i) => (
              <div key={i} className="flex justify-between items-center p-2 bg-dark-700/30 rounded-lg text-sm">
                <span className="text-dark-200">{DAYS[s.dayOfWeek]} • {s.startTime} - {s.endTime}</span>
                <button onClick={() => removeSlot(i)} className="text-red-400 text-xs">Remove</button>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <select className="input-field text-sm" value={newSlot.dayOfWeek} onChange={(e) => setNewSlot({ ...newSlot, dayOfWeek: parseInt(e.target.value) })}>
              {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
            </select>
            <Input type="time" value={newSlot.startTime} onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })} />
            <Input type="time" value={newSlot.endTime} onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })} />
          </div>
          <Button onClick={addSlot} className="w-full mt-3" size="sm">Add Slot</Button>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-dark-100 mb-4 flex items-center gap-2"><Ban className="w-5 h-5 text-red-400" /> Block Dates</h3>
          <div className="flex gap-2 mb-4">
            <Input type="date" value={blockDate} onChange={(e) => setBlockDate(e.target.value)} className="flex-1" />
            <Button onClick={handleBlock} size="sm">Block</Button>
          </div>
          {blocked.map((b) => (
            <div key={b.id} className="p-2 bg-red-500/10 rounded-lg text-sm text-red-300 mb-2">
              {new Date(b.date).toLocaleDateString('en-IN')} {b.reason && `- ${b.reason}`}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Availability;
