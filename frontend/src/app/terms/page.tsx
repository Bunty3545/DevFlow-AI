import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, FileText } from 'lucide-react';
import { Footer } from '../../components/ui/Footer';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms and acceptable use guidelines for authorized DevFlow AI officials and agencies.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gov-light dark:bg-gov-darkBg text-slate-900 dark:text-slate-100">
      <main className="flex-1 mx-auto w-full max-w-3xl px-6 py-12 space-y-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Portal</span>
        </Link>

        <header className="space-y-2 border-b border-gov-border dark:border-gov-darkBorder pb-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-200/70 dark:bg-slate-800 px-3 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Terms &amp; Governance</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Terms of Use</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Effective December 2026 &bull; Authorized Portal Usage Policy
          </p>
        </header>

        <section className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            1. Authorized Access &amp; Accountability
          </h2>
          <p>
            Access to DevFlow AI is restricted to authorized Administrators, Monitoring Officers, Project Managers, and
            Implementing Agencies. Users must operate strictly within their assigned role permissions and maintain the
            confidentiality of their authentication tokens.
          </p>

          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white pt-2">
            2. Telemetry Integrity
          </h2>
          <p>
            Field progress submissions, expenditure vouchers, and geotagged inspection photographs must accurately
            reflect verified physical execution. All submissions enter a Monitoring Officer verification queue prior to
            updating official portfolio KPIs.
          </p>

          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white pt-2">
            3. Predictive Analytics Disclaimer
          </h2>
          <p>
            Earned Value Management indices (CPI, SPI, EAC) and Monte Carlo probabilistic forecasts (P10/P50/P90) are
            decision-support models derived from recorded telemetry and should be reviewed alongside statutory project
            dossiers prior to contractual enforcement.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
