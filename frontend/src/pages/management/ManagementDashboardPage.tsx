import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '../../lib/api';
import { AnalyticsOverview } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { CardGridSkeleton } from '../../components/ui/Skeleton';
import { ServiceStatusBadge } from '../../components/ui/StatusBadge';

const RISK_COLORS: Record<string, string> = {
  LOW: '#10B981',
  MEDIUM: '#F59E0B',
  HIGH: '#F97316',
  CRITICAL: '#F43F5E',
};

export function ManagementDashboardPage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const axisColor = isDark ? '#A7B3C7' : '#64748B';
  const gridColor = isDark ? '#293548' : '#E5E7EB';
  const primaryBar = isDark ? '#818CF8' : '#4F46E5';
  const secondaryBar = isDark ? '#22D3EE' : '#0891B2';
  const tooltipStyle = {
    backgroundColor: isDark ? '#1D293D' : '#FFFFFF',
    borderColor: isDark ? '#293548' : '#E5E7EB',
    color: isDark ? '#F8FAFC' : '#172033',
    borderRadius: '12px',
    fontSize: '12px',
  };

  const { data, isLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: async () => (await api.get<AnalyticsOverview>('/analytics/overview')).data,
  });

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Management Analytics</h1>
        <CardGridSkeleton count={4} />
      </div>
    );
  }

  const { kpis, byCategory, byPriority, byRiskLevel, agentWorkload, campusPulse } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Management &amp; Operational Analytics</h1>
        <p className="text-sm text-cc-muted mt-1">
          Live metrics computed from CampusCare incident, SLA risk, duplicate linking, and CampusPulse records.
        </p>
      </div>

      {/* Top KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Incidents', value: kpis.totalIncidents },
          { label: 'Open Incidents', value: kpis.openIncidents },
          { label: 'Resolved', value: kpis.resolvedIncidents },
          { label: 'SLA Compliance', value: `${kpis.slaCompliancePct}%` },
          { label: 'High/Critical Risk', value: kpis.slaAtRisk },
          { label: 'Duplicate Links', value: kpis.duplicateLinksCount },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-cc-border bg-cc-surface p-4 shadow-card">
            <p className="text-xs text-cc-muted">{k.label}</p>
            <p className="text-2xl font-bold mt-1">{k.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <h2 className="text-base font-bold">Incidents by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="category" stroke={axisColor} fontSize={12} />
                <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill={primaryBar} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <h2 className="text-base font-bold">Open Incidents by Priority</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byPriority}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="priority" stroke={axisColor} fontSize={12} />
                <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill={secondaryBar} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <h2 className="text-base font-bold">SLA Risk Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byRiskLevel} dataKey="count" nameKey="level" innerRadius={50} outerRadius={85} paddingAngle={3}>
                  {byRiskLevel.map((entry) => (
                    <Cell key={entry.level} fill={RISK_COLORS[entry.level] || '#64748B'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs">
            {byRiskLevel.map((r) => (
              <span key={r.level} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: RISK_COLORS[r.level] }} />
                {r.level}: <strong>{r.count}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <h2 className="text-base font-bold">Agent Open-Ticket Workload</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agentWorkload} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" stroke={axisColor} fontSize={12} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke={axisColor} fontSize={12} width={120} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="openCount" fill={primaryBar} radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* CampusPulse Summary */}
      <div className="rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
        <h2 className="text-base font-bold">CampusPulse Service Health Summary</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {campusPulse.map((svc) => (
            <div key={svc.id} className="p-3.5 rounded-xl border border-cc-border bg-cc-bg/60 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{svc.name}</p>
                <p className="text-xs text-cc-muted">{svc.incidentCount} open incident(s)</p>
              </div>
              <ServiceStatusBadge status={svc.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
