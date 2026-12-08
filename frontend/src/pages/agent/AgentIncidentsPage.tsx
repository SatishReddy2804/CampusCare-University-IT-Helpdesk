import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../../lib/api';
import { Incident } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { IncidentStateBadge, PriorityBadge, RiskBadge } from '../../components/ui/StatusBadge';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function AgentIncidentsPage({ onlyMine = false }: { onlyMine?: boolean }) {
  const { compactDensity } = useTheme();
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['agent-incidents', onlyMine, search, stateFilter, priorityFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (onlyMine) params.set('assignedToMe', 'true');
      if (search.trim()) params.set('search', search.trim());
      if (stateFilter) params.set('state', stateFilter);
      if (priorityFilter) params.set('priority', priorityFilter);
      return api.get<Incident[]>(`/incidents?${params.toString()}`);
    },
  });

  const incidents = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{onlyMine ? 'My Assigned Incidents' : 'All Incidents'}</h1>
        <p className="text-sm text-cc-muted mt-1">
          Triage, assign, and resolve campus IT incidents with live SLA risk and duplicate awareness.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-cc-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search incident number, summary, or description..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-cc-border bg-cc-surface text-sm outline-none focus:border-cc-primary"
          />
        </div>
        <select
          value={stateFilter}
          onChange={(e) => {
            setStateFilter(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-surface text-sm outline-none"
        >
          <option value="">All States</option>
          <option value="NEW">New</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-surface text-sm outline-none"
        >
          <option value="">All Priorities</option>
          <option value="1">P1 Critical</option>
          <option value="2">P2 High</option>
          <option value="3">P3 Moderate</option>
          <option value="4">P4 Low</option>
        </select>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : incidents.length === 0 ? (
        <div className="rounded-2xl border border-cc-border bg-cc-surface p-12 text-center">
          <p className="font-semibold">No incidents match the current filters</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-cc-border bg-cc-surface shadow-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cc-border text-[11px] font-semibold uppercase tracking-wider text-cc-muted bg-cc-bg/60">
                <th className="px-4 py-3">Number</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3">Caller</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">SLA Risk</th>
                <th className="px-4 py-3">Assigned To</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cc-border text-sm">
              {incidents.map((inc) => (
                <tr key={inc.id} className="hover:bg-cc-bg-secondary/40 transition-colors">
                  <td className={`px-4 ${compactDensity ? 'py-2.5' : 'py-3.5'} font-mono text-xs font-semibold`}>
                    <Link to={`/agent/incidents/${inc.id}`} className="text-cc-primary hover:underline">
                      {inc.number}
                    </Link>
                  </td>
                  <td className={`px-4 ${compactDensity ? 'py-2.5' : 'py-3.5'} max-w-xs truncate font-medium`}>
                    <Link to={`/agent/incidents/${inc.id}`} className="hover:underline">
                      {inc.shortDescription}
                    </Link>
                  </td>
                  <td className={`px-4 ${compactDensity ? 'py-2.5' : 'py-3.5'} text-xs text-cc-muted`}>
                    {inc.caller?.name}
                  </td>
                  <td className={`px-4 ${compactDensity ? 'py-2.5' : 'py-3.5'}`}>
                    <PriorityBadge priority={inc.priority} />
                  </td>
                  <td className={`px-4 ${compactDensity ? 'py-2.5' : 'py-3.5'}`}>
                    <IncidentStateBadge state={inc.state} />
                  </td>
                  <td className={`px-4 ${compactDensity ? 'py-2.5' : 'py-3.5'}`}>
                    <RiskBadge level={inc.riskLevel} score={inc.riskScore} />
                  </td>
                  <td className={`px-4 ${compactDensity ? 'py-2.5' : 'py-3.5'} text-xs text-cc-muted`}>
                    {inc.assignedTo?.name || 'Unassigned'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {meta && meta.totalPages > 1 && (
            <div className="px-4 py-3 border-t border-cc-border flex items-center justify-between text-xs text-cc-muted">
              <span>
                Page {meta.page} of {meta.totalPages} ({meta.total} total)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="p-1.5 rounded-lg border border-cc-border disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-1.5 rounded-lg border border-cc-border disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
