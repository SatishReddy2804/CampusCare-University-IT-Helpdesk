import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ThumbsUp, Eye } from 'lucide-react';
import { api } from '../../lib/api';
import { KnowledgeArticle } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Skeleton } from '../../components/ui/Skeleton';

export function KnowledgeArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data: article, isLoading } = useQuery({
    queryKey: ['knowledge-article', id],
    queryFn: async () => (await api.get<KnowledgeArticle>(`/knowledge/${id}`)).data,
    enabled: !!id,
  });

  const helpfulMut = useMutation({
    mutationFn: () => api.post(`/knowledge/${id}/helpful`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-article', id] });
      pushToast('Thank you for your feedback!', 'success');
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto rounded-2xl border border-cc-border bg-cc-surface p-8 text-center">
        <p className="font-semibold">Article not found</p>
        <Link to="/knowledge" className="text-sm text-cc-primary hover:underline mt-2 inline-block">
          Back to Knowledge Base
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/knowledge" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cc-muted hover:text-cc-text">
        <ArrowLeft className="w-4 h-4" /> Back to Knowledge Base
      </Link>

      <article className="rounded-2xl border border-cc-border bg-cc-surface p-6 sm:p-8 shadow-card space-y-6">
        <div className="space-y-2 border-b border-cc-border pb-5">
          <div className="flex items-center gap-3 text-xs text-cc-muted">
            <span className="font-mono font-semibold text-cc-primary">{article.number}</span>
            <span>·</span>
            <span>{article.category}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> {article.viewCount} views
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{article.title}</h1>
          <p className="text-sm text-cc-muted">{article.summary}</p>
        </div>

        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed text-cc-text">
          {article.content}
        </div>

        <div className="pt-5 border-t border-cc-border flex items-center justify-between flex-wrap gap-4">
          <div className="text-xs text-cc-muted">
            Was this article helpful? ({article.helpfulCount} found this helpful)
          </div>
          <button
            type="button"
            disabled={helpfulMut.isPending}
            onClick={() => helpfulMut.mutate()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-cc-border hover:border-cc-primary hover:text-cc-primary text-xs font-semibold transition-colors"
          >
            <ThumbsUp className="w-4 h-4" />
            Yes, Helpful
          </button>
        </div>
      </article>
    </div>
  );
}
