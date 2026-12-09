'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Key,
  Sliders,
  Bell,
  Sparkles,
  ExternalLink,
  Lock,
  Activity,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import { Skeleton } from '../../components/ui/Skeleton';

export default function SettingsPage() {
  const { role } = useAuth();
  const toast = useToast();
  const isAdmin = role === 'admin';

  const [loading, setLoading] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [maskedKey, setMaskedKey] = useState('');
  const [cpiCutoff, setCpiCutoff] = useState('0.85');
  const [spiCutoff, setSpiCutoff] = useState('0.85');
  const [criticalCutoff, setCriticalCutoff] = useState('75');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [saving, setSaving] = useState(false);

  const [telemetry, setTelemetry] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getSettings();
      if (res.success && res.data) {
        setHasKey(Boolean(res.data.hasGeminiApiKey));
        setMaskedKey(res.data.maskedGeminiApiKey || '');
        setCpiCutoff(String(res.data.cpiCutoff ?? '0.85'));
        setSpiCutoff(String(res.data.spiCutoff ?? '0.85'));
        setCriticalCutoff(String(res.data.criticalCutoff ?? '75'));
        setEmailAlerts(Boolean(res.data.emailAlerts ?? true));
      }

      const healthRes = await api.getHealth().catch(() => null);
      if (healthRes) setHealth(healthRes);

      if (isAdmin) {
        const telRes = await api.getTelemetry().catch(() => null);
        if (telRes?.success) setTelemetry(telRes.data);
      }
    } catch (err: any) {
      toast.error(err.message || 'Unable to load system configuration.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    try {
      const res = await api.updateSettings({
        geminiApiKey: apiKey.trim() || undefined,
        cpiCutoff: Number(cpiCutoff),
        spiCutoff: Number(spiCutoff),
        criticalCutoff: Number(criticalCutoff),
        tokenBudgetLimit: 10000,
        emailAlerts,
      });
      if (res.success && res.data) {
        setHasKey(Boolean(res.data.hasGeminiApiKey));
        setMaskedKey(res.data.maskedGeminiApiKey || '');
        setApiKey('');
        toast.success('System configuration updated and applied.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to save configuration.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            System Configuration &amp; Operational Telemetry
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Earned Value alert cutoffs, server-side LLM credential management, and API health monitoring.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {!isAdmin && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2.5"
        >
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Read-only view: Only <strong>Platform Administrators</strong> may modify EVM alert cutoffs or server-side API keys.
          </span>
        </div>
      )}

      {/* Operational Health & Monitoring (Admins see live request telemetry) */}
      {health && (
        <section
          aria-label="Service health and telemetry"
          className="p-5 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
              <Activity className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              <h2>Backend Service Health &amp; Telemetry</h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold uppercase">
              {health.status}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-gov-border dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Storage Engine</span>
              <p className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5 truncate">
                {health.database}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-gov-border dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Process Uptime</span>
              <p className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                {health.uptimeSeconds}s
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-gov-border dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Memory RSS</span>
              <p className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                {health.memoryMb} MB
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-gov-border dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">
                {telemetry ? 'Avg Latency' : 'Environment'}
              </span>
              <p className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                {telemetry ? `${telemetry.avgLatencyMs} ms` : health.environment}
              </p>
            </div>
          </div>

          {telemetry && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] tabular-nums">
              <div>
                <span className="text-slate-400">Requests:</span>{' '}
                <strong className="font-mono">{telemetry.totalRequests}</strong>
              </div>
              <div>
                <span className="text-slate-400">2xx OK:</span>{' '}
                <strong className="font-mono text-emerald-600">{telemetry.statusCounts?.['2xx'] ?? 0}</strong>
              </div>
              <div>
                <span className="text-slate-400">4xx Guard:</span>{' '}
                <strong className="font-mono text-amber-600">{telemetry.statusCounts?.['4xx'] ?? 0}</strong>
              </div>
              <div>
                <span className="text-slate-400">5xx Errors:</span>{' '}
                <strong className="font-mono text-red-600">{telemetry.statusCounts?.['5xx'] ?? 0}</strong>
              </div>
              <div>
                <span className="text-slate-400">Rate Limits:</span>{' '}
                <strong className="font-mono">{telemetry.rateLimitHits ?? 0}</strong>
              </div>
            </div>
          )}
        </section>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* LLM & Gemini Engine */}
        <div className="p-5 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-display font-bold text-sm">
              <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <h2>AI Assistant Credential (Google Gemini API)</h2>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                hasKey
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
              }`}
            >
              {hasKey ? (maskedKey ? `Configured (${maskedKey})` : 'Active (Server Key)') : 'Statistical Fallback Mode'}
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            API credentials are stored strictly server-side and never transmitted to browser clients unmasked.
          </p>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="gemini-key" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Gemini API Key {hasKey ? '(leave blank to retain current key)' : ''}
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:underline font-medium"
              >
                <span>Google AI Studio</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                id="gemini-key"
                type="password"
                disabled={!isAdmin}
                placeholder={hasKey ? `Active key: ${maskedKey} (enter new key to replace)` : 'AQ.... / AIzaSy... / sk-... / gsk_...'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-gov-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Daily AI Token Quota Policy
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span>Fixed (10,000 / day)</span>
              </span>
            </div>
            <input
              type="text"
              readOnly
              disabled
              aria-label="Daily AI Token Quota Policy"
              value="10,000 Tokens / Day (Resets automatically at 12:00 AM)"
              className="w-full p-2.5 text-xs font-mono rounded-lg border border-gov-border dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 cursor-not-allowed"
            />
          </div>
        </div>

        {/* EVM Risk Thresholds */}
        <div className="p-5 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-display font-bold text-sm">
            <Sliders className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <h2>Earned Value Management (EVM) Alert Cutoffs</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label htmlFor="cpi-cutoff" className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                CPI Trigger Threshold (0.1 – 2.0)
              </label>
              <input
                id="cpi-cutoff"
                type="number"
                step="0.05"
                min="0.1"
                max="2.0"
                disabled={!isAdmin}
                value={cpiCutoff}
                onChange={(e) => setCpiCutoff(e.target.value)}
                className="w-full p-2 font-mono rounded-lg border border-gov-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white disabled:opacity-60"
              />
            </div>

            <div>
              <label htmlFor="spi-cutoff" className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                SPI Trigger Threshold (0.1 – 2.0)
              </label>
              <input
                id="spi-cutoff"
                type="number"
                step="0.05"
                min="0.1"
                max="2.0"
                disabled={!isAdmin}
                value={spiCutoff}
                onChange={(e) => setSpiCutoff(e.target.value)}
                className="w-full p-2 font-mono rounded-lg border border-gov-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white disabled:opacity-60"
              />
            </div>

            <div>
              <label htmlFor="critical-cutoff" className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Critical Score Cutoff (10 – 100)
              </label>
              <input
                id="critical-cutoff"
                type="number"
                min="10"
                max="100"
                disabled={!isAdmin}
                value={criticalCutoff}
                onChange={(e) => setCriticalCutoff(e.target.value)}
                className="w-full p-2 font-mono rounded-lg border border-gov-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="p-5 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-display font-bold text-sm">
            <Bell className="h-4 w-4 text-emerald-500" aria-hidden="true" />
            <h2>Surveillance &amp; Escalation Dispatches</h2>
          </div>

          <label className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs cursor-pointer">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">Critical Schedule Slippage Dispatches</p>
              <p className="text-[11px] text-slate-400">Trigger automated alert flags for projects lagging &gt; 20%</p>
            </div>
            <input
              type="checkbox"
              disabled={!isAdmin}
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="h-4 w-4 rounded text-blue-600"
            />
          </label>
        </div>

        {isAdmin && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving Configuration...' : 'Save Configuration Changes'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
