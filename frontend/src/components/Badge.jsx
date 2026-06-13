import { formatLabel } from '../utils/constants';

const Badge = ({ status, className = '' }) => {
  const colors = {
    SCHEDULED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    COMPLETED: 'bg-green-500/10 text-green-400 border-green-500/20',
    CANCELLED: 'bg-red-500/10 text-red-400 border-red-500/20',
    RESCHEDULED: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    ADMIN: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    ASTROLOGER: 'bg-primary-600/10 text-primary-400 border-primary-600/20',
    PENDING: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    PAID: 'bg-green-500/10 text-green-400 border-green-500/20',
    PARTIAL: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    REFUNDED: 'bg-red-500/10 text-red-400 border-red-500/20',
    ACTIVE: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    NEW: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    CONTACTED: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    QUALIFIED: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    CONVERTED: 'bg-green-500/10 text-green-400 border-green-500/20',
    LOST: 'bg-red-500/10 text-red-400 border-red-500/20',
    SKIPPED: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  };

  return (
    <span className={`badge border ${colors[status] || 'bg-dark-600/50 text-dark-300 border-dark-600'} ${className}`}>
      {formatLabel(status)}
    </span>
  );
};

export default Badge;
