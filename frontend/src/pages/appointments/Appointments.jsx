import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  Plus, Calendar, List, ChevronLeft, ChevronRight, RefreshCw,
} from 'lucide-react';
import { appointmentAPI, clientAPI, authAPI } from '../../services';
import { useAuth } from '../../context/AuthContext';
import SearchBar from '../../components/SearchBar';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input, { Select } from '../../components/Input';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { TableSkeleton } from '../../components/Skeleton';
import {
  APPOINTMENT_STATUSES, CONSULTATION_TYPES, formatLabel, formatDate,
} from '../../utils/constants';

const AppointmentForm = ({ defaultValues, clients, astrologers, onSubmit, loading }) => {
  const { register, handleSubmit } = useForm({ defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
      <div className="grid grid-cols-2 gap-4">
        <Input label="Date *" type="date" {...register('date', { required: true })} />
        <Input label="Time *" type="time" {...register('time', { required: true })} />
      </div>
      <Select
        label="Consultation Type"
        options={CONSULTATION_TYPES.map((t) => ({ value: t, label: formatLabel(t) }))}
        {...register('consultationType')}
      />
      <Input label="Fee (₹)" type="number" {...register('fee')} />
      <div className="flex justify-end">
        <Button type="submit" loading={loading}>Save Appointment</Button>
      </div>
    </form>
  );
};

const CalendarView = ({ appointments, month, year, onMonthChange }) => {
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDay = new Date(year, month - 1, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const getAppointmentsForDay = (day) => {
    return appointments.filter((apt) => {
      const d = new Date(apt.date);
      return d.getDate() === day && d.getMonth() === month - 1 && d.getFullYear() === year;
    });
  };

  const monthName = new Date(year, month - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => onMonthChange(-1)} className="btn-ghost p-2">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h3 className="text-lg font-semibold text-dark-100">{monthName}</h3>
        <button onClick={() => onMonthChange(1)} className="btn-ghost p-2">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="text-center text-xs font-medium text-dark-400 py-2">{d}</div>
        ))}
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {days.map((day) => {
          const dayApts = getAppointmentsForDay(day);
          const isToday = day === new Date().getDate() && month === new Date().getMonth() + 1 && year === new Date().getFullYear();
          return (
            <div
              key={day}
              className={`min-h-[80px] p-1.5 rounded-lg border ${
                isToday ? 'border-primary-600/50 bg-primary-600/5' : 'border-dark-700/30 bg-dark-700/10'
              }`}
            >
              <span className={`text-xs font-medium ${isToday ? 'text-primary-400' : 'text-dark-400'}`}>{day}</span>
              {dayApts.slice(0, 2).map((apt) => (
                <div key={apt.id} className="mt-1 px-1 py-0.5 bg-primary-600/20 rounded text-[10px] text-primary-300 truncate">
                  {apt.time} {apt.client.fullName.split(' ')[0]}
                </div>
              ))}
              {dayApts.length > 2 && (
                <p className="text-[10px] text-dark-400 mt-0.5">+{dayApts.length - 2} more</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Appointments = () => {
  const { user } = useAuth();
  const [view, setView] = useState('table');
  const [appointments, setAppointments] = useState([]);
  const [calendarData, setCalendarData] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [clients, setClients] = useState([]);
  const [astrologers, setAstrologers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [calMonth, setCalMonth] = useState(new Date().getMonth() + 1);
  const [calYear, setCalYear] = useState(new Date().getFullYear());

  const fetchTable = useCallback(async () => {
    setLoading(true);
    try {
      const res = await appointmentAPI.getAll({
        search, status: statusFilter || undefined, page: pagination.page, limit: 10,
      });
      setAppointments(res.data.data.appointments);
      setPagination(res.data.data.pagination);
    } catch {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, pagination.page]);

  const fetchCalendar = useCallback(async () => {
    try {
      const res = await appointmentAPI.getCalendar({ month: calMonth, year: calYear });
      setCalendarData(res.data.data);
    } catch {}
  }, [calMonth, calYear]);

  useEffect(() => {
    if (view === 'table') fetchTable();
    else fetchCalendar();
  }, [view, fetchTable, fetchCalendar]);

  useEffect(() => {
    Promise.all([
      clientAPI.getAll({ limit: 100 }),
      authAPI.getAstrologers(),
    ]).then(([cRes, aRes]) => {
      setClients(cRes.data.data.clients);
      setAstrologers(aRes.data.data);
    });
  }, []);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      await appointmentAPI.create({ ...data, fee: parseFloat(data.fee) || 0 });
      toast.success('Appointment created');
      setModalOpen(false);
      fetchTable();
      fetchCalendar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await appointmentAPI.updateStatus(id, status);
      toast.success('Status updated');
      fetchTable();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleReschedule = async (data) => {
    setSaving(true);
    try {
      await appointmentAPI.reschedule(rescheduleModal.id, data);
      toast.success('Appointment rescheduled');
      setRescheduleModal(null);
      fetchTable();
      fetchCalendar();
    } catch {
      toast.error('Failed to reschedule');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-dark-50">Appointments</h2>
          <p className="text-dark-400 text-sm">Schedule and manage consultations</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-dark-800 rounded-lg border border-dark-700/50 p-1">
            <button
              onClick={() => setView('table')}
              className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-1.5 ${
                view === 'table' ? 'bg-primary-600/20 text-primary-400' : 'text-dark-400'
              }`}
            >
              <List className="w-4 h-4" /> Table
            </button>
            <button
              onClick={() => setView('calendar')}
              className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-1.5 ${
                view === 'calendar' ? 'bg-primary-600/20 text-primary-400' : 'text-dark-400'
              }`}
            >
              <Calendar className="w-4 h-4" /> Calendar
            </button>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> New
          </Button>
        </div>
      </div>

      {view === 'table' && (
        <>
          <div className="card p-4 flex flex-col sm:flex-row gap-4">
            <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search clients..." className="flex-1" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-full sm:w-48">
              <option value="">All Statuses</option>
              {APPOINTMENT_STATUSES.map((s) => <option key={s} value={s}>{formatLabel(s)}</option>)}
            </select>
          </div>

          <div className="card overflow-hidden">
            {loading ? (
              <div className="p-6"><TableSkeleton /></div>
            ) : appointments.length === 0 ? (
              <EmptyState icon={Calendar} title="No appointments" description="Schedule your first appointment to get started." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-700/50">
                      <th className="text-left p-4 text-sm font-medium text-dark-400">Client</th>
                      <th className="text-left p-4 text-sm font-medium text-dark-400">Date & Time</th>
                      <th className="text-left p-4 text-sm font-medium text-dark-400 hidden md:table-cell">Type</th>
                      <th className="text-left p-4 text-sm font-medium text-dark-400">Status</th>
                      <th className="text-left p-4 text-sm font-medium text-dark-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((apt) => (
                      <tr key={apt.id} className="border-b border-dark-700/30 hover:bg-dark-700/20">
                        <td className="p-4">
                          <p className="font-medium text-dark-100">{apt.client.fullName}</p>
                          <p className="text-xs text-dark-400">{apt.astrologer.fullName}</p>
                        </td>
                        <td className="p-4 text-dark-300">{formatDate(apt.date)} at {apt.time}</td>
                        <td className="p-4 text-dark-300 hidden md:table-cell">{formatLabel(apt.consultationType)}</td>
                        <td className="p-4"><Badge status={apt.status} /></td>
                        <td className="p-4">
                          <div className="flex items-center gap-1">
                            <select
                              value={apt.status}
                              onChange={(e) => handleStatusChange(apt.id, e.target.value)}
                              className="input-field py-1 text-xs w-32"
                            >
                              {APPOINTMENT_STATUSES.map((s) => <option key={s} value={s}>{formatLabel(s)}</option>)}
                            </select>
                            <button onClick={() => setRescheduleModal(apt)} className="btn-ghost p-2" title="Reschedule">
                              <RefreshCw className="w-4 h-4" />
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
        </>
      )}

      {view === 'calendar' && (
        <div className="card p-6">
          <CalendarView
            appointments={calendarData}
            month={calMonth}
            year={calYear}
            onMonthChange={(dir) => {
              let m = calMonth + dir;
              let y = calYear;
              if (m > 12) { m = 1; y++; }
              if (m < 1) { m = 12; y--; }
              setCalMonth(m);
              setCalYear(y);
            }}
          />
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Appointment" size="md">
        <AppointmentForm
          defaultValues={{ astrologerId: user?.id, consultationType: 'GENERAL' }}
          clients={clients}
          astrologers={astrologers}
          onSubmit={handleCreate}
          loading={saving}
        />
      </Modal>

      <Modal isOpen={!!rescheduleModal} onClose={() => setRescheduleModal(null)} title="Reschedule Appointment">
        <form onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          handleReschedule({ date: fd.get('date'), time: fd.get('time') });
        }} className="space-y-4">
          <Input name="date" label="New Date" type="date" required defaultValue={rescheduleModal?.date?.split('T')[0]} />
          <Input name="time" label="New Time" type="time" required defaultValue={rescheduleModal?.time} />
          <Button type="submit" loading={saving}>Reschedule</Button>
        </form>
      </Modal>
    </div>
  );
};

export default Appointments;
