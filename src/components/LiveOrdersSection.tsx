'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import {
  DEFAULT_YEARS,
  GO_CATEGORIES,
  GoApiResponse,
  GoCategory,
  GovOrder,
  SNAPSHOT_2026_ORDERS
} from '@/data/orders';

interface LiveOrdersSectionProps {
  compact?: boolean;
  limit?: number;
}

export function LiveOrdersSection({ compact = false, limit }: LiveOrdersSectionProps) {
  const { prefs, t, bi, announce, speak } = useA11y();
  const isTa = prefs.lang === 'ta';

  const [year, setYear] = useState('2026');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GoCategory>('all');
  const [editionFilter, setEditionFilter] = useState<'all' | 'ta' | 'en'>('all');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<GoApiResponse>({
    source: 'snapshot',
    year: '2026',
    sourceUrlEn: 'https://www.tn.gov.in/go.php?dep_id=MzU=&year=MjAyNg==',
    sourceUrlTa: 'https://www.tn.gov.in/kyg_template_tn/go.php?dep_id=MzU=&year=MjAyNg==',
    sourceUrl: 'https://www.tn.gov.in/kyg_template_tn/go.php?dep_id=MzU=&year=MjAyNg==',
    fetchedAt: '',
    availableYears: DEFAULT_YEARS,
    counts: {
      total: SNAPSHOT_2026_ORDERS.length,
      tamilPortal: SNAPSHOT_2026_ORDERS.filter((o) => o.portalEdition === 'ta').length,
      englishPortal: SNAPSHOT_2026_ORDERS.filter((o) => o.portalEdition === 'en').length
    },
    orders: SNAPSHOT_2026_ORDERS
  });

  const fetchOrders = useCallback(
    async (targetYear: string, refresh = false) => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/gos?year=${encodeURIComponent(targetYear)}${refresh ? '&refresh=1' : ''}`,
          { cache: 'no-store' }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as GoApiResponse;
        setData(json);
        if (refresh) {
          announce(
            isTa
              ? `${targetYear} ஆம் ஆண்டின் ${json.counts.total} அரசாணைகள் புதுப்பிக்கப்பட்டன (தமிழ்: ${json.counts.tamilPortal}, ஆங்கிலம்: ${json.counts.englishPortal}).`
              : `Refreshed ${json.counts.total} Government Orders for ${targetYear} (Tamil portal: ${json.counts.tamilPortal}, English portal: ${json.counts.englishPortal}).`
          );
        }
      } catch {
        announce(
          isTa
            ? 'நேரலைத் தரவைப் பெற இயலவில்லை. சரிபார்க்கப்பட்ட 2026 பதிவுகள் காண்பிக்கப்படுகின்றன.'
            : 'Unable to fetch live feed. Showing verified 2026 snapshot.',
          true
        );
      } finally {
        setLoading(false);
      }
    },
    [announce, isTa]
  );

  useEffect(() => {
    fetchOrders(year, false);
  }, [year, fetchOrders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = data.orders.filter((o) => {
      if (category !== 'all' && o.category !== category) return false;
      if (editionFilter !== 'all' && o.portalEdition !== editionFilter) return false;
      if (!q) return true;
      const hay = [
        o.goNumber,
        o.goNumberTa || '',
        o.date,
        o.descriptionEn,
        o.descriptionTa || '',
        o.category
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
    return typeof limit === 'number' ? list.slice(0, limit) : list;
  }, [data.orders, query, category, editionFilter, limit]);

  const formatTimestamp = (iso: string) => {
    if (!iso) return isTa ? 'சரிபார்க்கப்பட்ட 2026 பதிவு' : 'Verified 2026 snapshot';
    try {
      return new Intl.DateTimeFormat(isTa ? 'ta-IN' : 'en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const categoryBadge = (cat: GovOrder['category']) => {
    const found = GO_CATEGORIES.find((c) => c.id === cat);
    const label = found ? bi(found.en, found.ta) : cat;
    if (cat === 'simplegov' || cat === 'travel') return <span className="badge badge--success">{label}</span>;
    if (cat === 'promotion' || cat === 'tnrights' || cat === 'assistive' || cat === 'education') {
      return <span className="badge badge--accent">{label}</span>;
    }
    return <span className="badge">{label}</span>;
  };

  const liveStatusText =
    data.source === 'live'
      ? isTa
        ? 'நேரலைத் தரவு (தமிழ் + ஆங்கில tn.gov.in)'
        : 'LIVE (Tamil + English tn.gov.in merged)'
      : isTa
        ? 'சரிபார்க்கப்பட்ட 2026 பதிவு'
        : 'Verified 2026 Snapshot';

  return (
    <div className="live-orders-wrap">
      <div
        className="callout callout--success"
        role="status"
        aria-live="polite"
        style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}
      >
        <div>
          <p style={{ margin: 0 }}>
            <strong>{liveStatusText}</strong> • {isTa ? 'ஆண்டு:' : 'Year:'}{' '}
            <strong lang="en">{data.year}</strong> • {isTa ? 'மொத்தம்:' : 'Total:'}{' '}
            <strong lang="en">{data.counts.total}</strong> ({isTa ? 'தமிழ் தளம்:' : 'Tamil:'}{' '}
            <strong lang="en">{data.counts.tamilPortal}</strong>, {isTa ? 'ஆங்கில தளம்:' : 'English:'}{' '}
            <strong lang="en">{data.counts.englishPortal}</strong>)
          </p>
          <p className="field-hint" style={{ marginTop: '0.25rem' }}>
            {isTa ? 'கடைசியாகப் புதுப்பிக்கப்பட்டது:' : 'Last checked:'} {formatTimestamp(data.fetchedAt)} •{' '}
            <a href={data.sourceUrlTa} target="_blank" rel="noopener noreferrer">
              {isTa ? 'தமிழ் தளம் (kyg_template_tn)' : 'Tamil Portal (kyg_template_tn)'}
            </a>{' '}
            •{' '}
            <a href={data.sourceUrlEn} target="_blank" rel="noopener noreferrer">
              {isTa ? 'ஆங்கில தளம் (tn.gov.in)' : 'English Portal (tn.gov.in)'}
            </a>
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled={loading}
            onClick={() => fetchOrders(year, true)}
          >
            {loading
              ? isTa
                ? 'புதுப்பிக்கிறது…'
                : 'Refreshing…'
              : isTa
                ? 'நேரலைத் தரவைப் புதுப்பி'
                : 'Refresh Live Data'}
          </button>
          {compact && (
            <Link href="/orders" className="btn btn--primary btn--sm">
              {isTa ? `அனைத்து ${data.counts.total} அரசாணைகள்` : `View All ${data.counts.total} Orders`}
            </Link>
          )}
        </div>
      </div>

      {!compact && (
        <>
          <div className="filter-bar filter-bar--two" role="search">
            <div className="form-group">
              <label htmlFor="go-search" className="form-label">
                {isTa ? 'அரசாணை எண், தேதி அல்லது முக்கியச் சொல்லால் தேடுக' : 'Search by G.O. number, date, or keyword'}
              </label>
              <input
                type="search"
                id="go-search"
                className="form-control"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isTa ? 'எ.கா., வாசிப்பாளர், UDID, AI, No.25, SimpleGov…' : 'e.g., Reader, Bus, AI, No.25, SimpleGov…'}
                autoComplete="off"
              />
            </div>
            <div className="form-group">
              <label htmlFor="go-year-select" className="form-label">
                {isTa ? 'ஆண்டு (2014–2026 நேரலை காப்பகம்)' : 'Year (2014–2026 Live Archive)'}
              </label>
              <select
                id="go-year-select"
                className="form-control"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setCategory('all');
                  setEditionFilter('all');
                }}
              >
                {data.availableYears.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                  setEditionFilter('all');
                }}
              >
                {t('resetFilters')}
              </button>
            </div>
          </div>

          <div className="pill-row" role="group" aria-label={isTa ? 'அரசாணை வகை' : 'Filter by category'}>
            {GO_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className="pill-btn"
                aria-pressed={category === c.id}
                onClick={() => setCategory(c.id)}
              >
                {bi(c.en, c.ta)}
              </button>
            ))}
          </div>

          <div className="pill-row" role="group" aria-label={isTa ? 'தளப் பதிப்பு' : 'Filter by official portal edition'}>
            <button
              type="button"
              className="pill-btn"
              aria-pressed={editionFilter === 'all'}
              onClick={() => setEditionFilter('all')}
            >
              {isTa ? `இரண்டும் (${data.counts.total})` : `Both Portals (${data.counts.total})`}
            </button>
            <button
              type="button"
              className="pill-btn"
              aria-pressed={editionFilter === 'ta'}
              onClick={() => setEditionFilter('ta')}
            >
              {isTa ? `தமிழ் தளம் (${data.counts.tamilPortal})` : `Tamil Portal (${data.counts.tamilPortal})`}
            </button>
            <button
              type="button"
              className="pill-btn"
              aria-pressed={editionFilter === 'en'}
              onClick={() => setEditionFilter('en')}
            >
              {isTa ? `ஆங்கில தளம் (${data.counts.englishPortal})` : `English Portal (${data.counts.englishPortal})`}
            </button>
          </div>

          <p className="results-summary" aria-live="polite">
            {isTa
              ? `${data.year} ஆம் ஆண்டின் ${data.counts.total} அரசாணைகளில் ${filtered.length} காண்பிக்கப்படுகின்றன`
              : `Showing ${filtered.length} of ${data.counts.total} Government Orders for ${data.year}`}
          </p>
        </>
      )}

      {!filtered.length ? (
        <div className="callout callout--warning" role="status">
          <p>
            {loading
              ? isTa
                ? 'தமிழ் & ஆங்கில அரசாணைகள் ஏற்றப்படுகின்றன…'
                : 'Loading live Tamil & English Government Orders…'
              : isTa
                ? 'தேர்ந்தெடுத்த வடிகட்டலுக்குப் பொருந்தும் அரசாணைகள் இல்லை.'
                : 'No Government Orders match your selected filters.'}
          </p>
        </div>
      ) : (
        <div className="grid grid--2">
          {filtered.map((order) => {
            const titleText = isTa && order.goNumberTa ? order.goNumberTa : order.goNumber;
            const summaryText = isTa && order.descriptionTa ? order.descriptionTa : order.descriptionEn;
            const isTaPdf = order.portalEdition === 'ta';
            return (
              <article key={`${data.year}-${order.id}`} className="card card--interactive" aria-labelledby={`go-title-${order.id}`}>
                <div className="card__meta">
                  {categoryBadge(order.category)}
                  <span className="badge" lang="en">{order.date}</span>
                  <span className="badge">
                    {isTaPdf ? (isTa ? 'தமிழ் PDF' : 'Tamil PDF') : isTa ? 'ஆங்கில PDF' : 'English PDF'}
                  </span>
                </div>
                <h3 className="card__title" id={`go-title-${order.id}`}>
                  {titleText}
                </h3>
                <div className="card__body">
                  <p>{summaryText}</p>
                  {isTa && order.descriptionTa && order.portalEdition === 'en' && (
                    <details style={{ marginTop: '0.5rem' }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>
                        அசல் ஆங்கில உரை (Original English Text)
                      </summary>
                      <p lang="en" style={{ marginTop: '0.35rem', fontSize: '0.88rem' }}>{order.descriptionEn}</p>
                    </details>
                  )}
                  {!isTa && order.descriptionTa && order.portalEdition === 'ta' && (
                    <details style={{ marginTop: '0.5rem' }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>
                        Official Tamil Text (<span lang="ta">அசல் தமிழ் உரை</span>)
                      </summary>
                      <p lang="ta" style={{ marginTop: '0.35rem', fontSize: '0.88rem' }}>{order.descriptionTa}</p>
                    </details>
                  )}
                </div>
                <div className="card__actions">
                  <a
                    href={order.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--primary btn--sm"
                    aria-label={
                      isTa
                        ? `${titleText} அதிகாரப்பூர்வ PDF (${isTaPdf ? 'தமிழ்' : 'ஆங்கிலம்'}, புதிய தாவலில் திறக்கும்)`
                        : `Open official ${isTaPdf ? 'Tamil' : 'English'} PDF for ${titleText} (opens in new tab)`
                    }
                  >
                    {isTaPdf ? (isTa ? 'தமிழ் PDF திற' : 'Official Tamil PDF') : isTa ? 'ஆங்கில PDF திற' : 'Official English PDF'}
                    <span className="sr-only"> {t('openExternalNote')}</span>
                  </a>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => speak(`${titleText}. ${order.date}. ${summaryText}`, isTa && order.descriptionTa ? 'ta' : 'en')}
                  >
                    {t('listenItem')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
