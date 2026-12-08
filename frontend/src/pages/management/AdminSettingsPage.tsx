import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Loader2 } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { Role, SlaRiskConfig, User } from '../../types';
import { useToast } from '../../context/ToastContext';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function AdminSettingsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get<User[]>('/admin/users')).data,
  });

  const { data: config } = useQuery({
    queryKey: ['admin-risk-config'],
    queryFn: async () => (await api.get<SlaRiskConfig>('/admin/risk-config')).data,
  });

  const [form, setForm] = useState({
    slaWeight: 0.5,
    priorityWeight: 0.25,
    workloadWeight: 0.25,
    lowMax: 39,
    mediumMax: 69,
    highMax: 84,
    duplicateThreshold: 70,
    evalIntervalMinutes: 15,
  });

  useEffect(() => {
    if (config) {
      setForm({
        slaWeight: config.slaWeight,
        priorityWeight: config.priorityWeight,
        workloadWeight: config.workloadWeight,
        lowMax: config.lowMax,
        mediumMax: config.mediumMax,
        highMax: config.highMax,
        duplicateThreshold: config.duplicateThreshold,
        evalIntervalMinutes: config.evalIntervalMinutes,
      });
    }
  }, [config]);

  const roleMut = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) => api.patch(`/admin/users/${id}/role`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      pushToast('User role updated', 'success');
    },
    onError: (err) => pushToast('Role update failed', 'error', err instanceof ApiError ? err.message : undefined),
  });

  const cfgMut = useMutation({
    mutationFn: () => api.patch('/admin/risk-config', form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-risk-config'] });
      pushToast('Risk & Duplicate policy saved', 'success');
    },
    onError: (err) => pushToast('Save failed', 'error', err instanceof ApiError ? err.message : undefined),
  });

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Platform Administration</h1>
        <p className="text-sm text-cc-muted mt-1">
          Configure deterministic SLA risk weights, duplicate detection thresholds, and user roles.
        </p>
      </div>

      {/* SLA Risk & Duplicate Config */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          cfgMut.mutate();
        }}
        className="rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-5"
      >
        <h2 className="text-base font-bold">SLA Risk &amp; Duplicate Policy</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">SLA Elapsed Weight</label>
            <input
              type="number"
              step="0.05"
              min="0"
              max="1"
              value={form.slaWeight}
              onChange={(e) => setForm((f) => ({ ...f, slaWeight: parseFloat(e.target.value) || 0 }))}
              className="w-full px-3 py-2 rounded-xl border border-cc-border bg-cc-bg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Priority Weight</label>
            <input
              type="number"
              step="0.05"
              min="0"
              max="1"
              value={form.priorityWeight}
              onChange={(e) => setForm((f) => ({ ...f, priorityWeight: parseFloat(e.target.value) || 0 }))}
              className="w-full px-3 py-2 rounded-xl border border-cc-border bg-cc-bg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Agent Workload Weight</label>
            <input
              type="number"
              step="0.05"
              min="0"
              max="1"
              value={form.workloadWeight}
              onChange={(e) => setForm((f) => ({ ...f, workloadWeight: parseFloat(e.target.value) || 0 }))}
              className="w-full px-3 py-2 rounded-xl border border-cc-border bg-cc-bg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Duplicate Similarity Threshold</label>
            <input
              type="number"
              min="40"
              max="95"
              value={form.duplicateThreshold}
              onChange={(e) => setForm((f) => ({ ...f, duplicateThreshold: parseInt(e.target.value, 10) || 70 }))}
              className="w-full px-3 py-2 rounded-xl border border-cc-border bg-cc-bg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Evaluation Interval (min)</label>
            <input
              type="number"
              min="5"
              max="120"
              value={form.evalIntervalMinutes}
              onChange={(e) => setForm((f) => ({ ...f, evalIntervalMinutes: parseInt(e.target.value, 10) || 15 }))}
              className="w-full px-3 py-2 rounded-xl border border-cc-border bg-cc-bg text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={cfgMut.isPending}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold"
          >
            {cfgMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Policy
          </button>
        </div>
      </form>

      {/* Users & Roles */}
      <div className="rounded-2xl border border-cc-border bg-cc-surface shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-cc-border">
          <h2 className="text-base font-bold">User Role Management</h2>
        </div>
        {loadingUsers ? (
          <TableSkeleton rows={4} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-cc-border text-[11px] font-semibold uppercase text-cc-muted bg-cc-bg/60">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cc-border text-sm">
                {(users || []).map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3 font-medium">{u.name}</td>
                    <td className="px-5 py-3 text-xs text-cc-muted">{u.email}</td>
                    <td className="px-5 py-3 text-xs text-cc-muted">{u.department || '—'}</td>
                    <td className="px-5 py-3">
                      <select
                        value={u.role}
                        onChange={(e) => roleMut.mutate({ id: u.id, role: e.target.value as Role })}
                        className="px-2.5 py-1.5 rounded-lg border border-cc-border bg-cc-bg text-xs font-semibold outline-none"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="AGENT">AGENT</option>
                        <option value="MANAGER">MANAGER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
