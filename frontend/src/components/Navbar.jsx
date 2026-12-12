import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Award,
  FolderKanban,
  GraduationCap,
  Home,
  Layers,
  Menu,
  MonitorPlay,
  Settings,
  Shuffle,
  Users,
  X,
} from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext.jsx';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { publicSettings } = useShowcase();

  const navItems = [
    { to: '/', label: 'Bosh sahifa', icon: Home, end: true },
    { to: '/groups', label: 'Guruhlar', icon: Layers },
    { to: '/students', label: 'Talabalar', icon: Users },
    { to: '/projects', label: 'Loyihalar', icon: FolderKanban },
    ...(publicSettings.enableBestProjectsPage
      ? [{ to: '/best-projects', label: 'Eng yaxshilar', icon: Award }]
      : []),
    ...(publicSettings.enableRandomizer
      ? [{ to: '/random', label: 'Tasodifiy', icon: Shuffle }]
      : []),
    ...(publicSettings.enablePresentationMode
      ? [{ to: '/presentation', label: 'Taqdimot', icon: MonitorPlay }]
      : []),
    { to: '/admin', label: 'Admin', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm transition-transform group-hover:scale-105">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-base font-bold tracking-tight text-slate-900">
              Loyihalar Ko‘rgazmasi
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Talabalar Portfeli
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Menyuni ochish"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
