'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../services/api';
import {
  ShieldAlert,
  TrendingDown,
  Clock,
  IndianRupee,
  AlertTriangle,
  CheckCircle2,
  BrainCircuit,
  Info,
  Sparkles,
  ArrowRight,
  Filter,
  Play,
  RefreshCw,
  Activity,
  Layers,
  Sliders,
  Calendar,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  BarChart3,
  Flame,
  CheckCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  Cell,
  CartesianGrid,
  ReferenceLine,
  ComposedChart,
  Area,
  Line,
  Bar,
  BarChart,
  Legend
} from 'recharts';

export default function RiskAnalyticsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filterRisk, setFilterRisk] = useState<string>('All');

  // Monte Carlo simulation state
  const [mcResult, setMcResult] = useState<any>(null);
  const [mcLoading, setMcLoading] = useState<boolean>(false);
  const [mcIterations, setMcIterations] = useState<number>(1500);
  const [activeTab, setActiveTab] = useState<'schedule' | 'cost' | 'tornado'>('schedule');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.getProjects();
      if (res.success && res.data.length > 0) {
        setProjects(res.data);
        // Default to a critical/high risk project if available
        const highRisk = res.data.find((p: any) => p.riskLevel === 'Critical' || p.riskLevel === 'High') || res.data[0];
        setSelectedProject(highRisk);
      }
    } finally {
      setLoading(false);
    }
  };

  // Run simulation whenever selected project changes
  useEffect(() => {
    if (selectedProject?.projectId) {
      runSimulation(selectedProject.projectId, mcIterations);
    }
  }, [selectedProject?.projectId]);

  const runSimulation = async (projId: string, iters: number = mcIterations) => {
    try {
      setMcLoading(true);
      const res = await api.getMonteCarloSimulation(projId, iters);
      if (res.success && res.data) {
        setMcResult(res.data);
      }
    } catch (err) {
      console.error('Failed to run Monte Carlo simulation:', err);
    } finally {
      setMcLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const filteredProjects = filterRisk === 'All'
    ? projects
    : projects.filter(p => p.riskLevel === filterRisk);

  // Scatter chart data: X = SPI, Y = CPI, Z = RiskScore
  const scatterData = filteredProjects.map(p => ({
    name: p.name,
    projectId: p.projectId,
    spi: p.spi,
    cpi: p.cpi,
    riskScore: p.riskScore,
    riskLevel: p.riskLevel,
    approvedCost: p.approvedCost
  }));

  const CustomScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      if (!data) return null;
      const riskBadge =
        data.riskLevel === 'Critical' ? 'bg-red-500/20 text-red-300 border-red-500/30' :
        data.riskLevel === 'High' ? 'bg-orange-500/20 text-orange-300 border-orange-500/30' :
        data.riskLevel === 'Medium' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
        'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';

      return (
        <div className="pointer-events-none -translate-x-1/2 -translate-y-full -mt-2 z-50">
          <div className="bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-sm border border-slate-700/80 px-2.5 py-1.5 rounded-lg shadow-xl text-white text-[11px] whitespace-nowrap">
            <div className="flex items-center gap-1.5 mb-1 font-semibold text-slate-100 max-w-[220px]">
              <span className="font-mono text-[9px] text-slate-400 bg-slate-800 px-1 py-0.5 rounded border border-slate-700 shrink-0">
                {data.projectId}
              </span>
              <span className="truncate text-[11px] text-slate-100">{data.name}</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-300">
              <span className={`px-1.5 py-0.5 rounded font-bold border text-[9px] leading-none ${riskBadge}`}>
                {data.riskLevel} ({data.riskScore})
              </span>
              <span className="text-slate-400">SPI: <strong className="font-mono text-emerald-400">{data.spi}</strong></span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">CPI: <strong className="font-mono text-blue-400">{data.cpi}</strong></span>
            </div>
          </div>
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-700/80 mx-auto" />
        </div>
      );
    }
    return null;
  };

  const CustomSCurveTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border border-slate-700 px-3.5 py-2.5 rounded-xl shadow-2xl text-white text-xs space-y-1.5 min-w-[200px]">
          <div className="font-bold text-slate-100 border-b border-slate-800 pb-1 flex justify-between items-center">
            <span>{data.date}</span>
            <span className="font-mono text-[10px] text-indigo-400">Time Window</span>
          </div>
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-slate-400">Cumulative Confidence (CDF):</span>
            <span className="font-bold text-indigo-300 font-mono">{data.cdfPercent}%</span>
          </div>
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-slate-400">Window Frequency (PDF):</span>
            <span className="font-semibold text-emerald-400 font-mono">{data.pdfPercent}% ({data.count} runs)</span>
          </div>
          <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-800/80">
            <span className="text-slate-400">Median Est. Cost:</span>
            <span className="font-bold text-amber-300 font-mono">₹{data.costMedian?.toLocaleString('en-IN')} Cr</span>
          </div>
        </div>
      );
    }
    return null;
  };

  const formatMonthYear = (d: string | Date | undefined) => {
    if (!d) return 'N/A';
    return new Date(d).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Predictive Risk Analytics & Monte Carlo Simulation
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 text-[10px] font-bold">
              MoSPI Stochastics
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Stochastic Monte Carlo simulation (1,000+ iterations) generating P10, P50, and P90 confidence curves for cabinet-level infrastructure governance.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
          >
            <option value="All">All Risk Categories</option>
            <option value="Critical">Critical Risk Only</option>
            <option value="High">High Risk Only</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>
        </div>
      </div>

      {/* EVM CPI vs SPI Quadrant Chart */}
      <div className="p-5 rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Earned Value Management (EVM) Performance Matrix
            </h2>
            <p className="text-[11px] text-slate-400">
              Schedule Performance Index (SPI, X-axis) vs Cost Performance Index (CPI, Y-axis). Baseline = (1.0, 1.0). Click a project to run simulation.
            </p>
          </div>

          <div className="flex items-center space-x-3 text-[11px]">
            <span className="flex items-center space-x-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span><span>Safe (≥ 1.0)</span></span>
            <span className="flex items-center space-x-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span><span>Lagging (&lt; 0.9)</span></span>
            <span className="flex items-center space-x-1"><span className="h-2.5 w-2.5 rounded-full bg-red-500"></span><span>Critical (&lt; 0.8)</span></span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis
                type="number"
                dataKey="spi"
                name="SPI (Schedule Index)"
                domain={[0.5, 1.3]}
                tick={{ fontSize: 10 }}
                label={{ value: 'Schedule Performance Index (SPI)', position: 'insideBottom', offset: -10, fontSize: 10 }}
              />
              <YAxis
                type="number"
                dataKey="cpi"
                name="CPI (Cost Index)"
                domain={[0.5, 1.3]}
                tick={{ fontSize: 10 }}
                label={{ value: 'Cost Performance Index (CPI)', angle: -90, position: 'insideLeft', fontSize: 10 }}
              />
              <ZAxis type="number" dataKey="riskScore" range={[60, 260]} name="Risk Score" />
              <ReferenceLine x={1.0} stroke="#94A3B8" strokeDasharray="3 3" label={{ value: 'SPI Baseline', fontSize: 9 }} />
              <ReferenceLine y={1.0} stroke="#94A3B8" strokeDasharray="3 3" label={{ value: 'CPI Baseline', fontSize: 9 }} />
              <Tooltip
                content={<CustomScatterTooltip />}
                cursor={{ strokeDasharray: '3 3', stroke: '#94A3B8' }}
                isAnimationActive={false}
                wrapperStyle={{ pointerEvents: 'none' }}
              />
              <Scatter
                name="Projects"
                data={scatterData}
                onClick={(node: any) => {
                  const target = projects.find(p => p.projectId === node.projectId);
                  if (target) setSelectedProject(target);
                }}
              >
                {scatterData.map((entry, index) => {
                  const color = entry.riskLevel === 'Critical' ? '#EF4444' : entry.riskLevel === 'High' ? '#F97316' : entry.riskLevel === 'Medium' ? '#F59E0B' : '#10B981';
                  const isSelected = selectedProject?.projectId === entry.projectId;
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={color}
                      stroke={isSelected ? '#38BDF8' : '#ffffff'}
                      strokeWidth={isSelected ? 2.5 : 1}
                      strokeOpacity={isSelected ? 1 : 0.7}
                      className="cursor-pointer transition-all duration-150"
                    />
                  );
                })}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hero Section: Monte Carlo Probabilistic Risk Simulation Engine */}
      {selectedProject && (
        <div className="p-6 rounded-2xl border-2 border-indigo-500/20 dark:border-indigo-500/30 bg-gradient-to-br from-white via-indigo-50/20 to-slate-50 dark:from-gov-darkCard dark:via-slate-900/40 dark:to-gov-darkCard shadow-lg space-y-6">
          {/* Simulation Header & Controller */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-indigo-100 dark:border-slate-800">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                  {selectedProject.projectId}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  selectedProject.riskLevel === 'Critical' ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' :
                  selectedProject.riskLevel === 'High' ? 'bg-orange-100 text-orange-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {selectedProject.riskLevel} Risk ({selectedProject.riskScore}/100)
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {selectedProject.sector} • {selectedProject.state}
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white mt-1">
                {selectedProject.name}
              </h2>
            </div>

            {/* Simulation Controller Action Panel */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Iteration Selector */}
              <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs">
                {[1000, 2500, 5000].map((iters) => (
                  <button
                    key={iters}
                    onClick={() => {
                      setMcIterations(iters);
                      runSimulation(selectedProject.projectId, iters);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      mcIterations === iters
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {iters.toLocaleString()} Runs
                  </button>
                ))}
              </div>

              {/* Run Simulation Button */}
              <button
                onClick={() => runSimulation(selectedProject.projectId, mcIterations)}
                disabled={mcLoading}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 hover:from-indigo-700 hover:to-blue-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${mcLoading ? 'animate-spin' : ''}`} />
                <span>{mcLoading ? 'Simulating 1,000+ Iterations...' : 'Re-Run Simulation'}</span>
              </button>

              {/* Ask AI Copilot */}
              <Link
                href={`/ai-assistant?projectId=${selectedProject.projectId}&query=${encodeURIComponent(`Perform deep probabilistic Monte Carlo audit on ${selectedProject.name} (${selectedProject.projectId}). P90 delay is +${mcResult?.p90DelayMonths || selectedProject.projectedDelayMonths} months.`)}`}
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>AI Deep Audit</span>
              </Link>
            </div>
          </div>

          {/* 4 MoSPI Confidence Level Metric Cards */}
          {mcResult ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Target Date Probability */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Target Date Feasibility
                  </span>
                  <Activity className="h-4 w-4 text-indigo-500" />
                </div>
                <div className="flex items-baseline space-x-2 mt-2">
                  <span className={`text-2xl font-black ${
                    mcResult.targetDateProbability >= 70 ? 'text-emerald-500' :
                    mcResult.targetDateProbability >= 35 ? 'text-amber-500' : 'text-rose-600'
                  }`}>
                    {mcResult.targetDateProbability}%
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">Likelihood</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      mcResult.targetDateProbability >= 70 ? 'bg-emerald-500' :
                      mcResult.targetDateProbability >= 35 ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(Math.max(mcResult.targetDateProbability, 4), 100)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 truncate">
                  Baseline Target: {formatMonthYear(mcResult.baselineTargetDate)}
                </p>
              </div>

              {/* P10 (Optimistic / Aggressive Case) */}
              <div className="p-4 rounded-xl border border-emerald-200/60 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/20 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    P10 (Optimistic Case)
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                    10% Prob
                  </span>
                </div>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-2">
                  {formatMonthYear(mcResult.p10Date)}
                </p>
                <div className="flex items-center justify-between text-[11px] mt-1 text-slate-500">
                  <span>Delay: <strong className="text-emerald-600">+{mcResult.p10DelayMonths} mos</strong></span>
                  <span>Cost: <strong className="text-slate-700 dark:text-slate-200 font-mono">₹{mcResult.p10Cost.toLocaleString('en-IN')} Cr</strong></span>
                </div>
                <p className="text-[9px] text-emerald-700 dark:text-emerald-400 mt-1.5">
                  Aggressive scenario with zero contractor bottlenecks.
                </p>
              </div>

              {/* P50 (Median Expected Likelihood) */}
              <div className="p-4 rounded-xl border border-amber-200/60 dark:border-amber-900/40 bg-amber-50/30 dark:bg-amber-950/20 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    P50 (Median Expected)
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                    50% Prob
                  </span>
                </div>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-2">
                  {formatMonthYear(mcResult.p50Date)}
                </p>
                <div className="flex items-center justify-between text-[11px] mt-1 text-slate-500">
                  <span>Delay: <strong className="text-amber-600">+{mcResult.p50DelayMonths} mos</strong></span>
                  <span>Cost: <strong className="text-slate-700 dark:text-slate-200 font-mono">₹{mcResult.p50Cost.toLocaleString('en-IN')} Cr</strong></span>
                </div>
                <p className="text-[9px] text-amber-700 dark:text-amber-400 mt-1.5">
                  Most probable statistical completion timeline.
                </p>
              </div>

              {/* P90 (MoSPI Cabinet Commitment Standard) */}
              <div className="p-4 rounded-xl border-2 border-indigo-400 dark:border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    P90 (MoSPI Standard)
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-indigo-600 text-white shadow-sm">
                    90% Certainty
                  </span>
                </div>
                <p className="text-lg font-black text-indigo-900 dark:text-indigo-200 mt-2">
                  {formatMonthYear(mcResult.p90Date)}
                </p>
                <div className="flex items-center justify-between text-[11px] mt-1 text-slate-600 dark:text-slate-300">
                  <span>Delay: <strong className="text-indigo-600 dark:text-indigo-400">+{mcResult.p90DelayMonths} mos</strong></span>
                  <span>Cost: <strong className="text-indigo-800 dark:text-indigo-200 font-mono">₹{mcResult.p90Cost.toLocaleString('en-IN')} Cr</strong></span>
                </div>
                <div className="mt-2 pt-1.5 border-t border-indigo-200/80 dark:border-indigo-800/80 flex items-center justify-between text-[10px]">
                  <span className="text-indigo-600 dark:text-indigo-300 font-semibold">Recommended Contingency:</span>
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400">+₹{mcResult.recommendedContingencyReserve.toLocaleString('en-IN')} Cr</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400">
              <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent mb-2"></div>
              <p className="text-xs">Computing 1,500 stochastic milestone iterations...</p>
            </div>
          )}

          {/* Interactive Visualizations with Tab Switcher */}
          {mcResult && (
            <div className="space-y-4">
              {/* Tab Navigation */}
              <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                <button
                  onClick={() => setActiveTab('schedule')}
                  className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'schedule'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>Cumulative S-Curve (P10, P50, P90)</span>
                </button>

                <button
                  onClick={() => setActiveTab('cost')}
                  className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'cost'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <IndianRupee className="h-3.5 w-3.5" />
                  <span>Cost Risk & Contingency Allocation</span>
                </button>

                <button
                  onClick={() => setActiveTab('tornado')}
                  className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'tornado'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5 text-orange-500" />
                  <span>Tornado Sensitivity Analysis</span>
                </button>
              </div>

              {/* Tab 1: Cumulative S-Curve Chart */}
              {activeTab === 'schedule' && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        Project Completion Cumulative Probability S-Curve (CDF)
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Displays the continuous probability of project completion on or before any calendar month across {mcResult.iterations.toLocaleString()} stochastic iterations.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[10px]">
                      <span className="flex items-center space-x-1"><span className="h-2 w-4 bg-indigo-500 rounded-sm"></span><span>CDF (0 - 100%)</span></span>
                      <span className="flex items-center space-x-1"><span className="h-2 w-4 bg-emerald-400 rounded-sm"></span><span>P10 (10%)</span></span>
                      <span className="flex items-center space-x-1"><span className="h-2 w-4 bg-amber-400 rounded-sm"></span><span>P50 (50%)</span></span>
                      <span className="flex items-center space-x-1"><span className="h-2 w-4 bg-indigo-600 rounded-sm"></span><span>P90 (90%)</span></span>
                    </div>
                  </div>

                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={mcResult.scheduleHistogram}
                        margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                      >
                        <defs>
                          <linearGradient id="cdfGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366F1" stopOpacity={0.6}/>
                            <stop offset="95%" stopColor="#6366F1" stopOpacity={0.05}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 10 }}
                          label={{ value: 'Projected Completion Timeline (Calendar Months)', position: 'insideBottom', offset: -10, fontSize: 10 }}
                        />
                        <YAxis
                          yAxisId="left"
                          domain={[0, 100]}
                          tick={{ fontSize: 10 }}
                          label={{ value: 'Cumulative Probability (%)', angle: -90, position: 'insideLeft', fontSize: 10 }}
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          domain={[0, 'auto']}
                          tick={{ fontSize: 10 }}
                          label={{ value: 'Window Likelihood (PDF %)', angle: 90, position: 'insideRight', fontSize: 10 }}
                        />
                        <Tooltip content={<CustomSCurveTooltip />} />
                        <ReferenceLine yAxisId="left" y={10} stroke="#10B981" strokeDasharray="4 4" label={{ value: 'P10', position: 'right', fontSize: 10, fill: '#10B981' }} />
                        <ReferenceLine yAxisId="left" y={50} stroke="#F59E0B" strokeDasharray="4 4" label={{ value: 'P50 (Median)', position: 'right', fontSize: 10, fill: '#F59E0B' }} />
                        <ReferenceLine yAxisId="left" y={90} stroke="#4F46E5" strokeWidth={2} label={{ value: 'P90 (MoSPI Standard)', position: 'right', fontSize: 10, fill: '#4F46E5' }} />
                        
                        {/* Probability Density Frequency Bars */}
                        <Bar
                          yAxisId="right"
                          dataKey="pdfPercent"
                          fill="#38BDF8"
                          opacity={0.35}
                          radius={[4, 4, 0, 0]}
                          name="Window Frequency (PDF %)"
                        />
                        
                        {/* Cumulative S-Curve */}
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="cdfPercent"
                          stroke="#6366F1"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#cdfGradient)"
                          name="Cumulative Confidence (CDF %)"
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-[11px] text-slate-500 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center space-x-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                      <span><strong>P10: {formatMonthYear(mcResult.p10Date)}</strong> (10% chance of completion earlier)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                      <span><strong>P50: {formatMonthYear(mcResult.p50Date)}</strong> (Most realistic central date)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                      <span><strong>P90: {formatMonthYear(mcResult.p90Date)}</strong> (90% cabinet statutory assurance)</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Cost Risk & Contingency Allocation */}
              {activeTab === 'cost' && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        Probabilistic Cost Overrun & Contingency Reserve Analysis
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Simulated financial outcomes considering material inflation, contractor delay idling claims, and issue litigation costs.
                      </p>
                    </div>

                    <div className="flex items-center space-x-3 text-[11px]">
                      <span className="text-slate-400">Approved: <strong>₹{mcResult.approvedCost.toLocaleString('en-IN')} Cr</strong></span>
                      <span className="text-slate-300">|</span>
                      <span className="text-slate-400">Revised: <strong>₹{mcResult.revisedCost.toLocaleString('en-IN')} Cr</strong></span>
                    </div>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={mcResult.costDistribution}
                        margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="costRange" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 10 }} label={{ value: 'Simulation Frequency (%)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                        <Tooltip
                          formatter={(value: any, name: string) => [`${value}%`, name === 'pdfPercent' ? 'Frequency' : 'Cumulative']}
                        />
                        <Bar dataKey="pdfPercent" fill="#6366F1" radius={[4, 4, 0, 0]} name="Probability Density (%)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">P10 Estimated Cost</span>
                      <p className="text-sm font-black text-emerald-600 mt-0.5">₹{mcResult.p10Cost.toLocaleString('en-IN')} Cr</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">P50 Expected Cost</span>
                      <p className="text-sm font-black text-amber-600 mt-0.5">₹{mcResult.p50Cost.toLocaleString('en-IN')} Cr</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">P90 Recommended Reserve</span>
                      <p className="text-sm font-black text-rose-600 mt-0.5">+₹{mcResult.recommendedContingencyReserve.toLocaleString('en-IN')} Cr</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Tornado Sensitivity Analysis */}
              {activeTab === 'tornado' && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-xs">
                      Tornado Variance Sensitivity Analysis (What factors drive 80% of project uncertainty?)
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Ranks project risk factors by their percentage contribution to schedule slippage and cost overrun variance.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {mcResult.sensitivityDrivers.map((driver: any, index: number) => (
                      <div key={index} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <div className="flex items-center space-x-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200 font-bold text-[10px]">
                              {index + 1}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {driver.factor}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-[11px]">
                            <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-[10px]">
                              {driver.category}
                            </span>
                            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              {driver.varianceContributionPercent}% Variance
                            </span>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-rose-500"
                            style={{ width: `${Math.min(driver.varianceContributionPercent * 2.5, 100)}%` }}
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1">
                          <span>{driver.description}</span>
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                            Estimated Impact: +{driver.delayImpactDays} days | +₹{driver.costImpactCr} Cr
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MoSPI Executive Policy Directive Summary */}
              <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-indigo-800 dark:text-indigo-300 font-bold">
                    <ShieldAlert className="h-4 w-4" />
                    <span>MoSPI Statutory Executive Directive & Confidence Assessment</span>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 font-bold">
                    Grade: {mcResult.confidenceGrade}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {mcResult.executiveSummary}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* High-Risk Project Surveillance Watchlist Table */}
      <div className="rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              National Infrastructure Project Watchlist
            </h2>
            <p className="text-[11px] text-slate-400">
              Click any project below to instantly switch active simulation models and confidence intervals.
            </p>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            Showing {filteredProjects.length} projects
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase text-slate-400">
                <th className="py-2.5">Project ID & Name</th>
                <th className="py-2.5">Sector</th>
                <th className="py-2.5">Risk Score</th>
                <th className="py-2.5">CPI</th>
                <th className="py-2.5">SPI</th>
                <th className="py-2.5">Delay Forecast</th>
                <th className="py-2.5">Cost Overrun</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProjects.map((p) => (
                <tr
                  key={p.projectId}
                  onClick={() => setSelectedProject(p)}
                  className={`cursor-pointer transition-colors ${
                    selectedProject?.projectId === p.projectId ? 'bg-indigo-50/80 dark:bg-indigo-950/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-3 font-semibold text-slate-900 dark:text-white">
                    <div>{p.name}</div>
                    <span className="text-[10px] text-slate-400 font-mono">{p.projectId}</span>
                  </td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">{p.sector}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      p.riskLevel === 'Critical' ? 'bg-red-100 text-red-700' : p.riskLevel === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {p.riskScore} ({p.riskLevel})
                    </span>
                  </td>
                  <td className="py-3 font-bold">{p.cpi}</td>
                  <td className="py-3 font-bold">{p.spi}</td>
                  <td className="py-3 text-amber-600 font-semibold">+{p.projectedDelayMonths} mos</td>
                  <td className="py-3 text-rose-600 font-semibold">+₹{p.projectedCostOverrun} Cr</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProject(p);
                        runSimulation(p.projectId, mcIterations);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 text-[10px] font-bold"
                    >
                      Simulate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
