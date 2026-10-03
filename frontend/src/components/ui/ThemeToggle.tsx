import { useTheme } from "../../context/ThemeContext";
import { Sun, Moon } from "lucide-react";

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      className="p-2 rounded-full bg-white/10 backdrop-blur-md border border-black/10 dark:border-white/20 text-current hover:bg-white/20 transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  );
};
