import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  UserCheck,
  Inbox,
  Flame,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
  Copy,
} from 'lucide-react';
import { api } from '../../lib/api';
import { AnalyticsOverview, Incident } from '../../types';
import { CardGridSkeleton, TableSkeleton } from '../../components/ui/Skeleton';
import { IncidentStateBadge, PriorityBadge, RiskBadge, ServiceStatusBadge } from '../../components/ui/StatusBadge';

export function AgentDashboardPage() {
  const { data: overview, isLoading: loadingOverview } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: async () => (await api.get<AnalyticsOverview>('/analytics/overview')).data,
  });

  const { data: myQueue, isLoading: loadingQueue } = useQuery({
    queryKey: ['agent-my-queue'],
    queryFn: async () => (await api.get<Incident[]>('/incidents?assignedToMe=true&limit=8')).data,
  });

  const kpis = overview?.kpis;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">IT Agent Workspace</h1>
          <p className="text-sm text-cc-muted mt-1">
            Operational overview of assigned incidents, SLA risks, and campus service health.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/agent/duplicates"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-cc-border bg-cc-surface hover:bg-cc-bg-secondary text-xs font-semibold"
          >
            <Copy className="w-3.5 h-3.5 text-cc-primary" />
            Duplicates ({kpis?.duplicateLinksCount ?? 0})
          </Link>
          <Link
            to="/agent/sla-risk"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            SLA Risk Center
          </Link>
        </div>
      </div>

      {loadingOverview ? (
        <CardGridSkeleton count={5} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'My Open Incidents', value: kpis?.myOpen ?? 0, Icon: UserCheck, cls: 'text-cc-primary' },
            { label: 'Unassigned Queue', value: kpis?.unassignedOpen ?? 0, Icon: Inbox, cls: 'text-amber-500' },
            { label: 'High Priority Open', value: kpis?.highPriorityOpen ?? 0, Icon: Flame, cls: 'text-orange-500' },
            { label: 'SLA High/Critical Risk', value: kpis?.slaAtRisk ?? 0, Icon: ShieldAlert, cls: 'text-rose-500' },
            { label: 'Resolved Incidents', value: kpis?.resolvedIncidents ?? 0, Icon: CheckCircle2, cls: 'text-emerald-500' },
          ].map(({ label, value, Icon, cls }) => (
            <div key={label} className="rounded-2xl border border-cc-border bg-cc-surface p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-cc-muted">{label}</span>
                <Icon className={`w-4 h-4 ${cls}`} />
              </div>
              <p className="text-2xl font-bold mt-2">{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Assigned Queue */}
        <div className="lg:col-span-8 rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">My Active Incident Queue</h2>
            <Link to="/agent/my-incidents" className="text-xs font-semibold text-cc-primary hover:underline inline-flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loadingQueue ? (
            <TableSkeleton rows={4} />
          ) : !myQueue?.length ? (
            <p className="text-sm text-cc-muted py-6 text-center">No active incidents assigned to you.</p>
          ) : (
            <div className="divide-y divide-cc-border">
              {myQueue.map((inc) => (
                <Link
                  key={inc.id}
                  to={`/agent/incidents/${inc.id}`}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-cc-bg/60 px-2 rounded-xl transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-cc-primary">{inc.number}</span>
                      <span className="text-xs text-cc-muted">{inc.caller?.name}</span>
                    </div>
                    <p className="text-sm font-medium truncate mt-0.5">{inc.shortDescription}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={inc.priority} />
                    <RiskBadge level={inc.riskLevel} score={inc.riskScore} />
                    <IncidentStateBadge state={inc.state} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* CampusPulse Status Strip */}
        <div className="lg:col-span-4 rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">CampusPulse</h2>
            <Link to="/campus-pulse" className="text-xs font-semibold text-cc-primary hover:underline">
              Full board
            </Link>
          </div>
          <div className="space-y-3">
            {(overview?.campusPulse || []).map((svc) => (
              <div key={svc.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-cc-bg/60">
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{svc.name}</p>
                  <p className="text-[11px] text-cc-muted">{svc.incidentCount} open</p>
                </div>
                <ServiceStatusBadge status={svc.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
