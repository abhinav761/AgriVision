import React, { useState, useLayoutEffect } from 'react';
import { flushSync } from 'react-dom';
import { ThemeContext } from './themeStore';
import type { Theme, ThemeOrigin } from './themeStore';

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    try { return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'; }
    catch { return 'light'; }
  });

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('theme', theme); } catch { /* Storage can be disabled by the browser. */ }
  }, [theme]);

  const toggleTheme = (origin?: ThemeOrigin) => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    const viewDocument = document as ViewTransitionDocument;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!viewDocument.startViewTransition || reduceMotion) {
      setTheme(nextTheme);
      return;
    }

    const root = document.documentElement;
    const xRatio = origin ? origin.x / Math.max(window.innerWidth, 1) : 0.5;
    const yRatio = origin ? origin.y / Math.max(window.innerHeight, 1) : 0.5;
    const updateRevealGeometry = () => {
      const x = Math.max(0, Math.min(window.innerWidth, xRatio * window.innerWidth));
      const y = Math.max(0, Math.min(window.innerHeight, yRatio * window.innerHeight));
      const radius = Math.ceil(Math.max(
        Math.hypot(x, y), Math.hypot(window.innerWidth - x, y),
        Math.hypot(x, window.innerHeight - y), Math.hypot(window.innerWidth - x, window.innerHeight - y),
      ));
      root.style.setProperty('--theme-origin-x', `${x}px`);
      root.style.setProperty('--theme-origin-y', `${y}px`);
      root.style.setProperty('--theme-reveal-radius', `${radius}px`);
    };
    updateRevealGeometry();
    window.addEventListener('resize', updateRevealGeometry);

    try {
      const transition = viewDocument.startViewTransition(() => flushSync(() => setTheme(nextTheme)));
      const cleanup = () => {
        window.removeEventListener('resize', updateRevealGeometry);
        root.style.removeProperty('--theme-origin-x');
        root.style.removeProperty('--theme-origin-y');
        root.style.removeProperty('--theme-reveal-radius');
      };
      void transition.finished.then(cleanup, cleanup);
    } catch {
      window.removeEventListener('resize', updateRevealGeometry);
      root.style.removeProperty('--theme-origin-x');
      root.style.removeProperty('--theme-origin-y');
      root.style.removeProperty('--theme-reveal-radius');
      setTheme(nextTheme);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
