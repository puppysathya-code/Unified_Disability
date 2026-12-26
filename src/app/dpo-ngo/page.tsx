'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { OrgType, VERIFIED_DPO_NGO_LISTINGS } from '@/data/dpoDirectory';
import { DISTRICTS } from '@/data/districts';

const SUBMISSION_STORAGE_KEY = 'thiranthunai_admin_submissions_v1';

export default function DpoNgoPage() {
  const { prefs, bi, announce } = useA11y();
  const isTa = prefs.lang === 'ta';

  const [typeFilter, setTypeFilter] = useState<'all' | OrgType>('all');
  const [query, setQuery] = useState('');

  // DPO/NGO Registration Form -> pending_review queue
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<'dpo' | 'ngo'>('dpo');
  const [district, setDistrict] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [services, setServices] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_DPO_NGO_LISTINGS.filter((o) => {
      if (typeFilter !== 'all' && o.type !== typeFilter) return false;
      if (!q) return true;
      return `${o.nameEn} ${o.nameTa} ${o.district} ${o.servicesEn} ${o.servicesTa}`.toLowerCase().includes(q);
    });
  }, [typeFilter, query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedMsg(null);
    if (orgName.trim().length < 3 || !district || !regNumber.trim()) {
      setFormError(
        isTa
          ? 'அமைப்பின் பெயர், மாவட்டம் மற்றும் பதிவு எண் (Society/Trust/RPwD) ஆகியவற்றை உள்ளிடவும்.'
          : 'Please enter the organization name, district, and registration number (Society / Trust / RPwD).'
      );
      return;
    }

    setSubmitting(true);
    const payload = {
      submissionType: 'dpo_ngo',
      title: orgName.trim(),
      orgType,
      district,
      sourceDocument: regNumber.trim(),
      description: services.trim(),
      contactEmail: email.trim(),
      officialUrl: website.trim()
    };

    try {
      const resp = await fetch('/api/admin/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = resp.ok ? await resp.json() : null;
      const newRecord = data?.record || {
        id: `sub_${Date.now()}`,
        ...payload,
        status: 'pending_review',
        submittedAt: new Date().toISOString()
      };

      // Persist locally too so /admin displays it immediately across page loads
      try {
        const existing = JSON.parse(localStorage.getItem(SUBMISSION_STORAGE_KEY) || '[]');
        localStorage.setItem(SUBMISSION_STORAGE_KEY, JSON.stringify([newRecord, ...existing]));
      } catch {
        // ignore storage quota errors
      }

      setSubmittedMsg(
        isTa
          ? `சமர்ப்பிக்கப்பட்டது! குறிப்பு எண்: ${newRecord.id}. நிர்வாகி சரிபார்ப்புக்குப் (Admin Dashboard) பிறகு பட்டியலில் வெளியிடப்படும்.`
          : `Submitted for verification! Tracking ID: ${newRecord.id}. It is now in the Admin Dashboard approval queue (pending_review).`
      );
      announce(isTa ? 'DPO/NGO பதிவு சரிபார்ப்புக்கு அனுப்பப்பட்டது.' : 'DPO/NGO listing submitted for Admin verification.');
      setOrgName('');
      setRegNumber('');
      setServices('');
      setEmail('');
      setWebsite('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="dpo-heading" tabIndex={-1}>
            {isTa ? 'DPO / NGO அடைவு & சரிபார்ப்பு' : 'DPO & NGO Directory with Verification Workflow'}
          </h1>
          <p>
            {isTa
              ? 'சரிபார்க்கப்பட்ட அரசு & தேசிய மாற்றுத்திறனாளிகள் நிறுவனங்கள். பதிவு பெற்ற DPO / NGO அமைப்புகள் தங்கள் விவரங்களைச் சரிபார்ப்புக்காகப் பதிவு செய்யலாம்.'
              : 'Verified statutory, national, and state apex institutions. Registered DPOs and NGOs can submit listings into the moderated verification queue reviewed via the Admin Dashboard.'}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBlock: '1.25rem 3rem' }}>
        <div className="filter-bar filter-bar--two" role="search" style={{ marginBottom: '1.25rem' }}>
          <div className="form-group">
            <label htmlFor="dpo-search" className="form-label">{isTa ? 'நிறுவனம் / சேவை தேடல்' : 'Search organization or service'}</label>
            <input id="dpo-search" type="search" className="form-control" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={isTa ? 'எ.கா. NIEPMD, ALIMCO, UDID...' : 'e.g. NIEPMD, ALIMCO, UDID...'} />
          </div>
          <div className="form-group">
            <label htmlFor="dpo-type" className="form-label">{isTa ? 'வகை' : 'Organization Type'}</label>
            <select id="dpo-type" className="form-control" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as 'all' | OrgType)}>
              <option value="all">{isTa ? 'அனைத்து வகைகளும்' : 'All Verified Bodies'}</option>
              <option value="government">{isTa ? 'அரசுத் துறை / PSU' : 'Government / PSU'}</option>
              <option value="national_institute">{isTa ? 'தேசிய நிறுவனம்' : 'National Institute'}</option>
              <option value="statutory">{isTa ? 'சட்டப்பூர்வ அமைப்பு' : 'Statutory Body'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid--2" style={{ marginBottom: '2.25rem' }}>
          {filtered.map((org) => (
            <article key={org.id} className="card card--interactive">
              <div className="card__meta" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span className="badge" style={{ background: 'var(--success-bg)', color: 'var(--success)', border: '1px solid var(--success)' }}>
                  ✓ {isTa ? 'சரிபார்க்கப்பட்டது' : 'Verified'}
                </span>
                <span className="badge">{org.district}</span>
              </div>
              <h2 className="card__title">{bi(org.nameEn, org.nameTa)}</h2>
              <div className="card__body">
                <p>{bi(org.servicesEn, org.servicesTa)}</p>
                <p className="field-hint" style={{ marginTop: '0.5rem' }}>
                  <strong>{isTa ? 'ஆதாரம்:' : 'Verified Source:'}</strong> {org.verifiedSource}
                </p>
                {org.contactPhone && (
                  <p style={{ margin: '0.25rem 0' }}>
                    <strong>{isTa ? 'தொலைபேசி:' : 'Phone:'}</strong> <a href={`tel:${org.contactPhone.replace(/[^0-9]/g, '')}`} lang="en">{org.contactPhone}</a>
                  </p>
                )}
                {org.contactEmail && (
                  <p style={{ margin: '0.25rem 0' }}>
                    <strong>{isTa ? 'மின்னஞ்சல்:' : 'Email:'}</strong> <a href={`mailto:${org.contactEmail}`} lang="en">{org.contactEmail}</a>
                  </p>
                )}
              </div>
              <div className="card__actions">
                <a href={org.website} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
                  {isTa ? 'அதிகாரப்பூர்வ தளம் ↗' : 'Official Website ↗'}
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Submission Form feeding Admin Verification Workflow */}
        <section className="card" aria-labelledby="dpo-submit-heading">
          <h2 id="dpo-submit-heading" className="card__title">
            {isTa ? 'புதிய DPO / NGO அமைப்பைப் பதிவு செய்க (சரிபார்ப்புக்கு)' : 'Submit a DPO / NGO Listing for Verification'}
          </h2>
          <p className="field-hint">
            {isTa
              ? 'அனைத்துப் புதிய பதிவுகளும் முதலில் "pending_review" நிலையில் நிர்வாகி (Admin Dashboard) சரிபார்ப்புப் பட்டியலுக்கு அனுப்பப்படும்.'
              : 'No unverified private organization is published automatically. Every submission enters the Admin Dashboard approval queue as pending_review.'}
          </p>

          {formError && <div className="callout callout--danger" role="alert" style={{ marginTop: '0.75rem' }}>{formError}</div>}
          {submittedMsg && (
            <div className="callout callout--success" role="status" style={{ marginTop: '0.75rem' }}>
              <p style={{ margin: 0 }}>{submittedMsg}</p>
              <Link href="/admin" className="btn btn--secondary btn--sm" style={{ marginTop: '0.6rem' }}>
                {isTa ? 'நிர்வாக ஒப்புதல் பட்டியலைத் திற' : 'Open Admin Approval Queue'}
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.9rem', marginTop: '1rem' }}>
            <div className="complaint-grid">
              <div className="form-group">
                <label htmlFor="dpo-name" className="form-label">{isTa ? 'அமைப்பின் பெயர் *' : 'Organization Name *'}</label>
                <input id="dpo-name" type="text" className="form-control" value={orgName} onChange={(e) => setOrgName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label htmlFor="dpo-kind" className="form-label">{isTa ? 'வகை *' : 'Type *'}</label>
                <select id="dpo-kind" className="form-control" value={orgType} onChange={(e) => setOrgType(e.target.value as 'dpo' | 'ngo')}>
                  <option value="dpo">DPO (Disabled People’s Organization)</option>
                  <option value="ngo">NGO / Registered Trust</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="dpo-dist" className="form-label">{isTa ? 'மாவட்டம் *' : 'District *'}</label>
                <select id="dpo-dist" className="form-control" value={district} onChange={(e) => setDistrict(e.target.value)} required>
                  <option value="">{isTa ? '-- மாவட்டத்தைத் தேர்வு செய்க --' : '-- Select District --'}</option>
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.nameEn}>{isTa ? `${d.nameTa} (${d.nameEn})` : d.nameEn}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="dpo-reg" className="form-label">{isTa ? 'பதிவு எண் (RPwD / Society / Trust) *' : 'Registration No. (RPwD / Society / Trust) *'}</label>
                <input id="dpo-reg" type="text" className="form-control" value={regNumber} onChange={(e) => setRegNumber(e.target.value)} required placeholder="e.g. TN/REG/2026/..." />
              </div>
              <div className="form-group">
                <label htmlFor="dpo-email" className="form-label">{isTa ? 'தொடர்பு மின்னஞ்சல்' : 'Official Email'}</label>
                <input id="dpo-email" type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@organization.org" />
              </div>
              <div className="form-group">
                <label htmlFor="dpo-web" className="form-label">{isTa ? 'இணையதளம் (இருப்பின்)' : 'Website URL (Optional)'}</label>
                <input id="dpo-web" type="url" className="form-control" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="dpo-svc" className="form-label">{isTa ? 'வழங்கும் சேவைகள்' : 'Core Services Offered'}</label>
              <textarea id="dpo-svc" rows={3} className="form-control" value={services} onChange={(e) => setServices(e.target.value)} />
            </div>
            <div>
              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? (isTa ? 'சமர்ப்பிக்கப்படுகிறது…' : 'Submitting…') : (isTa ? 'சரிபார்ப்புக்குச் சமர்ப்பிக்க' : 'Submit for Verification')}
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
