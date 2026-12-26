'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { DISTRICTS, District, ZONES, ZoneId } from '@/data/districts';
import { UDID_BY_DISTRICT_ID } from '@/data/udid';
import { AccessibleModal } from '@/components/AccessibleModal';

export default function DistrictsPage() {
  const { prefs, t, bi, tpl, announce } = useA11y();
  const isTa = prefs.lang === 'ta';
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState<ZoneId>('all');
  const [selected, setSelected] = useState<District | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISTRICTS.filter((d) => {
      if (zone !== 'all' && d.zone !== zone) return false;
      if (!q) return true;
      const extraEmails = (d.additionalOffices || []).map((o) => `${o.labelEn} ${o.labelTa} ${o.email}`).join(' ');
      const hay = [
        d.nameEn, d.nameTa, d.hqEn, d.hqTa,
        d.portal, d.addressEn, d.addressTa,
        d.email || '', d.collectorEmail || '', extraEmails,
        ...d.servicesEn, ...d.servicesTa
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [query, zone]);

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(email);
      announce(isTa ? `${email} நகலெடுக்கப்பட்டது.` : `Copied ${email} to clipboard.`);
      window.setTimeout(() => setCopied((prev) => (prev === email ? null : prev)), 2000);
    } catch {
      announce(email);
    }
  };

  const downloadEmailsCsv = () => {
    const esc = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const lines = ['S.No,District (English),District (Tamil),District Collector Email,DDAWO Officer Email,Phone,Official Portal'];
    DISTRICTS.forEach((d, idx) => {
      lines.push(
        [String(idx + 1), d.nameEn, d.nameTa, d.collectorEmail, d.email || '', d.phone || '', d.portal]
          .map(esc)
          .join(',')
      );
      if (d.additionalOffices) {
        d.additionalOffices.forEach((o) => {
          lines.push(['', o.labelEn, o.labelTa, d.collectorEmail, o.email, '', d.portal].map(esc).join(','));
        });
      }
    });
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tamil-nadu-38-districts-collector-and-ddawo-emails.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    announce(isTa ? 'அனைத்து 38 மாவட்ட மின்னஞ்சல் CSV பதிவிறக்கம் தொடங்கியது.' : 'Downloaded all 38 district emails CSV.');
  };

  const auditBadge = (status: District['auditStatus']) => {
    if (status === 'enhanced') return <span className="badge badge--success">{t('auditEnhanced')}</span>;
    if (status === 'needs-parity') return <span className="badge badge--accent">{t('auditNeedsParity')}</span>;
    return <span className="badge">{t('auditStandard')}</span>;
  };

  const getPoliceUnitName = (d: District) => {
    const map: Record<string, string> = {
      chennai: 'CHENNAI CITY',
      kancheepuram: 'Kancheepuram',
      kanniyakumari: 'KANYAKUMARI',
      nilgiris: 'NILGIRIS',
      ramanathapuram: 'Ramanathapuram',
      sivaganga: 'SIVAGANGAI',
      tiruchirappalli: 'TRICHY',
      tirupathur: 'THIRUPATHUR'
    };
    return map[d.id] || d.nameEn.toUpperCase();
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="districts-heading" tabIndex={-1}>{t('districtsTitle')}</h1>
          <p>{t('districtsLead')}</p>
          <div style={{ marginTop: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <a href="#district-email-directory" className="btn btn--primary btn--sm">
              {isTa ? '38 மாவட்ட ஆட்சியர் & அலுவலர் மின்னஞ்சல் அட்டவணை' : 'All 38 Collector & DDAWO Emails Table'}
            </a>
            <button type="button" className="btn btn--gold btn--sm" onClick={downloadEmailsCsv}>
              {isTa ? 'மின்னஞ்சல் CSV பதிவிறக்கு' : 'Download Emails CSV'}
            </button>
            <a href="https://www.scd.tn.gov.in/district_officers.php" target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
              {t('stateOfficerDirLink')} <span className="sr-only">{t('openExternalNote')}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="filter-bar filter-bar--two" role="search" aria-label={t('districtSearchLabel')}>
          <div className="form-group">
            <label htmlFor="district-search" className="form-label">{t('districtSearchLabel')}</label>
            <input
              type="search"
              id="district-search"
              className="form-control"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isTa ? 'எ.கா., மதுரை, சென்னை, collr, ddawo…' : 'e.g., Madurai, சென்னை, collr, ddawo…'}
              autoComplete="off"
            />
          </div>
          <div className="form-group">
            <label htmlFor="district-zone-select" className="form-label">{t('zoneFilterLabel')}</label>
            <select
              id="district-zone-select"
              className="form-control"
              value={zone}
              onChange={(e) => setZone(e.target.value as ZoneId)}
            >
              {ZONES.map((z) => (
                <option key={z.id} value={z.id}>{bi(z.en, z.ta)}</option>
              ))}
            </select>
          </div>
          <div>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setQuery('');
                setZone('all');
                announce(tpl(t('districtCountTpl'), { count: DISTRICTS.length, total: DISTRICTS.length }));
              }}
            >
              {t('resetFilters')}
            </button>
          </div>
        </div>

        <div className="pill-row" role="group" aria-label={t('zoneFilterLabel')}>
          {ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              className="pill-btn"
              aria-pressed={zone === z.id}
              onClick={() => setZone(z.id)}
            >
              {bi(z.en, z.ta)}
            </button>
          ))}
        </div>

        <p className="results-summary" aria-live="polite">
          {tpl(t('districtCountTpl'), { count: filtered.length, total: DISTRICTS.length })}
        </p>

        {!filtered.length ? (
          <div className="callout callout--warning" role="status">
            <p>{t('noDistrictResults')}</p>
          </div>
        ) : (
          <div className="grid grid--3">
            {filtered.map((d) => (
              <article key={d.id} className="card card--interactive" aria-labelledby={`dist-title-${d.id}`}>
                <div className="card__meta">{auditBadge(d.auditStatus)}</div>
                <h2 className="card__title" id={`dist-title-${d.id}`}>
                  {bi(d.nameEn, d.nameTa)}{' '}
                  <span className="card__subtitle" lang={isTa ? 'en' : 'ta'}>
                    ({isTa ? d.nameEn : d.nameTa})
                  </span>
                </h2>
                <dl className="dl-grid">
                  <div className="dl-row">
                    <dt>{t('hqLabel')}</dt>
                    <dd>{bi(d.hqEn, d.hqTa)}</dd>
                  </div>
                  <div className="dl-row">
                    <dt>{t('phoneLabel')}</dt>
                    <dd>
                      {d.phone ? (
                        <a href={`tel:${d.phone.replace(/[^0-9+]/g, '')}`} lang="en">{d.phone}</a>
                      ) : (
                        <a href="tel:18004250111" lang="en">{t('stateDirectoryFallback')}</a>
                      )}
                    </dd>
                  </div>
                  <div className="dl-row">
                    <dt>{isTa ? 'ஆட்சியர் மின்னஞ்சல்:' : 'Collector Email:'}</dt>
                    <dd><a href={`mailto:${d.collectorEmail}`} lang="en">{d.collectorEmail}</a></dd>
                  </div>
                  {d.email && (
                    <div className="dl-row">
                      <dt>{isTa ? 'அலுவலர் மின்னஞ்சல்:' : 'DDAWO Email:'}</dt>
                      <dd><a href={`mailto:${d.email}`} lang="en">{d.email}</a></dd>
                    </div>
                  )}
                </dl>
                {UDID_BY_DISTRICT_ID[d.id] && (
                  <div className="mini-stats" aria-label={isTa ? `${d.nameTa} UDID புள்ளிவிவரம்` : `${d.nameEn} UDID figures`}>
                    <div>
                      <span>{isTa ? 'வழங்கியது (3மா)' : 'Gen. (3m)'}</span>
                      <strong>{UDID_BY_DISTRICT_ID[d.id].generated3m.toLocaleString(isTa ? 'ta-IN' : 'en-IN')}</strong>
                    </div>
                    <div>
                      <span>{isTa ? 'நிலுவை' : 'Pending'}</span>
                      <strong>{UDID_BY_DISTRICT_ID[d.id].totalPending.toLocaleString(isTa ? 'ta-IN' : 'en-IN')}</strong>
                    </div>
                    <div>
                      <span>{isTa ? 'சராசரி நாள்' : 'Avg Days'}</span>
                      <strong>{UDID_BY_DISTRICT_ID[d.id].avgDays}</strong>
                    </div>
                  </div>
                )}
                <div className="card__actions">
                  <button type="button" className="btn btn--primary btn--sm" onClick={() => setSelected(d)}>
                    {t('viewDetails')}
                  </button>
                  <a href={d.portal} target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--sm">
                    <span lang="en">{d.portal.replace('https://', '')}</span>
                    <span className="sr-only">{t('openExternalNote')}</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Complete 38-District Collector & DDAWO Email Reference Table (from uploaded PDFs) */}
        <section id="district-email-directory" className="section" aria-labelledby="email-table-heading" style={{ paddingTop: '2.75rem' }}>
          <div className="section-header">
            <div>
              <h2 id="email-table-heading">
                {isTa
                  ? 'அனைத்து 38 மாவட்ட ஆட்சியர் & மாற்றுத்திறனாளிகள் நல அலுவலர் மின்னஞ்சல் பட்டியல்'
                  : 'All 38 Districts — Collector & Differently Abled Welfare Officer Email IDs'}
              </h2>
              <p>
                {isTa
                  ? 'நீங்கள் பதிவேற்றிய இரு அதிகாரப்பூர்வ PDF கோப்புகளிலிருந்து புதுப்பிக்கப்பட்டது (சென்னை வடக்கு & தென்சென்னை கூடுதல் அலுவலகங்கள் உட்பட).'
                  : 'Updated from both uploaded official PDFs (including Chennai North and South Chennai Additional Office).'}
              </p>
            </div>
            <button type="button" className="btn btn--gold btn--sm" onClick={downloadEmailsCsv}>
              {isTa ? 'CSV பதிவிறக்கு' : 'Download CSV'}
            </button>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <caption>
                {isTa
                  ? 'தமிழ்நாடு 38 மாவட்ட ஆட்சியர் மற்றும் நல அலுவலர் மின்னஞ்சல் அட்டவணை'
                  : 'Tamil Nadu 38 District Collector & DDAWO Email Directory'}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{isTa ? 'எண்' : 'No.'}</th>
                  <th scope="col">{isTa ? 'மாவட்டம்' : 'District'}</th>
                  <th scope="col">{isTa ? 'மாவட்ட ஆட்சியர் மின்னஞ்சல்' : 'District Collector Email'}</th>
                  <th scope="col">{isTa ? 'அலுவலர் மின்னஞ்சல் (DDAWO)' : 'DDAWO Officer Email'}</th>
                </tr>
              </thead>
              <tbody>
                {DISTRICTS.map((d, idx) => (
                  <React.Fragment key={`row-${d.id}`}>
                    <tr>
                      <td>{idx + 1}</td>
                      <th scope="row">
                        {bi(d.nameEn, d.nameTa)}{' '}
                        <span style={{ fontWeight: 400, color: 'var(--text-muted)' }} lang={isTa ? 'en' : 'ta'}>
                          ({isTa ? d.nameEn : d.nameTa})
                        </span>
                      </th>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
                          <a href={`mailto:${d.collectorEmail}`} lang="en">{d.collectorEmail}</a>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            style={{ minHeight: '28px', padding: '0.1rem 0.45rem', fontSize: '0.78rem' }}
                            onClick={() => copyEmail(d.collectorEmail)}
                          >
                            {copied === d.collectorEmail ? (isTa ? 'நகலானது' : 'Copied') : isTa ? 'நகல்' : 'Copy'}
                          </button>
                        </div>
                      </td>
                      <td>
                        {d.email && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
                            <a href={`mailto:${d.email}`} lang="en">{d.email}</a>
                            <button
                              type="button"
                              className="btn btn--ghost btn--sm"
                              style={{ minHeight: '28px', padding: '0.1rem 0.45rem', fontSize: '0.78rem' }}
                              onClick={() => copyEmail(d.email!)}
                            >
                              {copied === d.email ? (isTa ? 'நகலானது' : 'Copied') : isTa ? 'நகல்' : 'Copy'}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                    {(d.additionalOffices || []).map((o) => (
                      <tr key={`extra-${d.id}-${o.labelEn}`}>
                        <td>—</td>
                        <th scope="row" style={{ fontWeight: 600 }}>
                          {bi(o.labelEn, o.labelTa)}
                        </th>
                        <td><span className="field-hint">{isTa ? 'சென்னை ஆட்சியர் அலுவலகம்' : 'Chennai Collectorate'}</span></td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
                            <a href={`mailto:${o.email}`} lang="en">{o.email}</a>
                            <button
                              type="button"
                              className="btn btn--ghost btn--sm"
                              style={{ minHeight: '28px', padding: '0.1rem 0.45rem', fontSize: '0.78rem' }}
                              onClick={() => copyEmail(o.email)}
                            >
                              {copied === o.email ? (isTa ? 'நகலானது' : 'Copied') : isTa ? 'நகல்' : 'Copy'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <p className="field-hint" style={{ marginTop: '0.75rem' }}>
            {isTa
              ? 'குறிப்பு: விருதுநகர் மாவட்ட அலுவலர் மின்னஞ்சல் (ddawovnr@gmail.com) பதிவேற்றப்பட்ட PDF 2-ல் இடம்பெறாததால், முந்தைய சரிபார்க்கப்பட்ட பதிவிலிருந்து பாதுகாப்பாகத் தக்கவைக்கப்பட்டுள்ளது.'
              : 'Note: Virudhunagar DDAWO email (ddawovnr@gmail.com) was not listed in PDF 2, so the previously verified entry has been preserved.'}
          </p>
        </section>
      </div>

      <AccessibleModal
        open={!!selected}
        title={selected ? `${bi(selected.nameEn, selected.nameTa)} (${isTa ? selected.nameEn : selected.nameTa})` : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <>
            <div className="card__meta" style={{ marginBottom: '0.85rem' }}>
              {auditBadge(selected.auditStatus)}
              <span className="badge">{t('verifiedBadge')}</span>
            </div>
            <dl className="dl-grid" style={{ gap: '0.65rem', marginBottom: '1.1rem' }}>
              <div><dt>{t('hqLabel')}</dt><dd>{bi(selected.hqEn, selected.hqTa)}</dd></div>
              <div><dt>{t('addressLabel')}</dt><dd>{bi(selected.addressEn, selected.addressTa)}</dd></div>
              <div>
                <dt>{t('phoneLabel')}</dt>
                <dd>
                  {selected.phone ? (
                    <a href={`tel:${selected.phone.replace(/[^0-9+]/g, '')}`} lang="en">{selected.phone}</a>
                  ) : (
                    <a href="tel:18004250111" lang="en">1800-425-0111 ({t('tollFreeShort')})</a>
                  )}
                </dd>
              </div>
              {selected.mobile && (
                <div><dt>{t('mobileCugLabel')}</dt><dd><a href={`tel:${selected.mobile}`} lang="en">{selected.mobile}</a></dd></div>
              )}
              <div>
                <dt>{isTa ? 'மாவட்ட ஆட்சியர் மின்னஞ்சல்:' : 'District Collector Email:'}</dt>
                <dd><a href={`mailto:${selected.collectorEmail}`} lang="en">{selected.collectorEmail}</a></dd>
              </div>
              {selected.email && (
                <div>
                  <dt>{isTa ? 'மாவட்ட நல அலுவலர் மின்னஞ்சல்:' : 'DDAWO Officer Email:'}</dt>
                  <dd><a href={`mailto:${selected.email}`} lang="en">{selected.email}</a></dd>
                </div>
              )}
              {selected.additionalOffices && selected.additionalOffices.length > 0 && (
                <div>
                  <dt>{isTa ? 'கூடுதல் அலுவலகங்கள்:' : 'Additional Offices:'}</dt>
                  <dd>
                    <ul style={{ margin: '0.25rem 0 0', paddingLeft: '1.1rem' }}>
                      {selected.additionalOffices.map((o) => (
                        <li key={o.labelEn}>
                          <strong>{bi(o.labelEn, o.labelTa)}:</strong>{' '}
                          <a href={`mailto:${o.email}`} lang="en">{o.email}</a>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              <div>
                <dt>{t('portalLabel')}</dt>
                <dd>
                  <a href={selected.portal} target="_blank" rel="noopener noreferrer" lang="en">
                    {selected.portal} <span className="sr-only">{t('openExternalNote')}</span>
                  </a>
                </dd>
              </div>
            </dl>
            <h3>{t('servicesHeading')}</h3>
            <ul>
              {(isTa ? selected.servicesTa : selected.servicesEn).map((srv) => (
                <li key={srv}>{srv}</li>
              ))}
            </ul>
            {UDID_BY_DISTRICT_ID[selected.id] && (
              <div className="callout callout--success" style={{ marginTop: '1rem' }}>
                <h3>{isTa ? 'UDID நிலை (23/12/2026 நிலவரம்)' : 'UDID Card Status (as of 23/12/2026)'}</h3>
                <p style={{ marginBottom: 0 }}>
                  <strong>{isTa ? 'வழங்கியது (கடந்த 3 மாதங்கள்):' : 'Generated (Last 3m):'}</strong>{' '}
                  {UDID_BY_DISTRICT_ID[selected.id].generated3m.toLocaleString(isTa ? 'ta-IN' : 'en-IN')} •{' '}
                  <strong>{isTa ? 'மொத்த நிலுவை:' : 'Total Pending:'}</strong>{' '}
                  {UDID_BY_DISTRICT_ID[selected.id].totalPending.toLocaleString(isTa ? 'ta-IN' : 'en-IN')} (
                  {isTa ? '≤3மா:' : '≤3m:'} {UDID_BY_DISTRICT_ID[selected.id].upTo3m},{' '}
                  {isTa ? '3–6மா:' : '3–6m:'} {UDID_BY_DISTRICT_ID[selected.id].threeTo6m},{' '}
                  {isTa ? '>6மா:' : '>6m:'} {UDID_BY_DISTRICT_ID[selected.id].over6m}) •{' '}
                  <strong>{isTa ? 'சராசரி நாட்கள்:' : 'Avg Days:'}</strong> {UDID_BY_DISTRICT_ID[selected.id].avgDays}
                </p>
              </div>
            )}
            <div className="callout" style={{ marginTop: '1rem' }}>
              <h3>{t('noteHeading')}</h3>
              <p>{bi(selected.contactNoteEn, selected.contactNoteTa)}</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1rem' }}>
              <a href={selected.portal} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
                {t('officialNicPortal')}
              </a>
              <Link href={`/police?unit=${encodeURIComponent(getPoliceUnitName(selected))}`} className="btn btn--gold">
                {isTa ? 'மாவட்ட காவல் நிலைய மின்னஞ்சல்கள்' : 'District Police Station Emails'}
              </Link>
              <a href="https://www.scd.tn.gov.in/district_officers.php" target="_blank" rel="noopener noreferrer" className="btn btn--secondary">
                {t('stateOfficerDirLink')}
              </a>
            </div>
          </>
        )}
      </AccessibleModal>
    </>
  );
}
