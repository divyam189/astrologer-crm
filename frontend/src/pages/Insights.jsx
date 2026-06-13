import { useState, useEffect } from 'react';
import { Brain, TrendingUp, Users, AlertTriangle } from 'lucide-react';
import { insightsAPI } from '../services';
import StatCard from '../components/StatCard';
import { formatCurrency, formatLabel } from '../utils/constants';
import LoadingSpinner from '../components/LoadingSpinner';

const Insights = () => {
  const [data, setData] = useState(null);
  const [performance, setPerformance] = useState([]);

  useEffect(() => {
    insightsAPI.get().then((r) => setData(r.data.data));
    insightsAPI.performance().then((r) => setPerformance(r.data.data));
  }, []);

  if (!data) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div><h2 className="text-xl font-semibold text-dark-50 flex items-center gap-2"><Brain className="w-6 h-6 text-primary-400" /> Smart Insights</h2></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Retention Rate" value={`${data.retentionStats.retentionRate}%`} icon={Users} />
        <StatCard title="Repeat Clients" value={data.retentionStats.repeatClients} icon={Users} />
        <StatCard title="Next Month Forecast" value={data.revenueForecast.forecastNextMonth} icon={TrendingUp} isCurrency />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-dark-100 mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-yellow-400" /> Overdue Follow-ups</h3>
          {data.overdueFollowUps.length ? data.overdueFollowUps.map((c) => (
            <div key={c.id} className="p-2 bg-yellow-500/10 rounded-lg mb-2 text-sm">
              <p className="text-dark-100">{c.client.fullName}</p>
              <p className="text-dark-400">Follow-up: {new Date(c.followUpDate).toLocaleDateString()}</p>
            </div>
          )) : <p className="text-dark-400 text-sm">All caught up!</p>}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-dark-100 mb-3">Inactive Clients (60+ days)</h3>
          {data.inactiveClients.length ? data.inactiveClients.map((c) => (
            <div key={c.id} className="p-2 bg-dark-700/30 rounded-lg mb-2 text-sm">
              <p className="text-dark-100">{c.fullName}</p><p className="text-dark-400">{c.phone}</p>
            </div>
          )) : <p className="text-dark-400 text-sm">No inactive clients</p>}
        </div>
      </div>
      <div className="card p-5">
        <h3 className="font-semibold text-dark-100 mb-4">Top Consultation Types</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.topConsultationTypes.map((t) => (
            <div key={t.type} className="p-3 bg-dark-700/30 rounded-lg text-center">
              <p className="text-sm text-dark-300">{formatLabel(t.type)}</p>
              <p className="text-xl font-bold text-primary-400">{t.count}</p>
              <p className="text-xs text-dark-400">{formatCurrency(t.revenue)}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="card p-5">
        <h3 className="font-semibold text-dark-100 mb-4">Astrologer Performance</h3>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-dark-700/50">{['Astrologer','Sessions','Consultations','Revenue','Rating'].map((h) => <th key={h} className="text-left p-3 text-dark-400">{h}</th>)}</tr></thead>
          <tbody>
            {performance.map((a) => (
              <tr key={a.id} className="border-b border-dark-700/30">
                <td className="p-3 text-dark-100">{a.fullName}</td>
                <td className="p-3">{a.completedSessions}</td>
                <td className="p-3">{a.consultations}</td>
                <td className="p-3 text-primary-400">{formatCurrency(a.revenue)}</td>
                <td className="p-3">{a.avgRating || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Insights;
