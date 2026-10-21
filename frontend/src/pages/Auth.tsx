import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Loader2, LockKeyhole, Mail, Sprout, UserPlus } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { isSupabaseConfigured } from '../lib/supabase';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export default function Auth({ mode }: { mode: 'login' | 'signup' }) {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const isLogin = mode === 'login';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!isSupabaseConfigured) {
      setError('Authentication is not configured. Add your Supabase URL and publishable key to frontend/.env.');
      return;
    }
    if (!isLogin && password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    if (!isLogin && password.length < 8) {
      setError('Use a password with at least 8 characters.');
      return;
    }
    setLoading(true);
    const result = isLogin ? await signIn(email.trim(), password) : await signUp(email.trim(), password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (isLogin) {
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(from || '/dashboard', { replace: true });
    } else {
      setSuccess('Account created. Check your email for a confirmation link, then sign in.');
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setSuccess(null);
    if (!isSupabaseConfigured) {
      setError('Authentication is not configured. Add your Supabase URL and publishable key to frontend/.env.');
      return;
    }
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    if (result.error) {
      setError(result.error);
      setGoogleLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Link to="/" className="brand-lockup" aria-label="AgriVision home"><span className="brand-mark"><Sprout size={18} /></span><span className="brand-name">AgriVision<span className="brand-caption">FIELD INTELLIGENCE</span></span></Link>
        <div className="auth-aside-content"><p className="eyebrow">A considered view of your field</p><h1 className="display-type">Better signals.<br /><em>Steadier seasons.</em></h1><p>Bring your observations into one workspace for plant health, crop fit, and agricultural guidance.</p><span className="auth-aside-note">Observe carefully · Grow thoughtfully</span></div>
        <div className="auth-botanical" aria-hidden="true">
          <svg viewBox="0 0 360 500" fill="none" focusable="false">
            <path d="M167 477C175 391 172 319 190 249C202 200 224 144 250 70" stroke="url(#auth-stem)" strokeWidth="5" strokeLinecap="round" />
            <path d="M176 384C132 343 103 304 76 248M184 331C229 300 264 261 294 212M194 266C153 224 138 183 142 139M215 197C254 163 269 124 264 91" stroke="url(#auth-stem)" strokeWidth="3" strokeLinecap="round" />
            <path d="M78 251C35 238 18 198 35 165C78 164 110 194 105 226C101 240 91 248 78 251Z" fill="url(#auth-leaf)" />
            <path d="M292 216C335 197 349 156 330 125C289 130 263 163 272 195C276 207 283 213 292 216Z" fill="url(#auth-leaf)" />
            <path d="M143 143C106 114 109 75 137 49C171 66 184 101 166 128C161 136 153 141 143 143Z" fill="url(#auth-leaf)" />
            <path d="M263 94C286 60 273 25 241 9C214 37 217 73 240 89C247 93 255 95 263 94Z" fill="url(#auth-leaf)" />
            <path d="M79 247L39 171M291 212L328 132M144 140L139 54M262 91L243 15" stroke="#d7c89d" strokeOpacity=".48" strokeWidth="1.4" />
            <defs>
              <linearGradient id="auth-stem" x1="180" y1="477" x2="249" y2="70" gradientUnits="userSpaceOnUse"><stop stopColor="#9bad79" /><stop offset="1" stopColor="#d2c79f" /></linearGradient>
              <linearGradient id="auth-leaf" x1="60" y1="76" x2="267" y2="282" gradientUnits="userSpaceOnUse"><stop stopColor="#9eae7b" /><stop offset="1" stopColor="#496b4b" /></linearGradient>
            </defs>
          </svg>
          <span>PLATE 01 <i /> LEAF STRUCTURE</span>
        </div>
        <span className="auth-footnote">AgriVision AI · Field intelligence</span>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-card-top"><Link to="/" aria-label="Return to home"><ArrowLeft size={18} /></Link><ThemeToggle /></div>
          <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .35 }}>
            <p className="eyebrow">{isLogin ? 'Your field desk' : 'Start your field desk'}</p>
            <h2>{isLogin ? 'Welcome back' : 'Create an account'}</h2>
            <p>{isLogin ? 'Sign in to continue with your analyses and field records.' : 'Set up an account to keep your prediction history in one place.'}</p>
            {error && <p className="auth-message status-error" role="alert">{error}</p>}
            {success && <p className="auth-message status-success" role="status">{success}</p>}
            <form onSubmit={(event) => void handleSubmit(event)} className="auth-form">
              <label className="field-label" htmlFor="auth-email">Email address
                <span className="auth-input-wrap"><Mail size={17} aria-hidden="true" /><input id="auth-email" className="field-input" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></span>
              </label>
              <label className="field-label" htmlFor="auth-password">Password
                <span className="auth-input-wrap"><LockKeyhole size={17} aria-hidden="true" /><input id="auth-password" className="field-input" type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={isLogin ? undefined : 8} /></span>
              </label>
              {!isLogin && <label className="field-label" htmlFor="confirm-password">Confirm password
                <span className="auth-input-wrap"><LockKeyhole size={17} aria-hidden="true" /><input id="confirm-password" className="field-input" type="password" autoComplete="new-password" placeholder="Enter the password again" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} /></span>
              </label>}
              <button type="submit" disabled={loading} className="button-primary">{loading ? <Loader2 size={17} className="spin" /> : isLogin ? 'Sign in' : <><UserPlus size={16} /> Create account</>}</button>
            </form>
            <div className="auth-divider"><span>or</span></div>
            <button type="button" onClick={() => void handleGoogleSignIn()} disabled={googleLoading} className="auth-google">{googleLoading ? <Loader2 size={17} className="spin" /> : <span className="google-g" aria-hidden="true">G</span>} Continue with Google</button>
            <p className="auth-switch">{isLogin ? "New to AgriVision?" : 'Already have an account?'} <Link to={isLogin ? '/signup' : '/login'}>{isLogin ? 'Create an account' : 'Sign in'}</Link></p>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
