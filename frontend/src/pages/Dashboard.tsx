import { useEffect, useState } from 'react';
import { Activity, ArrowRight, Leaf, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { loadPredictionHistory, type HistoryEntry } from '../services/historyService';
import type { LucideIcon } from 'lucide-react';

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
        if (active) { setStats({ crops: cropCount.count ?? 0, diseases: diseaseCount.count ?? 0 }); setRecent(history.slice(0, 5)); }
      } catch (cause) { console.error('Unable to load dashboard activity:', cause); if (active) setError(true); }
      finally { if (active) setLoading(false); }
    };
    void load();
    return () => { active = false; };
  }, [user]);

  return <main className="max-w-6xl mx-auto p-6 md:p-10">
    <header className="mb-8"><p className="text-sm text-premium-emerald font-semibold mb-2">YOUR AGRIVISION</p><h1 className="text-4xl font-bold">Welcome{user?.user_metadata?.display_name ? `, ${user.user_metadata.display_name}` : ''}</h1><p className="opacity-60 mt-2">Your agricultural insights, grounded in your analysis history.</p></header>
    {error && <p role="alert" className="mb-5 text-sm text-amber-700 dark:text-amber-300">Some account statistics could not be loaded.</p>}
    <section className="grid gap-4 sm:grid-cols-3 mb-8" aria-label="Your analysis totals">
      {([
        { label: 'Total Analyses', count: stats.crops + stats.diseases, Icon: Activity },
        { label: 'Crop Recommendations', count: stats.crops, Icon: Sprout },
        { label: 'Disease Scans', count: stats.diseases, Icon: Leaf },
      ] satisfies { label: string; count: number; Icon: LucideIcon }[]).map(({ label, count, Icon }) => <article key={label} className="p-6 rounded-2xl bg-white/5 border border-white/10"><div className="flex justify-between mb-5"><span className="opacity-60">{label}</span><Icon size={20} className="text-premium-emerald" /></div><p className="text-3xl font-bold">{loading ? '—' : count}</p></article>)}
    </section>
    <section className="grid gap-5 md:grid-cols-2 mb-8">
      <Link to="/crop-recommendation" className="group p-6 rounded-2xl bg-premium-emerald/10 border border-premium-emerald/20 hover:border-premium-emerald focus-visible:outline focus-visible:outline-2"><Sprout className="mb-4 text-premium-emerald" /><h2 className="text-xl font-bold">Crop recommendation</h2><p className="opacity-60 mt-2">Match soil and climate conditions to suitable crops.</p><span className="inline-flex items-center gap-2 mt-5 font-semibold">Analyze soil <ArrowRight size={16} /></span></Link>
      <Link to="/disease-detection" className="group p-6 rounded-2xl bg-amber-400/10 border border-amber-400/20 hover:border-amber-400 focus-visible:outline focus-visible:outline-2"><Leaf className="mb-4 text-premium-gold" /><h2 className="text-xl font-bold">Disease detection</h2><p className="opacity-60 mt-2">Upload a leaf photo for an AI supported assessment.</p><span className="inline-flex items-center gap-2 mt-5 font-semibold">Scan a leaf <ArrowRight size={16} /></span></Link>
    </section>
    <section className="p-6 rounded-2xl bg-white/5 border border-white/10">
      <div className="flex items-center justify-between gap-4 mb-5"><h2 className="text-xl font-bold">Recent activity</h2><Link to="/history" className="text-sm text-premium-emerald hover:underline">View history</Link></div>
      {loading ? <div className="h-16 rounded-xl bg-white/5 animate-pulse" /> : recent.length ? <ul className="divide-y divide-white/10">{recent.map((item) => <li key={`${item.kind}-${item.id}`} className="py-4 flex justify-between gap-4"><div><p className="font-semibold capitalize">{item.title}</p><p className="text-sm opacity-50">{item.kind === 'crop' ? 'Crop recommendation' : 'Disease scan'} · {item.detail}</p></div><time className="text-xs opacity-50 shrink-0">{new Date(item.created_at).toLocaleDateString()}</time></li>)}</ul> : <div className="py-7 text-center"><p className="font-semibold">No analyses yet</p><p className="opacity-60 mt-2">Run your first crop recommendation or disease scan to start building your agricultural insights.</p></div>}
    </section>
  </main>;
}
