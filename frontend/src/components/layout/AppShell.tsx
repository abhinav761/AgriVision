import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Activity, ArrowUpRight, Bot, CircleUserRound, LayoutDashboard, Leaf, LogOut, Settings, Sprout } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { ThemeToggle } from '../ui/ThemeToggle';

const navItems = [
  { path: '/dashboard', label: 'Overview', Icon: LayoutDashboard },
  { path: '/disease-detection', label: 'Plant health', Icon: Leaf },
  { path: '/crop-recommendation', label: 'Crop fit', Icon: Sprout },
  { path: '/assistant', label: 'Assistant', Icon: Bot },
  { path: '/history', label: 'Journal', Icon: Activity },
  { path: '/settings', label: 'Settings', Icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const accountRef = useRef<HTMLDivElement>(null);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);
  const activeRouteRef = useRef<HTMLAnchorElement>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const currentPage = navItems.find(({ path }) => location.pathname === path
    || (path === '/disease-detection' && location.pathname === '/disease')
    || (path === '/crop-recommendation' && location.pathname === '/crop')
    || (path === '/settings' && location.pathname === '/profile'))?.label ?? 'Workspace';

  useEffect(() => {
    activeRouteRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [location.pathname]);

  useEffect(() => {
    if (!accountOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountOpen(false);
        accountTriggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [accountOpen]);

  const handleSignOut = async () => {
    setAccountOpen(false);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  return (
    <div className="app-frame">
      <header className="workspace-topbar">
        <div className="workspace-topline">
          <Link to="/dashboard" className="brand-lockup workspace-brand" aria-label="AgriVision workspace overview">
            <span className="brand-mark"><Sprout size={18} /></span>
            <span className="brand-copy"><span className="brand-name">AgriVision</span><span className="brand-caption">Field intelligence</span></span>
          </Link>

          <nav className="workspace-nav" aria-label="Workspace destinations">
            {navItems.map(({ path, label, Icon }, index) => {
              const aliasActive = (path === '/disease-detection' && location.pathname === '/disease')
                || (path === '/crop-recommendation' && location.pathname === '/crop')
                || (path === '/settings' && location.pathname === '/profile');
              const isActiveRoute = location.pathname === path || aliasActive;
              return <NavLink
                key={path}
                to={path}
                ref={isActiveRoute ? activeRouteRef : undefined}
                end
                aria-current={aliasActive ? 'page' : undefined}
                className={({ isActive }) => isActive || aliasActive ? 'workspace-link is-active' : 'workspace-link'}
                onClick={() => setAccountOpen(false)}
              >
                <span className="nav-index" aria-hidden="true">0{index + 1}</span>
                <Icon size={15} aria-hidden="true" />
                <span className="workspace-link-label">{label}</span>
                <span className="workspace-nav-marker" aria-hidden="true" />
              </NavLink>;
            })}
          </nav>

          <div className="workspace-tools">
            <ThemeToggle />
            <div className="account-control" ref={accountRef}>
              <button ref={accountTriggerRef} type="button" className="account-trigger" aria-expanded={accountOpen} aria-controls="workspace-account-panel" onClick={() => setAccountOpen((open) => !open)}>
                <CircleUserRound size={18} aria-hidden="true" />
                <span className="account-trigger-label">Account</span>
              </button>
              <div className="account-panel" id="workspace-account-panel" aria-label="Account options" hidden={!accountOpen}>
                <p className="account-email">{user?.email ?? 'Signed-in account'}</p>
                <Link to="/settings" onClick={() => setAccountOpen(false)}><Settings size={15} /> Profile &amp; settings <ArrowUpRight size={13} /></Link>
                <button type="button" onClick={() => void handleSignOut()}><LogOut size={15} /> Sign out</button>
              </div>
            </div>
          </div>
        </div>
        <div className="workspace-subline"><span>FIELD DESK</span><i aria-hidden="true" />{currentPage}</div>
      </header>
      <main className="workspace-main">{children}</main>
    </div>
  );
}
