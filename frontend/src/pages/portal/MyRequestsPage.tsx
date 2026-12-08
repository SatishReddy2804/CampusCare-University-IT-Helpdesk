import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, PlusCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../../lib/api';
import { Incident } from '../../types';
import { IncidentStateBadge, PriorityBadge } from '../../components/ui/StatusBadge';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function MyRequestsPage() {
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['my-requests', search, stateFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) params.set('search', search.trim());
      if (stateFilter) params.set('state', stateFilter);
      return api.get<Incident[]>(`/incidents?${params.toString()}`);
    },
  });

  const incidents = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Support Requests</h1>
          <p className="text-sm text-cc-muted mt-1">Track progress and updates on your submitted incidents.</p>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-sm font-semibold transition-colors self-start"
        >
          <PlusCircle className="w-4 h-4" />
          Report an Issue
        </Link>
      </div>

      {/* Filters */}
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
            placeholder="Search by incident number or description..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-cc-border bg-cc-surface text-sm focus:border-cc-primary outline-none"
          />
        </div>
        <select
          value={stateFilter}
          onChange={(e) => {
            setStateFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by state"
          className="px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-surface text-sm focus:border-cc-primary outline-none"
        >
          <option value="">All States</option>
          <option value="NEW">New</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : incidents.length === 0 ? (
        <div className="rounded-2xl border border-cc-border bg-cc-surface p-12 text-center space-y-3">
          <p className="text-base font-semibold">No requests found</p>
          <p className="text-sm text-cc-muted">Try adjusting your filters or submit a new support request.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-cc-border bg-cc-surface shadow-card overflow-hidden">
          <div className="divide-y divide-cc-border">
            {incidents.map((inc) => (
              <Link
                key={inc.id}
                to={`/requests/${inc.id}`}
                className="block p-4 sm:p-5 hover:bg-cc-bg-secondary/50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs font-mono font-semibold text-cc-primary">{inc.number}</span>
                      <span className="text-xs text-cc-muted">{inc.category}</span>
                      {inc.campusService && (
                        <span className="text-xs px-2 py-0.5 rounded-md bg-cc-bg-secondary text-cc-muted">
                          {inc.campusService.name}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-cc-text truncate">{inc.shortDescription}</p>
                    <p className="text-xs text-cc-muted">
                      Submitted {new Date(inc.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={inc.priority} />
                    <IncidentStateBadge state={inc.state} />
                  </div>
                </div>
              </Link>
            ))}
          </div>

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
