import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { BrandLockup } from './Brand.jsx';

function Shell({ portal, navItems, home }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = portal === 'admin';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const nav = (
    <nav className="flex-1 px-3 py-5 space-y-1">
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
              isActive
                ? 'bg-white/12 text-white border-l-2 border-gold'
                : 'text-white/70 hover:bg-white/8 hover:text-white border-l-2 border-transparent'
            }`
          }
        >
          <Icon className="w-4 h-4 shrink-0" />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-ivory">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-navy text-white fixed inset-y-0 left-0 z-30 border-r border-gold/20">
        <div className="px-5 py-5 border-b border-white/10">
          <Link to={home} className="block">
            <BrandLockup dark sealSize={44} compact />
          </Link>
        </div>
        <div className="px-5 py-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/10 text-gold-light text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1">
            {isAdmin ? <ShieldCheck className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
            {isAdmin ? 'Administrator Portal' : 'Candidate Portal'}
          </span>
        </div>
        {nav}
        <div className="px-4 py-4 border-t border-white/10">
          <div className="text-sm font-semibold truncate">{user?.name}</div>
          <div className="text-[11px] text-white/60 truncate mb-3">{user?.email}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs font-medium text-white/75 hover:text-gold-light transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-72 bg-navy text-white flex flex-col shadow-elevated">
            <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between">
              <BrandLockup dark sealSize={38} compact />
              <button type="button" onClick={() => setMobileOpen(false)} className="text-white/70">
                <X className="w-5 h-5" />
              </button>
            </div>
            {nav}
            <div className="px-4 py-4 border-t border-white/10">
              <button type="button" onClick={handleLogout} className="flex items-center gap-2 text-sm text-white/80">
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          </div>
          <div className="flex-1 bg-navy-dark/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex-1 lg:pl-64 min-w-0 flex flex-col">
        <header className="h-14 bg-white border-b border-navy/10 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden text-navy p-1"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              IELTS Academic Reading · {isAdmin ? 'Administration' : 'Candidate Portal'}
            </span>
          </div>
          <div className="text-xs text-muted hidden sm:block">
            The Elite Council of Experts <span className="text-gold mx-1.5">·</span> Est. 2024
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
        <footer className="px-6 py-4 border-t border-navy/10 bg-white/70 text-center text-[11px] text-muted">
          Designed &amp; Developed by <span className="font-semibold text-navy">V Soft</span>
          <span className="mx-1.5 text-gold">·</span>
          <span className="italic">Crafting Code &amp; Powering Ideas</span>
        </footer>
      </div>
    </div>
  );
}

export function AdminShell() {
  return (
    <Shell
      portal="admin"
      home="/admin"
      navItems={[
        { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/admin/tests', label: 'Reading Tests', icon: FileText },
        { to: '/admin/students', label: 'Students', icon: Users },
        { to: '/admin/results', label: 'Examination Results', icon: BarChart3 },
      ]}
    />
  );
}

export function StudentShell() {
  return (
    <Shell
      portal="student"
      home="/student"
      navItems={[
        { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/student/history', label: 'Exam History', icon: ClipboardList },
      ]}
    />
  );
}
