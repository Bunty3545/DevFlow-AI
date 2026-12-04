'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../services/api';
import { useAuth, UserRole } from '../../context/AuthContext';
import {
  Users,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  X,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';

export default function UserManagementPage() {
  const { user: currentUser, role: currentRole } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingUser, setEditingUser] = useState<any>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'officer' as UserRole,
    department: 'Monitoring & Evaluation',
    organization: 'MoSPI Central Division',
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const fetchUsers = useCallback(async () => {
    if (currentRole !== 'admin') {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError('');
      const res = await api.getUsers();
      if (res.success) {
        setUsers(res.data || []);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load user directory.');
    } finally {
      setLoading(false);
    }
  }, [currentRole]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError('');
    try {
      await api.createUser(newUser);
      toast.success(`Official account created for ${newUser.email}.`);
      setAddModalOpen(false);
      setNewUser({
        name: '',
        email: '',
        password: '',
        role: 'officer',
        department: 'Monitoring & Evaluation',
        organization: 'MoSPI Central Division',
      });
      fetchUsers();
    } catch (err: any) {
      setCreateError(err.message || 'Failed to register official.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      await api.updateUserRole(editingUser._id, {
        role: editingUser.role,
        department: editingUser.department,
        organization: editingUser.organization,
        isActive: editingUser.isActive,
      });
      toast.success(`Updated permissions for ${editingUser.name}.`);
      setEditingUser(null);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update user.');
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteUser(deleteTarget.id);
      toast.success(`Removed account for ${deleteTarget.name}.`);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete user.');
    } finally {
      setDeleting(false);
    }
  };

  const roleLabels: Record<string, { label: string; color: string }> = {
    admin: { label: 'Administrator', color: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' },
    officer: { label: 'Monitoring Officer', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' },
    manager: { label: 'Project Manager', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
    agency: { label: 'Implementing Agency', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
  };

  if (currentRole !== 'admin') {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Administrator Access Required"
        description="User directory management and RBAC role assignment are restricted exclusively to Platform Administrators."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              User &amp; Access Control Governance
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 text-[10px] font-bold">
              Admin Only
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Provision officials and enforce role-based authorization boundaries across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Provision Official</span>
        </button>
      </div>

      <div className="p-4 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
        <h2 className="font-display text-xs font-bold text-slate-900 dark:text-white mb-2.5">
          Four-Tier Role Permissions Matrix
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-red-50/60 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40">
            <span className="font-bold text-red-700 dark:text-red-400">1. Administrator</span>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
              Full system governance: user RBAC, project deletion, API credentials, and operational telemetry.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40">
            <span className="font-bold text-blue-700 dark:text-blue-400">2. Monitoring Officer</span>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
              Approves or rejects contractor field submissions, evaluates EVM risk alerts, and issues dossiers.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
            <span className="font-bold text-amber-700 dark:text-amber-400">3. Project Manager</span>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
              Manages assigned portfolio projects, critical path milestones, and expenditure records.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
            <span className="font-bold text-emerald-700 dark:text-emerald-400">4. Implementing Agency</span>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
              Submits geotagged field progress reports and logs site bottlenecks for officer verification.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchUsers} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No officials registered"
          description="Provision the first official account using the button above."
          actionLabel="Provision Official"
          onAction={() => setAddModalOpen(true)}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gov-border dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Official Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Department / Org</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{u.name}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${roleLabels[u.role]?.color || ''}`}>
                      {roleLabels[u.role]?.label || u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    <div>{u.department}</div>
                    <span className="text-[10px] text-slate-400">{u.organization}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold ${
                        u.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                      }`}
                    >
                      {u.isActive ? <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> : <XCircle className="h-3 w-3" aria-hidden="true" />}
                      <span>{u.isActive ? 'Active' : 'Disabled'}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingUser({ ...u })}
                        aria-label={`Edit role for ${u.name}`}
                        className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400"
                      >
                        <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      {currentUser?.id !== u._id && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id: u._id, name: u.name })}
                          aria-label={`Delete user ${u.name}`}
                          className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950 text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editingUser && (
        <div role="dialog" aria-modal="true" aria-label="Edit user role" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-gov-border dark:border-slate-800 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Modify Role &amp; Access Status
              </h2>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                aria-label="Close modal"
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-3 text-xs">
              <div>
                <p className="text-slate-400 mb-0.5">Official: {editingUser.name}</p>
                <p className="text-slate-800 dark:text-slate-200 font-mono">{editingUser.email}</p>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Assigned Role</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="admin">Administrator</option>
                  <option value="officer">Monitoring Officer</option>
                  <option value="manager">Project Manager</option>
                  <option value="agency">Implementing Agency</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Department</label>
                <input
                  type="text"
                  value={editingUser.department}
                  onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={editingUser.isActive}
                  onChange={(e) => setEditingUser({ ...editingUser, isActive: e.target.checked })}
                  className="rounded text-blue-600"
                />
                <label htmlFor="activeCheck" className="text-slate-700 dark:text-slate-300 font-medium">
                  Account is Active
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Provision Official Modal */}
      {addModalOpen && (
        <div role="dialog" aria-modal="true" aria-label="Provision new official" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-gov-border dark:border-slate-800 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Provision New Official Account
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {createError && (
              <div role="alert" className="mb-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-300">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  placeholder="e.g. Dr. Rajesh Sharma"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Official Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@infrawatch.gov.in"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Initial Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Assigned Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                >
                  <option value="admin">Administrator</option>
                  <option value="officer">Monitoring Officer</option>
                  <option value="manager">Project Manager</option>
                  <option value="agency">Implementing Agency</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Department</label>
                  <input
                    type="text"
                    value={newUser.department}
                    onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Organization</label>
                  <input
                    type="text"
                    value={newUser.organization}
                    onChange={(e) => setNewUser({ ...newUser, organization: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50"
                >
                  {createLoading ? 'Provisioning...' : 'Provision Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove User Account"
        description={`Are you sure you want to permanently remove "${deleteTarget?.name}" from the platform?`}
        confirmLabel="Remove User"
        loading={deleting}
        onConfirm={confirmDeleteUser}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
