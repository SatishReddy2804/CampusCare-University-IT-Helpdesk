import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, BookOpen, Eye, ThumbsUp } from 'lucide-react';
import { api } from '../../lib/api';
import { KnowledgeArticle } from '../../types';
import { CardGridSkeleton } from '../../components/ui/Skeleton';

const KB_CATEGORIES = [
  'All',
  'Wi-Fi',
  'VPN',
  'LMS',
  'ERP',
  'Password Reset',
  'Printing',
  'Lab Computers',
  'Software Installation',
  'University Accounts',
];

export function KnowledgeBasePage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState('All');

  const { data: articles, isLoading } = useQuery({
    queryKey: ['knowledge', search, category],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      return (await api.get<KnowledgeArticle[]>(`/knowledge?${params.toString()}`)).data;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Knowledge Base</h1>
        <p className="text-sm text-cc-muted mt-1">
          Find verified troubleshooting guides and self-service instructions for university technology.
        </p>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-cc-muted absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search articles by keyword (e.g., Eduroam, VPN, password, LMS)..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl border border-cc-border bg-cc-surface text-sm focus:border-cc-primary outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {KB_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              category === cat
                ? 'bg-cc-primary text-white'
                : 'border border-cc-border bg-cc-surface text-cc-muted hover:text-cc-text'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <CardGridSkeleton count={4} />
      ) : !articles?.length ? (
        <div className="rounded-2xl border border-cc-border bg-cc-surface p-12 text-center">
          <p className="font-semibold">No matching knowledge articles</p>
          <p className="text-sm text-cc-muted mt-1">Try another search term or report an issue to IT support.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((kb) => (
            <Link
              key={kb.id}
              to={`/knowledge/${kb.id}`}
              className="cc-card-hover rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-cc-primary">
                    {kb.category}
                  </span>
                  <span className="text-[11px] font-mono text-cc-muted">{kb.number}</span>
                </div>
                <h2 className="text-base font-bold leading-snug">{kb.title}</h2>
                <p className="text-xs text-cc-muted line-clamp-3 leading-relaxed">{kb.summary}</p>
              </div>

              <div className="pt-3 border-t border-cc-border flex items-center justify-between text-xs text-cc-muted">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> Read guide
                </span>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> {kb.viewCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="w-3.5 h-3.5" /> {kb.helpfulCount}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
