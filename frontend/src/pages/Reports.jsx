import { useState } from 'react';
import toast from 'react-hot-toast';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { reportAPI } from '../services';
import Button from '../components/Button';
import Input, { Select } from '../components/Input';
import { APPOINTMENT_STATUSES, formatLabel } from '../utils/constants';

const reportTypes = [
  { id: 'clients', label: 'Client Report', description: 'Export all client records with appointment and consultation counts' },
  { id: 'appointments', label: 'Appointment Report', description: 'Export appointment schedules with status and fees' },
  { id: 'consultations', label: 'Consultation Report', description: 'Export consultation records with problems and follow-ups' },
];

const Reports = () => {
  const [selectedType, setSelectedType] = useState('clients');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const params = {
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    status: status || undefined,
  };

  const handlePreview = async () => {
    setLoading(true);
    try {
      const apiMap = { clients: reportAPI.getClients, appointments: reportAPI.getAppointments, consultations: reportAPI.getConsultations };
      const res = await apiMap[selectedType](params);
      setPreview(res.data.data);
    } catch {
      toast.error('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (format) => {
    try {
      const res = await reportAPI.download(selectedType, { ...params, format });
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedType}-report.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success(`${format.toUpperCase()} downloaded`);
    } catch {
      toast.error('Download failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-dark-50">Reports</h2>
        <p className="text-dark-400 text-sm">Generate and export business reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reportTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => { setSelectedType(type.id); setPreview(null); }}
            className={`card p-5 text-left transition-all ${
              selectedType === type.id ? 'border-primary-600/50 bg-primary-600/5' : 'hover:border-dark-600'
            }`}
          >
            <h3 className="font-semibold text-dark-100">{type.label}</h3>
            <p className="text-sm text-dark-400 mt-1">{type.description}</p>
          </button>
        ))}
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-dark-100 mb-4">Filters</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          {selectedType === 'appointments' && (
            <Select
              label="Status"
              placeholder="All"
              options={APPOINTMENT_STATUSES.map((s) => ({ value: s, label: formatLabel(s) }))}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            />
          )}
        </div>
        <div className="flex flex-wrap gap-3 mt-6">
          <Button onClick={handlePreview} loading={loading}>Preview Report</Button>
          <Button variant="secondary" onClick={() => handleDownload('csv')}>
            <FileSpreadsheet className="w-4 h-4" /> Export CSV
          </Button>
          <Button variant="secondary" onClick={() => handleDownload('pdf')}>
            <FileText className="w-4 h-4" /> Export PDF
          </Button>
        </div>
      </div>

      {preview && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-dark-100">Preview ({preview.length} records)</h3>
            <Download className="w-5 h-5 text-dark-400" />
          </div>
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-700/50">
                  {preview.length > 0 && Object.keys(
                    selectedType === 'clients'
                      ? { name: preview[0].fullName, phone: preview[0].phone }
                      : selectedType === 'appointments'
                      ? { client: preview[0].client?.fullName, date: preview[0].date }
                      : { client: preview[0].client?.fullName, date: preview[0].createdAt }
                  ).map((key) => (
                    <th key={key} className="text-left p-3 text-dark-400 capitalize">{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 20).map((row, i) => (
                  <tr key={i} className="border-b border-dark-700/30">
                    {selectedType === 'clients' && (
                      <>
                        <td className="p-3 text-dark-200">{row.fullName}</td>
                        <td className="p-3 text-dark-300">{row.phone}</td>
                      </>
                    )}
                    {selectedType === 'appointments' && (
                      <>
                        <td className="p-3 text-dark-200">{row.client?.fullName}</td>
                        <td className="p-3 text-dark-300">{new Date(row.date).toLocaleDateString()}</td>
                      </>
                    )}
                    {selectedType === 'consultations' && (
                      <>
                        <td className="p-3 text-dark-200">{row.client?.fullName}</td>
                        <td className="p-3 text-dark-300">{new Date(row.createdAt).toLocaleDateString()}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.length > 20 && (
              <p className="text-dark-400 text-sm mt-4 text-center">Showing 20 of {preview.length} records</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
