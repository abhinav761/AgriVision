import { useEffect, useState } from 'react';
import { CalendarDays, LogOut, Moon, Sun, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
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
  const [messageIsError, setMessageIsError] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    supabase.from('profiles').select('display_name,created_at').eq('id', user.id).maybeSingle().then(({ data, error }) => {
      if (error) console.error('Unable to load profile:', error);
      if (!active) return;
      setDisplayName(data?.display_name ?? String(user.user_metadata?.display_name ?? ''));
      setCreatedAt(data?.created_at ?? user.created_at ?? null);
      setLoading(false);
    });
    return () => { active = false; };
  }, [user]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setSaving(true); setMessage('');
    const { error } = await supabase.from('profiles').update({ display_name: displayName.trim() || null }).eq('id', user.id);
    setMessageIsError(Boolean(error));
    if (error) {
      console.error('Unable to save profile:', error);
      setMessage('Your changes could not be saved. Please try again.');
    } else setMessage('Profile updated.');
    setSaving(false);
  };

  const handleSignOut = async () => {
    try { await signOut(); navigate('/login', { replace: true }); }
    catch (error) { console.error('Unable to sign out:', error); setMessageIsError(true); setMessage('Could not sign out. Please try again.'); }
  };

  return (
    <div className="page-content settings-page">
      <header className="page-header"><p className="eyebrow">Account</p><h1 className="display-type">Profile &amp; settings</h1><p>Manage the details and preferences for your AgriVision workspace.</p></header>
      <section className="settings-section">
        <div className="settings-section-head"><span className="settings-icon"><UserRound size={17} /></span><div><h2>Your profile</h2><p>Account details connected to your Supabase profile.</p></div></div>
        {loading ? <div className="loading-row"><span /></div> : <form className="settings-form" onSubmit={(event) => void handleSave(event)}>
          <label className="field-label" htmlFor="profile-email">Email address<input id="profile-email" className="field-input" value={user?.email ?? ''} readOnly /></label>
          <label className="field-label" htmlFor="display-name">Display name<input id="display-name" className="field-input" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={80} placeholder="Your name" /></label>
          {createdAt && <p className="member-since"><CalendarDays size={15} /> Member since {new Date(createdAt).toLocaleDateString()}</p>}
          {message && <p className={messageIsError ? 'settings-message status-error' : 'settings-message status-success'} role={messageIsError ? 'alert' : 'status'}>{message}</p>}
          <button disabled={saving || loading} className="button-primary" type="submit">{saving ? 'Saving…' : 'Save changes'}</button>
        </form>}
      </section>
      <section className="settings-section">
        <div className="settings-section-head"><span className="settings-icon">{theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}</span><div><h2>Appearance</h2><p>Choose the theme that suits your workspace.</p></div></div>
        <button type="button" onClick={(event) => { const rect = event.currentTarget.getBoundingClientRect(); toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }); }} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} className="button-secondary">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}</button>
      </section>
      <section className="settings-section signout-section"><div><h2>Sign out</h2><p>End this session on the current device.</p></div><button type="button" onClick={() => void handleSignOut()} className="button-secondary"><LogOut size={16} /> Sign out</button></section>
    </div>
  );
}
