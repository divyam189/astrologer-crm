import { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';
import { extendedAPI } from '../services';
import { formatDateTime } from '../utils/constants';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    extendedAPI.getActivity({ limit: 50 }).then((r) => setLogs(r.data.data.logs));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-dark-50 flex items-center gap-2"><Activity className="w-6 h-6 text-primary-400" /> Audit Logs</h2>
      <div className="card divide-y divide-dark-700/50">
        {logs.map((l) => (
          <div key={l.id} className="p-4 flex items-start gap-4">
            <div className="w-2 h-2 rounded-full bg-primary-500 mt-2" />
            <div className="flex-1">
              <p className="text-sm text-dark-100"><span className="text-primary-400">{l.user.fullName}</span> — {l.action} {l.entity}</p>
              {l.details && <p className="text-xs text-dark-400 mt-0.5">{l.details}</p>}
              <p className="text-xs text-dark-500 mt-1">{formatDateTime(l.createdAt)}</p>
            </div>
          </div>
        ))}
        {!logs.length && <p className="p-6 text-dark-400 text-sm text-center">No activity yet</p>}
      </div>
    </div>
  );
};

export default ActivityLogs;
