import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Lock, ShieldCheck, Server, KeyRound } from 'lucide-react';
import { Footer } from '../../components/ui/Footer';

export const metadata: Metadata = {
  title: 'Security & Trust',
  description: 'Architecture, RBAC enforcement, rate limiting, secret management, and auditability at DevFlow AI.',
};

export default function SecurityPage() {
  const pillars = [
    {
      icon: Lock,
      title: 'Four-Tier RBAC Enforcement',
      desc: 'Every API route validates signed JWTs and enforces server-side role authorization across Administrator, Monitoring Officer, Project Manager, and Implementing Agency tiers.',
    },
    {
      icon: KeyRound,
      title: 'Server-Side Secret Management',
      desc: 'Signing secrets and LLM API credentials remain strictly server-side, validated at startup, masked in admin responses, and excluded from client bundles.',
    },
    {
      icon: Server,
      title: 'Validation, Sanitization & Rate Limiting',
      desc: 'All inputs are schema-validated and stripped of NoSQL/regex injection vectors. Authentication, write mutations, and AI queries are protected by tiered rate limiters.',
    },
    {
      icon: ShieldCheck,
      title: 'Audit Logging & Anti-Fraud Telemetry',
      desc: 'Every administrative change, progress approval, and login event is recorded with request correlation IDs and EXIF Haversine perimeter checks.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gov-light dark:bg-gov-darkBg text-slate-900 dark:text-slate-100">
      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-12 space-y-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Portal</span>
        </Link>

        <header className="space-y-2 border-b border-gov-border dark:border-gov-darkBorder pb-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Security &amp; Trust Center</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Enterprise Security Architecture
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
            Defense-in-depth controls protecting project dossiers, financial outlays, and predictive governance workflows.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard p-5 space-y-2"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">{p.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
