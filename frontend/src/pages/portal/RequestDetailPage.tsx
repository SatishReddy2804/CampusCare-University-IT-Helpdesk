import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  MessageSquare,
  Lock,
  Send,
  CheckCircle2,
  UserPlus,
  Copy,
  ShieldAlert,
} from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { Incident, IncidentState, User } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { IncidentStateBadge, PriorityBadge, RiskBadge } from '../../components/ui/StatusBadge';
import { Skeleton } from '../../components/ui/Skeleton';

export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { hasRole } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const isStaff = hasRole('AGENT', 'MANAGER', 'ADMIN');

  const [commentText, setCommentText] = useState('');
  const [noteType, setNoteType] = useState<'public' | 'work_note'>('public');
  const [resolutionText, setResolutionText] = useState('');
  const [showResolve, setShowResolve] = useState(false);

  const { data: incident, isLoading, error } = useQuery({
    queryKey: ['incident', id],
    queryFn: async () => (await api.get<Incident>(`/incidents/${id}`)).data,
    enabled: !!id,
  });

  const { data: agents } = useQuery({
    queryKey: ['agents-list'],
    queryFn: async () => (await api.get<User[]>('/admin/agents')).data,
    enabled: isStaff,
  });

  const commentMut = useMutation({
    mutationFn: async () => {
      const endpoint = noteType === 'work_note' ? `/incidents/${id}/work-notes` : `/incidents/${id}/comments`;
      return api.post(endpoint, { content: commentText });
    },
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['incident', id] });
      pushToast(noteType === 'work_note' ? 'Internal work note added' : 'Comment posted', 'success');
    },
    onError: (err) => pushToast('Failed to post', 'error', err instanceof ApiError ? err.message : undefined),
  });

  const assignMut = useMutation({
    mutationFn: (assignedToId: string | null) => api.post(`/incidents/${id}/assign`, { assignedToId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident', id] });
      pushToast('Assignment updated', 'success');
    },
  });

  const stateMut = useMutation({
    mutationFn: (state: IncidentState) => api.patch(`/incidents/${id}`, { state }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident', id] });
      pushToast('Incident state updated', 'success');
    },
  });

  const resolveMut = useMutation({
    mutationFn: () => api.post(`/incidents/${id}/resolve`, { resolutionNotes: resolutionText }),
    onSuccess: () => {
      setShowResolve(false);
      setResolutionText('');
      queryClient.invalidateQueries({ queryKey: ['incident', id] });
      queryClient.invalidateQueries({ queryKey: ['campus-pulse'] });
      pushToast('Incident resolved', 'success');
    },
    onError: (err) => pushToast('Resolve failed', 'error', err instanceof ApiError ? err.message : undefined),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="rounded-2xl border border-cc-border bg-cc-surface p-8 text-center space-y-3">
        <p className="font-semibold">Unable to load incident details</p>
        <Link to="/requests" className="text-sm text-cc-primary hover:underline">
          Back to requests
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to={isStaff ? '/agent/incidents' : '/requests'}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cc-muted hover:text-cc-text"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {isStaff ? 'Incidents' : 'My Requests'}
      </Link>

      {/* Header Card */}
      <div className="rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-cc-primary-soft text-cc-primary">
                {incident.number}
              </span>
              <IncidentStateBadge state={incident.state} />
              <PriorityBadge priority={incident.priority} />
              {isStaff && <RiskBadge level={incident.riskLevel} score={incident.riskScore} />}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{incident.shortDescription}</h1>
          </div>

          {isStaff && incident.state !== 'RESOLVED' && incident.state !== 'CLOSED' && (
            <button
              type="button"
              onClick={() => setShowResolve((s) => !s)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" />
              Resolve Incident
            </button>
          )}
        </div>

        <p className="text-sm text-cc-text/90 whitespace-pre-wrap leading-relaxed">{incident.description}</p>

        {showResolve && isStaff && (
          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-3 cc-dialog-enter">
            <label className="block text-xs font-semibold">Resolution Notes</label>
            <textarea
              rows={3}
              value={resolutionText}
              onChange={(e) => setResolutionText(e.target.value)}
              placeholder="Summarize root cause and resolution steps..."
              className="w-full px-3 py-2 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResolve(false)}
                className="px-3 py-1.5 rounded-lg border border-cc-border text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resolutionText.trim().length < 5 || resolveMut.isPending}
                onClick={() => resolveMut.mutate()}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold disabled:opacity-50"
              >
                Confirm Resolution
              </button>
            </div>
          </div>
        )}

        {incident.resolutionNotes && (
          <div className="p-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase">Resolution Notes</p>
            <p className="text-sm mt-1">{incident.resolutionNotes}</p>
          </div>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Activity Timeline & Comments */}
        <div className="lg:col-span-8 rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-5">
          <h2 className="text-base font-bold flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cc-primary" />
            Activity &amp; Updates
          </h2>

          <div className="space-y-3">
            {!incident.comments?.length ? (
              <p className="text-sm text-cc-muted py-4 text-center">No updates posted yet.</p>
            ) : (
              incident.comments.map((c) => (
                <div
                  key={c.id}
                  className={`p-4 rounded-xl border ${
                    c.isWorkNote
                      ? 'border-amber-500/30 bg-amber-500/10'
                      : 'border-cc-border bg-cc-bg/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold">{c.author.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-cc-bg-secondary text-cc-muted uppercase">
                        {c.author.role}
                      </span>
                      {c.isWorkNote && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                          <Lock className="w-3 h-3" /> Internal Work Note
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-cc-muted">{new Date(c.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{c.content}</p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              commentMut.mutate();
            }}
            className="pt-4 border-t border-cc-border space-y-3"
          >
            {isStaff && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNoteType('public')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    noteType === 'public' ? 'bg-cc-primary text-white' : 'bg-cc-bg-secondary text-cc-muted'
                  }`}
                >
                  Customer Comment
                </button>
                <button
                  type="button"
                  onClick={() => setNoteType('work_note')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    noteType === 'work_note'
                      ? 'bg-amber-500 text-white'
                      : 'bg-cc-bg-secondary text-cc-muted'
                  }`}
                >
                  <Lock className="w-3 h-3" /> Work Note (Internal)
                </button>
              </div>
            )}

            <textarea
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                noteType === 'work_note'
                  ? 'Add an internal technical note (never visible to students)...'
                  : 'Add a public update or reply...'
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!commentText.trim() || commentMut.isPending}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {noteType === 'work_note' ? 'Save Work Note' : 'Post Comment'}
              </button>
            </div>
          </form>
        </div>

        {/* Metadata Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-cc-border bg-cc-surface p-5 shadow-card space-y-4 text-sm">
            <h3 className="text-sm font-bold">Record Details</h3>
            <dl className="space-y-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-cc-muted">Caller</dt>
                <dd className="font-medium">{incident.caller?.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cc-muted">Category</dt>
                <dd className="font-medium">
                  {incident.category}
                  {incident.subcategory ? ` / ${incident.subcategory}` : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cc-muted">Campus Service</dt>
                <dd className="font-medium">{incident.campusService?.name || 'None'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cc-muted">Location</dt>
                <dd className="font-medium">{incident.location || 'Not specified'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cc-muted">Assigned Agent</dt>
                <dd className="font-medium">{incident.assignedTo?.name || 'Unassigned'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cc-muted">Opened</dt>
                <dd className="font-medium">{new Date(incident.createdAt).toLocaleString()}</dd>
              </div>
            </dl>

            {isStaff && (
              <div className="pt-3 border-t border-cc-border space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-cc-muted mb-1 flex items-center gap-1">
                    <UserPlus className="w-3 h-3" /> Assign Agent
                  </label>
                  <select
                    value={incident.assignedTo?.id || ''}
                    onChange={(e) => assignMut.mutate(e.target.value || null)}
                    className="w-full px-3 py-2 rounded-xl border border-cc-border bg-cc-bg text-xs outline-none"
                  >
                    <option value="">Unassigned</option>
                    {(agents || []).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-cc-muted mb-1">Update State</label>
                  <select
                    value={incident.state}
                    onChange={(e) => stateMut.mutate(e.target.value as IncidentState)}
                    className="w-full px-3 py-2 rounded-xl border border-cc-border bg-cc-bg text-xs outline-none"
                  >
                    <option value="NEW">New</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="ON_HOLD">On Hold</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {isStaff && incident.riskReason && (
            <div className="rounded-2xl border border-cc-border bg-cc-surface p-5 shadow-card space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cc-muted flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-cc-primary" />
                Deterministic SLA Risk
              </h3>
              <RiskBadge level={incident.riskLevel} score={incident.riskScore} />
              <p className="text-xs text-cc-muted leading-relaxed">{incident.riskReason}</p>
            </div>
          )}

          {(incident.duplicateOf || (incident.childDuplicates && incident.childDuplicates.length > 0)) && (
            <div className="rounded-2xl border border-cc-border bg-cc-surface p-5 shadow-card space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cc-muted flex items-center gap-1.5">
                <Copy className="w-4 h-4 text-cc-primary" />
                Duplicate Linking
              </h3>
              {incident.duplicateOf && (
                <p className="text-xs">
                  Master Incident:{' '}
                  <Link to={`/requests/${incident.duplicateOf.id}`} className="font-mono font-semibold text-cc-primary hover:underline">
                    {incident.duplicateOf.number}
                  </Link>
                </p>
              )}
              {incident.childDuplicates && incident.childDuplicates.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs text-cc-muted">Linked Child Incidents ({incident.childDuplicates.length}):</p>
                  {incident.childDuplicates.map((c) => (
                    <Link
                      key={c.id}
                      to={`/requests/${c.id}`}
                      className="block text-xs font-mono text-cc-primary hover:underline"
                    >
                      {c.number} — {c.shortDescription}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
