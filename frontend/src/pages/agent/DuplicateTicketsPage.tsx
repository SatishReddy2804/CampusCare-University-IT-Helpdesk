import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Copy, GitMerge, Info, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { DuplicateLink, Incident } from '../../types';
import { IncidentStateBadge } from '../../components/ui/StatusBadge';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function DuplicateTicketsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['duplicates'],
    queryFn: async () =>
      (await api.get<{ links: DuplicateLink[]; masterIncidents: Incident[] }>('/duplicates')).data,
  });

  const links = data?.links || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Duplicate Ticket Management</h1>
        <p className="text-sm text-cc-muted mt-1">
          Deterministic master-child incident linking using weighted Category, Location/CI, and Jaccard keyword
          similarity.
        </p>
      </div>

      {/* Scoring Model Card */}
      <div className="rounded-2xl border border-cc-border bg-cc-surface p-5 shadow-card grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase text-cc-muted">Category / Subcategory</p>
          <p className="text-xl font-bold text-cc-primary mt-0.5">30 pts</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase text-cc-muted">Location / Service CI</p>
          <p className="text-xl font-bold text-cc-primary mt-0.5">30 pts</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase text-cc-muted">Description Jaccard</p>
          <p className="text-xl font-bold text-cc-primary mt-0.5">40 pts</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase text-cc-muted">Linking Threshold</p>
          <p className="text-xl font-bold text-emerald-500 mt-0.5">70 / 100</p>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : links.length === 0 ? (
        <div className="rounded-2xl border border-cc-border bg-cc-surface p-12 text-center">
          <Copy className="w-8 h-8 text-cc-muted mx-auto mb-2" />
          <p className="font-semibold">No duplicate ticket links recorded</p>
          <p className="text-sm text-cc-muted mt-1">
            When new incidents score &ge; 70/100 against an open incident, they are automatically linked here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {links.map((link) => (
            <div
              key={link.id}
              className="rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-cc-primary-soft text-cc-primary">
                    <GitMerge className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-xs font-mono font-semibold text-cc-muted">{link.number}</span>
                    <p className="text-sm font-bold">Similarity Score: {link.similarityScore} / 100</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={`px-2.5 py-1 rounded-full font-medium ${
                      link.categoryMatch
                        ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300'
                        : 'bg-slate-500/12 text-cc-muted'
                    }`}
                  >
                    Category {link.categoryMatch ? 'Match' : 'No Match'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full font-medium ${
                      link.locationMatch
                        ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300'
                        : 'bg-slate-500/12 text-cc-muted'
                    }`}
                  >
                    Location/CI {link.locationMatch ? 'Match' : 'No Match'}
                  </span>
                  <span className="px-2.5 py-1 rounded-full font-medium bg-indigo-500/12 text-indigo-600 dark:text-indigo-300">
                    Keywords: {link.keywordScore}%
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-cc-bg-secondary overflow-hidden">
                <div
                  className="h-full bg-cc-primary rounded-full transition-all"
                  style={{ width: `${Math.min(100, link.similarityScore)}%` }}
                />
              </div>

              {/* Master vs Child Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-cc-border bg-cc-bg/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-cc-primary">Master Incident</span>
                    {link.masterIncident?.state && <IncidentStateBadge state={link.masterIncident.state} />}
                  </div>
                  <Link
                    to={`/agent/incidents/${link.masterIncident?.id}`}
                    className="block text-sm font-semibold hover:text-cc-primary"
                  >
                    {link.masterIncident?.number} — {link.masterIncident?.shortDescription}
                  </Link>
                  <p className="text-xs text-cc-muted">
                    {link.masterIncident?.category} · {link.masterIncident?.location || 'No location'}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-cc-border bg-cc-bg/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-amber-500">Linked Child Incident</span>
                    {link.duplicateIncident?.state && <IncidentStateBadge state={link.duplicateIncident.state} />}
                  </div>
                  <Link
                    to={`/agent/incidents/${link.duplicateIncident?.id}`}
                    className="block text-sm font-semibold hover:text-cc-primary"
                  >
                    {link.duplicateIncident?.number} — {link.duplicateIncident?.shortDescription}
                  </Link>
                  <p className="text-xs text-cc-muted">
                    Reported by {link.duplicateIncident?.caller?.name || 'User'} ·{' '}
                    {link.duplicateIncident?.location || 'No location'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-cc-muted pt-1">
                <span className="font-mono">{link.matchDetails}</span>
                <Link
                  to={`/agent/incidents/${link.masterIncident?.id}`}
                  className="inline-flex items-center gap-1 font-semibold text-cc-primary hover:underline"
                >
                  Open Master <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-cc-border bg-cc-surface p-4 flex items-start gap-3 text-xs text-cc-muted">
        <Info className="w-4 h-4 text-cc-primary shrink-0 mt-0.5" />
        <p>
          Individual child incident records are preserved (never deleted or merged) so every student retains full
          visibility of their submission while agents coordinate resolution on the master incident.
        </p>
      </div>
    </div>
  );
}
