import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Shield } from 'lucide-react';
import { Footer } from '../../components/ui/Footer';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How DevFlow AI collects, processes, and safeguards operational and telemetry data.',
};

export default function PrivacyPage() {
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
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Legal &amp; Governance</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: December 2026 &bull; Applies to DevFlow AI Enterprise Project Intelligence Portal
          </p>
        </header>

        <section className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            1. Information We Collect
          </h2>
          <p>
            DevFlow AI processes official account identifiers (name, institutional email, department, and assigned
            RBAC role), project telemetry records (Earned Value Management metrics, milestone histories, expenditure
            vouchers, and EXIF geotag verification summaries), and immutable audit trail entries.
          </p>

          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white pt-2">
            2. Purpose of Processing
          </h2>
          <p>
            Data is processed strictly to deliver project schedule &amp; cost forecasting, statutory bottleneck
            escalation, anti-fraud field verification, and authorized executive reporting under MoSPI monitoring
            guidelines.
          </p>

          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white pt-2">
            3. AI Copilot Data Handling
          </h2>
          <p>
            When the optional Google Gemini API integration is enabled by a Platform Administrator, prompts are grounded
            strictly in structured portfolio metrics. API keys are stored server-side only and are never exposed in
            client bundles or unmasked API responses.
          </p>

          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white pt-2">
            4. Data Retention &amp; Access Controls
          </h2>
          <p>
            All mutations generate verifiable audit logs recording actor identity, timestamp, and entity reference.
            Passwords are salted and hashed with bcrypt, and API access is governed by signed JWTs and strict role
            authorization checks.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
