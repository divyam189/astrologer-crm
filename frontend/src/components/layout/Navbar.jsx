import { useState, useEffect } from 'react';
import { Menu, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { notificationAPI } from '../../services';
import GlobalSearch from '../GlobalSearch';

const Navbar = ({ onMenuClick, title }) => {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationAPI.getAll({ unreadOnly: true, limit: 1 })
      .then((res) => setUnreadCount(res.data.data.unreadCount))
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-dark-900/80 backdrop-blur-xl border-b border-dark-700/50">
      <div className="flex items-center justify-between px-4 lg:px-8 py-4">
        <div className="flex items-center gap-4">
          <button onClick={onMenuClick} className="lg:hidden btn-ghost p-2"><Menu className="w-5 h-5" /></button>
          <h1 className="text-xl font-semibold text-dark-50">{title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <GlobalSearch />
          <Link to="/notifications" className="relative btn-ghost p-2">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center font-medium">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
