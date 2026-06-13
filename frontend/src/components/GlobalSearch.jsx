import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { searchAPI } from '../services';

const GlobalSearch = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (query.length < 2) { setResults(null); return; }
    const t = setTimeout(() => {
      searchAPI.global(query).then((r) => setResults(r.data.data)).catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const go = (path) => { navigate(path); setOpen(false); setQuery(''); };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="hidden md:flex items-center gap-2 input-field py-2 px-3 w-64 text-sm text-dark-400">
        <Search className="w-4 h-4" /> Quick search...
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-xl card p-4 animate-slide-in">
        <div className="flex items-center gap-2 mb-4">
          <Search className="w-5 h-5 text-dark-400" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clients, leads, invoices..." className="flex-1 bg-transparent outline-none text-dark-100" />
          <button onClick={() => setOpen(false)}><X className="w-5 h-5 text-dark-400" /></button>
        </div>
        {results && (
          <div className="max-h-80 overflow-y-auto space-y-3">
            {results.clients?.map((c) => (
              <button key={c.id} onClick={() => go(`/clients/${c.id}`)} className="w-full text-left p-2 rounded-lg hover:bg-dark-700/50">
                <p className="text-sm text-dark-100">{c.fullName}</p><p className="text-xs text-dark-400">{c.phone}</p>
              </button>
            ))}
            {results.leads?.map((l) => (
              <button key={l.id} onClick={() => go('/leads')} className="w-full text-left p-2 rounded-lg hover:bg-dark-700/50">
                <p className="text-sm text-dark-100">Lead: {l.fullName}</p><p className="text-xs text-dark-400">{l.status}</p>
              </button>
            ))}
            {results.payments?.map((p) => (
              <button key={p.id} onClick={() => go('/billing')} className="w-full text-left p-2 rounded-lg hover:bg-dark-700/50">
                <p className="text-sm text-dark-100">{p.invoiceNumber}</p><p className="text-xs text-dark-400">{p.client?.fullName}</p>
              </button>
            ))}
            {!results.clients?.length && !results.leads?.length && !results.payments?.length && (
              <p className="text-dark-400 text-sm text-center py-4">No results found</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalSearch;
