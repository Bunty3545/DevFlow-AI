'use client';

import React, { useEffect, useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { Footer } from '../ui/Footer';
import { DashboardSkeleton } from '../ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';

const PUBLIC_ROUTES = ['/login', '/register', '/privacy', '/terms', '/security'];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, role, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isPublicRoute = PUBLIC_ROUTES.some((route) => pathname === route || pathname?.startsWith(`${route}/`));

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !isPublicRoute) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, isPublicRoute, router]);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gov-light dark:bg-gov-darkBg p-4 md:p-8">
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gov-light dark:bg-gov-darkBg text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-blue-600 focus:px-3.5 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className="flex flex-1 min-w-0">
        <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
        <div className="flex flex-1 flex-col min-w-0">
          <main id="main-content" className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
            <div key={`${user?.id || 'anon'}-${role}`} className="mx-auto max-w-[1440px]">
              {children}
            </div>
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
