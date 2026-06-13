import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Settings as SettingsIcon, Moon, Sun, Shield, Download, Globe } from 'lucide-react';
import { settingsAPI, extendedAPI } from '../services';
import { useTheme } from '../context/ThemeContext';
import { useI18n } from '../context/I18nContext';
import Button from '../components/Button';
import Input from '../components/Input';

const Settings = () => {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang } = useI18n();
  const [settings, setSettings] = useState(null);
  const [twoFASecret, setTwoFASecret] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => { settingsAPI.get().then((r) => setSettings(r.data.data)); }, []);

  const enable2FA = async () => {
    const r = await settingsAPI.enable2FA();
    setTwoFASecret(r.data.data.secret);
    toast.success('2FA Enabled! Save your backup code.');
  };

  const disable2FA = async () => {
    await settingsAPI.disable2FA(password);
    setTwoFASecret('');
    toast.success('2FA Disabled');
  };

  const changeLang = async (l) => {
    setLang(l);
    await settingsAPI.update({ language: l });
  };

  const exportData = async () => {
    const res = await extendedAPI.exportAll();
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a'); a.href = url; a.download = 'panditji-backup.json'; a.click();
    toast.success('Data exported!');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-xl font-semibold text-dark-50 flex items-center gap-2"><SettingsIcon className="w-6 h-6" /> Settings</h2>

      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-dark-100 flex items-center gap-2">{theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} Appearance</h3>
        <div className="flex gap-3">
          <Button variant={theme === 'dark' ? 'primary' : 'secondary'} onClick={() => { if (theme !== 'dark') toggleTheme(); settingsAPI.update({ theme: 'dark' }); }}>Dark</Button>
          <Button variant={theme === 'light' ? 'primary' : 'secondary'} onClick={() => { if (theme !== 'light') toggleTheme(); settingsAPI.update({ theme: 'light' }); }}>Light</Button>
        </div>
      </div>

      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-dark-100 flex items-center gap-2"><Globe className="w-4 h-4" /> Language</h3>
        <div className="flex gap-3">
          <Button variant={lang === 'en' ? 'primary' : 'secondary'} onClick={() => changeLang('en')}>English</Button>
          <Button variant={lang === 'hi' ? 'primary' : 'secondary'} onClick={() => changeLang('hi')}>हिंदी</Button>
        </div>
      </div>

      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-dark-100 flex items-center gap-2"><Shield className="w-4 h-4" /> Two-Factor Authentication</h3>
        {settings?.twoFactorEnabled || twoFASecret ? (
          <div>
            {twoFASecret && <p className="text-primary-400 font-mono text-sm mb-3">Backup Code: {twoFASecret}</p>}
            <Input label="Password to disable" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button variant="danger" onClick={disable2FA} className="mt-2">Disable 2FA</Button>
          </div>
        ) : (
          <Button onClick={enable2FA}>Enable 2FA</Button>
        )}
      </div>

      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-dark-100 flex items-center gap-2"><Download className="w-4 h-4" /> Data Management</h3>
        <Button variant="secondary" onClick={exportData}>Export All Data (JSON Backup)</Button>
        <p className="text-xs text-dark-400">GDPR: Delete individual client data from Client Detail page</p>
      </div>
    </div>
  );
};

export default Settings;
