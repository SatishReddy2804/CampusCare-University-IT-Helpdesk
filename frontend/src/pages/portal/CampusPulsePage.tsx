import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Wifi,
  Building2,
  BookOpen,
  Shield,
  Printer,
  Library,
  Server,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
} from 'lucide-react';
import { api } from '../../lib/api';
import { CampusService } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ServiceStatusBadge } from '../../components/ui/StatusBadge';
import { CardGridSkeleton } from '../../components/ui/Skeleton';

const ICONS: Record<string, React.ElementType> = {
  wifi: Wifi,
  building: Building2,
  'book-open': BookOpen,
  shield: Shield,
  printer: Printer,
  library: Library,
};

export function CampusPulsePage() {
  const { hasRole } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const isStaff = hasRole('AGENT', 'MANAGER', 'ADMIN');

  const { data: services, isLoading } = useQuery({
    queryKey: ['campus-pulse'],
    queryFn: async () => (await api.get<CampusService[]>('/campus-pulse')).data,
  });

  const recalcMut = useMutation({
    mutationFn: () => api.post('/campus-pulse/recalculate'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campus-pulse'] });
      pushToast('CampusPulse recalculated from open incidents', 'success');
    },
  });

  const list = services || [];
  const outageCount = list.filter((s) => s.status === 'OUTAGE').length;
  const degradedCount = list.filter((s) => s.status === 'DEGRADED').length;
  const operationalCount = list.filter((s) => s.status === 'OPERATIONAL').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CampusPulse — Campus IT Service Status</h1>
          <p className="text-sm text-cc-muted mt-1">
            Deterministic service health aggregated from open ServiceNow-modelled incident records.
          </p>
        </div>
        {isStaff && (
          <button
            type="button"
            disabled={recalcMut.isPending}
            onClick={() => recalcMut.mutate()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-cc-border bg-cc-surface hover:bg-cc-bg-secondary text-xs font-semibold transition-colors self-start"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${recalcMut.isPending ? 'animate-spin' : ''}`} />
            Recalculate Status
          </button>
        )}
      </div>

      {/* Overall Summary Banner */}
      {!isLoading && list.length > 0 && (
        <div
          role="status"
          className={`rounded-2xl border p-4 flex items-center justify-between gap-4 flex-wrap ${
            outageCount > 0
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              : degradedCount > 0
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          <div className="flex items-center gap-3">
            {outageCount > 0 ? (
              <XCircle className="w-5 h-5 shrink-0" />
            ) : degradedCount > 0 ? (
              <AlertTriangle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            )}
            <span className="text-sm font-semibold">
              {outageCount > 0
                ? `${outageCount} service(s) experiencing an Outage. IT teams are actively responding.`
                : degradedCount > 0
                ? `${degradedCount} service(s) experiencing Degraded performance.`
                : 'All 6 core campus IT services are Operational.'}
            </span>
          </div>
          <span className="text-xs font-medium">
            {operationalCount}/{list.length} Operational
          </span>
        </div>
      )}

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((svc) => {
            const Icon = ICONS[svc.icon] || Server;
            return (
              <article
                key={svc.id}
                className="cc-card-hover rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="p-3 rounded-xl bg-cc-primary-soft text-cc-primary">
                      <Icon className="w-5 h-5" />
                    </div>
                    <ServiceStatusBadge status={svc.status} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold">{svc.name}</h2>
                    <p className="text-xs text-cc-muted mt-1 leading-relaxed">{svc.description}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-cc-border flex items-center justify-between text-xs text-cc-muted">
                  <span>
                    Open Incidents: <strong className="text-cc-text">{svc.incidentCount}</strong>
                  </span>
                  <span>Updated {new Date(svc.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl border border-cc-border bg-cc-surface p-4 flex items-start gap-3 text-xs text-cc-muted">
        <Info className="w-4 h-4 text-cc-primary shrink-0 mt-0.5" />
        <p>
          <strong>Deterministic Aggregation Rules:</strong> CampusPulse evaluates open incident records per service CI.
          2 or more open P1 incidents trigger <strong>Outage</strong>; 1 open P1 or 1+ open P2 incident triggers{' '}
          <strong>Degraded</strong>; otherwise <strong>Operational</strong>.
        </p>
      </div>
    </div>
  );
}
