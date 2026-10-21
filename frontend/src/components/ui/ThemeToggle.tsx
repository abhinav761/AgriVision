import { useTheme } from '../../context/useTheme';
import { Sun, Moon } from 'lucide-react';
import type { MouseEvent } from 'react';

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    toggleTheme({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 });
  };

  return (
    <button
      onClick={handleClick}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      className="theme-toggle"
    >
      {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  );
};
