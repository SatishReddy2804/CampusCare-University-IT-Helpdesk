import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShoppingBag, X, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { ServiceCatalogItem, ServiceRequest } from '../../types';
import { useToast } from '../../context/ToastContext';
import { CardGridSkeleton } from '../../components/ui/Skeleton';

export function ServiceCatalogPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeItem, setActiveItem] = useState<ServiceCatalogItem | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');

  const { data: items, isLoading } = useQuery({
    queryKey: ['catalog-items'],
    queryFn: async () => (await api.get<ServiceCatalogItem[]>('/catalog/items')).data,
  });

  const { data: myRequests } = useQuery({
    queryKey: ['catalog-requests'],
    queryFn: async () => (await api.get<ServiceRequest[]>('/catalog/requests')).data,
  });

  const submitMut = useMutation({
    mutationFn: () =>
      api.post<ServiceRequest>('/catalog/requests', {
        catalogItemId: activeItem!.id,
        variablesData: formValues,
        notes: notes.trim() || undefined,
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['catalog-requests'] });
      pushToast(`Service request ${res.data.number} submitted`, 'success');
      setActiveItem(null);
      setFormValues({});
      setNotes('');
    },
    onError: (err) => pushToast('Request failed', 'error', err instanceof ApiError ? err.message : undefined),
  });

  const categories = ['All', ...Array.from(new Set((items || []).map((i) => i.category)))];
  const filtered = (items || []).filter((i) => selectedCategory === 'All' || i.category === selectedCategory);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">IT Service Catalog</h1>
        <p className="text-sm text-cc-muted mt-1">
          Request licensed software, university account access, equipment loaners, and lab support.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-cc-primary text-white'
                : 'border border-cc-border bg-cc-surface text-cc-muted hover:text-cc-text'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="cc-card-hover rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-xl bg-cc-primary-soft text-cc-primary">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-cc-muted uppercase">{item.category}</span>
                </div>
                <h2 className="text-base font-bold">{item.name}</h2>
                <p className="text-xs text-cc-muted leading-relaxed">{item.shortDescription}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveItem(item);
                  setFormValues({});
                  setNotes('');
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold transition-colors"
              >
                Request Service
              </button>
            </div>
          ))}
        </div>
      )}

      {/* My Submitted Service Requests */}
      {myRequests && myRequests.length > 0 && (
        <section className="rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-4">
          <h2 className="text-base font-bold">My Service Requests</h2>
          <div className="divide-y divide-cc-border">
            {myRequests.map((req) => (
              <div key={req.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-cc-primary font-semibold">{req.number}</p>
                  <p className="text-sm font-medium">{req.catalogItem.name}</p>
                  <p className="text-xs text-cc-muted">{new Date(req.createdAt).toLocaleString()}</p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/12 text-emerald-600 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {req.state}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Request Modal */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalog-dialog-title"
            className="cc-dialog-enter w-full max-w-lg rounded-2xl border border-cc-border bg-cc-elevated p-6 shadow-elevated space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase text-cc-primary">{activeItem.category}</span>
                <h2 id="catalog-dialog-title" className="text-lg font-bold">
                  {activeItem.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close dialog"
                className="p-1.5 rounded-lg text-cc-muted hover:text-cc-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-cc-muted">{activeItem.description}</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitMut.mutate();
              }}
              className="space-y-4"
            >
              {(activeItem.variablesSchema || []).map((v) => (
                <div key={v.name}>
                  <label className="block text-xs font-semibold mb-1.5">
                    {v.label} {v.required && <span className="text-rose-500">*</span>}
                  </label>
                  {v.type === 'select' ? (
                    <select
                      required={v.required}
                      value={formValues[v.name] || ''}
                      onChange={(e) => setFormValues((p) => ({ ...p, [v.name]: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
                    >
                      <option value="">Select an option</option>
                      {(v.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : v.type === 'textarea' ? (
                    <textarea
                      required={v.required}
                      rows={3}
                      value={formValues[v.name] || ''}
                      onChange={(e) => setFormValues((p) => ({ ...p, [v.name]: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
                    />
                  ) : (
                    <input
                      type="text"
                      required={v.required}
                      value={formValues[v.name] || ''}
                      onChange={(e) => setFormValues((p) => ({ ...p, [v.name]: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
                    />
                  )}
                </div>
              ))}

              <div>
                <label className="block text-xs font-semibold mb-1.5">Additional Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="px-4 py-2 rounded-xl border border-cc-border text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitMut.isPending}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold disabled:opacity-60"
                >
                  {submitMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
