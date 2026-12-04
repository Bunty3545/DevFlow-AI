'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  IndianRupee,
  TrendingUp,
  Percent,
  ArrowUpRight,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Activity,
  Plus,
} from 'lucide-react';
import CreateProjectModal from '../components/projects/CreateProjectModal';
import { DashboardSkeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  Sector,
} from 'recharts';

export default function DashboardPage() {
  const { role } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeRiskIndex, setActiveRiskIndex] = useState<number | null>(null);

  const canCreateProject = role === 'admin' || role === 'officer' || role === 'manager';

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.getDashboardAnalytics();
      if (res.success) {
        setData(res);
      } else {
        setError('Dashboard analytics returned an unexpected response.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch dashboard analytics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Executive dashboard unavailable"
        message={error || 'Unable to retrieve portfolio metrics from the API.'}
        onRetry={loadDashboard}
      />
    );
  }

  const {
    summary,
    sectorAnalytics = [],
    riskDistribution = [],
    expenditureTrends = [],
    recentActivities = [],
    criticalAlerts = [],
    predictiveInsights = [],
  } = data;

  const totalRiskProjects =
    riskDistribution.reduce((acc: number, item: any) => acc + (item.value || 0), 0) || 1;

  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius - 2}
          outerRadius={outerRadius + 5}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
          stroke="#38BDF8"
          strokeWidth={1.5}
        />
      </g>
    );
  };

  const CustomRiskTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      if (!item) return null;
      const count = Number(item.value ?? 0);
      const pct = Math.round((count / totalRiskProjects) * 100);
      return (
        <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700 px-3 py-2 rounded-xl shadow-xl text-white text-[11px] pointer-events-none z-50">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="font-semibold text-slate-100">{item.name}</span>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-300 tabular-nums">
            <span>
              Projects: <strong className="font-mono text-emerald-400">{count}</strong>
            </span>
            <span className="text-slate-600">&middot;</span>
            <span>
              Share: <strong className="font-mono text-blue-400">{pct}%</strong>
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  const kpis = [
    {
      title: 'Monitored Projects',
      value: summary.totalProjects,
      sub: 'Central portfolio (> ₹150 Cr)',
      icon: FolderKanban,
      badge: 'Active',
    },
    {
      title: 'On Track',
      value: summary.onTrack,
      sub: 'Healthy velocity & CPI',
      icon: CheckCircle2,
      badge: `${Math.round((summary.onTrack / (summary.totalProjects || 1)) * 100)}%`,
    },
    {
      title: 'Schedule Lag',
      value: summary.delayed,
      sub: 'Physical slippage > 10%',
      icon: Clock,
      badge: `${summary.delayed} flagged`,
    },
    {
      title: 'High / Critical Risk',
      value: summary.highRisk,
      sub: 'Risk index ≥ 50 or escalated',
      icon: AlertTriangle,
      badge: 'Attention',
    },
    {
      title: 'Approved Outlay',
      value: `₹${(summary.totalApprovedBudget / 1000).toFixed(1)}k Cr`,
      sub: `Revised: ₹${(summary.totalRevisedBudget / 1000).toFixed(1)}k Cr`,
      icon: IndianRupee,
    },
    {
      title: 'Actual Expenditure',
      value: `₹${(summary.totalExpenditure / 1000).toFixed(1)}k Cr`,
      sub: `Utilization: ${summary.budgetUtilizationRate}%`,
      icon: TrendingUp,
    },
    {
      title: 'Avg. Physical Progress',
      value: `${summary.avgPhysicalProgress}%`,
      sub: `Planned target: ${summary.avgPlannedProgress}%`,
      icon: Percent,
    },
    {
      title: 'Projected Cost Overrun',
      value: `₹${summary.totalCostOverrun.toLocaleString('en-IN')} Cr`,
      sub: 'Cumulative budget variance',
      icon: ShieldAlert,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-gov-darkCard p-5 rounded-xl border border-gov-border dark:border-gov-darkBorder shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Executive Infrastructure Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60 text-[11px] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              EVM Live
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Descriptive telemetry and predictive early-warning surveillance across central capital assets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canCreateProject && (
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Register Project</span>
            </button>
          )}

          <Link
            href="/gis-map"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gov-border dark:border-gov-darkBorder bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
          >
            <Activity className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>GIS Corridor Map</span>
          </Link>

          <Link
            href="/reports"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gov-border dark:border-gov-darkBorder bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
          >
            <span>Generate Dossier</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <CreateProjectModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSuccess={loadDashboard}
      />

      {/* 8 Primary KPI Cards */}
      <section aria-label="Portfolio summary metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard p-4 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                  {kpi.title}
                </span>
                <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                  {kpi.value}
                </span>
                {kpi.badge && (
                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                    {kpi.badge}
                  </span>
                )}
              </div>

              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </section>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Sector-wise Capital Allocation &amp; Expenditure (₹ Cr)
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Approved capital budget versus cumulative expenditure across priority sectors
              </p>
            </div>
            <Link
              href="/financials"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              <span>Financial Deep-dive</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {sectorAnalytics.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sectorAnalytics} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                  <XAxis dataKey="sector" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={45} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: '#fff',
                    }}
                    itemStyle={{ color: '#fff' }}
                    labelStyle={{ color: '#94A3B8', fontWeight: 600 }}
                    formatter={(val: any, name: string) => [`₹${Number(val).toLocaleString('en-IN')} Cr`, name]}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="approvedCost" name="Approved Budget" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenditure" name="Actual Expenditure" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No sector expenditure data"
              description="Register infrastructure projects to populate sector-wise capital allocation analytics."
            />
          )}
        </div>

        <div className="rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Portfolio Risk Distribution
              </h2>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                EVM Index
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
              Multi-factor assessment derived from CPI, SPI, and active hindrances
            </p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomRiskTooltip />} />
                  <Pie
                    data={riskDistribution}
                    nameKey="name"
                    dataKey="value"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    activeIndex={activeRiskIndex !== null ? activeRiskIndex : undefined}
                    activeShape={renderActiveShape}
                    onMouseEnter={(_, index) => setActiveRiskIndex(index)}
                    onMouseLeave={() => setActiveRiskIndex(null)}
                    isAnimationActive={false}
                  >
                    {riskDistribution.map((entry: any, index: number) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        className="cursor-pointer transition-all duration-150"
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            {riskDistribution.map((r: any, idx: number) => (
              <div
                key={idx}
                onMouseEnter={() => setActiveRiskIndex(idx)}
                onMouseLeave={() => setActiveRiskIndex(null)}
                className={`flex items-center gap-2 px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                  activeRiskIndex === idx
                    ? 'bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-300 dark:ring-slate-700'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                <span className="text-slate-600 dark:text-slate-300 text-[11px] truncate">
                  {r.name}: <strong className="text-slate-900 dark:text-white font-mono tabular-nums">{r.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Quarterly Expenditure S-Curve Trajectory (₹ Cr)
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Planned cash-flow disbursement versus verified site absorption
              </p>
            </div>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
              Absorptive Velocity: Steady
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={expenditureTrends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                <XAxis dataKey="quarter" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#fff',
                  }}
                  itemStyle={{ color: '#fff' }}
                  labelStyle={{ color: '#94A3B8', fontWeight: 600 }}
                  formatter={(val: any, name: string) => [`₹${Number(val).toLocaleString('en-IN')} Cr`, name]}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line type="monotone" dataKey="planned" name="Planned Outlay" stroke="#94A3B8" strokeWidth={2} strokeDasharray="5 5" />
                <Line type="monotone" dataKey="actual" name="Actual Expenditure" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Critical Escalation Alerts
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-900 text-[10px] font-semibold">
                {criticalAlerts.length} Active
              </span>
            </div>

            {criticalAlerts.length > 0 ? (
              <div className="space-y-2.5">
                {criticalAlerts.slice(0, 4).map((alert: any, idx: number) => (
                  <Link
                    key={idx}
                    href={`/projects/${alert.projectId}`}
                    className="block p-3 rounded-lg border border-red-200/80 dark:border-red-900/40 bg-red-50/40 dark:bg-red-950/20 hover:border-red-300 dark:hover:border-red-800 transition-colors text-xs"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-semibold text-red-800 dark:text-red-300 truncate max-w-[180px]">
                        {alert.projectId}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-900/70 text-red-800 dark:text-red-200 font-semibold">
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-2">
                      {alert.title}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No critical escalations"
                description="All monitored corridors are currently within critical risk thresholds."
              />
            )}
          </div>

          <Link
            href="/issues"
            className="mt-4 flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border border-gov-border dark:border-gov-darkBorder bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
          >
            <span>Open Bottleneck Board</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Row 3: Live Predictive Insights + Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Live Predictive Early-Warning Insights
              </h2>
            </div>
            <Link
              href="/ai-assistant"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              <span>Consult AI Copilot</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {predictiveInsights.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {predictiveInsights.slice(0, 4).map((insight: any) => (
                <Link
                  key={insight.projectId}
                  href={`/projects/${insight.projectId}`}
                  className="p-3.5 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-slate-50/70 dark:bg-slate-900/50 hover:border-blue-300 dark:hover:border-blue-700 transition-colors text-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-semibold text-slate-900 dark:text-white truncate">
                      {insight.name}
                    </span>
                    <span
                      className={`shrink-0 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        insight.riskLevel === 'Critical'
                          ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                          : insight.riskLevel === 'High'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      }`}
                    >
                      Score {insight.riskScore}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500 dark:text-slate-400 mb-1.5 tabular-nums">
                    <span>{insight.projectId}</span>
                    <span>CPI {insight.cpi}</span>
                    <span>SPI {insight.spi}</span>
                    <span>+{insight.projectedDelayMonths} mo</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {insight.summary}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No predictive risk drivers yet"
              description="Insights are synthesized automatically from live project CPI/SPI indices."
            />
          )}
        </div>

        <div className="rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard p-5 shadow-sm">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">
            Audit Activity Trail
          </h2>

          {recentActivities.length > 0 ? (
            <div className="space-y-3">
              {recentActivities.slice(0, 5).map((act: any, idx: number) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs">
                  <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {String(act.action || '').replace(/_/g, ' ')}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {act.details}
                    </p>
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} &middot;{' '}
                      {act.userName}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No recent audit events"
              description="System actions, progress approvals, and threshold updates will appear here."
            />
          )}
        </div>
      </div>
    </div>
  );
}
