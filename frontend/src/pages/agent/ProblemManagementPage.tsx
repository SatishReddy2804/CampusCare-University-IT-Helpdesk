import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bug, Plus, X, Loader2 } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { Problem, ProblemState } from '../../types';
import { useToast } from '../../context/ToastContext';
import { PriorityBadge } from '../../components/ui/StatusBadge';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function ProblemManagementPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Problem | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const [shortDesc, setShortDesc] = useState('');
  const [desc, setDesc] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [workaround, setWorkaround] = useState('');

  const { data: problems, isLoading } = useQuery({
    queryKey: ['problems'],
    queryFn: async () => (await api.get<Problem[]>('/problems')).data,
  });

  const createMut = useMutation({
    mutationFn: () =>
      api.post<Problem>('/problems', {
        shortDescription: shortDesc,
        description: desc,
        rootCause: rootCause || undefined,
        workaround: workaround || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['problems'] });
      setShowCreate(false);
      setShortDesc('');
      setDesc('');
      setRootCause('');
      setWorkaround('');
      pushToast('Problem record created', 'success');
    },
    onError: (err) => pushToast('Create failed', 'error', err instanceof ApiError ? err.message : undefined),
  });

  const updateStateMut = useMutation({
    mutationFn: ({ id, state }: { id: string; state: ProblemState }) => api.patch(`/problems/${id}`, { state }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['problems'] });
      pushToast('Problem state updated', 'success');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Problem Management</h1>
          <p className="text-sm text-cc-muted mt-1">
            Investigate recurring campus incidents, document root causes, and publish workarounds.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold self-start"
        >
          <Plus className="w-4 h-4" /> New Problem Record
        </button>
      </div>

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : !problems?.length ? (
        <div className="rounded-2xl border border-cc-border bg-cc-surface p-12 text-center">
          <Bug className="w-8 h-8 text-cc-muted mx-auto mb-2" />
          <p className="font-semibold">No problem records yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {problems.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(p)}
                className={`w-full text-left rounded-2xl border p-5 shadow-card transition-all ${
                  selected?.id === p.id
                    ? 'border-cc-primary bg-cc-primary-soft/30'
                    : 'border-cc-border bg-cc-surface hover:border-cc-primary/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-mono font-semibold text-cc-primary">{p.number}</span>
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={p.priority} />
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-cc-bg-secondary">
                      {p.state.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
                <p className="text-sm font-bold">{p.shortDescription}</p>
                <p className="text-xs text-cc-muted mt-1 line-clamp-2">{p.description}</p>
                <div className="mt-3 text-xs text-cc-muted flex items-center justify-between">
                  <span>Linked Incidents: {p._count?.incidents ?? 0}</span>
                  <span>Assigned: {p.assignedTo?.name || 'Unassigned'}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-5">
            {selected ? (
              <div className="rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4 sticky top-24">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cc-primary">{selected.number}</span>
                  <select
                    value={selected.state}
                    onChange={(e) => {
                      const next = e.target.value as ProblemState;
                      updateStateMut.mutate({ id: selected.id, state: next });
                      setSelected({ ...selected, state: next });
                    }}
                    className="px-2.5 py-1 rounded-lg border border-cc-border bg-cc-bg text-xs font-semibold outline-none"
                  >
                    <option value="NEW">New</option>
                    <option value="ASSESS">Assess</option>
                    <option value="ROOT_CAUSE_ANALYSIS">Root Cause Analysis</option>
                    <option value="FIX_IN_PROGRESS">Fix in Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
                <h2 className="text-base font-bold">{selected.shortDescription}</h2>
                <p className="text-xs text-cc-muted leading-relaxed">{selected.description}</p>
                <div className="p-3.5 rounded-xl bg-cc-bg space-y-1">
                  <p className="text-[11px] font-bold uppercase text-cc-muted">Root Cause</p>
                  <p className="text-xs">{selected.rootCause || 'Under investigation'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-cc-bg space-y-1">
                  <p className="text-[11px] font-bold uppercase text-cc-muted">Workaround</p>
                  <p className="text-xs">{selected.workaround || 'No workaround documented yet'}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-cc-border bg-cc-surface p-8 text-center text-xs text-cc-muted">
                Select a problem record to inspect root cause and workaround details.
              </div>
            )}
          </div>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="cc-dialog-enter w-full max-w-lg rounded-2xl border border-cc-border bg-cc-elevated p-6 shadow-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Create Problem Record</h2>
              <button type="button" onClick={() => setShowCreate(false)} className="p-1 text-cc-muted">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMut.mutate();
              }}
              className="space-y-3"
            >
              <input
                required
                minLength={5}
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="Short description..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
              />
              <textarea
                required
                minLength={10}
                rows={3}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Detailed problem description..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
              />
              <textarea
                rows={2}
                value={rootCause}
                onChange={(e) => setRootCause(e.target.value)}
                placeholder="Suspected or confirmed root cause (optional)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
              />
              <textarea
                rows={2}
                value={workaround}
                onChange={(e) => setWorkaround(e.target.value)}
                placeholder="Temporary workaround (optional)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-xl border border-cc-border text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMut.isPending}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-cc-primary text-white text-xs font-semibold"
                >
                  {createMut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Create Problem
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
