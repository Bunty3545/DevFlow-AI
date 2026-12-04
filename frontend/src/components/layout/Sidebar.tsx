'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  FolderKanban,
  Eye,
  LineChart,
  BrainCircuit,
  AlertTriangle,
  Milestone,
  IndianRupee,
  MapPin,
  FileSpreadsheet,
  Users,
  Settings,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { role } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (onCloseMobile) {
      onCloseMobile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onCloseMobile) onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  interface NavItem {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    adminOnly?: boolean;
  }

  interface NavGroup {
    title: string;
    items: NavItem[];
  }

  const navigationGroups: NavGroup[] = [
    {
      title: 'OVERVIEW',
      items: [
        { name: 'Dashboard', href: '/', icon: LayoutDashboard },
        { name: 'GIS Project Map', href: '/gis-map', icon: MapPin },
      ],
    },
    {
      title: 'PROJECT OPERATIONS',
      items: [
        { name: 'All Projects', href: '/projects', icon: FolderKanban },
        { name: 'Project Monitoring', href: '/monitoring', icon: Eye },
      ],
    },
    {
      title: 'PREDICTIVE INTELLIGENCE',
      items: [
        { name: 'Predictive Risk Analytics', href: '/risk-analytics', icon: LineChart, badge: 'EVM' },
        { name: 'AI Project Assistant', href: '/ai-assistant', icon: BrainCircuit, badge: 'AI' },
        { name: 'Financial Analytics', href: '/financials', icon: IndianRupee },
      ],
    },
    {
      title: 'GOVERNANCE & EXECUTION',
      items: [
        { name: 'Issue Management', href: '/issues', icon: AlertTriangle },
        { name: 'Milestone Tracking', href: '/milestones', icon: Milestone },
        { name: 'Reports & Export', href: '/reports', icon: FileSpreadsheet },
      ],
    },
    {
      title: 'ADMINISTRATION',
      items: [
        { name: 'User Management', href: '/users', icon: Users, adminOnly: true },
        { name: 'System Settings', href: '/settings', icon: Settings },
        { name: 'My Profile', href: '/profile', icon: UserCheck },
      ],
    },
  ];

  const renderNavContent = (isMobileDrawer: boolean) => (
    <nav aria-label="Primary portal navigation" className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-4">
      <div className="space-y-5">
        {navigationGroups.map((group, gIdx) => {
          const visibleItems = group.items.filter((item) => !item.adminOnly || role === 'admin');
          if (visibleItems.length === 0) return null;

          return (
            <div key={gIdx} className="space-y-1">
              {(!collapsed || isMobileDrawer) && (
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.title}
                </p>
              )}
              {visibleItems.map((item) => {
                const isActive =
                  pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => isMobileDrawer && onCloseMobile?.()}
                    className={`group flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title={collapsed && !isMobileDrawer ? item.name : undefined}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive
                            ? 'text-white'
                            : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                        }`}
                        aria-hidden="true"
                      />
                      {(!collapsed || isMobileDrawer) && (
                        <span className="truncate">{item.name}</span>
                      )}
                    </div>

                    {(!collapsed || isMobileDrawer) && item.badge && (
                      <span
                        className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>

      {(!collapsed || isMobileDrawer) && (
        <div className="mt-6 p-3 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white/80 dark:bg-slate-900/60 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
            <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" aria-hidden="true" />
            <span>DevFlow AI Engine</span>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
            RBAC &amp; Predictive EVM Surveillance Active
          </p>
        </div>
      )}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex relative flex-col border-r border-gov-border dark:border-gov-darkBorder bg-slate-50/90 dark:bg-gov-darkBg transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        } shrink-0 min-h-[calc(100vh-4rem)]`}
      >
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>

        {renderNavContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-slate-50 dark:bg-gov-darkBg border-r border-gov-border dark:border-gov-darkBorder shadow-2xl h-full">
            <div className="flex h-16 items-center justify-between px-4 border-b border-gov-border dark:border-gov-darkBorder">
              <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                DevFlow <span className="text-blue-600 dark:text-blue-400">AI</span> Navigation
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
