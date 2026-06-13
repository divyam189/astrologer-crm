import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { portalAPI } from '../../services';
import LoadingSpinner from '../../components/LoadingSpinner';
import Badge from '../../components/Badge';
import { formatDate } from '../../utils/constants';

const PortalDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const client = JSON.parse(localStorage.getItem('portalClient') || 'null');

  useEffect(() => {
    if (!client) { navigate('/portal'); return; }
    portalAPI.dashboard(client.id).then((r) => setData(r.data.data)).catch(() => navigate('/portal'));
  }, [client, navigate]);

  const logout = () => {
    localStorage.removeItem('portalToken');
    localStorage.removeItem('portalClient');
    navigate('/portal');
  };

  if (!data) return <div className="min-h-screen flex items-center justify-center bg-dark-900"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="min-h-screen bg-dark-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-dark-50">Namaste, {data.client.fullName}</h1>
            <p className="text-dark-400">Your consultation portal</p>
          </div>
          <button onClick={logout} className="btn-secondary text-sm">Logout</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="font-semibold text-dark-100 mb-3">Upcoming Appointments</h3>
            {data.upcomingAppointments.length ? data.upcomingAppointments.map((a) => (
              <div key={a.id} className="p-3 bg-dark-700/30 rounded-lg mb-2">
                <p className="text-dark-200">{formatDate(a.date)} at {a.time}</p>
                <p className="text-xs text-dark-400">{a.astrologer.fullName}</p>
                <Badge status={a.status} className="mt-1" />
              </div>
            )) : <p className="text-dark-400 text-sm">No upcoming appointments</p>}
          </div>
          <div className="card p-5">
            <h3 className="font-semibold text-dark-100 mb-3">Active Remedies</h3>
            {data.activeRemedies.length ? data.activeRemedies.map((r) => (
              <div key={r.id} className="p-3 bg-dark-700/30 rounded-lg mb-2">
                <p className="text-dark-200">{r.title}</p>
                <div className="mt-1 w-full bg-dark-600 rounded-full h-1"><div className="bg-primary-500 h-1 rounded-full" style={{ width: `${r.progress}%` }} /></div>
              </div>
            )) : <p className="text-dark-400 text-sm">No active remedies</p>}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-dark-100 mb-3">Consultation History</h3>
          {data.consultations.map((c) => (
            <div key={c.id} className="p-3 border-b border-dark-700/30">
              <p className="text-sm text-dark-300">{formatDate(c.createdAt)} — {c.astrologer.fullName}</p>
              <p className="text-xs text-dark-400 truncate">{c.problemsDiscussed || 'General consultation'}</p>
            </div>
          ))}
        </div>

        {data.pendingPayments.length > 0 && (
          <div className="card p-5 border-yellow-500/20">
            <h3 className="font-semibold text-yellow-400 mb-2">Pending Payments</h3>
            {data.pendingPayments.map((p) => (
              <p key={p.id} className="text-sm text-dark-300">{p.invoiceNumber}: ₹{p.amount - p.paidAmount} due</p>
            ))}
          </div>
        )}

        <p className="text-center text-dark-500 text-xs"><Link to="/login" className="text-primary-400">Staff CRM Login</Link></p>
      </div>
    </div>
  );
};

export default PortalDashboard;
