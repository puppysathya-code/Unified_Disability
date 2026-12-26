'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import {
  CONTENT_CATEGORIES,
  CONTENT_REGISTRY,
  CONTENT_STATUSES,
  ContentCategory,
  ContentRegistryItem,
  ContentStatus,
  filterContentRegistry,
  getEffectiveStatus
} from '@/lib/contentRegistry';
import { AccessibleModal } from '@/components/AccessibleModal';

function statusBadgeStyle(status: ContentStatus): React.CSSProperties {
  if (status === 'verified') {
    return { background: 'var(--success-bg)', color: 'var(--success)', borderColor: 'var(--success)' };
  }
  if (status === 'review_due') {
    return { background: 'var(--accent-bg)', color: 'var(--text)', borderColor: 'var(--accent)' };
  }
  if (status === 'archived') {
    return { background: 'var(--surface-alt)', color: 'var(--text-muted)', borderColor: 'var(--border)' };
  }
  return { background: 'var(--surface-alt)', color: 'var(--primary)', borderColor: 'var(--primary)' };
}

export default function ContentRegistryPage() {
  const { prefs, bi, t } = useA11y();
  const isTa = prefs.lang === 'ta';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ContentCategory>('all');
  const [status, setStatus] = useState<'all' | ContentStatus>('all');
  const [selected, setSelected] = useState<ContentRegistryItem | null>(null);

  const filtered = useMemo(
    () => filterContentRegistry(CONTENT_REGISTRY, { category, status, q: query }),
    [category, status, query]
  );

  const summary = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    let verified = 0;
    let reviewDue = 0;
    let withSource = 0;
    for (const r of CONTENT_REGISTRY) {
      const eff = getEffectiveStatus(r, todayIso);
      if (eff === 'verified') verified += 1;
      if (eff === 'review_due') reviewDue += 1;
      if (r.official_source_url) withSource += 1;
    }
    return { total: CONTENT_REGISTRY.length, verified, reviewDue, withSource };
  }, []);

  const exportParams = new URLSearchParams();
  if (category !== 'all') exportParams.set('category', category);
  if (status !== 'all') exportParams.set('status', status);
  if (query.trim()) exportParams.set('q', query.trim());
  exportParams.set('format', 'csv');

  const jsonApiParams = new URLSearchParams();
  if (category !== 'all') jsonApiParams.set('category', category);
  if (status !== 'all') jsonApiParams.set('status', status);
  if (query.trim()) jsonApiParams.set('q', query.trim());
  const jsonApiUrl = `/api/content${jsonApiParams.toString() ? `?${jsonApiParams.toString()}` : ''}`;

  const getCategoryLabel = (catId: string) => {
    const match = CONTENT_CATEGORIES.find((c) => c.id === catId);
    return match ? bi(match.en, match.ta) : catId;
  };

  const getStatusLabel = (st: ContentStatus) => {
    const match = CONTENT_STATUSES.find((s) => s.id === st);
    return match ? bi(match.en, match.ta) : st;
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="registry-heading" tabIndex={-1}>
            {isTa
              ? 'சரிபார்க்கப்பட்ட தகவல் & ஆவணப் பதிவேடு'
              : 'Verified Content Governance Registry'}
          </h1>
          <p>
            {isTa
              ? 'தளத்தில் உள்ள அனைத்து நலத்திட்டங்கள், 2026 அரசாணைகள், UDID & அதிகாரப்பூர்வ அடைவுகளின் மூல ஆவணம், சரிபார்ப்புத் தேதி, மறுஆய்வுத் தேதி மற்றும் நிலை (16 தரவுப் புலங்கள்).'
              : 'Unified 16-field bilingual governance registry tracking official source URLs, document numbers, published/verified/review dates, status, and audit trail across schemes, 2026 G.O.s, directories, and legal frameworks.'}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBlock: '1.25rem 3rem' }}>
        {/* Summary KPI Strip */}
        <div className="grid grid--4" style={{ marginBottom: '1.5rem' }}>
          <div className="card">
            <span className="field-hint">{isTa ? 'மொத்தப் பதிவுகள்' : 'Total Records'}</span>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0.25rem 0 0', color: 'var(--primary)' }}>
              {summary.total}
            </p>
          </div>
          <div className="card">
            <span className="field-hint">{isTa ? 'சரிபார்க்கப்பட்டவை' : 'Verified'}</span>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0.25rem 0 0', color: 'var(--success)' }}>
              {summary.verified}
            </p>
          </div>
          <div className="card">
            <span className="field-hint">{isTa ? 'மறுஆய்வு தேவை' : 'Review Due'}</span>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0.25rem 0 0', color: 'var(--accent)' }}>
              {summary.reviewDue}
            </p>
          </div>
          <div className="card">
            <span className="field-hint">{isTa ? 'மூல இணைப்புடன்' : 'With Official Source'}</span>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0.25rem 0 0', color: 'var(--primary)' }}>
              {summary.withSource}
            </p>
          </div>
        </div>

        {/* Filters & Actions */}
        <div className="filter-bar filter-bar--two" role="search" style={{ marginBottom: '1rem' }}>
          <div className="form-group">
            <label htmlFor="reg-search" className="form-label">
              {isTa ? 'தேடல் (தலைப்பு, ஆவண எண், ID)' : 'Search (title, doc number, ID)'}
            </label>
            <input
              id="reg-search"
              type="search"
              className="form-control"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isTa ? 'எ.கா. Niramaya, G.O. 18, UDID...' : 'e.g. Niramaya, G.O. 18, UDID...'}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-cat" className="form-label">{isTa ? 'வகை' : 'Category'}</label>
            <select
              id="reg-cat"
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value as 'all' | ContentCategory)}
            >
              {CONTENT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{bi(c.en, c.ta)}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reg-status" className="form-label">{isTa ? 'நிலை' : 'Status'}</label>
            <select
              id="reg-status"
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'all' | ContentStatus)}
            >
              {CONTENT_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>{bi(s.en, s.ta)}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <p className="results-summary" aria-live="polite" style={{ margin: 0 }}>
            {isTa
              ? `${filtered.length} / ${CONTENT_REGISTRY.length} பதிவுகள் காட்டப்படுகின்றன`
              : `Showing ${filtered.length} of ${CONTENT_REGISTRY.length} verified records`}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <a href={`/api/content?${exportParams.toString()}`} className="btn btn--secondary btn--sm">
              {isTa ? 'CSV பதிவிறக்கு (16 புலங்கள்)' : 'Export CSV (16 Fields)'}
            </a>
            <a href={jsonApiUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
              {isTa ? 'JSON API (/api/content)' : 'View JSON API'}
            </a>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => { setQuery(''); setCategory('all'); setStatus('all'); }}
            >
              {t('resetFilters')}
            </button>
          </div>
        </div>

        {/* Registry Records */}
        {!filtered.length ? (
          <div className="callout callout--warning" role="status">
            <p>{isTa ? 'பொருந்தும் பதிவுகள் ஏதுமில்லை.' : 'No matching records found.'}</p>
          </div>
        ) : (
          <div className="grid grid--2">
            {filtered.map((item) => {
              const effStatus = getEffectiveStatus(item);
              return (
                <article key={item.id} className="card card--interactive" aria-labelledby={`reg-title-${item.id}`}>
                  <div className="card__meta" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                    <span className="badge">{getCategoryLabel(item.category)}</span>
                    <span className="badge" style={{ ...statusBadgeStyle(effStatus), border: '1px solid' }}>
                      {getStatusLabel(effStatus)}
                    </span>
                  </div>
                  <h2 className="card__title" id={`reg-title-${item.id}`}>
                    {bi(item.title_en, item.title_ta)}
                  </h2>
                  <div className="card__body">
                    <p style={{ marginBottom: '0.75rem' }}>{bi(item.description_en, item.description_ta)}</p>
                    <dl className="dl-grid" style={{ fontSize: '0.88rem', gap: '0.3rem', borderTop: '1px solid var(--border)', paddingTop: '0.65rem' }}>
                      <div className="dl-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.25rem' }}>
                        <dt>{isTa ? 'ஆவண எண்:' : 'Source Doc:'}</dt>
                        <dd><strong lang="en">{item.source_document_number}</strong></dd>
                      </div>
                      <div className="dl-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.25rem' }}>
                        <dt>{isTa ? 'சரிபார்ப்புத் தேதி:' : 'Verified:'}</dt>
                        <dd lang="en">{item.verified_date}</dd>
                      </div>
                      <div className="dl-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.25rem' }}>
                        <dt>{isTa ? 'அடுத்த மறுஆய்வு:' : 'Review Due:'}</dt>
                        <dd lang="en">{item.review_due_date}</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="card__actions">
                    <button type="button" className="btn btn--primary btn--sm" onClick={() => setSelected(item)}>
                      {isTa ? 'அனைத்து 16 விவரங்களும்' : 'View All 16 Fields'}
                    </button>
                    <a
                      href={item.official_source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--ghost btn--sm"
                    >
                      {isTa ? 'மூல ஆவணம் ↗' : 'Official Source ↗'}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <Link href="/schemes" className="btn btn--ghost btn--sm" style={{ marginRight: '0.5rem' }}>
            {t('navSchemes')}
          </Link>
          <Link href="/orders" className="btn btn--ghost btn--sm">
            {t('navOrders')}
          </Link>
        </div>
      </div>

      {/* Full 16-field Audit Detail Modal */}
      <AccessibleModal
        open={!!selected}
        title={selected ? bi(selected.title_en, selected.title_ta) : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <dl className="dl-grid" style={{ fontSize: '0.9rem', gap: '0.45rem' }}>
              <div><dt><code>id</code></dt><dd><code lang="en">{selected.id}</code></dd></div>
              <div><dt><code>title_ta</code></dt><dd>{selected.title_ta}</dd></div>
              <div><dt><code>title_en</code></dt><dd lang="en">{selected.title_en}</dd></div>
              <div><dt><code>description_ta</code></dt><dd>{selected.description_ta}</dd></div>
              <div><dt><code>description_en</code></dt><dd lang="en">{selected.description_en}</dd></div>
              <div><dt><code>category</code></dt><dd><code lang="en">{selected.category}</code></dd></div>
              <div>
                <dt><code>official_source_url</code></dt>
                <dd>
                  <a href={selected.official_source_url} target="_blank" rel="noopener noreferrer" lang="en" style={{ wordBreak: 'break-all' }}>
                    {selected.official_source_url}
                  </a>
                </dd>
              </div>
              <div><dt><code>source_document_number</code></dt><dd lang="en">{selected.source_document_number}</dd></div>
              <div><dt><code>published_date</code></dt><dd lang="en">{selected.published_date}</dd></div>
              <div><dt><code>verified_date</code></dt><dd lang="en">{selected.verified_date}</dd></div>
              <div><dt><code>review_due_date</code></dt><dd lang="en">{selected.review_due_date}</dd></div>
              <div><dt><code>status</code></dt><dd><code lang="en">{getEffectiveStatus(selected)}</code></dd></div>
              <div><dt><code>created_by</code></dt><dd><code lang="en">{selected.created_by}</code></dd></div>
              <div><dt><code>updated_by</code></dt><dd><code lang="en">{selected.updated_by}</code></dd></div>
              <div><dt><code>created_at</code></dt><dd><code lang="en">{selected.created_at}</code></dd></div>
              <div><dt><code>updated_at</code></dt><dd><code lang="en">{selected.updated_at}</code></dd></div>
            </dl>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
              <a href={selected.official_source_url} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
                {isTa ? 'அதிகாரப்பூர்வ மூலம் திற' : 'Open Official Source'}
              </a>
              <a href={`/api/content?id=${encodeURIComponent(selected.id)}`} target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--sm">
                {isTa ? 'JSON காண்க' : 'View Record JSON'}
              </a>
            </div>
          </div>
        )}
      </AccessibleModal>
    </>
  );
}
