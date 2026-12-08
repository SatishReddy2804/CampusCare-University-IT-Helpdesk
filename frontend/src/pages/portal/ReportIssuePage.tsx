import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Loader2, Send, Copy, ArrowRight } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { CampusService, Incident } from '../../types';
import { useToast } from '../../context/ToastContext';

const schema = z.object({
  shortDescription: z.string().min(5, 'Please enter at least 5 characters').max(200),
  description: z.string().min(10, 'Please provide at least 10 characters of detail').max(4000),
  category: z.string().min(2, 'Select a category'),
  subcategory: z.string().optional(),
  campusServiceId: z.string().optional(),
  location: z.string().optional(),
  impact: z.coerce.number().int().min(1).max(3),
  urgency: z.coerce.number().int().min(1).max(3),
});

type FormValues = z.infer<typeof schema>;

const CATEGORIES = ['Network', 'Software', 'Hardware', 'Account & Access', 'Printing', 'Campus Facility AV'];

export function ReportIssuePage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState<{
    incident: Incident;
    duplicateDetected: { masterIncidentNumber: string; similarityScore: number } | null;
  } | null>(null);

  const { data: services } = useQuery({
    queryKey: ['campus-pulse'],
    queryFn: async () => (await api.get<CampusService[]>('/campus-pulse')).data,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: 'Network',
      impact: 3,
      urgency: 3,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        campusServiceId: values.campusServiceId || undefined,
      };
      const res = await api.post<{
        incident: Incident;
        duplicateDetected: { masterIncidentNumber: string; similarityScore: number } | null;
      }>('/incidents', payload);
      setCreatedResult(res.data);
      queryClient.invalidateQueries({ queryKey: ['my-recent-incidents'] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      queryClient.invalidateQueries({ queryKey: ['campus-pulse'] });
      pushToast(`Incident ${res.data.incident.number} submitted`, 'success');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to submit incident';
      pushToast('Submission failed', 'error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (createdResult) {
    const { incident, duplicateDetected } = createdResult;
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-cc-border bg-cc-surface p-8 shadow-elevated space-y-6 cc-dialog-enter">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono text-cc-muted uppercase">Incident Confirmed</p>
            <h1 className="text-xl font-bold">{incident.number}</h1>
          </div>
        </div>

        <p className="text-sm text-cc-muted">
          Your issue has been logged and routed to CampusCare IT Support. You will receive updates as an agent
          investigates.
        </p>

        <div className="rounded-xl border border-cc-border bg-cc-bg p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-cc-muted">Summary</span>
            <span className="font-medium text-right">{incident.shortDescription}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cc-muted">Current State</span>
            <span className="font-semibold text-cc-primary">{incident.state}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cc-muted">Calculated Priority</span>
            <span className="font-semibold">P{incident.priority}</span>
          </div>
        </div>

        {duplicateDetected && (
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 flex items-start gap-3">
            <Copy className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-cc-text">
                Linked to Existing Campus Issue ({duplicateDetected.masterIncidentNumber})
              </p>
              <p className="text-cc-muted">
                Our deterministic duplicate detector matched this report ({duplicateDetected.similarityScore}/100
                similarity) so your ticket receives coordinated updates from the active investigation.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Link
            to={`/requests/${incident.id}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-sm font-semibold transition-colors"
          >
            Track Request <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => setCreatedResult(null)}
            className="px-5 py-2.5 rounded-xl border border-cc-border hover:bg-cc-bg-secondary text-sm font-semibold"
          >
            Report Another Issue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Report an IT Issue</h1>
        <p className="text-sm text-cc-muted mt-1">
          Provide clear details so our support team can triage and resolve your issue quickly.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-cc-border bg-cc-surface p-6 sm:p-8 shadow-card space-y-5">
        <div>
          <label className="block text-xs font-semibold mb-1.5" htmlFor="shortDescription">
            Short Description <span className="text-rose-500">*</span>
          </label>
          <input
            id="shortDescription"
            type="text"
            {...register('shortDescription')}
            placeholder="e.g., Campus Wi-Fi dropping in Block B Lecture Hall 204"
            className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
          />
          {errors.shortDescription && <p className="text-xs text-rose-500 mt-1">{errors.shortDescription.message}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="category">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="category"
              {...register('category')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="campusServiceId">
              Affected Campus Service
            </label>
            <select
              id="campusServiceId"
              {...register('campusServiceId')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
            >
              <option value="">-- Select if applicable --</option>
              {(services || []).map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="subcategory">
              Subcategory
            </label>
            <input
              id="subcategory"
              type="text"
              {...register('subcategory')}
              placeholder="e.g., Wi-Fi, ERP, LMS, VPN"
              className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="location">
              Campus Location
            </label>
            <input
              id="location"
              type="text"
              {...register('location')}
              placeholder="e.g., Block B - Room 204 or Central Library"
              className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="impact">
              Impact
            </label>
            <select
              id="impact"
              {...register('impact')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
            >
              <option value={1}>1 — High (Affects whole class / building)</option>
              <option value={2}>2 — Medium (Affects a group / lab)</option>
              <option value={3}>3 — Low (Affects only me)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="urgency">
              Urgency
            </label>
            <select
              id="urgency"
              {...register('urgency')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
            >
              <option value={1}>1 — High (Exam / class blocked now)</option>
              <option value={2}>2 — Medium (Workaround available)</option>
              <option value={3}>3 — Low (General assistance)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5" htmlFor="description">
            Detailed Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="description"
            rows={4}
            {...register('description')}
            placeholder="Describe what happened, any error messages, and steps you already tried..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
          />
          {errors.description && <p className="text-xs text-rose-500 mt-1">{errors.description.message}</p>}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Submit Incident
          </button>
        </div>
      </form>
    </div>
  );
}
