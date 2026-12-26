'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { SCHEME_CATEGORIES, Scheme, SchemeCategoryId, SCHEMES } from '@/data/schemes';
import { RPWD_DISABILITIES } from '@/data/i18n';
import { AccessibleModal } from '@/components/AccessibleModal';
import { getContentRecordById, getEffectiveStatus } from '@/lib/contentRegistry';

function getBroadDisabilityGroup(nameEn: string): string {
  if (nameEn === 'Visually Impaired' || nameEn === 'Low Vision') return 'visual';
  if (nameEn === 'Deaf' || nameEn === 'Hard of Hearing' || nameEn === 'Speech and Language Disability') return 'hearing';
  if (
    nameEn === 'Locomotor Disability' ||
    nameEn === 'Leprosy Cured Persons' ||
    nameEn === 'Cerebral Palsy' ||
    nameEn === 'Dwarfism' ||
    nameEn === 'Muscular Dystrophy' ||
    nameEn === 'Acid Attack Victims'
  ) {
    return 'locomotor';
  }
  if (
    nameEn === 'Intellectual Disability' ||
    nameEn === 'Specific Learning Disabilities' ||
    nameEn === 'Autism Spectrum Disorder' ||
    nameEn === 'Mental Illness' ||
    nameEn === 'Multiple Sclerosis' ||
    nameEn === 'Parkinson’s Disease'
  ) {
    return 'intellectual';
  }
  return 'multiple';
}

export default function SchemesPage() {
  const { prefs, t, bi, tpl, announce, speak } = useA11y();
  const isTa = prefs.lang === 'ta';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SchemeCategoryId>('all');
  const [disability, setDisability] = useState('all');
  const [age, setAge] = useState('all');
  const [selected, setSelected] = useState<Scheme | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCHEMES.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (disability !== 'all') {
        const group = getBroadDisabilityGroup(disability);
        const matches =
          s.disabilities.includes('all') ||
          s.disabilities.includes(disability) ||
          s.disabilities.includes(group);
        if (!matches) return false;
      }
      if (age !== 'all' && !s.ages.includes('all') && !s.ages.includes(age)) return false;
      if (!q) return true;
      const hay = [
        s.titleEn, s.titleTa, s.summaryEn, s.summaryTa,
        s.benefitEn, s.benefitTa,
        ...s.eligibilityEn, ...s.eligibilityTa,
        ...s.documentsEn, ...s.documentsTa
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [query, category, disability, age]);

  const resetAllFilters = () => {
    setQuery('');
    setCategory('all');
    setDisability('all');
    setAge('all');
    announce(tpl(t('schemeCountTpl'), { count: SCHEMES.length }));
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="schemes-heading" tabIndex={-1}>{t('schemesTitle')}</h1>
          <p>{t('schemesLead')}</p>
        </div>
      </div>

      <div className="container">
        <section className="finder-box" aria-labelledby="finder-heading">
          <h2 id="finder-heading">{t('finderTitle')}</h2>
          <p>{t('finderDesc')}</p>
          <div className="finder-box__grid">
            <div className="form-group">
              <label htmlFor="finder-disability" className="form-label">
                {isTa ? 'மாற்றுத்திறன் வகை (அனைத்து 21 RPwD வகைகள்)' : 'Disability Type (All 21 RPwD Disabilities)'}
              </label>
              <select id="finder-disability" className="form-control" value={disability} onChange={(e) => setDisability(e.target.value)}>
                <option value="all">{isTa ? 'அனைத்து 21 வகைகளும்' : 'All 21 Disability Categories'}</option>
                {Array.from(new Set(RPWD_DISABILITIES.map((d) => d.groupEn))).map((grpEn) => {
                  const items = RPWD_DISABILITIES.filter((d) => d.groupEn === grpEn);
                  const grpLabel = isTa ? items[0].groupTa : grpEn;
                  return (
                    <optgroup key={grpEn} label={grpLabel}>
                      {items.map((d) => (
                        <option key={d.en} value={d.en}>
                          {isTa ? `${d.ta} (${d.en})` : `${d.en} (${d.ta})`}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="finder-age" className="form-label">{t('finderAgeLabel')}</label>
              <select id="finder-age" className="form-control" value={age} onChange={(e) => setAge(e.target.value)}>
                <option value="all">{t('finderAgeAll')}</option>
                <option value="child">{t('finderAgeChild')}</option>
                <option value="adult">{t('finderAgeAdult')}</option>
                <option value="senior">{t('finderAgeSenior')}</option>
              </select>
            </div>
            <div className="form-group" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn--secondary" onClick={resetAllFilters}>{t('resetFilters')}</button>
            </div>
          </div>
        </section>

        <div className="filter-bar filter-bar--two" role="search">
          <div className="form-group">
            <label htmlFor="scheme-search" className="form-label">{t('schemeSearchLabel')}</label>
            <input
              type="search"
              id="scheme-search"
              className="form-control"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('schemeSearchPlaceholder')}
              autoComplete="off"
            />
          </div>
          <div className="form-group">
            <label htmlFor="scheme-cat-select" className="form-label">{t('schemeCatLabel')}</label>
            <select
              id="scheme-cat-select"
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value as SchemeCategoryId)}
            >
              {SCHEME_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{bi(c.en, c.ta)}</option>
              ))}
            </select>
          </div>
          <div>
            <Link href="/districts" className="btn btn--ghost">{t('navDistricts')}</Link>
          </div>
        </div>

        <p className="results-summary" aria-live="polite">
          {tpl(t('schemeCountTpl'), { count: filtered.length })}
        </p>

        {!filtered.length ? (
          <div className="callout callout--warning" role="status">
            <p>{t('noSchemeResults')}</p>
          </div>
        ) : (
          <div className="grid grid--2">
            {filtered.map((s) => {
              const cat = SCHEME_CATEGORIES.find((c) => c.id === s.category);
              const meta = getContentRecordById(s.id);
              const effStatus = meta ? getEffectiveStatus(meta) : null;
              return (
                <article key={s.id} className="card card--interactive" aria-labelledby={`scheme-title-${s.id}`}>
                  <div className="card__meta" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                    <span className="badge">{cat ? bi(cat.en, cat.ta) : s.category}</span>
                    {meta && effStatus && (
                      <span
                        className="badge"
                        style={
                          effStatus === 'verified'
                            ? { background: 'var(--success-bg)', color: 'var(--success)', border: '1px solid var(--success)' }
                            : { background: 'var(--accent-bg)', color: 'var(--text)', border: '1px solid var(--accent)' }
                        }
                      >
                        {effStatus === 'verified'
                          ? isTa ? `✓ சரிபார்க்கப்பட்டது (${meta.verified_date})` : `✓ Verified ${meta.verified_date}`
                          : isTa ? 'மறுஆய்வு தேவை' : 'Review Due'}
                      </span>
                    )}
                  </div>
                  <h2 className="card__title" id={`scheme-title-${s.id}`}>{bi(s.titleEn, s.titleTa)}</h2>
                  <p className="card__subtitle"><strong>{bi(s.benefitEn, s.benefitTa)}</strong></p>
                  <div className="card__body">
                    <p>{bi(s.summaryEn, s.summaryTa)}</p>
                    {meta && (
                      <p className="field-hint" style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                        <strong>{isTa ? 'மூல ஆவணம்:' : 'Source Doc:'}</strong>{' '}
                        <span lang="en">{meta.source_document_number}</span>
                        {' • '}
                        <strong>{isTa ? 'மறுஆய்வு:' : 'Review Due:'}</strong>{' '}
                        <span lang="en">{meta.review_due_date}</span>
                      </p>
                    )}
                  </div>
                  <div className="card__actions">
                    <button type="button" className="btn btn--primary btn--sm" onClick={() => setSelected(s)}>
                      {t('viewDetails')}
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => speak(`${bi(s.titleEn, s.titleTa)}. ${bi(s.benefitEn, s.benefitTa)}. ${bi(s.summaryEn, s.summaryTa)}`, prefs.lang)}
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

      <AccessibleModal
        open={!!selected}
        title={selected ? bi(selected.titleEn, selected.titleTa) : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <>
            <p><strong>{bi(selected.benefitEn, selected.benefitTa)}</strong></p>
            <p>{bi(selected.summaryEn, selected.summaryTa)}</p>
            <h3>{t('eligibilityHeading')}</h3>
            <ul>{(isTa ? selected.eligibilityTa : selected.eligibilityEn).map((i) => <li key={i}>{i}</li>)}</ul>
            <h3>{t('documentsHeading')}</h3>
            <ul>{(isTa ? selected.documentsTa : selected.documentsEn).map((i) => <li key={i}>{i}</li>)}</ul>
            {(() => {
              const meta = getContentRecordById(selected.id);
              if (!meta) return null;
              return (
                <div className="callout callout--success" style={{ marginTop: '0.9rem', marginBottom: 0, fontSize: '0.88rem' }}>
                  <strong>{isTa ? 'சரிபார்ப்பு & மூல ஆவண விவரம்' : 'Verification & Source Metadata'}</strong><br />
                  {isTa ? 'ஆவண எண்:' : 'Source Document:'} <span lang="en">{meta.source_document_number}</span><br />
                  {isTa ? 'வெளியீட்டுத் தேதி:' : 'Published:'} <span lang="en">{meta.published_date}</span>
                  {' • '}
                  {isTa ? 'சரிபார்ப்புத் தேதி:' : 'Verified:'} <span lang="en">{meta.verified_date}</span>
                  {' • '}
                  {isTa ? 'மறுஆய்வுத் தேதி:' : 'Review Due:'} <span lang="en">{meta.review_due_date}</span>
                  <br />
                  {isTa ? 'நிலை:' : 'Status:'} <code lang="en">{getEffectiveStatus(meta)}</code>
                  {' • '}
                  <Link href="/content-registry">{isTa ? 'முழு பதிவேட்டைக் காண்க' : 'Open Full Registry'}</Link>
                </div>
              );
            })()}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1.15rem' }}>
              <a href={selected.applyUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
                {bi(selected.applyLabelEn, selected.applyLabelTa)} <span className="sr-only">{t('openExternalNote')}</span>
              </a>
              <a href="tel:18004250111" className="btn btn--secondary">{t('tollFreeShort')} 1800-425-0111</a>
            </div>
          </>
        )}
      </AccessibleModal>
    </>
  );
}
