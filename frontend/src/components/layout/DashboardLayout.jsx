import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const pageTitles = {
  '/dashboard': 'Dashboard', '/clients': 'Client Management', '/appointments': 'Appointments',
  '/consultations': 'Consultations', '/billing': 'Billing & Payments', '/leads': 'Lead Management',
  '/packages': 'Packages & Referrals', '/astrology': 'Astrology Tools', '/gemstones': 'Gemstone Inventory',
  '/remedies': 'Remedy Tracker', '/availability': 'Availability', '/reports': 'Reports',
  '/insights': 'Smart Insights', '/messaging': 'Messaging', '/notifications': 'Notifications',
  '/ai-tools': 'AI Tools', '/activity': 'Audit Logs', '/settings': 'Settings',
};

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const getTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/clients/')) return 'Client Details';
    if (path.startsWith('/consultations/')) return 'Consultation Details';
    return pageTitles[path] || 'Pandit Ji Consultancy';
  };

  return (
    <div className="min-h-screen bg-dark-900">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title={getTitle()} />
        <main className="p-4 lg:p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
