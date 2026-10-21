import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, BarChart3, Bot, Microscope, Sprout } from 'lucide-react';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useAuth } from '../context/useAuth';

const Scene = lazy(() => import('../components/canvas/Scene'));

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function BotanicalFallback({ hidden }: { hidden: boolean }) {
  return (
    <div className={hidden ? 'hero-botanical-fallback is-hidden' : 'hero-botanical-fallback'} aria-hidden="true">
      <svg viewBox="0 0 420 500" fill="none">
        <ellipse cx="212" cy="438" rx="116" ry="18" fill="#71815A" fillOpacity=".16" />
        <path d="M210 430C208 361 219 294 209 225C203 184 210 144 226 94" stroke="#667D4D" strokeWidth="7" strokeLinecap="round" />
        <path d="M210 342C160 316 132 278 111 228M212 303C258 277 290 239 310 194M210 251C165 226 150 191 149 150M216 205C258 178 268 141 263 103" stroke="#718653" strokeWidth="4" strokeLinecap="round" />
        <path d="M113 230C70 211 61 169 77 137C119 140 147 173 137 206C132 221 123 228 113 230Z" fill="#557649" />
        <path d="M309 197C351 174 359 133 340 103C300 111 278 146 290 177C294 188 301 194 309 197Z" fill="#6F8956" />
        <path d="M151 153C113 128 111 91 134 65C169 80 184 113 169 138C164 146 158 151 151 153Z" fill="#84945D" />
        <path d="M263 105C291 72 283 37 253 18C224 44 221 80 243 98C250 103 257 105 263 105Z" fill="#496D48" />
        <path d="M112 228L78 141M309 195L338 109M151 151L136 69M263 103L254 22" stroke="#CDD4B3" strokeWidth="2" strokeOpacity=".72" />
        <path d="M210 427C177 414 157 410 136 413M211 427C242 410 272 407 294 412" stroke="#8A795D" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function BotanicalStory({ enabled, reduceMotion, destination }: { enabled: boolean; reduceMotion: boolean | null; destination: string }) {
  const storyRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 680px)').matches);
  const [webglReady, setWebglReady] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 680px)');
    const update = () => setIsMobile(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const staticStory = Boolean(reduceMotion || isMobile);
  const { scrollYProgress } = useScroll({ target: storyRef, offset: ['start start', 'end end'] });
  const first = useTransform(scrollYProgress, [0, .1, .2], [1, 1, 0]);
  const second = useTransform(scrollYProgress, [.14, .28, .4], [0, 1, 0]);
  const third = useTransform(scrollYProgress, [.34, .48, .6], [0, 1, 0]);
  const fourth = useTransform(scrollYProgress, [.54, .68, .8], [0, 1, 0]);
  const fifth = useTransform(scrollYProgress, [.74, .88, 1], [0, 1, 1]);
  const firstVisibility = useTransform(first, (value) => value > 0.02 ? 'visible' : 'hidden');
  const secondVisibility = useTransform(second, (value) => value > 0.02 ? 'visible' : 'hidden');
  const thirdVisibility = useTransform(third, (value) => value > 0.02 ? 'visible' : 'hidden');
  const fourthVisibility = useTransform(fourth, (value) => value > 0.02 ? 'visible' : 'hidden');
  const fifthVisibility = useTransform(fifth, (value) => value > 0.02 ? 'visible' : 'hidden');
  const stories = [
    { opacity: first, visibility: firstVisibility, index: '01', title: 'A living specimen.', body: 'Enter through the silhouette. A botanical study brings leaf form, branching, and natural variation into view.' },
    { opacity: second, visibility: secondVisibility, index: '02', title: 'Look closer.', body: 'Move through the specimen as the camera advances. Curved surfaces and illustrated veins reveal the structure beneath the leaf.' },
    { opacity: third, visibility: thirdVisibility, index: '03', title: 'Observe plant health.', body: 'An image can become a model prediction inside AgriVision. This botanical study is illustrative; no diagnosis is being made here.' },
    { opacity: fourth, visibility: fourthVisibility, index: '04', title: 'Bring in field context.', body: 'Soil and climate conditions shape crop suitability. The scene opens back out as the story connects plant detail with growing conditions.' },
    { opacity: fifth, visibility: fifthVisibility, index: '05', title: 'From observation to action.', body: 'Explore the tools in your AgriVision workspace.', action: true },
  ];

  return <section ref={storyRef} className={`botanical-story${staticStory ? ' is-reduced-motion' : ''}`} aria-label="A field observation, in five steps">
    <div className="story-sticky">
      <div className="story-copy">
        {stories.map(({ opacity, visibility, index, title, body, action }) => {
          return <motion.article key={index} className="story-step" style={staticStory ? undefined : { opacity, visibility }} aria-label={`Step ${index}`}>
          <p className="eyebrow">Field note / {index}</p><h2 className="display-type">{title}</h2><p>{body}</p>
          {action && <Link className="button-primary story-cta" to={destination}>Open AgriVision <ArrowRight size={15} /></Link>}
          </motion.article>;
        })}
      </div>
      <div className={`story-specimen${webglReady ? ' webgl-ready' : ''}`} aria-label="Procedural botanical illustration">
        <div className="story-specimen-wash" />
        {enabled ? <SceneBoundary fallback={<BotanicalFallback hidden={false} />}><Suspense fallback={<BotanicalFallback hidden={false} />}><Scene onReady={() => setWebglReady(true)} progress={scrollYProgress} /></Suspense></SceneBoundary> : <BotanicalFallback hidden={false} />}
        <span className="story-caption">BOTANICAL STUDY · ILLUSTRATIVE</span>
      </div>
      <div className="story-progress" aria-hidden="true"><motion.i style={staticStory ? { display: 'none' } : { scaleY: scrollYProgress }} /></div>
    </div>
  </section>;
}

const enter = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

export default function Landing() {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const [sceneReady, setSceneReady] = useState(false);
  const destination = user ? '/dashboard' : '/signup';

  useEffect(() => {
    if (reduceMotion || window.matchMedia('(max-width: 680px)').matches) return;
    let timeoutId: number | undefined;
    const idleWindow = window as Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (idleWindow.requestIdleCallback) {
      const idleId = idleWindow.requestIdleCallback(() => setSceneReady(true), { timeout: 1200 });
      return () => idleWindow.cancelIdleCallback?.(idleId);
    }
    timeoutId = window.setTimeout(() => setSceneReady(true), 0);
    return () => window.clearTimeout(timeoutId);
  }, [reduceMotion]);

  return (
    <main className="landing">
      <nav className="landing-nav" aria-label="Main navigation">
        <Link to="/" className="brand-lockup landing-brand" aria-label="AgriVision AI home">
          <span className="brand-mark"><Sprout size={19} /></span>
          <span className="brand-name">AgriVision<span className="brand-caption">FIELD INTELLIGENCE</span></span>
        </Link>
        <div className="landing-nav-links">
          <a href="#capabilities">Capabilities</a>
          <a href="#method">How it works</a>
          <ThemeToggle />
          <Link className="button-primary" to={destination}>{user ? 'Open workspace' : 'Sign in'} <ArrowRight size={15} /></Link>
        </div>
      </nav>

      <section className="landing-hero" aria-labelledby="hero-title">
        <motion.div className="hero-copy" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: reduceMotion ? 0 : 0.1 } } }}>
          <motion.p className="hero-kicker" variants={enter} transition={{ duration: reduceMotion ? 0 : 0.55 }}>Field knowledge, made clearer</motion.p>
          <motion.h1 id="hero-title" className="display-type hero-title" variants={enter} transition={{ duration: reduceMotion ? 0 : 0.65 }}>
            Understand your crops. <em>Grow with confidence.</em>
          </motion.h1>
          <motion.p className="hero-description" variants={enter} transition={{ duration: reduceMotion ? 0 : 0.6 }}>
            A practical set of tools for plant health checks, crop suitability, and grounded agricultural guidance.
          </motion.p>
          <motion.div className="hero-actions" variants={enter} transition={{ duration: reduceMotion ? 0 : 0.55 }}>
            <Link className="button-primary" to={destination}>Explore AgriVision <ArrowRight size={16} /></Link>
            <a className="button-secondary" href="#capabilities">Discover the tools <ArrowDown size={15} /></a>
          </motion.div>
          <motion.div className="hero-note" variants={enter} transition={{ duration: reduceMotion ? 0 : 0.5 }}><span /> Designed for field decisions, from image to insight</motion.div>
        </motion.div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-orbit" />
          <BotanicalFallback hidden={false} />
          <div className="scene-label scene-label-top"><strong>Leaf structure</strong>visual analysis</div>
          <div className="scene-label scene-label-bottom"><strong>Field context</strong>soil · climate · crop</div>
          <span className="hero-index">01</span>
        </div>
      </section>

      <BotanicalStory enabled={sceneReady} reduceMotion={reduceMotion} destination={destination} />

      <section className="landing-strip" aria-label="Product capabilities">
        <div className="landing-strip-intro">One connected workspace for everyday crop decisions.</div>
        <div className="landing-capability"><span className="capability-number">01</span><span><strong>Plant health</strong><span>Image-based disease classification</span></span></div>
        <div className="landing-capability"><span className="capability-number">02</span><span><strong>Crop fit</strong><span>Recommendations from soil and climate</span></span></div>
        <div className="landing-capability"><span className="capability-number">03</span><span><strong>Field guidance</strong><span>Agricultural Q&amp;A assistant</span></span></div>
      </section>

      <motion.section className="landing-section" id="capabilities" initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .18 }} transition={{ duration: reduceMotion ? 0 : .5 }}>
        <div className="landing-section-heading">
          <div><p className="eyebrow">A clearer view of the field</p><h2 className="display-type">Tools for the decisions that shape a season.</h2></div>
          <p>Bring an observation or a set of growing conditions. AgriVision helps turn them into useful signals you can review and act on.</p>
        </div>
        <div className="capability-grid">
          <article className="capability-card"><span className="capability-icon"><Microscope size={17} /></span><h3>Read the leaf</h3><p>Submit a plant image and review the model’s predicted class, confidence, and closest alternatives.</p></article>
          <article className="capability-card"><span className="capability-icon"><BarChart3 size={17} /></span><h3>Compare crop fit</h3><p>Use nitrogen, phosphorus, potassium, pH, temperature, humidity, and rainfall to rank suitable crops.</p></article>
          <article className="capability-card"><span className="capability-icon"><Bot size={17} /></span><h3>Ask a better question</h3><p>Explore agricultural questions with the existing assistant and its available knowledge sources.</p></article>
        </div>
      </motion.section>

      <motion.section className="landing-section landing-process" id="method" initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .18 }} transition={{ duration: reduceMotion ? 0 : .5 }}>
        <div><p className="eyebrow">From input to insight</p><h2 className="display-type">A useful signal starts with a good observation.</h2><p>Each tool keeps the path from your input to the model result clear, so you can see what was considered.</p></div>
        <ol className="process-list">
          <li><span>01</span><div><strong>Bring field context</strong><p>Choose a plant image or enter soil and climate measurements.</p></div></li>
          <li><span>02</span><div><strong>Review the model output</strong><p>See the prediction and available confidence or alternatives.</p></div></li>
          <li><span>03</span><div><strong>Keep your record</strong><p>Signed-in users can return to their saved analyses and field notes.</p></div></li>
        </ol>
      </motion.section>

      <footer className="landing-footer"><span>AgriVision AI · Field intelligence</span><span>Tools for more informed growing decisions.</span><Link to={destination}>Enter workspace <ArrowRight size={14} /></Link></footer>
    </main>
  );
}
