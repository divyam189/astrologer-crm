import { useState, useEffect } from 'react';
import {
  Users, Calendar, Clock, IndianRupee, CheckCircle, AlertCircle,
} from 'lucide-react';
import { dashboardAPI, notificationAPI } from '../services';
import StatCard from '../components/StatCard';
import { ConsultationChart, RevenueChart } from '../components/Charts';
import { CardSkeleton } from '../components/Skeleton';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';
import { formatDate, formatCurrency } from '../utils/constants';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardAPI.getStats(),
      notificationAPI.getAlerts(),
    ])
      .then(([statsRes, alertsRes]) => {
        setStats(statsRes.data.data);
        setAlerts(alertsRes.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-dark-50">Welcome back</h2>
        <p className="text-dark-400 mt-1">Here's what's happening at Pandit Ji Consultancy today</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Total Clients" value={stats?.totalClients} icon={Users} />
        <StatCard title="Today's Consultations" value={stats?.todayConsultations} icon={Calendar} />
        <StatCard title="Upcoming Appointments" value={stats?.upcomingAppointments} icon={Clock} />
        <StatCard title="Monthly Revenue" value={stats?.monthlyRevenue} icon={IndianRupee} isCurrency />
        <StatCard title="Completed Sessions" value={stats?.completedSessions} icon={CheckCircle} />
        <StatCard title="Pending Sessions" value={stats?.pendingSessions} icon={AlertCircle} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-100 mb-4">Monthly Consultation Trends</h3>
          <ConsultationChart data={stats?.monthlyTrends} />
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-100 mb-4">Revenue Trends</h3>
          <RevenueChart data={stats?.revenueTrends} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-100 mb-4">Upcoming Appointments</h3>
          {alerts?.upcomingAppointments?.length > 0 ? (
            <div className="space-y-3">
              {alerts.upcomingAppointments.map((apt) => (
                <div key={apt.id} className="flex items-center justify-between p-3 bg-dark-700/30 rounded-lg">
                  <div>
                    <p className="font-medium text-dark-100">{apt.client.fullName}</p>
                    <p className="text-sm text-dark-400">{formatDate(apt.date)} at {apt.time}</p>
                  </div>
                  <Badge status={apt.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-dark-400 text-sm">No upcoming appointments</p>
          )}
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-100 mb-4">Follow-up Reminders</h3>
          {alerts?.followUpReminders?.length > 0 ? (
            <div className="space-y-3">
              {alerts.followUpReminders.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-dark-700/30 rounded-lg">
                  <div>
                    <p className="font-medium text-dark-100">{c.client.fullName}</p>
                    <p className="text-sm text-dark-400">Follow-up: {formatDate(c.followUpDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-dark-400 text-sm">No follow-up reminders</p>
          )}
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-dark-100">Total Revenue</h3>
            <p className="text-dark-400 text-sm">All-time earnings from completed sessions</p>
          </div>
          <p className="text-3xl font-bold text-primary-400">{formatCurrency(stats?.totalRevenue)}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
