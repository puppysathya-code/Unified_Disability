'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { LEGAL_RECORDS, LegalCategory } from '@/data/legalLibrary';
import { SNAPSHOT_2026_ORDERS } from '@/data/orders';

type LibraryTab = 'all' | LegalCategory | 'go';

export default function LegalLibraryPage() {
  const { prefs, bi, announce } = useA11y();
  const isTa = prefs.lang === 'ta';

  const [tab, setTab] = useState<LibraryTab>('all');
  const [query, setQuery] = useState('');

  // Bilingual RTI Template Generator state
  const [rtiDept, setRtiDept] = useState('District Differently Abled Welfare Officer (DDAWO)');
  const [rtiDistrict, setRtiDistrict] = useState('');
  const [rtiQuestion, setRtiQuestion] = useState('');
  const [copiedRti, setCopiedRti] = useState(false);

  const filteredLegal = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (tab === 'go') return [];
    return LEGAL_RECORDS.filter((r) => {
      if (tab !== 'all' && r.category !== tab) return false;
      if (!q) return true;
      return `${r.titleEn} ${r.titleTa} ${r.citation} ${r.summaryEn} ${r.summaryTa}`.toLowerCase().includes(q);
    });
  }, [tab, query]);

  const filteredGos = useMemo(() => {
    if (tab !== 'all' && tab !== 'go') return [];
    const q = query.trim().toLowerCase();
    return SNAPSHOT_2026_ORDERS.filter((g) => {
      if (!q) return true;
      return `${g.goNumber} ${g.goNumberTa || ''} ${g.descriptionEn} ${g.descriptionTa || ''} ${g.date}`.toLowerCase().includes(q);
    });
  }, [tab, query]);

  const rtiDraft = useMemo(() => {
    const dLine = rtiDistrict.trim() || '[District Name / மாவட்டத்தின் பெயர்]';
    const qLine = rtiQuestion.trim() || '[Write your specific information request here / உங்கள் தகவல் கோரிக்கையை இங்கே எழுதவும்]';
    if (isTa) {
      return `பெறுநர்:\nபொதுத் தகவல் அலுவலர் (PIO),\n${rtiDept},\n${dLine} மாவட்டம், தமிழ்நாடு.\n\nபொருள்: தகவல் அறியும் உரிமைச் சட்டம், 2005 (பிரிவு 6(1))-ன் கீழ் தகவல் கோருதல்.\n\nமதிப்பிற்குரிய ஐயா / அம்மா,\n\nதகவல் அறியும் உரிமைச் சட்டம், 2005-ன் கீழ் பின்வரும் தகவல்களின் சான்றளிக்கப்பட்ட நகல்களை வழங்குமாறு பணிவுடன் கேட்டுக்கொள்கிறேன்:\n\n1. ${qLine}\n\nவிண்ணப்பக் கட்டணம் ₹10 (அல்லது BPL அட்டைதாரர் விலக்கு இணைப்பு) இத்துடன் இணைக்கப்பட்டுள்ளது. 30 நாட்களுக்குள் பதில் வழங்குமாறு கேட்டுக்கொள்கிறேன்.\n\nஇப்படிக்கு,\nபெயர்: [உங்கள் பெயர்]\nமுகவரி & அலைபேசி: [தொடர்பு விவரம்]\nதேதி: ${new Date().toISOString().slice(0, 10)}`;
    }
    return `To:\nThe Public Information Officer (PIO),\n${rtiDept},\n${dLine} District, Tamil Nadu.\n\nSubject: Application seeking information under Section 6(1) of the Right to Information Act, 2005.\n\nRespected Sir / Madam,\n\nUnder the provisions of the RTI Act, 2005, I kindly request certified copies / written information regarding the following:\n\n1. ${qLine}\n\nThe prescribed fee of ₹10 is enclosed (or BPL exemption proof attached, if applicable). Kindly provide the response within the statutory period of 30 days.\n\nSincerely,\nName: [Your Full Name]\nAddress & Mobile: [Contact Details]\nDate: ${new Date().toISOString().slice(0, 10)}`;
  }, [isTa, rtiDept, rtiDistrict, rtiQuestion]);

  const copyRti = async () => {
    try {
      await navigator.clipboard.writeText(rtiDraft);
      setCopiedRti(true);
      announce(isTa ? 'RTI மாதிரி நகலெடுக்கப்பட்டது.' : 'RTI template copied.');
      setTimeout(() => setCopiedRti(false), 2000);
    } catch {
      announce(isTa ? 'நகலெடுக்க முடியவில்லை.' : 'Copy failed.');
    }
  };

  const tabs: { id: LibraryTab; en: string; ta: string }[] = [
    { id: 'all', en: 'All Resources', ta: 'அனைத்து ஆவணங்களும்' },
    { id: 'act', en: 'Acts & Rules (5)', ta: 'சட்டங்கள் & விதிகள் (5)' },
    { id: 'go', en: '2026 G.O.s (17)', ta: '2026 அரசாணைகள் (17)' },
    { id: 'rti', en: 'RTI Resources', ta: 'RTI வளங்கள்' },
    { id: 'judgment', en: 'Court Judgments (4)', ta: 'நீதிமன்றத் தீர்ப்புகள் (4)' }
  ];

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="legal-heading" tabIndex={-1}>
            {isTa ? 'சட்ட & ஆவண நூலகம் — திறன்துணை தமிழ்நாடு' : 'Legal & Reference Library'}
          </h1>
          <p>
            {isTa
              ? 'RPwD சட்டம் 2016, தேசிய அறக்கட்டளை சட்டம், 2026 தமிழ்நாடு அரசாணைகள் (PDF), RTI மாதிரிப் படிவம் மற்றும் முக்கிய உச்ச நீதிமன்றத் தீர்ப்புகள் அனைத்தும் ஒரே இடத்தில்.'
              : 'Structured bilingual reference library covering core disability Acts, verified 2026 Tamil Nadu Government Orders, RTI guidance & template builder, and landmark Supreme Court judgments.'}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBlock: '1.25rem 3rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }} role="tablist" aria-label={isTa ? 'சட்ட நூலகப் பிரிவுகள்' : 'Legal library categories'}>
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`btn btn--sm ${tab === item.id ? 'btn--primary' : 'btn--ghost'}`}
              onClick={() => setTab(item.id)}
            >
              {bi(item.en, item.ta)}
            </button>
          ))}
        </div>

        <div className="form-group" style={{ maxWidth: 520, marginBottom: '1.5rem' }}>
          <label htmlFor="legal-search" className="form-label">
            {isTa ? 'சட்டம் / அரசாணை / தீர்ப்பு தேடல்' : 'Search Acts, G.O.s, RTI or Judgments'}
          </label>
          <input
            id="legal-search"
            type="search"
            className="form-control"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isTa ? 'எ.கா. RPwD, Scribe, G.O. 18, RTI...' : 'e.g. RPwD, Scribe, G.O. 18, RTI...'}
          />
        </div>

        {filteredLegal.length > 0 && (
          <section aria-label={isTa ? 'சட்டங்கள், RTI & தீர்ப்புகள்' : 'Statutes, RTI and Judgments'} style={{ marginBottom: '2rem' }}>
            <div className="grid grid--2">
              {filteredLegal.map((r) => (
                <article key={r.id} className="card card--interactive">
                  <div className="card__meta" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span className="badge">
                      {r.category === 'act' ? (isTa ? 'சட்டம் / விதி' : 'Act / Rules') : r.category === 'rti' ? 'RTI' : (isTa ? 'உச்ச நீதிமன்றத் தீர்ப்பு' : 'Judgment')}
                    </span>
                    <span className="badge" lang="en">{r.year}</span>
                  </div>
                  <h2 className="card__title">{bi(r.titleEn, r.titleTa)}</h2>
                  <p className="field-hint" style={{ marginTop: 0 }} lang="en"><strong>{r.citation}</strong></p>
                  <div className="card__body">
                    <p>{bi(r.summaryEn, r.summaryTa)}</p>
                    <ul style={{ margin: '0.6rem 0 0', paddingLeft: '1.2rem', fontSize: '0.9rem' }}>
                      {(isTa ? r.keyHighlightsTa : r.keyHighlightsEn).map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="card__actions">
                    <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
                      {bi(r.sourceLabelEn, r.sourceLabelTa)} ↗
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {(tab === 'all' || tab === 'go') && (
          <section aria-labelledby="lib-gos-heading" style={{ marginBottom: '2rem' }}>
            <div className="section-header">
              <div>
                <h2 id="lib-gos-heading">{isTa ? 'சரிபார்க்கப்பட்ட 2026 அரசாணைகள் (PDF)' : 'Verified 2026 Government Orders (PDF)'}</h2>
                <p>{isTa ? 'தமிழ் & ஆங்கில அரசுத் தளங்களிலிருந்து ஒருங்கிணைக்கப்பட்டவை.' : 'Merged from official Tamil and English tn.gov.in Department 35 feeds.'}</p>
              </div>
              <Link href="/orders" className="btn btn--secondary btn--sm">{isTa ? 'நேரலை அரசாணை பக்கம்' : 'Open Live G.O. Feed'}</Link>
            </div>
            <div className="grid grid--2">
              {filteredGos.map((g) => (
                <article key={g.id} className="card">
                  <div className="card__meta" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span className="badge" lang="en">{g.date}</span>
                    <span className="badge">{g.portalEdition === 'ta' ? 'Tamil PDF' : 'English PDF'}</span>
                  </div>
                  <h3 className="card__title">{bi(g.goNumber, g.goNumberTa || g.goNumber)}</h3>
                  <div className="card__body"><p>{bi(g.descriptionEn, g.descriptionTa || g.descriptionEn)}</p></div>
                  <div className="card__actions">
                    <a href={g.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                      {isTa ? 'PDF திறக்க ↗' : 'Open Official PDF ↗'}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Interactive RTI Template Builder */}
        <section className="card" aria-labelledby="rti-builder-heading">
          <h2 id="rti-builder-heading" className="card__title">
            {isTa ? 'இலவச RTI விண்ணப்ப மாதிரி உருவாக்கி' : 'Bilingual RTI Application Template Builder'}
          </h2>
          <p className="field-hint">
            {isTa
              ? 'உங்கள் தகவல் கோரிக்கையை உள்ளிட்டு உடனடியாக தமிழ் / ஆங்கில RTI விண்ணப்பத்தை உருவாக்கி நகலெடுக்கவும்.'
              : 'Enter your district and question to generate a ready-to-print Tamil or English RTI Act 2005 application.'}
          </p>
          <div className="complaint-grid" style={{ marginTop: '0.75rem' }}>
            <div className="form-group">
              <label htmlFor="rti-dept" className="form-label">{isTa ? 'அலுவலகம்' : 'Public Authority'}</label>
              <select id="rti-dept" className="form-control" value={rtiDept} onChange={(e) => setRtiDept(e.target.value)}>
                <option>District Differently Abled Welfare Officer (DDAWO)</option>
                <option>Office of the District Collector</option>
                <option>State Commissionerate for Welfare of the Differently Abled, Chennai</option>
                <option>Office of the Superintendent of Police (SP)</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="rti-dist" className="form-label">{isTa ? 'மாவட்டம்' : 'District'}</label>
              <input id="rti-dist" type="text" className="form-control" value={rtiDistrict} onChange={(e) => setRtiDistrict(e.target.value)} placeholder={isTa ? 'எ.கா. மதுரை' : 'e.g. Madurai'} />
            </div>
          </div>
          <div className="form-group" style={{ marginTop: '0.75rem' }}>
            <label htmlFor="rti-q" className="form-label">{isTa ? 'கோரும் தகவல்' : 'Information Requested'}</label>
            <textarea id="rti-q" rows={3} className="form-control" value={rtiQuestion} onChange={(e) => setRtiQuestion(e.target.value)} placeholder={isTa ? 'எ.கா. எனது UDID விண்ணப்ப எண் ... நிலுவைக்கான காரணம் மற்றும் நடவடிக்கை நிலை.' : 'e.g. Current status and reason for delay regarding UDID application number ...'} />
          </div>
          <pre style={{ marginTop: '0.85rem', whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '0.9rem', background: 'var(--surface-alt)', padding: '1rem', borderRadius: 8, border: '1px solid var(--border)' }}>
            {rtiDraft}
          </pre>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            <button type="button" className="btn btn--primary btn--sm" onClick={copyRti}>
              {copiedRti ? (isTa ? 'நகலானது!' : 'Copied!') : (isTa ? 'RTI மாதிரியை நகலெடு' : 'Copy RTI Draft')}
            </button>
            <a href="https://www.tnsic.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
              {isTa ? 'TNSIC இணையதளம் ↗' : 'Visit TNSIC Portal ↗'}
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
