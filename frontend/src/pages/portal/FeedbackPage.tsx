import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Star, Send, Loader2 } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { Incident } from '../../types';
import { useToast } from '../../context/ToastContext';

export function FeedbackPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [incidentId, setIncidentId] = useState('');
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');

  const { data: resolvedIncidents } = useQuery({
    queryKey: ['resolved-for-feedback'],
    queryFn: async () => (await api.get<Incident[]>('/incidents?state=RESOLVED&limit=25')).data,
  });

  const { data: stats } = useQuery({
    queryKey: ['feedback-stats'],
    queryFn: async () =>
      (await api.get<{ totalReviews: number; avgRating: number; distribution: Record<number, number> }>('/feedback/stats'))
        .data,
  });

  const submitMut = useMutation({
    mutationFn: () => api.post('/feedback', { incidentId, rating, comments: comments.trim() || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback-stats'] });
      setIncidentId('');
      setComments('');
      pushToast('Thank you for rating CampusCare support!', 'success');
    },
    onError: (err) => pushToast('Could not submit feedback', 'error', err instanceof ApiError ? err.message : undefined),
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Student &amp; Faculty Feedback</h1>
        <p className="text-sm text-cc-muted mt-1">
          Rate your support experience on resolved incidents to help us continuously improve.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!incidentId) return;
            submitMut.mutate();
          }}
          className="md:col-span-7 rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-5"
        >
          <h2 className="text-base font-bold">Submit Incident Feedback</h2>

          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="fb-inc">
              Select Resolved Incident
            </label>
            <select
              id="fb-inc"
              required
              value={incidentId}
              onChange={(e) => setIncidentId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
            >
              <option value="">-- Choose a resolved ticket --</option>
              {(resolvedIncidents || []).map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.number} — {inc.shortDescription}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2">Satisfaction Rating</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1.5 rounded-lg hover:bg-cc-bg-secondary transition-colors"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating ? 'fill-amber-400 text-amber-400' : 'text-cc-muted'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-semibold text-cc-muted ml-2">{rating} / 5</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="fb-comments">
              Comments (Optional)
            </label>
            <textarea
              id="fb-comments"
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Share what worked well or what we can improve..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!incidentId || submitMut.isPending}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold disabled:opacity-50"
          >
            {submitMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Submit Feedback
          </button>
        </form>

        <div className="md:col-span-5 rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <h2 className="text-base font-bold">Campus Satisfaction</h2>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-cc-primary">{stats?.avgRating ?? 0}</span>
            <span className="text-xs text-cc-muted">/ 5.0 across {stats?.totalReviews ?? 0} review(s)</span>
          </div>
          <div className="space-y-2 pt-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = stats?.distribution?.[star] ?? 0;
              const pct = stats?.totalReviews ? Math.round((count / stats.totalReviews) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-xs">
                  <span className="w-8 font-medium">{star} ★</span>
                  <div className="flex-1 h-2 rounded-full bg-cc-bg-secondary overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-8 text-right text-cc-muted">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
