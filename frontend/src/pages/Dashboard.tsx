import { useEffect, useState } from 'react';
import { Activity, ArrowRight, Leaf, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { supabase } from '../lib/supabase';
import { loadPredictionHistory, type HistoryEntry } from '../services/historyService';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ crops: 0, diseases: 0 });
  const [recent, setRecent] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [cropCount, diseaseCount, history] = await Promise.all([
          supabase.from('crop_predictions').select('id', { count: 'exact', head: true }),
          supabase.from('disease_predictions').select('id', { count: 'exact', head: true }),
          loadPredictionHistory(),
        ]);
        if (cropCount.error) throw cropCount.error;
        if (diseaseCount.error) throw diseaseCount.error;
        if (active) {
          setStats({ crops: cropCount.count ?? 0, diseases: diseaseCount.count ?? 0 });
          setRecent(history.slice(0, 5));
        }
      } catch (cause) {
        console.error('Unable to load dashboard activity:', cause);
        if (active) setError(true);
      } finally { if (active) setLoading(false); }
    };
    void load();
    return () => { active = false; };
  }, [user]);

  const name = user?.user_metadata?.display_name;

  return (
    <div className="page-content dashboard-page">
      <header className="page-header"><p className="eyebrow">Your field desk</p><h1 className="display-type">Good to see you{name ? `, ${name}` : ''}.</h1><p>A clear view of your recent plant health checks and crop recommendations.</p></header>
      {error && <p role="alert" className="dashboard-alert">Some account activity could not be loaded. Check your connection or visit your analysis journal.</p>}

      <section className="stat-grid" aria-label="Your analysis totals">
        <div className="stat-item"><div className="stat-label"><span>Analyses recorded</span><Activity size={16} /></div><strong className="stat-value">{loading ? '—' : stats.crops + stats.diseases}</strong></div>
        <div className="stat-item"><div className="stat-label"><span>Crop recommendations</span><Sprout size={16} /></div><strong className="stat-value">{loading ? '—' : stats.crops}</strong></div>
        <div className="stat-item"><div className="stat-label"><span>Plant health checks</span><Leaf size={16} /></div><strong className="stat-value">{loading ? '—' : stats.diseases}</strong></div>
      </section>

      <section className="action-grid" aria-label="Start an analysis">
        <Link to="/disease-detection" className="action-tile"><Leaf className="action-tile-icon" size={20} /><h2>Check plant health <ArrowRight size={15} /></h2><p>Upload a leaf image and review the classifier’s output.</p></Link>
        <Link to="/crop-recommendation" className="action-tile"><Sprout className="action-tile-icon" size={20} /><h2>Explore crop fit <ArrowRight size={15} /></h2><p>Compare crop recommendations against soil and climate values.</p></Link>
      </section>

      <section className="journal-panel">
        <div className="section-title-row"><div><p className="eyebrow">Field journal</p><h2>Recent activity</h2></div><Link className="text-link" to="/history">Full journal <ArrowRight size={14} /></Link></div>
        {loading ? <div className="loading-row" aria-label="Loading recent activity"><span /></div> : recent.length ? <ul className="activity-list">{recent.map((item) => <li key={`${item.kind}-${item.id}`}><div><strong className="capitalize">{item.title}</strong><p>{item.kind === 'crop' ? 'Crop recommendation' : 'Plant health check'} · {item.detail}</p></div><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString()}</time></li>)}</ul> : <div className="empty-state"><Sprout size={22} /><strong>No analyses yet</strong><p>Start with a leaf image or soil profile. Saved analyses will appear here.</p></div>}
      </section>
    </div>
  );
}
