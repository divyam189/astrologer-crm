import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { portalAPI } from '../../services';
import Input from '../../components/Input';
import Button from '../../components/Button';

const PortalLogin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await portalAPI.login(form);
      localStorage.setItem('portalToken', r.data.data.token);
      localStorage.setItem('portalClient', JSON.stringify(r.data.data.client));
      toast.success('Welcome!');
      navigate('/portal/dashboard');
    } catch {
      toast.error('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900 p-4">
      <div className="card p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <span className="text-4xl">🕉</span>
          <h1 className="text-xl font-bold text-dark-50 mt-2">Client Portal</h1>
          <p className="text-dark-400 text-sm">Pandit Ji Consultancy</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <Button type="submit" loading={loading} className="w-full">Login</Button>
        </form>
        <p className="text-center text-sm text-dark-400 mt-4">
          Staff login? <Link to="/login" className="text-primary-400">Go to CRM</Link>
        </p>
      </div>
    </div>
  );
};

export default PortalLogin;
