import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, IndianRupee, Download } from 'lucide-react';
import { billingAPI, clientAPI } from '../services';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input, { Select } from '../components/Input';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import { formatCurrency, formatDate } from '../utils/constants';

const Billing = () => {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [clients, setClients] = useState([]);
  const [modal, setModal] = useState(false);
  const [recordModal, setRecordModal] = useState(null);
  const [form, setForm] = useState({ clientId: '', amount: '', method: 'UPI', status: 'PENDING' });

  const load = () => {
    billingAPI.getPayments({ limit: 20 }).then((r) => setPayments(r.data.data.payments));
    billingAPI.getStats().then((r) => setStats(r.data.data));
  };

  useEffect(() => {
    load();
    clientAPI.getAll({ limit: 100 }).then((r) => setClients(r.data.data.clients));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await billingAPI.create({ ...form, amount: parseFloat(form.amount) });
      toast.success('Invoice created');
      setModal(false);
      load();
    } catch { toast.error('Failed'); }
  };

  const handleRecord = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await billingAPI.record(recordModal.id, { paidAmount: parseFloat(fd.get('amount')), method: fd.get('method') });
      toast.success('Payment recorded');
      setRecordModal(null);
      load();
    } catch { toast.error('Failed'); }
  };

  const downloadInvoice = async (id) => {
    const res = await billingAPI.downloadInvoice(id);
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a'); a.href = url; a.download = `invoice-${id}.pdf`; a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div><h2 className="text-xl font-semibold text-dark-50">Billing & Payments</h2><p className="text-dark-400 text-sm">Invoices, payments & revenue</p></div>
        <Button onClick={() => setModal(true)}><Plus className="w-4 h-4" /> New Invoice</Button>
      </div>
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Pending Amount" value={stats.pendingAmount} icon={IndianRupee} isCurrency />
          <StatCard title="Pending Invoices" value={stats.pendingCount} icon={IndianRupee} />
          <StatCard title="Monthly Revenue" value={stats.monthlyRevenue} icon={IndianRupee} isCurrency />
          <StatCard title="Total Revenue" value={stats.totalRevenue} icon={IndianRupee} isCurrency />
        </div>
      )}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-dark-700/50">
            {['Invoice', 'Client', 'Amount', 'Paid', 'Status', 'Actions'].map((h) => (
              <th key={h} className="text-left p-4 text-sm text-dark-400">{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-b border-dark-700/30 hover:bg-dark-700/20">
                <td className="p-4 text-primary-400 font-mono text-sm">{p.invoiceNumber}</td>
                <td className="p-4 text-dark-200">{p.client.fullName}</td>
                <td className="p-4">{formatCurrency(p.amount)}</td>
                <td className="p-4">{formatCurrency(p.paidAmount)}</td>
                <td className="p-4"><Badge status={p.status} /></td>
                <td className="p-4 flex gap-1">
                  {p.status !== 'PAID' && <Button size="sm" variant="secondary" onClick={() => setRecordModal(p)}>Record</Button>}
                  <button onClick={() => downloadInvoice(p.id)} className="btn-ghost p-2"><Download className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Create Invoice">
        <form onSubmit={handleCreate} className="space-y-4">
          <Select label="Client" options={clients.map((c) => ({ value: c.id, label: c.fullName }))} value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} required />
          <Input label="Amount (₹)" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <Select label="Method" options={['CASH','UPI','CARD','RAZORPAY','BANK_TRANSFER'].map((m) => ({ value: m, label: m }))} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} />
          <Button type="submit" className="w-full">Create Invoice</Button>
        </form>
      </Modal>
      <Modal isOpen={!!recordModal} onClose={() => setRecordModal(null)} title="Record Payment">
        <form onSubmit={handleRecord} className="space-y-4">
          <Input name="amount" label="Amount Received" type="number" required />
          <Select name="method" label="Method" options={['CASH','UPI','CARD','RAZORPAY'].map((m) => ({ value: m, label: m }))} />
          <Button type="submit" className="w-full">Record Payment</Button>
        </form>
      </Modal>
    </div>
  );
};

export default Billing;
