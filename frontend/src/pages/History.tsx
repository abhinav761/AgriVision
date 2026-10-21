import { useEffect, useMemo, useState } from 'react';
import { Activity, Leaf, RefreshCw, Search, Sprout } from 'lucide-react';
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
      setError('Your journal could not be loaded. Check your connection and try again.');
    } finally { setLoading(false); }
  };

  useEffect(() => {
    let active = true;
    loadPredictionHistory().then((history) => { if (active) setItems(history); }).catch((cause: unknown) => {
      console.error('Unable to load prediction history:', cause);
      if (active) setError('Your journal could not be loaded. Check your connection and try again.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const visibleItems = useMemo(() => items.filter((item) =>
    (filter === 'all' || item.kind === filter) && `${item.title} ${item.detail}`.toLowerCase().includes(query.toLowerCase()),
  ), [items, filter, query]);

  return (
    <div className="page-content history-page">
      <header className="page-header page-header-row"><div><p className="eyebrow">Your field journal</p><h1 className="display-type">Analysis history</h1><p>A record of your crop recommendations and plant health checks.</p></div><button type="button" onClick={() => void refresh()} disabled={loading} className="button-secondary"><RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh</button></header>

      <div className="history-controls">
        <div className="filter-tabs" role="group" aria-label="Filter journal">
          {(['all', 'crop', 'disease'] as const).map((value) => <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={filter === value ? 'filter-tab selected' : 'filter-tab'}>{value === 'crop' ? 'Crop fit' : value === 'disease' ? 'Plant health' : 'All records'}</button>)}
        </div>
        <label className="history-search"><Search size={16} aria-hidden="true" /><span className="sr-only">Search journal</span><input className="field-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records" /></label>
      </div>

      {loading ? <div className="journal-panel"><div className="loading-row" aria-label="Loading journal"><span /></div></div> : error ? <div className="empty-panel status-error" role="alert"><p>{error}</p><button type="button" onClick={() => void refresh()} className="button-secondary">Try again</button></div> : visibleItems.length === 0 ? <div className="empty-panel"><Activity size={24} /><h2>{items.length ? 'No matching records' : 'No analyses yet'}</h2><p>{items.length ? 'Try another search or record type.' : 'Your saved crop and plant health analyses will appear here.'}</p></div> : <div className="history-list">
        {visibleItems.map((item) => {
          const Icon = item.kind === 'crop' ? Sprout : Leaf;
          return <article key={`${item.kind}-${item.id}`} className="history-row"><span className="history-icon"><Icon size={17} /></span><div className="history-main"><p className="history-kind">{item.kind === 'crop' ? 'Crop recommendation' : 'Plant health check'}</p><h2 className="capitalize">{item.title}</h2><p>{item.detail}</p></div><div className="history-meta">{item.confidence !== null && <strong>{(item.confidence * 100).toFixed(1)}% <span>confidence</span></strong>}<time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString()}</time></div></article>;
        })}
      </div>}
      {!loading && items.length === 100 && <p className="history-limit">Showing the 100 most recent records.</p>}
    </div>
  );
}
