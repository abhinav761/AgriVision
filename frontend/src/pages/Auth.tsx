import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, Mail, Lock, UserPlus, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

export default function Auth({ mode }: { mode: 'login' | 'signup' }) {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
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
    // We don't set googleLoading(false) on success because the browser will redirect away
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-premium-light dark:bg-premium-dark transition-colors duration-500">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex mb-6 font-bold text-premium-emerald">AgriVision AI</Link>
          <h1 className="text-3xl font-bold mb-2">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
          <p className="opacity-60">{isLogin ? 'Sign in to manage your crops' : 'Start your AI farming journey today'}</p>
        </div>
        {error && <p role="alert" className="mb-5 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-500 text-sm">{error}</p>}
        {success && <p role="status" className="mb-5 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-sm">{success}</p>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block relative"><span className="sr-only">Email address</span><Mail aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" size={18} /><input type="email" autoComplete="email" placeholder="Email Address" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none" required /></label>
          <label className="block relative"><span className="sr-only">Password</span><Lock aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" size={18} /><input type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none" required minLength={isLogin ? undefined : 8} /></label>
          {!isLogin && <label className="block relative"><span className="sr-only">Confirm password</span><Lock aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" size={18} /><input type="password" autoComplete="new-password" placeholder="Confirm Password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none" required minLength={8} /></label>}
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-premium-emerald text-white font-bold hover:bg-opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            {loading ? <Loader2 className="animate-spin" size={20} /> : isLogin ? <><LogIn size={20} /> Sign In</> : <><UserPlus size={20} /> Sign Up</>}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/10" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white/5 px-2 text-white/40">Or continue with</span></div>
        </div>

        <button 
          onClick={handleGoogleSignIn} 
          disabled={googleLoading}
          className="w-full py-3 rounded-xl bg-white dark:bg-white/10 text-slate-900 dark:text-white font-bold hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 border border-white/20 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {googleLoading ? <Loader2 className="animate-spin" size={20} /> : (
            <>
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5c-3.5 0-6.4 2.3-7.7 5.4l7.7 3.1v2.1h5.6v-2.1h-2.1c-.3 1.1-1.5 2.5-3.5 2.5s-3.5-1.4-3.5-3.5v-2.1l7.7-3.1C17.6 7.3 15 5 12 5z" />
                <path fill="#FBBC05" d="M12 17c2.5 0 4.6-1.2 6.1-3.1l-2.1-2.1c-1.1 1-2.5 1-3.4 0l-2.1 2.1c-.9 1-2.3 1-3.4 0l-2.1-2.1C6.4 15.8 8.5 17 12 17z" />
                <path fill="#34A853" d="M12 17c-2.5 0-4.6-1.2-6.1-3.1l2.1-2.1c1.1 1 2.5 1-3.4 0l2.1 2.1c.9 1 2.3 1 3.4 0l2.1-2.1C12 15.8 10.5 17 12 17z" />
                <path fill="#4285F4" d="M12 17c2.5 0 4.6-1.2 6.1-3.1l-2.1-2.1c-1.1 1-2.5 1-3.4 0l2.1 2.1c.9 1 2.3 1 3.4 0l2.1-2.1C12 15.8 10.5 17 12 17z" />
              </svg>
              Continue with Google
            </>
          )}
        </button>

        <p className="mt-8 text-center text-sm opacity-70">{isLogin ? "Don't have an account?" : 'Already have an account?'} <Link to={isLogin ? '/signup' : '/login'} className="ml-2 text-premium-gold font-bold hover:underline">{isLogin ? 'Sign Up' : 'Sign In'}</Link></p>
      </motion.div>
    </div>
  );
}
