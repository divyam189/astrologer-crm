import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Trash2, Calendar, Clock } from 'lucide-react';
import { notificationAPI } from '../services';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDateTime } from '../utils/constants';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [alerts, setAlerts] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [notifRes, alertsRes] = await Promise.all([
        notificationAPI.getAll({ limit: 50 }),
        notificationAPI.getAlerts(),
      ]);
      setNotifications(notifRes.data.data.notifications);
      setUnreadCount(notifRes.data.data.unreadCount);
      setAlerts(alertsRes.data.data);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      fetchData();
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      toast.success('All marked as read');
      fetchData();
    } catch {}
  };

  const handleDelete = async (id) => {
    try {
      await notificationAPI.delete(id);
      fetchData();
    } catch {}
  };

  if (loading) {
    return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-dark-50">Notifications</h2>
          <p className="text-dark-400 text-sm">{unreadCount} unread notifications</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-dark-100 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-400" /> Upcoming Appointments
          </h3>
          {alerts?.upcomingAppointments?.length > 0 ? (
            <div className="space-y-3">
              {alerts.upcomingAppointments.map((apt) => (
                <div key={apt.id} className="p-3 bg-dark-700/30 rounded-lg">
                  <p className="font-medium text-dark-100">{apt.client.fullName}</p>
                  <p className="text-sm text-dark-400">{formatDateTime(apt.date)} at {apt.time}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-dark-400 text-sm">No upcoming appointment alerts</p>
          )}
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-dark-100 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-400" /> Follow-up Reminders
          </h3>
          {alerts?.followUpReminders?.length > 0 ? (
            <div className="space-y-3">
              {alerts.followUpReminders.map((c) => (
                <div key={c.id} className="p-3 bg-dark-700/30 rounded-lg">
                  <p className="font-medium text-dark-100">{c.client.fullName}</p>
                  <p className="text-sm text-dark-400">Follow-up: {formatDateTime(c.followUpDate)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-dark-400 text-sm">No follow-up reminders</p>
          )}
        </div>
      </div>

      <div className="card">
        {notifications.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
        ) : (
          <div className="divide-y divide-dark-700/50">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 flex items-start gap-4 ${!n.isRead ? 'bg-primary-600/5' : ''}`}
              >
                <div className={`w-2 h-2 rounded-full mt-2 ${!n.isRead ? 'bg-primary-500' : 'bg-transparent'}`} />
                <div className="flex-1">
                  <p className="font-medium text-dark-100">{n.title}</p>
                  <p className="text-sm text-dark-400 mt-0.5">{n.message}</p>
                  <p className="text-xs text-dark-500 mt-1">{formatDateTime(n.createdAt)}</p>
                </div>
                <div className="flex gap-1">
                  {!n.isRead && (
                    <button onClick={() => handleMarkRead(n.id)} className="btn-ghost p-2" title="Mark as read">
                      <CheckCheck className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => handleDelete(n.id)} className="btn-ghost p-2 text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
