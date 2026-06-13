import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    dashboard: 'Dashboard', clients: 'Clients', appointments: 'Appointments',
    consultations: 'Consultations', reports: 'Reports', notifications: 'Notifications',
    aiTools: 'AI Tools', billing: 'Billing', leads: 'Leads', packages: 'Packages',
    kundli: 'Kundli', gemstones: 'Gemstones', remedies: 'Remedies', muhurat: 'Muhurat',
    matchmaking: 'Matchmaking', availability: 'Availability', insights: 'Insights',
    messaging: 'Messaging', settings: 'Settings', portal: 'Client Portal',
    search: 'Search...', save: 'Save', cancel: 'Cancel', add: 'Add', delete: 'Delete',
    welcome: 'Welcome back', logout: 'Logout',
  },
  hi: {
    dashboard: 'डैशबोर्ड', clients: 'ग्राहक', appointments: 'अपॉइंटमेंट',
    consultations: 'परामर्श', reports: 'रिपोर्ट', notifications: 'सूचनाएं',
    aiTools: 'AI टूल्स', billing: 'बिलिंग', leads: 'लीड्स', packages: 'पैकेज',
    kundli: 'कुंडली', gemstones: 'रत्न', remedies: 'उपाय', muhurat: 'मुहूर्त',
    matchmaking: 'मिलान', availability: 'उपलब्धता', insights: 'इनसाइट्स',
    messaging: 'संदेश', settings: 'सेटिंग्स', portal: 'क्लाइंट पोर्टल',
    search: 'खोजें...', save: 'सेव', cancel: 'रद्द', add: 'जोड़ें', delete: 'हटाएं',
    welcome: 'स्वागत है', logout: 'लॉगआउट',
  },
};

const I18nContext = createContext(null);

export const I18nProvider = ({ children }) => {
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'en');
  const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

  const changeLang = (l) => {
    setLang(l);
    localStorage.setItem('lang', l);
  };

  return (
    <I18nContext.Provider value={{ lang, setLang: changeLang, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => useContext(I18nContext);
