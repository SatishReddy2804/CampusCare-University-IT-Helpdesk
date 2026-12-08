import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Clock,
  ShieldAlert,
  Flame,
  CircleDot,
} from 'lucide-react';
import { IncidentState, RiskLevel, ServiceStatus } from '../../types';

export function ServiceStatusBadge({ status }: { status: ServiceStatus }) {
  const map: Record<ServiceStatus, { label: string; cls: string; Icon: React.ElementType }> = {
    OPERATIONAL: {
      label: 'Operational',
      cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
      Icon: CheckCircle2,
    },
    DEGRADED: {
      label: 'Degraded',
      cls: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
      Icon: AlertTriangle,
    },
    OUTAGE: {
      label: 'Outage',
      cls: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
      Icon: XCircle,
    },
    UNKNOWN: {
      label: 'Unknown',
      cls: 'bg-slate-500/12 text-slate-600 dark:text-slate-300 border-slate-500/25',
      Icon: HelpCircle,
    },
  };
  const cfg = map[status] || map.UNKNOWN;
  const Icon = cfg.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.cls}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      {cfg.label}
    </span>
  );
}

export function IncidentStateBadge({ state }: { state: IncidentState | string }) {
  const map: Record<string, { label: string; cls: string }> = {
    NEW: { label: 'New', cls: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25' },
    IN_PROGRESS: { label: 'In Progress', cls: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25' },
    ON_HOLD: { label: 'On Hold', cls: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25' },
    RESOLVED: { label: 'Resolved', cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25' },
    CLOSED: { label: 'Closed', cls: 'bg-slate-500/12 text-slate-600 dark:text-slate-300 border-slate-500/25' },
    CANCELLED: { label: 'Cancelled', cls: 'bg-slate-500/12 text-slate-500 dark:text-slate-400 border-slate-500/25' },
  };
  const cfg = map[state] || { label: state, cls: 'bg-slate-500/12 text-slate-600 border-slate-500/25' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.cls}`}>
      <CircleDot className="w-3 h-3 shrink-0" />
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: number }) {
  const map: Record<number, { label: string; cls: string }> = {
    1: { label: 'P1 Critical', cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30' },
    2: { label: 'P2 High', cls: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30' },
    3: { label: 'P3 Moderate', cls: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25' },
    4: { label: 'P4 Low', cls: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25' },
    5: { label: 'P5 Planning', cls: 'bg-slate-500/12 text-slate-600 dark:text-slate-300 border-slate-500/25' },
  };
  const cfg = map[priority] || map[3];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function RiskBadge({ level, score }: { level: RiskLevel | null | undefined; score?: number | null }) {
  if (!level) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-500/10 text-cc-muted border border-cc-border">
        <Clock className="w-3 h-3" /> Pending
      </span>
    );
  }
  const map: Record<RiskLevel, { label: string; cls: string; Icon: React.ElementType }> = {
    LOW: {
      label: 'Low',
      cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
      Icon: CheckCircle2,
    },
    MEDIUM: {
      label: 'Medium',
      cls: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
      Icon: AlertTriangle,
    },
    HIGH: {
      label: 'High',
      cls: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
      Icon: ShieldAlert,
    },
    CRITICAL: {
      label: 'Critical',
      cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
      Icon: Flame,
    },
  };
  const cfg = map[level];
  const Icon = cfg.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cfg.cls}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      {cfg.label}
      {typeof score === 'number' ? ` (${score})` : ''}
    </span>
  );
}
