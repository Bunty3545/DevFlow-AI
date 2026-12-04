'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuth, UserRole } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../ui/Toast';
import {
  Sun,
  Moon,
  Shield,
  User,
  LogOut,
  ChevronDown,
  Activity,
  Sliders,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';

interface NavbarProps {
  mobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
}

export default function Navbar({ mobileMenuOpen = false, onToggleMobileMenu }: NavbarProps) {
  const { user, role, logout, switchRoleForDemo } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  const roleRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }) +
          ' · ' +
          now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      );
    };
    update();
    const interval = setInterval(update, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRoleMenuOpen(false);
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const roleLabels: Record<UserRole, { label: string; color: string; dot: string; badge: string }> = {
    admin: {
      label: 'Administrator',
      color: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/70',
      dot: 'bg-red-500',
      badge: 'Apex Admin',
    },
    officer: {
      label: 'Monitoring Officer',
      color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/70',
      dot: 'bg-blue-500',
      badge: 'Central Officer',
    },
    manager: {
      label: 'Project Manager',
      color: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70',
      dot: 'bg-amber-500',
      badge: 'Portfolio Lead',
    },
    agency: {
      label: 'Implementing Agency',
      color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70',
      dot: 'bg-emerald-500',
      badge: 'Contractor',
    },
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-gov-border dark:border-gov-darkBorder bg-white/95 dark:bg-gov-darkCard/95 px-3 sm:px-5 lg:px-6 backdrop-blur-md transition-colors">
      {/* Left: Mobile Drawer Trigger + Brand */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex lg:hidden items-center justify-center rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        )}

        <Link href="/" className="flex items-center gap-2.5 group min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 dark:bg-blue-600 text-white shadow-sm">
            <Activity className="h-5 w-5 text-blue-400 dark:text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
                DevFlow <span className="text-blue-600 dark:text-blue-400">AI</span>
              </span>
              <span className="hidden sm:inline-flex rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:text-slate-300">
                v2.4
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Enterprise Project &amp; Capital Intelligence Platform
            </p>
          </div>
        </Link>
      </div>

      {/* Middle: Operational Timestamp */}
      <div className="hidden xl:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 rounded-full border border-gov-border dark:border-gov-darkBorder">
        <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
        <span className="font-medium">MoSPI Telemetry</span>
        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">|</span>
        <span className="font-mono text-[11px] tabular-nums">{currentTime || 'Syncing...'}</span>
      </div>

      {/* Right: Role Switcher, AI Copilot, Theme, Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        <div className="relative" ref={roleRef}>
          <button
            type="button"
            onClick={() => setRoleMenuOpen((prev) => !prev)}
            disabled={switchingRole}
            aria-expanded={roleMenuOpen}
            aria-haspopup="menu"
            aria-label="Switch evaluation role"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              roleLabels[role]?.color || ''
            }`}
          >
            <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">{roleLabels[role]?.label || role}</span>
            <ChevronDown className="h-3 w-3 opacity-70" aria-hidden="true" />
          </button>

          {roleMenuOpen && (
            <div
              role="menu"
              aria-label="Role switcher"
              className="absolute right-0 mt-2 w-64 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-slate-900 p-2 shadow-xl z-50"
            >
              <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800 mb-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Evaluation RBAC Switcher
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Re-authenticates with backend permissions
                </p>
              </div>

              {(['admin', 'officer', 'manager', 'agency'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    setRoleMenuOpen(false);
                    setSwitchingRole(true);
                    try {
                      await switchRoleForDemo(r);
                      toast.success(`Switched active session to ${roleLabels[r].label}.`);
                    } catch (err: any) {
                      toast.error(err?.message || 'Unable to switch roles right now.');
                    } finally {
                      setSwitchingRole(false);
                    }
                  }}
                  className={`flex w-full items-center justify-between px-2.5 py-2 text-xs rounded-lg transition-colors text-left ${
                    role === r
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${roleLabels[r].dot}`} aria-hidden="true" />
                    <span>{roleLabels[r].label}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{roleLabels[r].badge}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <Link
          href="/ai-assistant"
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-300 dark:text-blue-100" aria-hidden="true" />
          <span className="hidden sm:inline">AI Copilot</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
          )}
        </button>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
            aria-label="Open user account menu"
            className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-xs border border-blue-200 dark:border-blue-800">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'DF'}
            </div>
            <div className="hidden lg:block text-left max-w-[140px]">
              <p className="text-xs font-semibold leading-none text-slate-800 dark:text-slate-200 truncate">
                {user?.name || 'Authorized Official'}
              </p>
              <p className="text-[10px] text-slate-400 leading-tight truncate mt-0.5">
                {user?.department || 'MoSPI Cell'}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" aria-hidden="true" />
          </button>

          {dropdownOpen && (
            <div
              role="menu"
              aria-label="User account options"
              className="absolute right-0 mt-2 w-56 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-slate-900 p-2 shadow-xl z-50"
            >
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                <span className="mt-1 inline-block text-[10px] uppercase font-bold tracking-wide text-blue-600 dark:text-blue-400">
                  {user?.role} Access
                </span>
              </div>

              <Link
                href="/profile"
                role="menuitem"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>My Profile</span>
              </Link>

              <Link
                href="/settings"
                role="menuitem"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Sliders className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>System Settings</span>
              </Link>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors mt-1"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
