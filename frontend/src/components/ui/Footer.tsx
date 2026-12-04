import React from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export function Footer({ minimal = false }: { minimal?: boolean }) {
  return (
    <footer
      className={`border-t border-gov-border dark:border-gov-darkBorder px-4 md:px-8 py-4 text-[11px] text-slate-500 dark:text-slate-400 ${
        minimal ? 'bg-transparent border-slate-800 text-slate-400' : 'bg-white/60 dark:bg-gov-darkBg/80'
      }`}
    >
      <div className="mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
          <span>DevFlow AI &bull; Predictive Project &amp; Capital Intelligence Platform</span>
        </div>

        <nav aria-label="Legal and compliance links" className="flex items-center gap-4">
          <Link href="/privacy" className="hover:text-slate-900 dark:hover:text-white transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-slate-900 dark:hover:text-white transition-colors">
            Terms of Use
          </Link>
          <Link href="/security" className="hover:text-slate-900 dark:hover:text-white transition-colors">
            Security &amp; Trust
          </Link>
        </nav>
      </div>
    </footer>
  );
}
