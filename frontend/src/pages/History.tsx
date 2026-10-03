import { useEffect, useMemo, useState } from 'react';
import { Activity, Sprout, Search, RefreshCw } from 'lucide-react';
import { loadPredictionHistory, type HistoryEntry, type HistoryKind } from '../services/historyService';

type Filter = 'all' | HistoryKind;

export default function History() {
  const [items, setItems] = useState<HistoryEntry[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try { setItems(await loadPredictionHistory()); }
    catch (cause) {
      console.error('Unable to load prediction history:', cause);
      setError('Your history could not be loaded. Check your connection and try again.');
    } finally { setLoading(false); }
  };
  useEffect(() => { void refresh(); }, []);
  const visibleItems = useMemo(() => items.filter((item) =>
    (filter === 'all' || item.kind === filter) && `${item.title} ${item.detail}`.toLowerCase().includes(query.toLowerCase()),
  ), [items, filter, query]);

  return <main className="max-w-6xl mx-auto p-6 md:p-10 text-current">
    <header className="mb-8 flex flex-wrap justify-between gap-4 items-end">
      <div><p className="text-sm text-premium-emerald font-semibold mb-2">YOUR FIELD JOURNAL</p><h1 className="text-4xl font-bold">Prediction History</h1><p className="opacity-60 mt-2">A record of your crop recommendations and plant health scans.</p></div>
      <button onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 hover:bg-white/10 focus-visible:outline focus-visible:outline-2"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh</button>
    </header>
    <div className="flex flex-col sm:flex-row gap-3 justify-between mb-6">
      <div className="flex gap-2" role="group" aria-label="Filter history">
        {(['all', 'crop', 'disease'] as const).map((value) => <button key={value} onClick={() => setFilter(value)} aria-pressed={filter === value} className={`px-4 py-2 rounded-xl border capitalize focus-visible:outline focus-visible:outline-2 ${filter === value ? 'bg-premium-emerald text-white border-premium-emerald' : 'border-white/10 hover:bg-white/5'}`}>{value === 'crop' ? 'Crop Recommendations' : value === 'disease' ? 'Disease Detection' : 'All'}</button>)}
      </div>
      <label className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" size={17} /><span className="sr-only">Search history</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search predictions" className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none" /></label>
    </div>
    {loading ? <div className="grid gap-4 md:grid-cols-2"><div className="h-32 rounded-2xl bg-white/5 animate-pulse" /><div className="h-32 rounded-2xl bg-white/5 animate-pulse" /></div> : error ? <div role="alert" className="p-8 rounded-2xl border border-red-500/30 bg-red-500/5 text-center"><p className="mb-4">{error}</p><button onClick={() => void refresh()} className="px-4 py-2 rounded-lg bg-premium-emerald text-white">Try again</button></div> : visibleItems.length === 0 ? <div className="p-12 rounded-3xl border border-dashed border-white/15 text-center"><Activity className="mx-auto mb-4 opacity-40" size={36} /><h2 className="text-xl font-semibold mb-2">{items.length ? 'No matching predictions' : 'No analyses yet'}</h2><p className="opacity-60">{items.length ? 'Try another search or filter.' : 'Run your first crop recommendation or disease scan to start building your agricultural insights.'}</p></div> : <div className="grid gap-4 md:grid-cols-2">
      {visibleItems.map((item) => <article key={`${item.kind}-${item.id}`} className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
        <div className="flex justify-between gap-4 items-start mb-4"><div className={`p-2 rounded-xl ${item.kind === 'crop' ? 'bg-amber-400/10 text-premium-gold' : 'bg-emerald-500/10 text-premium-emerald'}`}>{item.kind === 'crop' ? <Sprout size={20} /> : <Activity size={20} />}</div><time className="text-sm opacity-50" dateTime={item.created_at}>{new Date(item.created_at).toLocaleString()}</time></div>
        <h2 className="text-xl font-bold capitalize mb-1">{item.title}</h2><p className="text-sm opacity-60">{item.detail}</p>{item.confidence !== null && <p className="mt-4 text-sm">Confidence <strong className="ml-2">{(item.confidence * 100).toFixed(1)}%</strong></p>}
      </article>)}
    </div>}
    {!loading && items.length === 100 && <p className="text-center opacity-50 text-sm mt-6">Showing the 100 most recent predictions.</p>}
  </main>;
}
