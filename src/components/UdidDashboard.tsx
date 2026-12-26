'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { BASE_UDID_PAYLOAD, UdidPayload } from '@/data/udid';

type SortField = 'name' | 'totalPending' | 'generated3m' | 'avgDays';

interface UdidDashboardProps {
  compact?: boolean;
}

export function UdidDashboard({ compact = false }: UdidDashboardProps) {
  const { prefs, t, bi, announce, speak } = useA11y();
  const isTa = prefs.lang === 'ta';
  const locale = isTa ? 'ta-IN' : 'en-IN';
  const fmt = (n: number) => new Intl.NumberFormat(locale).format(n);

  const [data, setData] = useState<UdidPayload>(BASE_UDID_PAYLOAD);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('generated3m');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const checkLiveStatus = useCallback(
    async (refresh = false) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/udid${refresh ? '?refresh=1' : ''}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as UdidPayload;
        setData(json);
        if (refresh) {
          announce(
            isTa
              ? `UDID தளம் சரிபார்க்கப்பட்டது (${json.portalReachable ? 'இணைப்பு உள்ளது' : 'காப்புப் பிரதி'}). தரவுத் தேதி: ${json.dataAsOfDate}.`
              : `UDID status checked (${json.portalReachable ? 'portal reachable' : 'offline snapshot'}). Verified data as of ${json.dataAsOfDate}.`
          );
        }
      } catch {
        announce(
          isTa
            ? 'நேரலை நிலை சரிபார்ப்பு தோல்வியடைந்தது; சரிபார்க்கப்பட்ட தரவு காண்பிக்கப்படுகிறது.'
            : 'Live status check failed; displaying verified UDID snapshot.',
          true
        );
      } finally {
        setLoading(false);
      }
    },
    [announce, isTa]
  );

  useEffect(() => {
    checkLiveStatus(false);
  }, [checkLiveStatus]);

  const tnAgg = data.tamilNadu.aggregated;
  const tnSw = data.tamilNadu.statewiseReport;
  const tnPend = data.tamilNadu.pendencySummary;

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  };

  const sortedDistricts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = data.districts.filter((d) => {
      if (!q) return true;
      return d.nameEn.toLowerCase().includes(q) || d.nameTa.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') {
        cmp = bi(a.nameEn, a.nameTa).localeCompare(bi(b.nameEn, b.nameTa), isTa ? 'ta' : 'en');
      } else {
        cmp = a[sortField] - b[sortField];
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data.districts, query, sortField, sortDir, bi, isTa]);

  const topGenerated = useMemo(
    () => [...data.districts].sort((a, b) => b.generated3m - a.generated3m),
    [data.districts]
  );
  const topPending = useMemo(
    () => [...data.districts].sort((a, b) => b.totalPending - a.totalPending),
    [data.districts]
  );

  const maxGen = topGenerated[0]?.generated3m || 1;
  const maxPend = topPending[0]?.totalPending || 1;

  const formatTime = (iso: string) => {
    if (!iso) return isTa ? '23/12/2026 சரிபார்ப்பு' : 'Verified 23/12/2026';
    try {
      return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const speakSummary = () => {
    const msg = isTa
      ? `தமிழ்நாடு UDID புள்ளிவிவரம் (${data.dataAsOfDate} நிலவரப்படி): மொத்த அட்டைகள் ${tnAgg.total}. ஆண் ${tnAgg.male}, பெண் ${tnAgg.female}, பிறர் ${tnAgg.other}. கடந்த 1 ஆண்டில் ${tnSw.generated1Year} அட்டைகள், கடந்த 3 மாதங்களில் ${tnPend.generated3m} அட்டைகள் வழங்கப்பட்டன. மொத்த நிலுவை ${tnPend.totalPending}. சராசரி நாட்கள் ${tnPend.avgDays}. இந்தியா முழுவதும் ${data.allIndia.total} அட்டைகள்.`
      : `Tamil Nadu UDID dashboard figures as of ${data.dataAsOfDate}: Total cards generated ${tnAgg.total}, including ${tnAgg.male} male, ${tnAgg.female} female, and ${tnAgg.other} other. Last 1 year: ${tnSw.generated1Year}. Last 3 months: ${tnPend.generated3m}. Total pending: ${tnPend.totalPending}, average generation time ${tnPend.avgDays} days. All-India total: ${data.allIndia.total}.`;
    speak(msg, prefs.lang);
  };

  const pct = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`;

  return (
    <div>
      <div
        className="callout callout--success"
        role="status"
        aria-live="polite"
        style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}
      >
        <div>
          <p style={{ margin: 0 }}>
            <strong>
              {data.portalReachable
                ? isTa
                  ? 'Swavlamban UDID தளம் இணைப்பில் உள்ளது'
                  : 'Swavlamban UDID Portal Online'
                : isTa
                  ? 'சரிபார்க்கப்பட்ட UDID காப்புப் பிரதி'
                  : 'Verified UDID Snapshot'}
            </strong>{' '}
            • {isTa ? 'தரவுத் தேதி:' : 'Updated Date:'} <strong lang="en">{data.dataAsOfDate}</strong>
          </p>
          <p className="field-hint" style={{ marginTop: '0.25rem' }}>
            {isTa ? 'கடைசியாகச் சரிபார்க்கப்பட்டது:' : 'Last checked:'} {formatTime(data.checkedAt)} •{' '}
            <a href={data.sourceUrls.dashboardChart} target="_blank" rel="noopener noreferrer" lang="en">
              swavlambancard.gov.in/dashboardchart <span className="sr-only">{t('openExternalNote')}</span>
            </a>
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button type="button" className="btn btn--ghost btn--sm" onClick={speakSummary}>
            {t('listenItem')}
          </button>
          <button type="button" className="btn btn--secondary btn--sm" disabled={loading} onClick={() => checkLiveStatus(true)}>
            {loading
              ? isTa
                ? 'சரிபார்க்கிறது…'
                : 'Checking…'
              : isTa
                ? 'நேரலை நிலை சரிபார்'
                : 'Check Live Status'}
          </button>
          {compact && (
            <Link href="/udid-stats" className="btn btn--primary btn--sm">
              {isTa ? 'முழு 38 மாவட்ட UDID டாஷ்போர்டு' : 'Full 38-District UDID Dashboard'}
            </Link>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid--4" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <span className="stat-card__value">{fmt(tnAgg.total)}</span>
          <span className="stat-card__label">
            {isTa ? 'தமிழ்நாடு மொத்த UDID அட்டைகள்' : 'Tamil Nadu Total UDID Cards'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-card__value">{fmt(tnPend.generated3m)}</span>
          <span className="stat-card__label">
            {isTa ? 'கடந்த 3 மாதங்களில் வழங்கப்பட்டவை' : 'Generated in Last 3 Months (TN)'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-card__value">{fmt(tnPend.totalPending)}</span>
          <span className="stat-card__label">
            {isTa ? 'மொத்த நிலுவை விண்ணப்பங்கள் (TN)' : 'Total Pending Applications (TN)'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-card__value">
            {fmt(tnPend.avgDays)} {isTa ? 'நாட்கள்' : 'days'}
          </span>
          <span className="stat-card__label">
            {isTa ? 'சராசரி அட்டை வழங்கும் காலம்' : 'Avg. Card Generation Time (TN)'}
          </span>
        </div>
      </div>

      {compact ? (
        <div className="grid grid--2">
          <div className="card">
            <h3 className="card__title">{isTa ? 'தமிழ்நாடு பாலினப் பகுப்பு' : 'Tamil Nadu Gender Breakdown'}</h3>
            <ul className="bar-list">
              <li className="bar-row">
                <div className="bar-row__head">
                  <span className="bar-row__label">{isTa ? 'ஆண் (Male)' : 'Male'}</span>
                  <span className="bar-row__val">{fmt(tnAgg.male)} ({pct(tnAgg.male, tnAgg.total)})</span>
                </div>
                <div className="bar-track" aria-hidden="true"><div className="bar-fill" style={{ width: pct(tnAgg.male, tnAgg.total) }} /></div>
              </li>
              <li className="bar-row">
                <div className="bar-row__head">
                  <span className="bar-row__label">{isTa ? 'பெண் (Female)' : 'Female'}</span>
                  <span className="bar-row__val">{fmt(tnAgg.female)} ({pct(tnAgg.female, tnAgg.total)})</span>
                </div>
                <div className="bar-track" aria-hidden="true"><div className="bar-fill bar-fill--success" style={{ width: pct(tnAgg.female, tnAgg.total) }} /></div>
              </li>
              <li className="bar-row">
                <div className="bar-row__head">
                  <span className="bar-row__label">{isTa ? 'பிறர் (Other)' : 'Other'}</span>
                  <span className="bar-row__val">{fmt(tnAgg.other)} ({pct(tnAgg.other, tnAgg.total)})</span>
                </div>
                <div className="bar-track" aria-hidden="true"><div className="bar-fill bar-fill--accent" style={{ width: '1%' }} /></div>
              </li>
            </ul>
          </div>
          <div className="card">
            <h3 className="card__title">{isTa ? 'தேசிய & ஆண்டு ஒப்பீடு' : 'All-India & 1-Year Highlights'}</h3>
            <dl className="dl-grid" style={{ gap: '0.65rem' }}>
              <div>
                <dt>{isTa ? 'அகில இந்திய மொத்த UDID அட்டைகள்' : 'All-India Total UDID Cards'}</dt>
                <dd><strong style={{ fontSize: '1.25rem' }}>{fmt(data.allIndia.total)}</strong></dd>
              </div>
              <div>
                <dt>{isTa ? 'தமிழ்நாட்டில் கடந்த 1 ஆண்டில் வழங்கப்பட்டவை' : 'Tamil Nadu Generated in Last 1 Year'}</dt>
                <dd><strong style={{ fontSize: '1.15rem' }}>{fmt(tnSw.generated1Year)}</strong></dd>
              </div>
              <div>
                <dt>{isTa ? 'மாநில அறிக்கை மொத்தம் (Statewise Report)' : 'Statewise Report Total (TN)'}</dt>
                <dd><strong>{fmt(tnSw.totalCards)}</strong></dd>
              </div>
            </dl>
          </div>
        </div>
      ) : (
        <>
          {/* Additional National & 1-Year Strip */}
          <div className="grid grid--3" style={{ marginBottom: '1.75rem' }}>
            <div className="card">
              <h2 className="card__title">{isTa ? 'அகில இந்திய மொத்தம்' : 'All-India Total Generated'}</h2>
              <p style={{ fontSize: '1.85rem', fontWeight: 700, margin: 0, color: 'var(--primary)' }}>{fmt(data.allIndia.total)}</p>
              <p className="field-hint">
                {isTa ? 'ஆண்' : 'Male'}: {fmt(data.allIndia.male)} • {isTa ? 'பெண்' : 'Female'}: {fmt(data.allIndia.female)} • {isTa ? 'பிறர்' : 'Other'}: {fmt(data.allIndia.other)}
              </p>
              <p className="field-hint">{bi(data.allIndia.noteEn, data.allIndia.noteTa)}</p>
            </div>
            <div className="card">
              <h2 className="card__title">{isTa ? 'தமிழ்நாடு 1-ஆண்டு சாதனை' : 'TN Generated (Last 1 Year)'}</h2>
              <p style={{ fontSize: '1.85rem', fontWeight: 700, margin: 0, color: 'var(--success)' }}>{fmt(tnSw.generated1Year)}</p>
              <p className="field-hint">
                {isTa ? 'மாநில அறிக்கை மொத்தம்:' : 'Statewise Report total:'} {fmt(tnSw.totalCards)}
              </p>
            </div>
            <div className="card">
              <h2 className="card__title">{isTa ? 'தமிழ்நாடு நிலுவை காலப் பகுப்பு' : 'TN Pendency Aging'}</h2>
              <ul className="bar-list">
                <li className="bar-row">
                  <div className="bar-row__head">
                    <span className="bar-row__label">{isTa ? '≤ 3 மாதங்கள்' : 'Up to 3 months'}</span>
                    <span className="bar-row__val">{fmt(tnPend.upTo3m)}</span>
                  </div>
                  <div className="bar-track" aria-hidden="true"><div className="bar-fill bar-fill--success" style={{ width: pct(tnPend.upTo3m, tnPend.totalPending) }} /></div>
                </li>
                <li className="bar-row">
                  <div className="bar-row__head">
                    <span className="bar-row__label">{isTa ? '3–6 மாதங்கள்' : '3–6 months'}</span>
                    <span className="bar-row__val">{fmt(tnPend.threeTo6m)}</span>
                  </div>
                  <div className="bar-track" aria-hidden="true"><div className="bar-fill bar-fill--accent" style={{ width: pct(tnPend.threeTo6m, tnPend.totalPending) }} /></div>
                </li>
                <li className="bar-row">
                  <div className="bar-row__head">
                    <span className="bar-row__label">{isTa ? '> 6 மாதங்கள்' : 'More than 6 months'}</span>
                    <span className="bar-row__val">{fmt(tnPend.over6m)}</span>
                  </div>
                  <div className="bar-track" aria-hidden="true"><div className="bar-fill bar-fill--danger" style={{ width: pct(tnPend.over6m, tnPend.totalPending) }} /></div>
                </li>
              </ul>
            </div>
          </div>

          {/* All 38 Districts Ranked Charts */}
          <div className="grid grid--2" style={{ marginBottom: '2rem', alignItems: 'start' }}>
            <section className="card" aria-labelledby="top-gen-heading">
              <h2 id="top-gen-heading" className="card__title">
                {isTa
                  ? 'அனைத்து 38 மாவட்டங்கள் — UDID அட்டைகள் வழங்கியவை (கடந்த 3 மாதங்கள்)'
                  : 'Top 38 Districts by UDID Cards Generated (Last 3 Months)'}
              </h2>
              <ul className="bar-list">
                {topGenerated.map((d, idx) => (
                  <li key={d.districtId} className="bar-row">
                    <div className="bar-row__head">
                      <span className="bar-row__label">
                        {idx + 1}. {bi(d.nameEn, d.nameTa)}
                      </span>
                      <span className="bar-row__val">{fmt(d.generated3m)}</span>
                    </div>
                    <div className="bar-track" aria-hidden="true">
                      <div
                        className="bar-fill bar-fill--success"
                        style={{ width: `${Math.max(d.generated3m > 0 ? 1.5 : 0, (d.generated3m / maxGen) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card" aria-labelledby="top-pend-heading">
              <h2 id="top-pend-heading" className="card__title">
                {isTa
                  ? 'அனைத்து 38 மாவட்டங்கள் — நிலுவை விண்ணப்பங்கள்'
                  : 'Top 38 Districts by Pending Applications'}
              </h2>
              <ul className="bar-list">
                {topPending.map((d, idx) => (
                  <li key={d.districtId} className="bar-row">
                    <div className="bar-row__head">
                      <span className="bar-row__label">
                        {idx + 1}. {bi(d.nameEn, d.nameTa)}
                      </span>
                      <span className="bar-row__val">{fmt(d.totalPending)}</span>
                    </div>
                    <div className="bar-track" aria-hidden="true">
                      <div
                        className="bar-fill bar-fill--danger"
                        style={{ width: `${Math.max(d.totalPending > 0 ? 1.5 : 0, (d.totalPending / maxPend) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Searchable, Sortable 38-District Table */}
          <section aria-labelledby="udid-table-heading">
            <div className="section-header">
              <div>
                <h2 id="udid-table-heading">
                  {isTa ? 'அனைத்து 38 மாவட்ட UDID நிலுவை & வழங்கல் அட்டவணை' : 'All 38 Districts UDID Pendency & Generation Report'}
                </h2>
                <p>
                  {isTa
                    ? 'ஆதாரம்: swavlambancard.gov.in/Pendencyreport (தலைப்பு வரிசையைத் தட்டி வரிசைப்படுத்தலாம்).'
                    : 'Source: swavlambancard.gov.in/Pendencyreport (click any column header to sort).'}
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <a href={data.sourceUrls.pendencyReport} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                  {isTa ? 'அசல் நிலுவை அறிக்கை' : 'Official Pendency Report'}
                </a>
                <a href={data.sourceUrls.statewiseReport} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                  {isTa ? 'மாநில அறிக்கை' : 'Official Statewise Chart'}
                </a>
              </div>
            </div>

            <div className="filter-bar" role="search">
              <div className="form-group">
                <label htmlFor="udid-dist-search" className="form-label">
                  {isTa ? 'மாவட்டப் பெயரைத் தேடுக (தமிழ்/ஆங்கிலம்)' : 'Filter district table (Tamil or English)'}
                </label>
                <input
                  id="udid-dist-search"
                  type="search"
                  className="form-control"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isTa ? 'எ.கா., சேலம், Chennai, திருவண்ணாமலை…' : 'e.g., Salem, சென்னை, Madurai…'}
                  autoComplete="off"
                />
              </div>
            </div>

            <p className="results-summary" aria-live="polite">
              {isTa
                ? `38 மாவட்டங்களில் ${sortedDistricts.length} காண்பிக்கப்படுகின்றன`
                : `Showing ${sortedDistricts.length} of 38 districts`}
            </p>

            <div className="table-wrap">
              <table className="data-table">
                <caption>
                  {isTa
                    ? `தமிழ்நாடு 38 மாவட்ட UDID நிலுவை மற்றும் வழங்கல் புள்ளிவிவரம் (${data.dataAsOfDate})`
                    : `Tamil Nadu 38-District UDID Pendency & Generation Figures (as of ${data.dataAsOfDate})`}
                </caption>
                <thead>
                  <tr>
                    <th scope="col" aria-sort={sortField === 'name' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                      <button type="button" className="sort-btn" onClick={() => toggleSort('name')}>
                        {isTa ? 'மாவட்டம்' : 'District'} {sortField === 'name' ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                      </button>
                    </th>
                    <th scope="col">{isTa ? '≤ 3 மா.' : '≤3m'}</th>
                    <th scope="col">{isTa ? '3–6 மா.' : '3–6m'}</th>
                    <th scope="col">{isTa ? '> 6 மா.' : '>6m'}</th>
                    <th scope="col" aria-sort={sortField === 'totalPending' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                      <button type="button" className="sort-btn" onClick={() => toggleSort('totalPending')}>
                        {isTa ? 'மொத்த நிலுவை' : 'Total Pending'} {sortField === 'totalPending' ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                      </button>
                    </th>
                    <th scope="col" aria-sort={sortField === 'generated3m' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                      <button type="button" className="sort-btn" onClick={() => toggleSort('generated3m')}>
                        {isTa ? 'வழங்கியது (3 மா.)' : 'Generated (3m)'} {sortField === 'generated3m' ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                      </button>
                    </th>
                    <th scope="col" aria-sort={sortField === 'avgDays' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                      <button type="button" className="sort-btn" onClick={() => toggleSort('avgDays')}>
                        {isTa ? 'சராசரி நாட்கள்' : 'Avg Days'} {sortField === 'avgDays' ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedDistricts.map((d) => (
                    <tr key={d.districtId}>
                      <th scope="row">
                        {bi(d.nameEn, d.nameTa)}{' '}
                        <span style={{ fontWeight: 400, color: 'var(--text-muted)' }} lang={isTa ? 'en' : 'ta'}>
                          ({isTa ? d.nameEn : d.nameTa})
                        </span>
                      </th>
                      <td>{fmt(d.upTo3m)}</td>
                      <td>{fmt(d.threeTo6m)}</td>
                      <td>{fmt(d.over6m)}</td>
                      <td><strong>{fmt(d.totalPending)}</strong></td>
                      <td><strong>{fmt(d.generated3m)}</strong></td>
                      <td>{fmt(d.avgDays)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="callout" style={{ marginTop: '1.25rem' }}>
              <p>
                {isTa
                  ? 'குறிப்பு: swavlambancard.gov.in/dashboardchart ஒரு Angular உலாவி செயலி என்பதால், அனைத்து 38 மாவட்டங்களின் சரிபார்க்கப்பட்ட புள்ளிவிவரங்கள் (23/12/2026 நிலவரம்) இங்கு எளிய HTML அட்டவணையாக வழங்கப்படுகின்றன. “நேரலை நிலை சரிபார்” பொத்தான் அசல் தளத்தின் இணைப்பு நிலையை நேரடியாகச் சரிபார்க்கும்.'
                  : 'Note: Because swavlambancard.gov.in/dashboardchart is a client-rendered Angular application, verified figures as of 23/12/2026 across all 38 districts are presented here as accessible semantic HTML charts and a sortable table. Use “Check Live Status” to verify upstream portal reachability in real time.'}
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
