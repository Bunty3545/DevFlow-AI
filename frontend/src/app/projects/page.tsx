'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  Plus,
  ExternalLink,
  LayoutGrid,
  List,
  Trash2,
  FolderKanban,
  MapPin,
} from 'lucide-react';
import CreateProjectModal from '../../components/projects/CreateProjectModal';
import { getProjectImage } from '../../utils/projectImages';
import { SafeImage } from '../../components/ui/SafeImage';
import { TableSkeleton, CardGridSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';

export default function ProjectsPage() {
  const { role } = useAuth();
  const toast = useToast();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [modalOpen, setModalOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const canCreate = role === 'admin' || role === 'officer' || role === 'manager';

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (sectorFilter !== 'All') params.sector = sectorFilter;
      if (riskFilter !== 'All') params.riskLevel = riskFilter;
      if (statusFilter !== 'All') params.status = statusFilter;

      const res = await api.getProjects(params);
      if (res.success) {
        setProjects(res.data || []);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load project registry.');
    } finally {
      setLoading(false);
    }
  }, [search, sectorFilter, riskFilter, statusFilter]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteProject(deleteTarget.id);
      toast.success(`Project ${deleteTarget.id} removed from registry.`);
      setDeleteTarget(null);
      fetchProjects();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setSectorFilter('All');
    setRiskFilter('All');
    setStatusFilter('All');
  };

  const sectors = [
    'All',
    'Roads & Highways',
    'Railways',
    'Urban Transport & Metro',
    'Water & Sanitation',
    'Power & Renewable Energy',
    'Ports & Shipping',
    'Civil Aviation',
  ];
  const riskLevels = ['All', 'Low', 'Medium', 'High', 'Critical'];
  const statuses = ['All', 'In Progress', 'Delayed', 'Critical', 'Completed'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Infrastructure Projects Registry
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Portfolio telemetry, capital utilization, and Earned Value risk tracking across active assets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-gov-border dark:border-gov-darkBorder p-0.5 bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              aria-pressed={viewMode === 'table'}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Card grid view"
              aria-pressed={viewMode === 'grid'}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {canCreate && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Register Project</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
        <div className="sm:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search projects"
            placeholder="Search by project name, ID, agency, or district..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-gov-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          aria-label="Filter by sector"
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-lg border border-gov-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {sectors.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All Sectors' : s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by risk level"
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-lg border border-gov-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {riskLevels.map((r) => (
            <option key={r} value={r}>
              {r === 'All' ? 'All Risk Levels' : `${r} Risk`}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-lg border border-gov-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {statuses.map((st) => (
            <option key={st} value={st}>
              {st === 'All' ? 'All Statuses' : st}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        viewMode === 'table' ? (
          <TableSkeleton rows={6} cols={7} />
        ) : (
          <CardGridSkeleton count={6} />
        )
      ) : error ? (
        <ErrorState message={error} onRetry={fetchProjects} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No matching projects found"
          description="Try broadening your search terms or clearing the active sector, risk, and status filters."
          actionLabel="Reset All Filters"
          onAction={resetFilters}
        />
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gov-border dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Sector &amp; Location</th>
                <th className="py-3 px-4">Approved Cost</th>
                <th className="py-3 px-4">Actual Exp.</th>
                <th className="py-3 px-4">Progress (Act / Pln)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Risk</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {projects.map((p) => {
                const lag = p.plannedProgress - p.actualProgress;
                return (
                  <tr key={p.projectId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 rounded-lg overflow-hidden shrink-0 border border-gov-border dark:border-slate-700">
                          <SafeImage
                            src={getProjectImage(p)}
                            alt={`${p.name} site preview in ${p.district}, ${p.state}`}
                            fallbackLabel={p.projectId}
                            compact
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/projects/${p.projectId}`}
                            className="font-semibold text-blue-600 dark:text-blue-400 hover:underline line-clamp-1"
                          >
                            {p.name}
                          </Link>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                            {p.projectId}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      <div className="font-medium">{p.sector}</div>
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {p.district}, {p.state}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      ₹{p.approvedCost.toLocaleString('en-IN')} Cr
                    </td>

                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                      ₹{p.actualExpenditure.toLocaleString('en-IN')} Cr
                    </td>

                    <td className="py-3 px-4">
                      <div className="w-32">
                        <div className="flex justify-between text-[10px] mb-1 font-mono tabular-nums">
                          <span className="text-blue-600 dark:text-blue-400 font-bold">{p.actualProgress}%</span>
                          <span className="text-slate-400">Target {p.plannedProgress}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              lag > 15 ? 'bg-red-500' : lag > 5 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(p.actualProgress, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          p.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : p.status === 'Delayed'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : p.status === 'Critical'
                            ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 tabular-nums">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            p.riskLevel === 'Critical'
                              ? 'bg-red-500'
                              : p.riskLevel === 'High'
                              ? 'bg-orange-500'
                              : p.riskLevel === 'Medium'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                        />
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{p.riskScore}</span>
                        <span className="text-[10px] text-slate-400">/100</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/projects/${p.projectId}`}
                          aria-label={`View dossier for ${p.name}`}
                          className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        {role === 'admin' && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ id: p.projectId, name: p.name })}
                            aria-label={`Delete project ${p.name}`}
                            className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950 text-red-600"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.projectId}
              className="group rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard overflow-hidden shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                  <SafeImage
                    src={getProjectImage(p)}
                    alt={`${p.name} site view in ${p.district}, ${p.state}`}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackLabel={p.projectId}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-medium backdrop-blur-sm">
                        <MapPin className="h-3 w-3 text-blue-400" aria-hidden="true" />
                        {p.district}, {p.state}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold text-white tabular-nums ${
                          p.riskLevel === 'Critical'
                            ? 'bg-red-600'
                            : p.riskLevel === 'High'
                            ? 'bg-orange-500'
                            : 'bg-emerald-600'
                        }`}
                      >
                        {p.riskLevel} ({p.riskScore}/100)
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-300">
                      {p.projectId} &middot; {p.sector}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <Link
                    href={`/projects/${p.projectId}`}
                    className="font-display text-sm font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 line-clamp-2 mb-1"
                  >
                    {p.name}
                  </Link>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                    {p.description}
                  </p>

                  <div className="space-y-1.5 text-xs border-t border-slate-100 dark:border-slate-800 pt-3 tabular-nums">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span className="text-slate-400">Approved Cost:</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        ₹{p.approvedCost.toLocaleString('en-IN')} Cr
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span className="text-slate-400">Physical Progress:</span>
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                        {p.actualProgress}%{' '}
                        <span className="text-slate-400 font-normal">/ {p.plannedProgress}%</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4">
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 truncate max-w-[160px]">
                    {p.implementingAgency}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/projects/${p.projectId}`}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>360 Dossier</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                    {role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: p.projectId, name: p.name })}
                        aria-label={`Delete project ${p.name}`}
                        className="p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-950 text-red-600 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateProjectModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          toast.success('Project registered and EVM baseline initialized.');
          fetchProjects();
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project Record"
        description={`Are you sure you want to permanently remove "${deleteTarget?.name}" (${deleteTarget?.id}) and its associated milestones and issues?`}
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
