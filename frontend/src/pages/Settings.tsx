import { useEffect, useState } from 'react';
import { CalendarDays, LogOut, Moon, Sun, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';

export default function Settings() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('display_name,created_at').eq('id', user.id).maybeSingle().then(({ data, error }) => {
      if (error) console.error('Unable to load profile:', error);
      setDisplayName(data?.display_name ?? String(user.user_metadata?.display_name ?? ''));
      setCreatedAt(data?.created_at ?? user.created_at ?? null);
      setLoading(false);
    });
  }, [user]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setSaving(true); setMessage('');
    const { error } = await supabase.from('profiles').update({ display_name: displayName.trim() || null }).eq('id', user.id);
    if (error) {
      console.error('Unable to save profile:', error);
      setMessage('Your changes could not be saved. Please try again.');
    } else setMessage('Profile updated.');
    setSaving(false);
  };

  const handleSignOut = async () => {
    try { await signOut(); navigate('/login', { replace: true }); }
    catch (error) { console.error('Unable to sign out:', error); setMessage('Could not sign out. Please try again.'); }
  };

  return <main className="max-w-3xl mx-auto p-6 md:p-10">
    <header className="mb-8"><p className="text-sm text-premium-emerald font-semibold mb-2">ACCOUNT</p><h1 className="text-4xl font-bold">Profile & Settings</h1><p className="opacity-60 mt-2">Manage your account details and appearance.</p></header>
    <section className="rounded-3xl bg-white/5 border border-white/10 p-6 md:p-8 mb-6">
      <div className="flex items-center gap-4 mb-6"><div className="w-14 h-14 rounded-2xl bg-premium-emerald/15 text-premium-emerald flex items-center justify-center"><User size={28} /></div><div><h2 className="text-xl font-bold">Your profile</h2><p className="text-sm opacity-60">Signed in as {user?.email}</p></div></div>
      {loading ? <div className="h-20 rounded-xl bg-white/5 animate-pulse" /> : <form onSubmit={handleSave} className="space-y-5">
        <label className="block"><span className="text-sm opacity-60 block mb-2">Email address</span><input value={user?.email ?? ''} readOnly className="w-full p-3 rounded-xl bg-white/5 border border-white/10 opacity-70" /></label>
        <label className="block"><span className="text-sm opacity-60 block mb-2">Display name</span><input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={80} className="w-full p-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none" placeholder="Your name" /></label>
        {createdAt && <p className="flex gap-2 items-center text-sm opacity-60"><CalendarDays size={16} /> Member since {new Date(createdAt).toLocaleDateString()}</p>}
        {message && <p role="status" className="text-sm">{message}</p>}
        <button disabled={saving} className="px-5 py-3 rounded-xl bg-premium-emerald text-white font-semibold disabled:opacity-50">{saving ? 'Saving…' : 'Save profile'}</button>
      </form>}
    </section>
    <section className="rounded-3xl bg-white/5 border border-white/10 p-6 md:p-8">
      <h2 className="text-xl font-bold mb-5">Preferences</h2>
      <div className="flex items-center justify-between gap-4"><div><p className="font-medium">Appearance</p><p className="text-sm opacity-60">Choose a comfortable theme.</p></div><button onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 hover:bg-white/10 focus-visible:outline focus-visible:outline-2">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}{theme === 'dark' ? 'Dark' : 'Light'}</button></div>
      <button onClick={() => void handleSignOut()} className="mt-8 inline-flex items-center gap-2 px-4 py-3 rounded-xl text-red-400 border border-red-400/20 hover:bg-red-400/10"><LogOut size={18} /> Sign out</button>
    </section>
  </main>;
}
