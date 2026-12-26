'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useA11y } from '@/context/A11yContext';

interface UnitOption {
  id: string;
  unitName: string;
  unitType: 'district' | 'city' | 'railway';
  stationCount: number;
  stationEmailCount: number;
  officerCount: number;
}

interface StationRow {
  unitName: string;
  unitType: string;
  subDivision: string;
  station: string;
  officer: string;
  landline: string;
  mobile: string;
  email: string;
}

interface OfficerRow {
  unitName: string;
  unitType: string;
  rank: string;
  officer: string;
  place: string;
  contact: string;
  email: string;
}

interface PoliceApiResponse {
  sourceUrl: string;
  fetchedAt: string;
  totals: {
    units: number;
    districts: number;
    cities: number;
    railways: number;
    officers: number;
    officersWithEmail: number;
    stations: number;
    stationsWithEmail: number;
  };
  tab: 'stations' | 'officers';
  unitOptions: UnitOption[];
  totalRecords: number;
  withEmailCount: number;
  totalPages: number;
  page: number;
  limit: number;
  rows: (StationRow | OfficerRow)[];
}

const PAGE_SIZES = [10, 20, 50, 100];

export function PoliceDirectory() {
  const { prefs, t, announce } = useA11y();
  const isTa = prefs.lang === 'ta';
  const locale = isTa ? 'ta-IN' : 'en-IN';
  const fmt = (n: number) => new Intl.NumberFormat(locale).format(n);

  const searchParams = useSearchParams();
  const initialUnit = searchParams.get('unit') || '';

  const [tab, setTab] = useState<'stations' | 'officers'>('stations');
  const [unitType, setUnitType] = useState<'all' | 'district' | 'city' | 'railway'>('all');
  const [unit, setUnit] = useState(initialUnit);
  const [query, setQuery] = useState('');
  const [onlyEmail, setOnlyEmail] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [loading, setLoading] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [data, setData] = useState<PoliceApiResponse | null>(null);

  useEffect(() => {
    if (initialUnit) {
      setUnit(initialUnit);
      setPage(1);
    }
  }, [initialUnit]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        tab,
        type: unitType,
        page: String(page),
        limit: String(limit)
      });
      if (unit) params.set('unit', unit);
      if (query.trim()) params.set('q', query.trim());
      if (onlyEmail) params.set('onlyEmail', '1');

      const res = await fetch(`/api/police?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as PoliceApiResponse;
      setData(json);
    } catch {
      announce(
        isTa ? 'காவல் நிலையத் தரவைப் பெற இயலவில்லை.' : 'Unable to load police directory.',
        true
      );
    } finally {
      setLoading(false);
    }
  }, [tab, unitType, unit, query, onlyEmail, page, limit, announce, isTa]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      announce(isTa ? `${email} நகலெடுக்கப்பட்டது.` : `Copied ${email} to clipboard.`);
      window.setTimeout(() => setCopiedEmail((prev) => (prev === email ? null : prev)), 2000);
    } catch {
      announce(email);
    }
  };

  const downloadCsv = () => {
    const params = new URLSearchParams({ tab, type: unitType, format: 'csv' });
    if (unit) params.set('unit', unit);
    if (query.trim()) params.set('q', query.trim());
    if (onlyEmail) params.set('onlyEmail', '1');
    const a = document.createElement('a');
    a.href = `/api/police?${params.toString()}`;
    a.download = tab === 'officers' ? 'tn-police-officers-emails.csv' : 'tn-police-station-emails.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    announce(isTa ? 'காவல் நிலைய CSV பதிவிறக்கம் தொடங்கியது.' : 'Police directory CSV download started.');
  };

  const resetAll = () => {
    setUnitType('all');
    setUnit('');
    setQuery('');
    setOnlyEmail(false);
    setPage(1);
    setLimit(20);
    announce(isTa ? 'வடிகட்டிகள் மீட்டமைக்கப்பட்டன.' : 'Police filters reset.');
  };

  const buildPages = (current: number, total: number): (number | 'ellipsis')[] => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 4) return [1, 2, 3, 4, 5, 'ellipsis', total];
    if (current >= total - 3) return [1, 'ellipsis', total - 4, total - 3, total - 2, total - 1, total];
    return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total];
  };

  return (
    <div>
      {/* Emergency quick strip */}
      <div className="callout callout--danger" role="region" aria-label={isTa ? 'அவசர காவல் உதவி எண்கள்' : 'Emergency police helplines'}>
        <p style={{ margin: 0 }}>
          <strong>{isTa ? 'அவசர உதவி:' : 'Emergency:'}</strong>{' '}
          <a href="tel:112" lang="en"><strong>112</strong></a> ({isTa ? 'ஒருங்கிணைந்த அவசர எண்' : 'National Emergency'}) •{' '}
          <a href="tel:100" lang="en"><strong>100</strong></a> ({isTa ? 'காவல்துறை' : 'Police'}) •{' '}
          <a href="tel:181" lang="en"><strong>181</strong></a> ({isTa ? 'மகளிர் உதவி' : 'Women Helpline'}) •{' '}
          <a href="tel:18004250111" lang="en"><strong>1800-425-0111</strong></a> ({isTa ? 'மாற்றுத்திறனாளி நல உதவி' : 'Disability Helpline'})
        </p>
      </div>

      {/* KPI summary */}
      {data && (
        <div className="grid grid--4" style={{ marginBottom: '1.5rem' }}>
          <div className="stat-card">
            <span className="stat-card__value">{fmt(data.totals.units)}</span>
            <span className="stat-card__label">
              {isTa
                ? `காவல் பிரிவுகள் (${data.totals.districts} மாவட்டம், ${data.totals.cities} மாநகரம், ${data.totals.railways} இரயில்வே)`
                : `Units (${data.totals.districts} Districts, ${data.totals.cities} Cities, ${data.totals.railways} Railways)`}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-card__value">{fmt(data.totals.stations)}</span>
            <span className="stat-card__label">
              {isTa ? 'மொத்த காவல் நிலையங்கள்' : 'Total Police Stations'}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-card__value">{fmt(data.totals.stationsWithEmail)}</span>
            <span className="stat-card__label">
              {isTa ? 'மின்னஞ்சல் உள்ள நிலையங்கள்' : 'Station Email IDs Listed'}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-card__value">{fmt(data.totals.officersWithEmail)}</span>
            <span className="stat-card__label">
              {isTa ? 'உயர் அதிகாரிகள் மின்னஞ்சல்' : 'Senior Officer Email IDs'}
            </span>
          </div>
        </div>
      )}

      {/* Tabs: Police Stations vs Senior Officers */}
      <div className="pill-row" role="tablist" aria-label={isTa ? 'பட்டியல் பிரிவு' : 'Directory view'}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'stations'}
          className="pill-btn"
          aria-pressed={tab === 'stations'}
          onClick={() => { setTab('stations'); setPage(1); }}
        >
          {isTa
            ? `காவல் நிலையங்கள் (${data ? fmt(data.totals.stations) : '1,807'})`
            : `Police Stations (${data ? fmt(data.totals.stations) : '1,807'})`}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'officers'}
          className="pill-btn"
          aria-pressed={tab === 'officers'}
          onClick={() => { setTab('officers'); setPage(1); }}
        >
          {isTa
            ? `உயர் அதிகாரிகள் / SP / COP / DSP (${data ? fmt(data.totals.officers) : '676'})`
            : `Senior Officers / SP / COP / DSP (${data ? fmt(data.totals.officers) : '676'})`}
        </button>
      </div>

      {/* Unit type filter pills */}
      <div className="pill-row" role="group" aria-label={isTa ? 'பிரிவு வகை' : 'Filter by unit type'}>
        {[
          { id: 'all', en: 'All 48 Units', ta: 'அனைத்து 48 பிரிவுகள்' },
          { id: 'district', en: '37 Districts', ta: '37 மாவட்டங்கள்' },
          { id: 'city', en: '9 City Commissionerates', ta: '9 மாநகரங்கள்' },
          { id: 'railway', en: '2 Railways', ta: '2 இரயில்வே' }
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className="pill-btn"
            aria-pressed={unitType === item.id}
            onClick={() => {
              setUnitType(item.id as 'all' | 'district' | 'city' | 'railway');
              setUnit('');
              setPage(1);
            }}
          >
            {isTa ? item.ta : item.en}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="agg-filter-bar" role="search">
        <div className="form-group">
          <label htmlFor="police-unit" className="form-label">
            {isTa ? 'மாவட்டம் / மாநகரம் / இரயில்வே' : 'District / City / Railway Unit'}
          </label>
          <select
            id="police-unit"
            className="form-control"
            value={unit}
            onChange={(e) => { setUnit(e.target.value); setPage(1); }}
          >
            <option value="">{isTa ? 'அனைத்துப் பிரிவுகள்' : 'All Units'}</option>
            {(data?.unitOptions || []).map((u) => (
              <option key={u.id} value={u.unitName}>
                {u.unitName} ({tab === 'stations' ? `${u.stationCount}` : `${u.officerCount}`})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="police-search" className="form-label">
            {isTa ? 'நிலையம், மின்னஞ்சல், அதிகாரி அல்லது எண் தேடுக' : 'Search station, email ID, officer or phone'}
          </label>
          <input
            id="police-search"
            type="search"
            className="form-control"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder={isTa ? 'எ.கா., sho.avadi, Madurai, AWPS, 044…' : 'e.g., sho.avadi, Madurai, AWPS, 044…'}
            autoComplete="off"
          />
        </div>

        <div className="form-group" style={{ justifyContent: 'center' }}>
          <label className="switch-row">
            <input
              type="checkbox"
              checked={onlyEmail}
              onChange={(e) => { setOnlyEmail(e.target.checked); setPage(1); }}
            />
            <span>{isTa ? 'மின்னஞ்சல் உள்ளவை மட்டும்' : 'Show only entries with Email ID'}</span>
          </label>
        </div>

        <div className="agg-filter-actions">
          <button type="button" className="btn btn--secondary" onClick={resetAll}>RESET</button>
          <button type="button" className="btn btn--gold" onClick={downloadCsv}>
            {isTa ? 'CSV பதிவிறக்கு' : 'Download CSV'}
          </button>
        </div>
      </div>

      {data && (
        <>
          <p className="results-summary" aria-live="polite">
            {isTa
              ? `மொத்தப் பதிவுகள்: ${fmt(data.totalRecords)} (மின்னஞ்சல் உள்ளவை: ${fmt(data.withEmailCount)}) | பக்கம் ${data.page} / ${data.totalPages}`
              : `Showing ${fmt(data.totalRecords)} records (${fmt(data.withEmailCount)} with email ID) | Page ${data.page} of ${data.totalPages}`}
            {' • '}
            <a href={data.sourceUrl} target="_blank" rel="noopener noreferrer" lang="en">
              police.tn.gov.in <span className="sr-only">{t('openExternalNote')}</span>
            </a>
          </p>

          <div className="table-wrap" style={{ opacity: loading ? 0.65 : 1 }}>
            {tab === 'stations' ? (
              <table className="data-table">
                <caption>
                  {isTa ? 'தமிழ்நாடு காவல் நிலையங்கள் மற்றும் மின்னஞ்சல் பட்டியல்' : 'Tamil Nadu Police Stations & Email Directory'}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{isTa ? 'மாவட்டம் / பிரிவு' : 'District / Unit'}</th>
                    <th scope="col">{isTa ? 'காவல் நிலையம்' : 'Police Station'}</th>
                    <th scope="col">{isTa ? 'அதிகாரி பெயர்' : 'Officer Name'}</th>
                    <th scope="col">{isTa ? 'தொலைபேசி / அலைபேசி' : 'Landline / Mobile'}</th>
                    <th scope="col">{isTa ? 'மின்னஞ்சல் (Email ID)' : 'Email ID'}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.length === 0 ? (
                    <tr><td colSpan={5}>{isTa ? 'பொருந்தும் காவல் நிலையங்கள் இல்லை.' : 'No police stations match your search.'}</td></tr>
                  ) : (
                    (data.rows as StationRow[]).map((r, i) => (
                      <tr key={`${r.unitName}-${r.station}-${i}`}>
                        <td>
                          <strong>{r.unitName}</strong>
                          {r.subDivision && <div className="field-hint">{r.subDivision.replace(/ POLICE STATIONS$/i, '')}</div>}
                        </td>
                        <td><strong>{r.station}</strong></td>
                        <td>{r.officer || '—'}</td>
                        <td lang="en">
                          {r.landline && <div><a href={`tel:${r.landline.replace(/[^0-9+]/g, '')}`}>{r.landline}</a></div>}
                          {r.mobile && <div><a href={`tel:${r.mobile.replace(/[^0-9+]/g, '')}`}>{r.mobile}</a></div>}
                          {!r.landline && !r.mobile && '—'}
                        </td>
                        <td>
                          {r.email && r.email.includes('@') ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
                              <a href={`mailto:${r.email}`} lang="en" style={{ wordBreak: 'break-all' }}>{r.email}</a>
                              <button
                                type="button"
                                className="btn btn--ghost btn--sm"
                                style={{ minHeight: '30px', padding: '0.15rem 0.5rem', fontSize: '0.78rem' }}
                                aria-label={isTa ? `${r.email} நகலெடு` : `Copy ${r.email}`}
                                onClick={() => copyEmail(r.email)}
                              >
                                {copiedEmail === r.email ? (isTa ? 'நகலானது' : 'Copied') : isTa ? 'நகல்' : 'Copy'}
                              </button>
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <table className="data-table">
                <caption>
                  {isTa ? 'தமிழ்நாடு காவல்துறை உயர் அதிகாரிகள் பட்டியல்' : 'Tamil Nadu Senior Police Officers & Email Directory'}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{isTa ? 'மாவட்டம் / பிரிவு' : 'District / Unit'}</th>
                    <th scope="col">{isTa ? 'பதவி' : 'Rank / Role'}</th>
                    <th scope="col">{isTa ? 'அதிகாரி பெயர்' : 'Officer Name'}</th>
                    <th scope="col">{isTa ? 'தொடர்பு எண்' : 'Contact Number'}</th>
                    <th scope="col">{isTa ? 'மின்னஞ்சல் (Email ID)' : 'Email ID'}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.length === 0 ? (
                    <tr><td colSpan={5}>{isTa ? 'பொருந்தும் அதிகாரிகள் இல்லை.' : 'No officers match your search.'}</td></tr>
                  ) : (
                    (data.rows as OfficerRow[]).map((o, i) => (
                      <tr key={`${o.unitName}-${o.officer}-${i}`}>
                        <td><strong>{o.unitName}</strong>{o.place && <div className="field-hint">{o.place}</div>}</td>
                        <td>{o.rank || '—'}</td>
                        <td><strong>{o.officer}</strong></td>
                        <td lang="en">{o.contact || '—'}</td>
                        <td>
                          {o.email && o.email.includes('@') ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
                              <a href={`mailto:${o.email}`} lang="en" style={{ wordBreak: 'break-all' }}>{o.email}</a>
                              <button
                                type="button"
                                className="btn btn--ghost btn--sm"
                                style={{ minHeight: '30px', padding: '0.15rem 0.5rem', fontSize: '0.78rem' }}
                                onClick={() => copyEmail(o.email)}
                              >
                                {copiedEmail === o.email ? (isTa ? 'நகலானது' : 'Copied') : isTa ? 'நகல்' : 'Copy'}
                              </button>
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>

          <div className="pagination-bar" role="navigation" aria-label={isTa ? 'பக்க வழிசெலுத்தல்' : 'Pagination'}>
            <div className="pagination-bar__size">
              <label htmlFor="police-page-size" className="form-label" style={{ margin: 0 }}>
                {isTa ? 'ஒரு பக்கத்திற்கு பதிவுகள்:' : 'Rows per page:'}
              </label>
              <select
                id="police-page-size"
                className="form-control"
                style={{ width: 'auto', minHeight: '40px', paddingBlock: '0.3rem' }}
                value={limit}
                onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
              >
                {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="pagination-bar__pages">
              <button
                type="button"
                className="page-btn page-btn--nav"
                disabled={data.page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {isTa ? '« முந்தையது' : '« Previous'}
              </button>
              {buildPages(data.page, data.totalPages).map((item, idx) =>
                item === 'ellipsis' ? (
                  <span key={`e-${idx}`} className="page-ellipsis" aria-hidden="true">…</span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    className={`page-btn${item === data.page ? ' is-active' : ''}`}
                    aria-current={item === data.page ? 'page' : undefined}
                    disabled={loading}
                    onClick={() => setPage(item)}
                  >
                    {item}
                  </button>
                )
              )}
              <button
                type="button"
                className="page-btn page-btn--nav"
                disabled={data.page >= data.totalPages || loading}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              >
                {isTa ? 'அடுத்தது »' : 'Next »'}
              </button>
            </div>
          </div>

          <p className="field-hint" style={{ marginTop: '0.85rem' }}>
            {isTa
              ? 'குறிப்பு: சில அதிகாரப்பூர்வ மின்னஞ்சல் முகவரிகள் அசல் police.tn.gov.in பதிவிலிருந்து அப்படியே வழங்கப்பட்டுள்ளன.'
              : 'Note: Official email IDs are preserved verbatim from police.tn.gov.in/citizenportal/contact-us/dist.'}
          </p>
        </>
      )}
    </div>
  );
}
