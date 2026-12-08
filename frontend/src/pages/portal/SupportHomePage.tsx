import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  PlusCircle,
  Ticket,
  ShoppingBag,
  BookOpen,
  ArrowRight,
  Wifi,
  Building2,
  Shield,
  Printer,
  Library,
  Server,
} from 'lucide-react';
import { api } from '../../lib/api';
import { CampusService, Incident, KnowledgeArticle } from '../../types';
import { ServiceStatusBadge, IncidentStateBadge } from '../../components/ui/StatusBadge';
import { CardGridSkeleton, Skeleton } from '../../components/ui/Skeleton';

const SUGGESTIONS = [
  'Wi-Fi is not connecting',
  'LMS login problem',
  'ERP access problem',
  'Password reset',
  'Printing issue',
];

const SERVICE_ICONS: Record<string, React.ElementType> = {
  wifi: Wifi,
  building: Building2,
  'book-open': BookOpen,
  shield: Shield,
  printer: Printer,
  library: Library,
};

export function SupportHomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const { data: services, isLoading: loadingPulse } = useQuery({
    queryKey: ['campus-pulse'],
    queryFn: async () => (await api.get<CampusService[]>('/campus-pulse')).data,
  });

  const { data: myIncidents, isLoading: loadingIncidents } = useQuery({
    queryKey: ['my-recent-incidents'],
    queryFn: async () => (await api.get<Incident[]>('/incidents?limit=5')).data,
  });

  const { data: articles } = useQuery({
    queryKey: ['featured-kb'],
    queryFn: async () => (await api.get<KnowledgeArticle[]>('/knowledge?featured=true')).data,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/knowledge?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const openCount = myIncidents?.filter((i) => !['RESOLVED', 'CLOSED', 'CANCELLED'].includes(i.state)).length ?? 0;
  const inProgressCount = myIncidents?.filter((i) => i.state === 'IN_PROGRESS').length ?? 0;
  const resolvedCount = myIncidents?.filter((i) => i.state === 'RESOLVED').length ?? 0;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="rounded-3xl border border-cc-border bg-cc-surface p-6 sm:p-10 shadow-card">
        <div className="max-w-3xl space-y-5">
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
            Technology issues shouldn&apos;t interrupt your campus experience.
          </h1>
          <p className="text-cc-muted text-sm sm:text-base">
            Get university IT support, track your requests, and find solutions — all in one place.
          </p>

          <form onSubmit={handleSearch} className="relative">
            <Search className="w-5 h-5 text-cc-muted absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What do you need help with today?"
              aria-label="Search CampusCare help"
              className="w-full pl-12 pr-28 py-3.5 rounded-2xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold transition-colors"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-cc-muted">Common topics:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => navigate(`/knowledge?q=${encodeURIComponent(s)}`)}
                className="px-3 py-1 rounded-full text-xs border border-cc-border bg-cc-bg hover:border-cc-primary hover:text-cc-primary transition-colors"
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-sm font-semibold transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Report an Issue
            </Link>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-cc-border bg-cc-bg hover:bg-cc-bg-secondary text-sm font-semibold transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              Browse Services
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { to: '/report', title: 'Report an Issue', desc: 'Submit a new IT incident', Icon: PlusCircle },
          { to: '/requests', title: 'Track My Request', desc: 'Check live ticket status', Icon: Ticket },
          { to: '/catalog', title: 'Browse IT Services', desc: 'Software, access & loaners', Icon: ShoppingBag },
          { to: '/knowledge', title: 'Search Knowledge Base', desc: 'Step-by-step campus guides', Icon: BookOpen },
        ].map(({ to, title, desc, Icon }) => (
          <Link
            key={to}
            to={to}
            className="cc-card-hover rounded-2xl border border-cc-border bg-cc-surface p-5 shadow-card flex items-start gap-4"
          >
            <div className="p-2.5 rounded-xl bg-cc-primary-soft text-cc-primary shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-cc-muted mt-0.5">{desc}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* CampusPulse Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight">CampusPulse — Campus Service Status</h2>
            <p className="text-xs text-cc-muted">Deterministic incident-aggregated status across 6 core services</p>
          </div>
          <Link to="/campus-pulse" className="text-xs font-semibold text-cc-primary hover:underline inline-flex items-center gap-1">
            View details <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loadingPulse ? (
          <CardGridSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(services || []).map((svc) => {
              const Icon = SERVICE_ICONS[svc.icon] || Server;
              return (
                <div key={svc.id} className="rounded-2xl border border-cc-border bg-cc-surface p-4 shadow-card flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 rounded-xl bg-cc-bg-secondary text-cc-text shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{svc.name}</p>
                      <p className="text-xs text-cc-muted">{svc.incidentCount} open incident(s)</p>
                    </div>
                  </div>
                  <ServiceStatusBadge status={svc.status} />
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* My Support Activity + Knowledge Recommendations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">My Support Activity</h2>
            <Link to="/requests" className="text-xs font-semibold text-cc-primary hover:underline">
              View all
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-cc-bg">
              <p className="text-xs text-cc-muted">Open</p>
              <p className="text-xl font-bold mt-0.5">{openCount}</p>
            </div>
            <div className="p-3 rounded-xl bg-cc-bg">
              <p className="text-xs text-cc-muted">In Progress</p>
              <p className="text-xl font-bold mt-0.5">{inProgressCount}</p>
            </div>
            <div className="p-3 rounded-xl bg-cc-bg">
              <p className="text-xs text-cc-muted">Resolved</p>
              <p className="text-xl font-bold mt-0.5">{resolvedCount}</p>
            </div>
          </div>

          {loadingIncidents ? (
            <div className="space-y-2">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : !myIncidents?.length ? (
            <p className="text-sm text-cc-muted py-4 text-center">No recent support requests yet.</p>
          ) : (
            <div className="divide-y divide-cc-border">
              {myIncidents.map((inc) => (
                <Link
                  key={inc.id}
                  to={`/requests/${inc.id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-cc-bg/60 px-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-cc-muted">{inc.number}</p>
                    <p className="text-sm font-medium truncate">{inc.shortDescription}</p>
                  </div>
                  <IncidentStateBadge state={inc.state} />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Recommended Guides</h2>
            <Link to="/knowledge" className="text-xs font-semibold text-cc-primary hover:underline">
              Browse KB
            </Link>
          </div>
          <div className="space-y-3">
            {(articles || []).slice(0, 4).map((kb) => (
              <Link
                key={kb.id}
                to={`/knowledge/${kb.id}`}
                className="block p-3.5 rounded-xl border border-cc-border hover:border-cc-primary bg-cc-bg/40 transition-colors"
              >
                <span className="text-[11px] font-semibold text-cc-primary uppercase tracking-wide">{kb.category}</span>
                <p className="text-sm font-semibold mt-0.5">{kb.title}</p>
                <p className="text-xs text-cc-muted mt-1 line-clamp-2">{kb.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
