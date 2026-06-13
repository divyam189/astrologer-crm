import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, FileText, BarChart3, Bell, Sparkles, LogOut, X,
  IndianRupee, UserPlus, Package, Star, Gem, CheckSquare, Clock, Brain, MessageCircle,
  Settings, Activity, ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';

const navSections = [
  {
    title: 'Main',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, key: 'dashboard' },
      { to: '/clients', icon: Users, key: 'clients' },
      { to: '/appointments', icon: Calendar, key: 'appointments' },
      { to: '/consultations', icon: FileText, key: 'consultations' },
    ],
  },
  {
    title: 'Business',
    items: [
      { to: '/billing', icon: IndianRupee, key: 'billing' },
      { to: '/leads', icon: UserPlus, key: 'leads' },
      { to: '/packages', icon: Package, key: 'packages' },
      { to: '/reports', icon: BarChart3, key: 'reports' },
      { to: '/insights', icon: Brain, key: 'insights' },
    ],
  },
  {
    title: 'Astrology',
    items: [
      { to: '/astrology', icon: Star, key: 'kundli' },
      { to: '/gemstones', icon: Gem, key: 'gemstones' },
      { to: '/remedies', icon: CheckSquare, key: 'remedies' },
      { to: '/availability', icon: Clock, key: 'availability' },
    ],
  },
  {
    title: 'Tools',
    items: [
      { to: '/ai-tools', icon: Sparkles, key: 'aiTools' },
      { to: '/messaging', icon: MessageCircle, key: 'messaging' },
      { to: '/notifications', icon: Bell, key: 'notifications' },
      { to: '/activity', icon: Activity, key: 'activity' },
      { to: '/settings', icon: Settings, key: 'settings' },
    ],
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { t } = useI18n();

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-dark-800 border-r border-dark-700/50 flex flex-col transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-5 border-b border-dark-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-primary-400 flex items-center justify-center">
                <span className="text-white font-bold text-lg">🕉</span>
              </div>
              <div>
                <h1 className="font-bold text-dark-50 text-sm">Pandit Ji</h1>
                <p className="text-xs text-dark-400">Consultancy CRM</p>
              </div>
            </div>
            <button onClick={onClose} className="lg:hidden btn-ghost p-1"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto space-y-4">
          {navSections.map((section) => (
            <div key={section.title}>
              <p className="text-[10px] uppercase tracking-wider text-dark-500 px-3 mb-1">{section.title}</p>
              <div className="space-y-0.5">
                {section.items.map(({ to, icon: Icon, key }) => (
                  <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => (isActive ? 'sidebar-link-active' : 'sidebar-link')}>
                    <Icon className="w-4 h-4" />
                    <span className="font-medium text-sm">{t(key)}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
          <a href="/portal" target="_blank" rel="noreferrer" className="sidebar-link mt-2">
            <ExternalLink className="w-4 h-4" />
            <span className="font-medium text-sm">{t('portal')}</span>
          </a>
        </nav>

        <div className="p-4 border-t border-dark-700/50">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-9 h-9 rounded-full bg-primary-600/20 flex items-center justify-center">
              <span className="text-primary-400 font-semibold text-sm">{user?.fullName?.charAt(0) || 'U'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-dark-100 truncate">{user?.fullName}</p>
              <p className="text-xs text-dark-400 truncate">{user?.role}</p>
            </div>
          </div>
          <button onClick={logout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
            <LogOut className="w-5 h-5" /><span className="font-medium text-sm">{t('logout')}</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
