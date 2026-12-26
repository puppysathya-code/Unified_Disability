'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useA11y } from '@/context/A11yContext';

interface AggRow {
  stateName: string;
  districtName: string;
  disability: string;
  ageGroup: string;
  male: number;
  female: number;
  other: number;
  total: number;
}

interface AggResponse {
  source: 'live' | 'snapshot';
  fetchedAt: string;
  dataAsOfDate: string;
  sourceUrl: string;
  totalRecords: number;
  totalPages: number;
  page: number;
  limit: number;
  totals: { male: number; female: number; other: number; total: number };
  options: {
    districts: string[];
    disabilities: string[];
    ageGroups: string[];
  };
  topDisabilities: { name: string; count: number }[];
  rows: AggRow[];
}

const PAGE_SIZE_OPTIONS = [5, 10, 15, 20, 50, 100];

export function UdidAggregatedExplorer() {
  const { prefs, announce } = useA11y();
  const isTa = prefs.lang === 'ta';
  const locale = isTa ? 'ta-IN' : 'en-IN';
  const fmt = (n: number) => new Intl.NumberFormat(locale).format(n);

  const [district, setDistrict] = useState('');
  const [disability, setDisability] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [csvReadyUrl, setCsvReadyUrl] = useState<string | null>(null);
  const [data, setData] = useState<AggResponse | null>(null);

  const loadPage = useCallback(
    async (opts?: { refresh?: boolean; targetPage?: number; targetLimit?: number; targetDistrict?: string; targetDisability?: string; targetAge?: string }) => {
      const p = opts?.targetPage ?? page;
      const lim = opts?.targetLimit ?? limit;
      const dist = opts?.targetDistrict ?? district;
      const dis = opts?.targetDisability ?? disability;
      const age = opts?.targetAge ?? ageGroup;

      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(p),
          limit: String(lim)
        });
        if (dist) params.set('district', dist);
        if (dis) params.set('disability', dis);
        if (age) params.set('ageGroup', age);
        if (opts?.refresh) params.set('refresh', '1');

        const res = await fetch(`/api/udid-aggregated?${params.toString()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as AggResponse;
        setData(json);

        if (opts?.refresh) {
          announce(
            isTa
              ? `நேரலைத் தரவு புதுப்பிக்கப்பட்டது (${json.totalRecords} பதிவுகள், ${json.source === 'live' ? 'நேரலை API' : 'காப்புப் பிரதி'}).`
              : `Aggregated data refreshed (${json.totalRecords} records, ${json.source === 'live' ? 'live API' : 'verified snapshot'}).`
          );
        }
      } catch {
        announce(
          isTa ? 'அட்டவணைத் தரவைப் பெற இயலவில்லை.' : 'Unable to load aggregated UDID table.',
          true
        );
      } finally {
        setLoading(false);
      }
    },
    [page, limit, district, disability, ageGroup, announce, isTa]
  );

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  const handleReset = () => {
    setDistrict('');
    setDisability('');
    setAgeGroup('');
    setPage(1);
    setLimit(10);
    setCsvReadyUrl(null);
    announce(isTa ? 'வடிகட்டிகள் மீட்டமைக்கப்பட்டன.' : 'Filters reset to all Tamil Nadu records.');
  };

  const handleGenerateCsv = () => {
    const params = new URLSearchParams({ format: 'csv' });
    if (district) params.set('district', district);
    if (disability) params.set('disability', disability);
    if (ageGroup) params.set('ageGroup', ageGroup);
    const url = `/api/udid-aggregated?${params.toString()}`;
    setCsvReadyUrl(url);
    // Trigger download immediately like Swavlamban CSV export
    const a = document.createElement('a');
    a.href = url;
    a.download = district
      ? `udid-tamil-nadu-${district.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`
      : 'udid-tamil-nadu-aggregated-data.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    announce(isTa ? 'CSV கோப்பு பதிவிறக்கம் செய்யப்படுகிறது.' : 'CSV file download started.');
  };

  // Build pagination window matching official style: « Previous  1  2  3  4  5  ...  376  Next »
  const buildPageNumbers = (current: number, total: number): (number | 'ellipsis')[] => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const items: (number | 'ellipsis')[] = [];
    if (current <= 4) {
      items.push(1, 2, 3, 4, 5, 'ellipsis', total);
    } else if (current >= total - 3) {
      items.push(1, 'ellipsis', total - 4, total - 3, total - 2, total - 1, total);
    } else {
      items.push(1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total);
    }
    return items;
  };

  const maxDisCount = data?.topDisabilities[0]?.count || 1;

  return (
    <section className="section" aria-labelledby="agg-explorer-heading" style={{ paddingTop: '2.25rem' }}>
      <div className="section-header">
        <div>
          <h2 id="agg-explorer-heading">
            {isTa
              ? 'UDID தொகுக்கப்பட்ட தரவு அட்டவணை (மாவட்டம் × மாற்றுத்திறன் × வயது × பாலினம்)'
              : 'UDID Aggregated Data Explorer (District × Disability × Age Group × Gender)'}
          </h2>
          <p>
            {isTa
              ? 'swavlambancard.gov.in/dashboardchart தளத்தின் முழுமையான 3,755 தமிழ்நாடு பதிவுகள் (RESET, Generate CSV & பக்கமாக்கல் வசதியுடன்).'
              : 'Complete 3,755 verified Tamil Nadu rows from swavlambancard.gov.in/dashboardchart with District, Disability & Age filters, RESET, CSV export, and accessible pagination.'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          disabled={loading}
          onClick={() => loadPage({ refresh: true })}
        >
          {loading
            ? isTa
              ? 'புதுப்பிக்கிறது…'
              : 'Refreshing…'
            : isTa
              ? 'நேரலைத் தரவைப் புதுப்பி'
              : 'Refresh Live API'}
        </button>
      </div>

      {/* Exact Filter Bar matching user screenshot + accessible extras */}
      <div className="agg-filter-bar" role="search" aria-label={isTa ? 'UDID தரவு வடிகட்டி' : 'UDID Aggregated Data Filters'}>
        <div className="form-group">
          <label htmlFor="agg-state" className="form-label">
            {isTa ? 'மாநிலம் / யூனியன் பிரதேசம் *' : 'State / UTs *'}
          </label>
          <select id="agg-state" className="form-control" value="Tamil Nadu" disabled aria-readonly="true">
            <option value="Tamil Nadu">Tamil Nadu (தமிழ்நாடு)</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="agg-district" className="form-label">
            {isTa ? 'மாவட்டம் *' : 'District *'}
          </label>
          <select
            id="agg-district"
            className="form-control"
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setPage(1);
              setCsvReadyUrl(null);
            }}
          >
            <option value="">{isTa ? 'மாவட்டத்தைத் தேர்ந்தெடுக்கவும் (அனைத்து 38)' : 'Choose District (All 38)'}</option>
            {(data?.options.districts || []).map((dist) => (
              <option key={dist} value={dist}>{dist}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="agg-disability" className="form-label">
            {isTa ? 'மாற்றுத்திறன் வகை' : 'Disability Type'}
          </label>
          <select
            id="agg-disability"
            className="form-control"
            value={disability}
            onChange={(e) => {
              setDisability(e.target.value);
              setPage(1);
              setCsvReadyUrl(null);
            }}
          >
            <option value="">{isTa ? 'அனைத்து வகைகளும்' : 'All Disabilities'}</option>
            {(data?.options.disabilities || []).map((dis) => (
              <option key={dis} value={dis}>{dis}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="agg-age" className="form-label">
            {isTa ? 'வயதுப் பிரிவு' : 'Age Group'}
          </label>
          <select
            id="agg-age"
            className="form-control"
            value={ageGroup}
            onChange={(e) => {
              setAgeGroup(e.target.value);
              setPage(1);
              setCsvReadyUrl(null);
            }}
          >
            <option value="">{isTa ? 'அனைத்து வயதுப் பிரிவுகள்' : 'All Age Groups'}</option>
            {(data?.options.ageGroups || []).map((ag) => (
              <option key={ag} value={ag}>{ag}</option>
            ))}
          </select>
        </div>

        <div className="agg-filter-actions">
          <button type="button" className="btn btn--secondary" onClick={handleReset}>
            RESET
          </button>
          <button type="button" className="btn btn--gold" onClick={handleGenerateCsv}>
            {isTa ? 'CSV பதிவிறக்கு (Generate CSV)' : 'Generate CSV'}
          </button>
        </div>
      </div>

      {csvReadyUrl && (
        <div className="callout callout--success" role="status" style={{ marginBottom: '1rem' }}>
          <p style={{ margin: 0 }}>
            {isTa ? 'CSV கோப்பு தயார்:' : 'CSV ready:'}{' '}
            <a href={csvReadyUrl} download>
              {isTa ? 'மீண்டும் பதிவிறக்கம் செய்ய இங்கே கிளிக் செய்யவும்' : 'Click here if download did not start automatically'}
            </a>
          </p>
        </div>
      )}

      {data && (
        <>
          <p className="results-summary" aria-live="polite">
            {isTa
              ? `மொத்த பதிவுகள்: ${fmt(data.totalRecords)} | பக்கம் ${data.page} / ${data.totalPages} | தரவுத் தேதி: ${data.dataAsOfDate} (${data.source === 'live' ? 'நேரலை API' : 'சரிபார்க்கப்பட்ட பதிவு'})`
              : `Total records: ${fmt(data.totalRecords)} | Page ${data.page} of ${data.totalPages} | Data as of: ${data.dataAsOfDate} (${data.source === 'live' ? 'live API' : 'verified snapshot'})`}
          </p>

          {/* Exact Data Table matching user screenshot */}
          <div className="table-wrap" style={{ opacity: loading ? 0.65 : 1 }}>
            <table className="data-table agg-table">
              <caption>
                {isTa
                  ? `தமிழ்நாடு UDID தொகுக்கப்பட்ட தரவு${district ? ` — ${district}` : ' — அனைத்து 38 மாவட்டங்கள்'}`
                  : `Tamil Nadu UDID Aggregated Data${district ? ` — ${district}` : ' — All 38 Districts'}`}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{isTa ? 'மாநிலம்' : 'State Name'}</th>
                  <th scope="col">{isTa ? 'மாவட்டம்' : 'District Name'}</th>
                  <th scope="col">{isTa ? 'மாற்றுத்திறன் வகை' : 'Disability'}</th>
                  <th scope="col">{isTa ? 'வயதுப் பிரிவு' : 'Age Group'}</th>
                  <th scope="col">{isTa ? 'ஆண்' : 'Male'}</th>
                  <th scope="col">{isTa ? 'பெண்' : 'Female'}</th>
                  <th scope="col">{isTa ? 'பிறர்' : 'Other'}</th>
                  <th scope="col">{isTa ? 'மொத்தம்' : 'Total'}</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      {isTa ? 'தேர்ந்தெடுத்த வடிகட்டலுக்குப் பதிவுகள் இல்லை.' : 'No records match the selected filters.'}
                    </td>
                  </tr>
                ) : (
                  data.rows.map((r, idx) => (
                    <tr key={`${r.districtName}-${r.disability}-${r.ageGroup}-${idx}`}>
                      <td>{r.stateName}</td>
                      <td>{r.districtName}</td>
                      <td>{r.disability}</td>
                      <td>{r.ageGroup}</td>
                      <td>{fmt(r.male)}</td>
                      <td>{fmt(r.female)}</td>
                      <td>{fmt(r.other)}</td>
                      <td><strong>{fmt(r.total)}</strong></td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="table-total-row">
                  <th scope="row" colSpan={4}>{isTa ? 'மொத்தம் (Total)' : 'Total'}</th>
                  <td><strong>{fmt(data.totals.male)}</strong></td>
                  <td><strong>{fmt(data.totals.female)}</strong></td>
                  <td><strong>{fmt(data.totals.other)}</strong></td>
                  <td><strong>{fmt(data.totals.total)}</strong></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Records Per Page & Pagination matching user screenshot */}
          <div className="pagination-bar" role="navigation" aria-label={isTa ? 'அட்டவணை பக்க வழிசெலுத்தல்' : 'Table pagination'}>
            <div className="pagination-bar__size">
              <label htmlFor="agg-page-size" className="form-label" style={{ margin: 0 }}>
                {isTa ? 'ஒரு பக்கத்திற்கு பதிவுகள்:' : 'No Of Records Per Page:'}
              </label>
              <select
                id="agg-page-size"
                className="form-control"
                style={{ width: 'auto', minHeight: '40px', paddingBlock: '0.3rem' }}
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
              >
                {PAGE_SIZE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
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

              {buildPageNumbers(data.page, data.totalPages).map((item, i) =>
                item === 'ellipsis' ? (
                  <span key={`el-${i}`} className="page-ellipsis" aria-hidden="true">…</span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    className={`page-btn${item === data.page ? ' is-active' : ''}`}
                    aria-current={item === data.page ? 'page' : undefined}
                    aria-label={isTa ? `பக்கம் ${item}` : `Page ${item}`}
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

          {/* Dynamic Top Disability Breakdown Chart for current filter */}
          {data.topDisabilities.length > 0 && (
            <div className="card" style={{ marginTop: '1.5rem' }}>
              <h3 className="card__title">
                {isTa
                  ? `முக்கிய மாற்றுத்திறன் வகைப் பகுப்பு${district ? ` (${district})` : ' (தமிழ்நாடு முழுவதும்)'}`
                  : `Top Disability Categories${district ? ` (${district})` : ' (Tamil Nadu Overall)'}`}
              </h3>
              <ul className="bar-list">
                {data.topDisabilities.map((d) => (
                  <li key={d.name} className="bar-row">
                    <div className="bar-row__head">
                      <span className="bar-row__label">{d.name}</span>
                      <span className="bar-row__val">
                        {fmt(d.count)} ({((d.count / Math.max(1, data.totals.total)) * 100).toFixed(1)}%)
                      </span>
                    </div>
                    <div className="bar-track" aria-hidden="true">
                      <div className="bar-fill" style={{ width: `${(d.count / maxDisCount) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
