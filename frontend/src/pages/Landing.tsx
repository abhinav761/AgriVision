import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Scene from '../components/canvas/Scene';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function Landing({ session = false }: { session?: boolean }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div style={{ position: 'relative', minHeight: '100vh', width: '100%', overflowX: 'hidden', backgroundColor: 'var(--bg-primary)', color: 'var(--text-main)' }}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <Scene />
      </div>

      <nav style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 50, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', backdropFilter: 'blur(12px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '40px', height: '40px', backgroundColor: '#064e3b', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>AV</div>
          <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>AgriVision AI</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <ThemeToggle />
          <button
            onClick={() => navigate(session || user ? '/dashboard' : '/login')}
            style={{ padding: '0.5rem 1.5rem', backgroundColor: '#064e3b', color: 'white', borderRadius: '9999px', fontWeight: '500', border: 'none', cursor: 'pointer' }}
          >
            Enter Application
          </button>
        </div>
      </nav>

      <section style={{ position: 'relative', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 1rem', zIndex: 10 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          style={{ maxWidth: '900px' }}
        >
          <h1 className="premium-hero-text" style={{ fontSize: 'clamp(3rem, 10vw, 6rem)', fontWeight: 900, lineHeight: 1, marginBottom: '1.5rem' }}>
            AI that understands <br />
            <span style={{ color: 'var(--accent-color)' }}>your crops.</span>
          </h1>
          <p style={{ fontSize: '1.25rem', marginBottom: '3rem', opacity: 0.7, maxWidth: '700px', margin: '0 auto 3rem auto' }}>
            Empowering farmers with cutting-edge Computer Vision for disease detection and Machine Learning for crop optimization.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button
              onClick={() => navigate(session || user ? '/dashboard' : '/signup')}
              className="premium-btn btn-primary"
              style={{ fontSize: '1.125rem', padding: '1rem 2.5rem' }}
            >
              Get Started
            </button>
            <button className="premium-btn btn-secondary" style={{ fontSize: '1.125rem', padding: '1rem 2.5rem' }}>
              Learn More
            </button>
          </div>
        </motion.div>
      </section>

      <section style={{ position: 'relative', height: '300vh', width: '100%' }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <div style={{ textAlign: 'center', padding: '0 1rem', pointerEvents: 'none', zIndex: 10 }}>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1 }}
              style={{ maxWidth: '700px', margin: '0 auto' }}
            >
              <h2 style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', fontWeight: 'bold', marginBottom: '1.5rem', color: 'var(--accent-color)' }}>
                From Detection to Decision
              </h2>
              <p style={{ fontSize: '1.25rem', opacity: 0.7 }}>
                Scroll to witness our AI analyzing plant structures, identifying anomalies,
                and recommending the optimal crop strategy in real-time.
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
