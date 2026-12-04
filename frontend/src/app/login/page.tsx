'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, UserRole } from '../../context/AuthContext';
import { Footer } from '../../components/ui/Footer';
import { Shield, Lock, Mail, ArrowRight, Activity, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, switchRoleForDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role: UserRole) => {
    setLoading(true);
    setError('');
    try {
      await switchRoleForDemo(role);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Sandbox authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const sandboxRoles: Array<{ role: UserRole; title: string; subtitle: string; badgeClass: string }> = [
    {
      role: 'admin',
      title: 'Administrator',
      subtitle: 'Global RBAC & settings',
      badgeClass: 'border-red-500/30 bg-red-950/30 text-red-200 hover:bg-red-950/60',
    },
    {
      role: 'officer',
      title: 'Monitoring Officer',
      subtitle: 'Approve field telemetry',
      badgeClass: 'border-blue-500/30 bg-blue-950/30 text-blue-200 hover:bg-blue-950/60',
    },
    {
      role: 'manager',
      title: 'Project Manager',
      subtitle: 'Milestones & outlays',
      badgeClass: 'border-amber-500/30 bg-amber-950/30 text-amber-200 hover:bg-amber-950/60',
    },
    {
      role: 'agency',
      title: 'Implementing Agency',
      subtitle: 'Submit progress reports',
      badgeClass: 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200 hover:bg-emerald-950/60',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gov-darkBg text-slate-100">
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 rounded-2xl border border-slate-800 bg-slate-900/90 shadow-2xl overflow-hidden">
          {/* Left Editorial Overview */}
          <div className="lg:col-span-2 bg-gradient-to-b from-slate-900 to-slate-950 p-7 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
            <div>
              <div className="flex items-center gap-2.5 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <Activity className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="font-display text-lg font-bold tracking-tight text-white">
                    DevFlow <span className="text-blue-400">AI</span>
                  </span>
                  <p className="text-[11px] text-slate-400">Enterprise Intelligence</p>
                </div>
              </div>

              <h1 className="font-display text-xl font-bold tracking-tight text-white leading-snug">
                Predictive Governance for High-Value Capital Projects
              </h1>
              <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                Centralized Earned Value Management, Monte Carlo schedule confidence modeling, and anti-fraud field
                verification under a four-tier RBAC security boundary.
              </p>

              <ul className="mt-6 space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Deterministic CPI, SPI &amp; EAC forecasting</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>EXIF GPS perimeter fraud detection</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Immutable audit logs &amp; strict JWT RBAC</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-slate-400">
              <Shield className="h-3.5 w-3.5 text-blue-400 shrink-0" aria-hidden="true" />
              <span>Protected by server-side RBAC &amp; rate limiting</span>
            </div>
          </div>

          {/* Right Sign-In Form */}
          <div className="lg:col-span-3 p-7 sm:p-8">
            <h2 className="font-display text-lg font-bold text-white">Portal Sign In</h2>
            <p className="text-xs text-slate-400 mt-1 mb-6">
              Authenticate with your authorized institutional credentials
            </p>

            {error && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Official Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="official@infrawatch.gov.in"
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors disabled:opacity-50"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In to Platform'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {/* Evaluation Sandbox Role Switcher */}
            <div className="mt-7 pt-5 border-t border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Evaluation Sandbox Roles
                </span>
                <span className="text-[10px] text-slate-400">Live JWT Session</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {sandboxRoles.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    disabled={loading}
                    onClick={() => handleQuickLogin(item.role)}
                    className={`flex flex-col items-start p-2.5 rounded-lg border transition-colors text-left disabled:opacity-50 ${item.badgeClass}`}
                  >
                    <span className="font-semibold">{item.title}</span>
                    <span className="text-[10px] text-slate-400 mt-0.5">{item.subtitle}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 text-center text-xs text-slate-400">
              Need an official account?{' '}
              <Link href="/register" className="text-blue-400 hover:text-blue-300 font-semibold">
                Register Official Account
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer minimal />
    </div>
  );
}
