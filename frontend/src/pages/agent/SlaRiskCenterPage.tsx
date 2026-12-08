import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, Info } from 'lucide-react';
import { api } from '../../lib/api';
import { Incident, SlaRiskConfig } from '../../types';
import { useToast } from '../../context/ToastContext';
import { PriorityBadge, RiskBadge } from '../../components/ui/StatusBadge';
import { CardGridSkeleton, TableSkeleton } from '../../components/ui/Skeleton';

export function SlaRiskCenterPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [riskFilter, setRiskFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['sla-risk-summary'],
    queryFn: async () =>
      (
        await api.get<{
          totalActive: number;
          distribution: { low: number; medium: number; high: number; critical: number };
          config: SlaRiskConfig | null;
        }>('/sla-risk/summary')
      ).data,
  });

  const { data: incidents, isLoading: loadingList } = useQuery({
    queryKey: ['sla-risk-incidents', riskFilter, priorityFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (riskFilter) params.set('riskLevel', riskFilter);
      if (priorityFilter) params.set('priority', priorityFilter);
      return (await api.get<Incident[]>(`/sla-risk/incidents?${params.toString()}`)).data;
    },
  });

  const evalMut = useMutation({
    mutationFn: () => api.post<{ evaluated: number; highOrCritical: number }>('/sla-risk/evaluate'),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['sla-risk-summary'] });
      queryClient.invalidateQueries({ queryKey: ['sla-risk-incidents'] });
      pushToast(
        'SLA Risk Evaluation Complete',
        'success',
        `Evaluated ${res.data.evaluated} open incidents (${res.data.highOrCritical} High/Critical).`
      );
    },
  });

  const dist = summary?.distribution;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Workload-Weighted SLA Risk Center</h1>
          <p className="text-sm text-cc-muted mt-1">
            Deterministic risk scoring combining SLA Elapsed (50%), Priority (25%), and Agent Workload (25%).
          </p>
        </div>
        <button
          type="button"
          disabled={evalMut.isPending}
          onClick={() => evalMut.mutate()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${evalMut.isPending ? 'animate-spin' : ''}`} />
          Run Risk Evaluation
        </button>
      </div>

      {loadingSummary ? (
        <CardGridSkeleton count={5} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Active Open', val: summary?.totalActive ?? 0, cls: 'text-cc-text' },
            { label: 'Low (0–39)', val: dist?.low ?? 0, cls: 'text-emerald-500' },
            { label: 'Medium (40–69)', val: dist?.medium ?? 0, cls: 'text-amber-500' },
            { label: 'High (70–84)', val: dist?.high ?? 0, cls: 'text-orange-500' },
            { label: 'Critical (85–100)', val: dist?.critical ?? 0, cls: 'text-rose-500' },
          ].map((c) => (
            <div key={c.label} className="rounded-2xl border border-cc-border bg-cc-surface p-4 shadow-card">
              <p className="text-xs text-cc-muted">{c.label}</p>
              <p className={`text-2xl font-bold mt-1 ${c.cls}`}>{c.val}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-cc-border bg-cc-surface text-sm outline-none"
        >
          <option value="">All Risk Levels</option>
          <option value="CRITICAL">Critical (85–100)</option>
          <option value="HIGH">High (70–84)</option>
          <option value="MEDIUM">Medium (40–69)</option>
          <option value="LOW">Low (0–39)</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-cc-border bg-cc-surface text-sm outline-none"
        >
          <option value="">All Priorities</option>
          <option value="1">P1 Critical</option>
          <option value="2">P2 High</option>
          <option value="3">P3 Moderate</option>
          <option value="4">P4 Low</option>
        </select>
      </div>

      {loadingList ? (
        <TableSkeleton rows={5} />
      ) : !incidents?.length ? (
        <div className="rounded-2xl border border-cc-border bg-cc-surface p-10 text-center text-sm text-cc-muted">
          No open incidents match the selected SLA risk filters.
        </div>
      ) : (
        <div className="rounded-2xl border border-cc-border bg-cc-surface shadow-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cc-border text-[11px] font-semibold uppercase tracking-wider text-cc-muted bg-cc-bg/60">
                <th className="px-4 py-3">Incident</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">SLA Elapsed</th>
                <th className="px-4 py-3">Assigned Agent</th>
                <th className="px-4 py-3">Risk Classification</th>
                <th className="px-4 py-3">Deterministic Breakdown</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cc-border text-sm">
              {incidents.map((inc) => (
                <tr key={inc.id} className="hover:bg-cc-bg-secondary/40 transition-colors">
                  <td className="px-4 py-3.5">
                    <Link to={`/agent/incidents/${inc.id}`} className="font-mono text-xs font-semibold text-cc-primary hover:underline">
                      {inc.number}
                    </Link>
                    <p className="text-xs font-medium truncate max-w-[220px]">{inc.shortDescription}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <PriorityBadge priority={inc.priority} />
                  </td>
                  <td className="px-4 py-3.5 w-36">
                    <div className="flex items-center gap-2 text-xs">
                      <div className="flex-1 h-2 rounded-full bg-cc-bg-secondary overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            (inc.slaElapsedPct ?? 0) >= 80
                              ? 'bg-rose-500'
                              : (inc.slaElapsedPct ?? 0) >= 50
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, inc.slaElapsedPct ?? 0)}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px]">{inc.slaElapsedPct ?? 0}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-cc-muted">{inc.assignedTo?.name || 'Unassigned'}</td>
                  <td className="px-4 py-3.5">
                    <RiskBadge level={inc.riskLevel} score={inc.riskScore} />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-cc-muted font-mono max-w-xs truncate" title={inc.riskReason || ''}>
                    {inc.riskReason || 'Pending evaluation'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="rounded-2xl border border-cc-border bg-cc-surface p-4 flex items-start gap-3 text-xs text-cc-muted">
        <Info className="w-4 h-4 text-cc-primary shrink-0 mt-0.5" />
        <p>
          <strong>Deterministic Formula:</strong> Risk Score = (SLA Elapsed % × 0.50) + (Priority Weight × 0.25) +
          (Agent Workload Weight × 0.25). This is a transparent, rules-based operational metric, not machine learning.
        </p>
      </div>
    </div>
  );
}
